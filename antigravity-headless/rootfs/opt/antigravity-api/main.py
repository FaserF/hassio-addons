"""Unified FastAPI + Uvicorn entrypoint for Antigravity Headless."""

from __future__ import annotations

import asyncio
import logging
import os
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager
from typing import Any

import aiohttp
import config as _cfg  # noqa: F401 - ensures sys.path includes mobile/bin dirs
from acp_client import ACPClient
from agy_watchdog import (
    get_active_session_ids,
    inspect_unfinished_tasks,
    is_auto_resume_enabled,
    resume_conversation,
    try_claim_resume,
)
from auth import build_auth_router, create_auth_manager, is_bearer_authorized, is_request_authorized
from cli_history import count_active_cli_runs
from cluster_sync import select_best_account, sync_accounts_from_peers, sync_with_peers
from config import ACCOUNTS_DIR, CLI_DATA_DIR, PORT
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse, Response
from goal_manager import AuditLog, GoalManager
from login_manager import LoginManager
from os_updater import check_os_updates, is_cache_stale
from proactive_engine import ProactiveEngine
from quota_service import get_cached_accounts_snapshot, probe_all_accounts_quota, switch_active_account
from quotanap_engine import QuotaNapEngine
from remote_control_manager import restart_and_verify_remote_control
from remote_gpu import RemoteGpuManager
from repo_template_sync import resolve_sync_config, sync_repo_template_agy
from routers.a2a import router as a2a_router
from routers.blackice import router as blackice_router
from routers.cluster import router as cluster_router
from routers.hub_proxy import router as hub_proxy_router
from routers.logs import install_backend_ring_buffer
from routers.logs import router as logs_router
from routers.mcp import build_mcp_router
from routers.mission_control import router as mission_control_router
from routers.quotanap import router as quotanap_router
from routers.runtime import router as runtime_router
from routers.scrum import router as scrum_router
from routers.sessions import router as sessions_router
from routers.status import (
    _get_remote_name,
    get_auto_switch_diagnostics,
    record_local_switch,
)
from routers.status import router as status_router
from routers.ttyd_proxy import router as ttyd_router
from routers.usage import router as usage_router
from runtime_store import get_runtime_store
from scrum_orchestrator import ScrumOrchestrator
from scrum_store import get_scrum_store
from sdk_runner import SDKRunner
from settings_manager import SettingsManager

logging.basicConfig(
    level=os.environ.get("LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("antigravity.api")
install_backend_ring_buffer()


async def _supervised_loop(
    name: str,
    interval_sec: float,
    fn: Callable[[], Awaitable[None]],
    stop_event: asyncio.Event,
) -> None:
    """Run a 24/7 background loop with exponential-backoff recovery on errors."""
    backoff = 5.0
    while not stop_event.is_set():
        try:
            await fn()
            backoff = 5.0
        except asyncio.CancelledError:
            raise
        except Exception as exc:
            logger.warning("Supervised loop %s failed (retry in %.0fs): %s", name, backoff, exc)
            try:
                await asyncio.wait_for(stop_event.wait(), timeout=backoff)
                break
            except TimeoutError:
                backoff = min(backoff * 2.0, 300.0)
                continue
        try:
            await asyncio.wait_for(stop_event.wait(), timeout=interval_sec)
        except TimeoutError:
            pass


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Manage 24/7 supervised ACP, SDK, Scrum, ProactiveEngine, Watchdog, and ClusterSync."""
    stop_event = asyncio.Event()
    http_client = aiohttp.ClientSession()
    ws_clients: set[Any] = set()

    async def broadcast(payload: dict[str, Any]) -> None:
        dead: list[Any] = []
        for ws in list(ws_clients):
            try:
                await ws.send_json(payload)
            except Exception:
                dead.append(ws)
        for ws in dead:
            ws_clients.discard(ws)

    work_dir = os.environ.get("AGY_WORK_DIR", "/homeassistant")
    acp_client = ACPClient(cwd=work_dir)
    sdk_runner = SDKRunner(default_cwd=work_dir)
    scrum_store = get_scrum_store()
    runtime_store = get_runtime_store()
    login_manager = LoginManager()
    settings_manager = SettingsManager(agy_command=[acp_client._agy_binary()], env=acp_client.env)
    scrum_orchestrator = ScrumOrchestrator(scrum_store, acp_client, http_client, broadcast)

    async def _proactive_run(title: str, prompt: str, parent_sid: str | None) -> str:
        if sdk_runner.is_available() and not acp_client.connected:
            res = await sdk_runner.run_prompt(prompt, cwd=work_dir)
            return str(res.get("run_id") or "")
        await acp_client.ensure_connected()
        await acp_client.new_session()
        await acp_client.send_prompt(prompt)
        return str(acp_client.active_session_id or "")

    proactive_engine = ProactiveEngine(
        runtime_store,
        runner=_proactive_run,
        tick_seconds=30.0,
        scrum_tick_cb=scrum_orchestrator.tick,
    )
    qn_overrides: dict[str, Any] = {}
    for env_key, cfg_key, cast in (
        ("QUOTANAP_ENABLED", "enabled", lambda v: v.lower() == "true"),
        ("QUOTANAP_MAX_TURN_PCT", "max_turn_pct", float),
        ("QUOTANAP_MAX_SESSION_WEEKLY_PCT", "max_session_weekly_pct", float),
        ("QUOTANAP_MAX_BURN_RATE_PCT_HR", "max_burn_rate_pct_hr", float),
        ("QUOTANAP_CARBON_BURN_RATE_PCT_HR", "carbon_burn_rate_pct_hr", float),
        ("QUOTANAP_AUTO_GIT_WIP", "auto_git_wip", lambda v: v.lower() == "true"),
    ):
        raw_val = os.environ.get(env_key, "").strip()
        if raw_val and raw_val != "null":
            try:
                qn_overrides[cfg_key] = cast(raw_val)
            except ValueError:
                logger.warning("Invalid %s=%r for QuotaNap config", env_key, raw_val)
    quotanap_engine = QuotaNapEngine(work_dir, overrides=qn_overrides or None)
    await quotanap_engine.start_ipc_server()
    remote_gpu = RemoteGpuManager()
    goal_manager = GoalManager()
    audit_log = AuditLog()

    app.state.http_client = http_client
    app.state.ws_clients = ws_clients
    app.state.broadcast = broadcast
    app.state.acp_client = acp_client
    app.state.sdk_runner = sdk_runner
    app.state.scrum_store = scrum_store
    app.state.runtime_store = runtime_store
    app.state.login_manager = login_manager
    app.state.settings_manager = settings_manager
    app.state.scrum_orchestrator = scrum_orchestrator
    app.state.proactive_engine = proactive_engine
    app.state.quotanap_engine = quotanap_engine
    app.state.remote_gpu = remote_gpu
    app.state.goal_manager = goal_manager
    from recovery_engine import RecoveryEngine
    from tos_log_watcher import TosLogWatcher

    recovery_engine = RecoveryEngine()
    tos_watcher = TosLogWatcher()
    app.state.audit_log = audit_log
    app.state.recovery_engine = recovery_engine
    app.state.tos_watcher = tos_watcher

    async def _tos_log_watch_tick() -> None:
        snap = await asyncio.to_thread(get_cached_accounts_snapshot)
        active_em = str(snap.get("active_account") or "").strip() or None
        events = await asyncio.to_thread(tos_watcher.poll, active_email=active_em)
        if not events:
            return
        for ev in events:
            banned_em = str(ev.get("email") or "").strip().lower()
            cascade_id = str(ev.get("cascade_id") or "").strip()
            reason_txt = str(ev.get("reason") or "tos_violation")
            audit_log.record(
                "tos_ban_detected", "warn", {"email": banned_em, "cascade_id": cascade_id, "reason": reason_txt}
            )
            esc_sid = cascade_id or banned_em
            decision = recovery_engine.evaluate(
                esc_sid, "auth_or_tos", summary=f"ToS ban detected on {banned_em}: {reason_txt[:160]}"
            )
            if decision.get("decision") == "escalate":
                await broadcast({"type": "recovery_escalation", "data": decision["escalation"]})
            if active_em and banned_em == active_em.lower():
                fresh = await asyncio.to_thread(get_cached_accounts_snapshot)
                selection = await asyncio.to_thread(
                    select_best_account,
                    list(fresh.get("accounts") or []),
                    dict(fresh.get("account_quotas") or {}),
                    active_em,
                )
                target = selection.get("recommended")
                if target and str(target).lower() != active_em.lower():
                    sw = await asyncio.to_thread(switch_active_account, str(target))
                    if sw.get("ok"):
                        record_local_switch(active_em, str(target), "tos_ban_auto_switch", "switched")
                        if getattr(acp_client, "connected", False):
                            await acp_client.restart()
                        rc = await asyncio.to_thread(
                            restart_and_verify_remote_control,
                            _get_remote_name(),
                            stop_first=True,
                            expected_email=str(target),
                        )
                        updated = await asyncio.to_thread(get_cached_accounts_snapshot)
                        await broadcast({"type": "accounts_quota", "data": updated})
                        audit_log.record(
                            "tos_auto_switch",
                            "ok" if rc.get("ok") else "warn",
                            {"from": active_em, "to": target, "rc_ok": bool(rc.get("ok"))},
                        )
                        if cascade_id:
                            await recovery_engine.execute_acp_resume(
                                acp_client, cascade_id, needs_switch=False, cli_data_dir=CLI_DATA_DIR
                            )

    idle_grace_sec = max(0.0, float(os.environ.get("AGY_IDLE_RETURN_GRACE_SEC", "600")))
    last_activity_state: dict[str, float] = {"ts": __import__("time").time()}

    async def _compute_node_activity() -> tuple[bool, set[str], bool]:
        import time as _time

        _cli_cnt, cli_ids = await asyncio.to_thread(count_active_cli_runs, CLI_DATA_DIR)
        active_ids = await asyncio.to_thread(get_active_session_ids, CLI_DATA_DIR, set(cli_ids))
        is_busy = bool(acp_client.is_running) or bool(active_ids)
        now = _time.time()
        if is_busy:
            last_activity_state["ts"] = now
        idle_for_switch = (not is_busy) and ((now - last_activity_state["ts"]) >= idle_grace_sec)
        return is_busy, active_ids, idle_for_switch

    async def _watchdog_tick() -> None:
        if not await asyncio.to_thread(is_auto_resume_enabled):
            return
        _is_busy, active_ids, _idle_ok = await _compute_node_activity()
        unfinished = await asyncio.to_thread(inspect_unfinished_tasks, CLI_DATA_DIR, active_session_ids=active_ids)
        if not isinstance(unfinished, dict):
            return
        sid = str(unfinished.get("unfinished_task_id") or "").strip()
        age_min = unfinished.get("unfinished_task_age_minutes")
        raw_reason = str(unfinished.get("unfinished_task_reason") or "").strip()
        if not sid or sid.lower() in {a.lower() for a in active_ids}:
            return
        from recovery_engine import classify_failure, is_account_truly_exhausted

        category = classify_failure(
            raw_reason,
            last_activity_age_sec=(float(age_min) * 60.0) if age_min is not None else None,
            stall_timeout_sec=recovery_engine.stall_timeout_sec,
        )
        if not category:
            return
        decision = recovery_engine.evaluate(sid, category, summary=raw_reason or category)
        if decision["decision"] == "escalate":
            esc = decision["escalation"]
            await broadcast({"type": "recovery_escalation", "data": esc})
            audit_log.record("recovery_escalation", "warn", esc)
            return
        if decision["decision"] != "retry":
            return
        snap = await asyncio.to_thread(get_cached_accounts_snapshot)
        needs_switch = bool(decision.get("needs_switch")) and is_account_truly_exhausted(snap)
        if getattr(acp_client, "connected", False) or acp_client.is_running:
            res = await recovery_engine.execute_acp_resume(
                acp_client,
                sid,
                needs_switch=needs_switch,
                quota_snapshot=snap,
                cli_data_dir=CLI_DATA_DIR,
                active_session_ids=active_ids,
                switch_fn=(
                    lambda: switch_active_account(
                        str(
                            select_best_account(
                                list((snap.get("accounts") or [])),
                                dict((snap.get("account_quotas") or {})),
                                snap.get("active_account"),
                            ).get("recommended")
                            or ""
                        )
                    )
                )
                if needs_switch
                else None,
            )
            if res.get("ok"):
                audit_log.record("recovery_auto_resume", "ok", {"session_id": sid, "mode": "acp", "category": category})
        elif try_claim_resume(sid, age_min):
            res = await asyncio.to_thread(
                resume_conversation,
                conv_id=sid,
                trigger="watchdog",
                cli_data_dir=CLI_DATA_DIR,
                active_session_ids=active_ids,
            )
            if isinstance(res, dict) and res.get("ok"):
                audit_log.record(
                    "recovery_auto_resume", "ok", {"session_id": sid, "mode": "tmux", "category": category}
                )

    local_cluster_state = {"node": os.environ.get("AGY_NODE", "standalone"), "port": PORT}

    async def _cluster_sync_tick() -> None:
        state = await asyncio.to_thread(get_cached_accounts_snapshot)
        busy, active_ids, _ = await _compute_node_activity()
        payload = {
            **local_cluster_state,
            **state,
            "busy": busy,
            "agents_running": len(active_ids) + (1 if acp_client.is_running else 0),
        }
        await asyncio.to_thread(sync_with_peers, payload)
        sync_res = await asyncio.to_thread(sync_accounts_from_peers, ACCOUNTS_DIR)
        if isinstance(sync_res, dict) and sync_res.get("imported"):
            from agy_auth_bootstrap import import_synced_peer_accounts

            await asyncio.to_thread(import_synced_peer_accounts, ACCOUNTS_DIR)

    async def _local_auto_switch_tick() -> None:
        from account_policy import load_account_policy, should_block_auto_switch, should_return_to_preferred
        from quota_service import probe_single_account

        diag = get_auto_switch_diagnostics()
        policy = load_account_policy()
        state = await asyncio.to_thread(get_cached_accounts_snapshot)
        _busy, _active_ids, idle_for_switch = await _compute_node_activity()
        cur = str(state.get("active_account") or "").strip()
        quotas_map = dict(state.get("account_quotas") or {})
        pref = str(policy.get("preferred_account") or "").strip()
        if should_return_to_preferred(cur, quotas_map, policy, is_busy=not idle_for_switch):
            probed_p = await asyncio.to_thread(probe_single_account, pref, force=True)
            if isinstance(probed_p, dict):
                quotas_map[pref] = probed_p
            if should_return_to_preferred(cur, quotas_map, policy, is_busy=not idle_for_switch) and (
                await asyncio.to_thread(switch_active_account, pref)
            ).get("ok"):
                record_local_switch(cur or None, pref, "preferred_account_return", "switched")
                if getattr(acp_client, "connected", False):
                    await acp_client.restart()
                rc_p = await asyncio.to_thread(
                    restart_and_verify_remote_control, _get_remote_name(), stop_first=True, expected_email=pref
                )
                await broadcast(
                    {"type": "accounts_quota", "data": await asyncio.to_thread(get_cached_accounts_snapshot)}
                )
                audit_log.record(
                    "preferred_account_return",
                    "ok" if rc_p.get("ok") else "warn",
                    {"from": cur, "to": pref, "rc_ok": bool(rc_p.get("ok"))},
                )
                return
        if not diag.get("enabled", True) or should_block_auto_switch(cur, policy):
            return
        ha_age = diag.get("last_ha_control_age_sec")
        sw_age = diag.get("last_switch_age_sec")
        if sw_age is not None and float(sw_age) < 300.0:
            return
        g5 = state.get("gemini_rem")
        gw = state.get("gemini_weekly_rem")
        hard_failure = (
            bool(state.get("quota_exhausted"))
            or (isinstance(g5, (int, float)) and float(g5) <= 0.0)
            or (isinstance(gw, (int, float)) and float(gw) <= 0.0)
            or not state.get("tos_healthy", True)
        )
        low_5h = isinstance(g5, (int, float)) and float(g5) <= 0.05
        low_wk = isinstance(gw, (int, float)) and float(gw) <= 0.02
        low_quota = low_5h or low_wk
        if not hard_failure and not (low_quota and idle_for_switch):
            return
        if ha_age is not None and float(ha_age) < 60.0:
            return
        accounts_list = list(state.get("accounts") or [])
        target: str | None = None
        selection: dict[str, Any] = {}
        for _attempt in range(3):
            selection = await asyncio.to_thread(select_best_account, accounts_list, quotas_map, cur or None)
            cand = selection.get("recommended")
            if not cand or (cur and str(cand).lower() == cur.lower()):
                return
            probed = await asyncio.to_thread(probe_single_account, str(cand), force=True)
            if isinstance(probed, dict):
                quotas_map[str(cand)] = probed
                p5 = probed.get("gemini_rem")
                pw = probed.get("gemini_weekly_rem")
                p_bad = (
                    probed.get("tos_healthy") is False
                    or bool(probed.get("quota_exhausted"))
                    or (isinstance(p5, (int, float)) and float(p5) <= 0.05)
                    or (isinstance(pw, (int, float)) and float(pw) <= 0.02)
                )
                if p_bad:
                    logger.info("Pre-switch probe rejected %s (exhausted/ToS); trying next candidate", cand)
                    continue
            target = str(cand)
            break
        if not target:
            return
        res = await asyncio.to_thread(switch_active_account, target)
        if res.get("ok"):
            reason = f"local_fallback_{selection.get('decision_reason') or 'auto'}"
            record_local_switch(cur or None, target, reason, "switched")
            if getattr(acp_client, "connected", False):
                await acp_client.restart()
            rc = await asyncio.to_thread(
                restart_and_verify_remote_control, _get_remote_name(), stop_first=True, expected_email=target
            )
            updated = await asyncio.to_thread(get_cached_accounts_snapshot)
            await broadcast({"type": "accounts_quota", "data": updated})
            audit_log.record(
                "local_auto_switch",
                "ok" if rc.get("ok") else "warn",
                {"from": cur, "to": target, "reason": reason, "rc_ok": bool(rc.get("ok"))},
            )

    async def _quota_probe_tick() -> None:
        state = await asyncio.to_thread(probe_all_accounts_quota)
        g5 = state.get("gemini_rem")
        gw = state.get("gemini_weekly_rem")
        rem_5h = float(g5) * 100.0 if isinstance(g5, (int, float)) else None
        rem_wk = float(gw) * 100.0 if isinstance(gw, (int, float)) else None
        quotanap_engine.record_quota_sample(remaining_5h_pct=rem_5h, remaining_weekly_pct=rem_wk)
        if quotanap_engine.state.traffic_light == "red" and getattr(quotanap_engine.cfg, "auto_git_wip", False):
            quotanap_engine.trigger_checkpoint(
                current_phase="quotanap_red_floor",
                next_action="Auto-switch to highest priority healthy account",
                reason="red_floor",
            )
        await broadcast({"type": "accounts_quota", "data": state})
        await broadcast({"type": "quotanap_status", "data": quotanap_engine.to_status_dict()})

    async def _acp_warmup() -> None:
        try:
            await acp_client.ensure_connected()
        except Exception as exc:
            logger.debug("ACP background warmup deferred: %s", exc)

    async def _blackice_guard_tick() -> None:
        stop_reason = await asyncio.to_thread(remote_gpu.check_auto_stop)
        if stop_reason:
            audit_log.record("remote_gpu_autostop", "ok", {"reason": stop_reason})
        if goal_manager.is_deadline_expired() and goal_manager.status()["goal"].get("enabled"):
            goal_manager.pause(reason="deadline_reached")
            audit_log.record("goal_deadline", "ok")

    async def _os_update_check_tick() -> None:
        if not await asyncio.to_thread(is_cache_stale):
            return
        res = await asyncio.to_thread(check_os_updates, force=False)
        await broadcast({"type": "os_updates", "data": res})

    async def _repo_template_sync_tick() -> None:
        cfg = resolve_sync_config()
        if not cfg["enabled"]:
            return
        res = await asyncio.to_thread(sync_repo_template_agy)
        await broadcast({"type": "repo_template_sync", "data": res})

    async def _usage_warmup() -> None:
        try:
            from routers.usage import get_cached_usage_summary

            await get_cached_usage_summary(http_client)
        except Exception as exc:
            logger.debug("Usage summary warmup deferred: %s", exc)

    from agy_auth_bootstrap import run_agy_auth_bootstrap

    tasks = [
        asyncio.create_task(run_agy_auth_bootstrap()),
        asyncio.create_task(_acp_warmup()),
        asyncio.create_task(_usage_warmup()),
        asyncio.create_task(_supervised_loop("scrum_tick", 15.0, scrum_orchestrator.tick, stop_event)),
        asyncio.create_task(_supervised_loop("proactive_tick", 30.0, proactive_engine.run_due_routines, stop_event)),
        asyncio.create_task(_supervised_loop("quota_probe", 120.0, _quota_probe_tick, stop_event)),
        asyncio.create_task(_supervised_loop("blackice_guard", 30.0, _blackice_guard_tick, stop_event)),
        asyncio.create_task(_supervised_loop("watchdog_tick", 60.0, _watchdog_tick, stop_event)),
        asyncio.create_task(_supervised_loop("tos_log_watch", 5.0, _tos_log_watch_tick, stop_event)),
        asyncio.create_task(_supervised_loop("cluster_sync", 180.0, _cluster_sync_tick, stop_event)),
        asyncio.create_task(_supervised_loop("local_auto_switch", 60.0, _local_auto_switch_tick, stop_event)),
        asyncio.create_task(_supervised_loop("os_update_check", 3600.0, _os_update_check_tick, stop_event)),
        asyncio.create_task(_supervised_loop("repo_template_sync", 21600.0, _repo_template_sync_tick, stop_event)),
    ]

    logger.info("Unified Antigravity FastAPI started on :%s (sdk_available=%s)", PORT, sdk_runner.is_available())
    try:
        yield
    finally:
        stop_event.set()
        for t in tasks:
            t.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
        await quotanap_engine.stop_ipc_server()
        await acp_client.stop()
        await http_client.close()


def create_app() -> FastAPI:
    """Create and configure the unified FastAPI application."""
    app = FastAPI(
        title="Antigravity Headless API",
        version=os.environ.get("APP_VERSION", "2.0.0"),
        lifespan=lifespan,
    )
    auth_mgr = create_auth_manager()
    app.state.auth_manager = auth_mgr

    @app.middleware("http")
    async def auth_middleware(request: Request, call_next: Any) -> Response:
        if is_bearer_authorized(request, auth_mgr):
            return await call_next(request)
        if not is_request_authorized(request, auth_mgr):
            if not auth_mgr.should_redirect_to_oidc(request.method, request.url.path):
                return JSONResponse({"ok": False, "error": "unauthorized"}, status_code=401)
            if auth_mgr.config.oidc_enabled and auth_mgr.config.oidc_seamless_sso:
                return RedirectResponse(url=f"/auth/oidc/login?next={request.url.path}", status_code=302)
            return JSONResponse({"ok": False, "error": "authentication_required"}, status_code=401)
        return await call_next(request)

    app.include_router(build_auth_router(auth_mgr))
    app.include_router(a2a_router)
    app.include_router(status_router)
    app.include_router(cluster_router)
    app.include_router(scrum_router)
    app.include_router(sessions_router)
    app.include_router(runtime_router)
    app.include_router(usage_router)
    app.include_router(quotanap_router)
    app.include_router(blackice_router)
    app.include_router(ttyd_router)
    app.include_router(hub_proxy_router)
    app.include_router(logs_router)
    app.include_router(mission_control_router)
    app.include_router(build_mcp_router(app))

    @app.get("/", response_class=HTMLResponse)
    async def index() -> Response:
        return HTMLResponse(
            "<!doctype html><html><head><meta charset='utf-8'><title>Antigravity Headless API</title></head>"
            "<body style='font-family:system-ui,sans-serif;padding:2rem;background:#0b1020;color:#e6edf7'>"
            "<h1>Antigravity Headless (Headless API)</h1>"
            "<p>UI is managed centrally via the Home Assistant <strong>Antigravity</strong> integration panel.</p>"
            "<ul>"
            "<li><a style='color:#60a5fa' href='/health'>/health</a></li>"
            "<li><a style='color:#60a5fa' href='/docs'>/docs (OpenAPI)</a></li>"
            "<li><a style='color:#60a5fa' href='/terminal/'>/terminal/ (Web Terminal)</a></li>"
            "</ul></body></html>"
        )

    return app


app = create_app()

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=PORT, log_level=os.environ.get("LOG_LEVEL", "info").lower())
