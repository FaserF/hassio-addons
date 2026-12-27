"""Unified status, quota, account rotation, cluster sync, and generation routes."""

from __future__ import annotations

import asyncio
import logging
import os
import platform
import time
from pathlib import Path
from typing import Any

from agy_generate_api import prune_orphaned_summaries, run_generate
from agy_quota_probe import load_family_config, save_family_config
from agy_watchdog import get_resume_state, inspect_unfinished_tasks, resume_conversation, set_auto_resume_enabled
from cli_capabilities import build_capabilities_snapshot
from cli_history import count_active_cli_runs
from cli_updater import get_cached_cli_version, get_cli_version, install_latest_cli
from cluster_sync import get_cluster_summary
from config import CLI_DATA_DIR
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from hardware_probe import collect_hardware_metrics
from login_manager import LoginManager
from os_updater import (
    check_os_updates,
    get_cached_os_updates_summary,
    install_os_updates,
    load_cached_os_updates,
)
from quota_service import (
    get_cached_accounts_snapshot,
    logout_active_account,
    probe_all_accounts_quota,
    rotate_active_account,
    switch_active_account,
)

from routers.usage import get_cached_usage_summary

logger = logging.getLogger("antigravity.routers.status")

router = APIRouter(tags=["status"])
_START_TS = time.time()
_LAST_QUOTAS: dict[str, Any] = {}
_LAST_USAGE: dict[str, Any] = {}
_QUOTA_REFRESH_TASK: asyncio.Task[None] | None = None
_CLI_VER_REFRESH_TASK: asyncio.Task[None] | None = None
_AUTO_SWITCH_STATE: dict[str, Any] = {
    "enabled": os.environ.get("AGY_LOCAL_AUTO_SWITCH", "true").strip().lower() == "true",
    "last_ha_control_ts": 0.0,
    "last_switch_ts": 0.0,
    "last_switch_from": None,
    "last_switch_to": None,
    "last_switch_reason": None,
    "last_decision": "idle",
}


def record_ha_control_heartbeat() -> None:
    """Record that HA central coordinator recently communicated with this node."""
    _AUTO_SWITCH_STATE["last_ha_control_ts"] = time.time()


def record_local_switch(
    from_email: str | None,
    to_email: str,
    reason: str,
    decision: str,
    resumed_chats_count: int = 0,
) -> None:
    """Record outcome of a local or HA-triggered account switch for diagnostics."""
    _AUTO_SWITCH_STATE["last_switch_ts"] = time.time()
    _AUTO_SWITCH_STATE["last_switch_from"] = from_email
    _AUTO_SWITCH_STATE["last_switch_to"] = to_email
    _AUTO_SWITCH_STATE["last_switch_reason"] = reason
    _AUTO_SWITCH_STATE["last_decision"] = decision
    _AUTO_SWITCH_STATE["last_switch_resumed_chats_count"] = int(resumed_chats_count)


def get_auto_switch_diagnostics() -> dict[str, Any]:
    """Return compact local auto-switch diagnostics for /api/status."""
    from account_policy import load_account_policy
    from remote_control_manager import get_remote_control_health

    now = time.time()
    ha_ts = float(_AUTO_SWITCH_STATE.get("last_ha_control_ts") or 0.0)
    sw_ts = float(_AUTO_SWITCH_STATE.get("last_switch_ts") or 0.0)
    return {
        "enabled": bool(_AUTO_SWITCH_STATE.get("enabled", True)),
        "last_ha_control_age_sec": round(now - ha_ts, 1) if ha_ts > 0 else None,
        "last_switch_age_sec": round(now - sw_ts, 1) if sw_ts > 0 else None,
        "last_switch_from": _AUTO_SWITCH_STATE.get("last_switch_from"),
        "last_switch_to": _AUTO_SWITCH_STATE.get("last_switch_to"),
        "last_switch_reason": _AUTO_SWITCH_STATE.get("last_switch_reason"),
        "last_decision": _AUTO_SWITCH_STATE.get("last_decision"),
        "account_policy": load_account_policy(),
        "remote_control": get_remote_control_health(),
    }


def _schedule_quota_refresh() -> None:
    """Start a deduplicated staggered background quota probe without blocking /status."""
    global _QUOTA_REFRESH_TASK
    if _QUOTA_REFRESH_TASK is not None and not _QUOTA_REFRESH_TASK.done():
        return

    async def _run() -> None:
        global _LAST_QUOTAS
        try:
            quotas = await asyncio.wait_for(asyncio.to_thread(probe_all_accounts_quota), timeout=120.0)
            if isinstance(quotas, dict):
                _LAST_QUOTAS = quotas
        except Exception as exc:
            logger.debug("Background quota probe skipped (%s): %s", type(exc).__name__, exc)

    _QUOTA_REFRESH_TASK = asyncio.create_task(_run())


def _schedule_cli_version_refresh() -> None:
    """Start a deduplicated background CLI version check without blocking /health."""
    global _CLI_VER_REFRESH_TASK
    if _CLI_VER_REFRESH_TASK is not None and not _CLI_VER_REFRESH_TASK.done():
        return

    async def _run() -> None:
        try:
            await asyncio.to_thread(get_cli_version)
        except Exception as exc:
            logger.debug("Background CLI version probe skipped (%s): %s", type(exc).__name__, exc)

    _CLI_VER_REFRESH_TASK = asyncio.create_task(_run())


async def _collect_status_payload(request: Request) -> dict[str, Any]:
    """Assemble full node status, quota, CLI version, watchdog, and SDK availability."""
    global _LAST_QUOTAS, _LAST_USAGE
    if str(request.headers.get("X-Agy-Auto-Switch-Claim") or "").lower() == "true":
        record_ha_control_heartbeat()
    acp = request.app.state.acp_client
    sdk = request.app.state.sdk_runner
    hc = request.app.state.http_client
    quotas = await asyncio.to_thread(get_cached_accounts_snapshot)
    if isinstance(quotas, dict):
        _LAST_QUOTAS = quotas
    _schedule_quota_refresh()
    cli_ver = get_cached_cli_version()
    _schedule_cli_version_refresh()
    try:
        unfinished = await asyncio.wait_for(asyncio.to_thread(inspect_unfinished_tasks, CLI_DATA_DIR), timeout=2.0)
    except Exception as exc:
        logger.debug("inspect_unfinished_tasks timed out or failed: %s", exc)
        unfinished = {}
    try:
        resume_state = await asyncio.wait_for(asyncio.to_thread(get_resume_state), timeout=2.0)
    except Exception as exc:
        logger.debug("get_resume_state timed out or failed: %s", exc)
        resume_state = {}
    try:
        usage = await get_cached_usage_summary(hc)
        if isinstance(usage, dict):
            _LAST_USAGE = usage
    except Exception as exc:
        logger.debug("get_cached_usage_summary failed: %s", exc)
        usage = _LAST_USAGE or {"available": False}

    work_dir = os.environ.get("AGY_WORK_DIR", "/")
    hw = await asyncio.to_thread(collect_hardware_metrics, work_dir)
    active_cnt, active_ids = await asyncio.to_thread(count_active_cli_runs, CLI_DATA_DIR)
    acp_running = bool(getattr(acp, "is_running", False))
    running = acp_running or active_cnt > 0
    agents_running = (1 if acp_running else 0) + active_cnt
    active_sid = getattr(acp, "active_session_id", None) or (active_ids[0] if active_ids else None)

    cluster_summary = await asyncio.to_thread(get_cluster_summary)
    return {
        "ok": True,
        "status": "online",
        "running": running,
        "agents_running": agents_running,
        "reachable": True,
        "node": os.environ.get("AGY_NODE", platform.node()),
        "remote_name": _get_remote_name(),
        "runtime": os.environ.get("AGY_RUNTIME", "antigravity-headless"),
        "arch": "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64",
        "version": os.environ.get("APP_VERSION", "1.5.1"),
        "cli_version": cli_ver,
        "uptime_seconds": int(time.time() - _START_TS),
        "acp_connected": bool(getattr(acp, "connected", False)),
        "acp_running": acp_running,
        "active_session_id": active_sid,
        "active_session_ids": active_ids,
        "hardware": hw,
        "sdk": sdk.status(),
        **quotas,
        "unfinished_tasks_count": int(unfinished.get("unfinished_tasks_count") or 0)
        if isinstance(unfinished, dict)
        else 0,
        "unfinished_tasks": unfinished,
        "auto_resume": resume_state,
        "recovery_status": (
            request.app.state.recovery_engine.status()
            if getattr(request.app.state, "recovery_engine", None) is not None
            else {}
        ),
        "auto_switch_diagnostics": get_auto_switch_diagnostics(),
        "cluster_summary": cluster_summary,
        **_collect_supervisor_fields(request),
        "context_plugin_available": bool(usage.get("available")),
        "prompt_cache_hit_pct": usage.get("prompt_cache_hit_pct", usage.get("cache_hit_rate_pct")),
        "context_usage_pct": usage.get("context_usage_pct"),
        "context_tokens_used": int(usage.get("context_tokens_used") or 0),
        "context_limit": int(usage.get("context_limit") or 0),
        "cost_today_usd": float(usage.get("today_cost_usd") or 0.0),
        "cost_30d_usd": float(usage.get("cost_30d_usd") or 0.0),
        "usage_7d": usage.get("usage_7d") if isinstance(usage.get("usage_7d"), dict) else {},
        "usage_30d": usage.get("usage_30d") if isinstance(usage.get("usage_30d"), dict) else {},
        "subagent_stats": usage.get("subagent_stats") if isinstance(usage.get("subagent_stats"), dict) else {},
        "usage": usage,
        "os_updates": get_cached_os_updates_summary(),
        "vector_memory": await asyncio.to_thread(_collect_vector_memory_status),
    }


def _collect_vector_memory_status() -> dict[str, Any]:
    import json
    import subprocess

    enabled = os.environ.get("AGY_VECTOR_SYNC_ENABLED", "false").strip().lower() in {"1", "true", "yes", "on"}
    base: dict[str, Any] = {
        "sync_enabled": enabled,
        "query_enabled": os.environ.get("AGY_VECTOR_QUERY_ENABLED", "true").strip().lower()
        in {"1", "true", "yes", "on"},
        "db_configured": bool(
            os.environ.get("AGY_VECTOR_PG_DSN") or os.environ.get("AGY_VECTOR_PG_HOST") or os.environ.get("PGHOST")
        ),
        "db_reachable": False,
        "indexed_chats": 0,
        "indexed_artifacts": 0,
        "learned_lessons": 0,
        "total_agy_items": 0,
        "last_sync_at": None,
    }
    try:
        proc = subprocess.run(
            ["agy-vector-sync", "--status"],
            capture_output=True,
            text=True,
            timeout=3,
            check=False,
        )
        if proc.returncode == 0 and proc.stdout.strip():
            parsed = json.loads(proc.stdout)
            if isinstance(parsed, dict):
                base.update(parsed)
    except (OSError, ValueError, subprocess.TimeoutExpired):
        pass
    return base


@router.get("/health")
@router.get("/api/health")
async def health(request: Request) -> dict[str, Any]:
    acp = request.app.state.acp_client
    sdk = request.app.state.sdk_runner
    cli_ver = get_cached_cli_version()
    _schedule_cli_version_refresh()
    work_dir = os.environ.get("AGY_WORK_DIR", "/")
    hw = await asyncio.to_thread(collect_hardware_metrics, work_dir)
    active_cnt, active_ids = await asyncio.to_thread(count_active_cli_runs, CLI_DATA_DIR)
    acp_running = bool(getattr(acp, "is_running", False))
    running = acp_running or active_cnt > 0
    return {
        "ok": True,
        "status": "healthy",
        "state": "running" if running else "idle",
        "running": running,
        "agents_running": (1 if acp_running else 0) + active_cnt,
        "active_session_id": getattr(acp, "active_session_id", None) or (active_ids[0] if active_ids else None),
        "reachable": True,
        "node": os.environ.get("AGY_NODE", platform.node()),
        "remote_name": _get_remote_name(),
        "runtime": os.environ.get("AGY_RUNTIME", "antigravity-headless"),
        "arch": "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64",
        "version": os.environ.get("APP_VERSION", "1.5.1"),
        "cli_version": cli_ver,
        "port": 7681,
        "acp_connected": bool(getattr(acp, "connected", False)),
        "sdk_available": sdk.is_available(),
        "uptime_seconds": int(time.time() - _START_TS),
        "hardware": hw,
        "os_updates": get_cached_os_updates_summary(),
        "agy_auth": await asyncio.to_thread(_collect_agy_auth_status),
        **_collect_supervisor_fields(request),
    }


def _collect_supervisor_fields(request: Request) -> dict[str, Any]:
    """Expose waiting-for-user, pending permissions, and latest account/recovery state."""
    from account_events import list_account_events

    acp = request.app.state.acp_client
    pending_perms = acp.list_pending_permissions() if hasattr(acp, "list_pending_permissions") else []
    awaiting = sorted(str(s) for s in (getattr(acp, "_awaiting_input_sessions", set()) or set()))
    waiting_sids = sorted({*awaiting, *(str(p.get("session_id") or "") for p in pending_perms if p.get("session_id"))})
    pending_q = None
    if pending_perms:
        pending_q = str(pending_perms[0].get("title") or pending_perms[0].get("summary") or "Permission requested")[
            :400
        ]
    elif awaiting:
        pending_q = "Session awaiting user reply"

    events = list_account_events(limit=10)
    last_switch = next((e for e in events if e.get("event_type") == "account_switch"), None)
    last_auth = next((e for e in events if e.get("event_type") == "auth_issue"), None)
    rec_engine = getattr(request.app.state, "recovery_engine", None)
    rec_status = rec_engine.status() if rec_engine is not None and hasattr(rec_engine, "status") else {}
    return {
        "waiting_for_user": bool(waiting_sids),
        "pending_question": pending_q,
        "pending_permissions_count": len(pending_perms),
        "waiting_session_ids": waiting_sids,
        "last_error": rec_status.get("last_error") if isinstance(rec_status, dict) else None,
        "last_diagnosis": rec_status.get("last_diagnosis") if isinstance(rec_status, dict) else None,
        "last_task_summary": rec_status.get("last_task_summary") if isinstance(rec_status, dict) else None,
        "last_routine_triggered_at": rec_status.get("last_routine_triggered_at")
        if isinstance(rec_status, dict)
        else None,
        "last_account_switch": last_switch,
        "last_auth_issue": last_auth,
    }


def _collect_agy_auth_status() -> dict[str, Any]:
    try:
        import agy_auth_client
        from agy_auth_key_backup import get_key_backup_status

        info: dict[str, Any] = {
            "available": agy_auth_client.is_available(),
            "key_backup": get_key_backup_status(),
        }
        if info["available"]:
            info["version"] = agy_auth_client.version()
            try:
                st = agy_auth_client.status()
                info["slot"] = st.get("slot")
                info["session_flag"] = st.get("session_flag")
            except agy_auth_client.AgyAuthError:
                pass
        return info
    except Exception:
        return {"available": False}


@router.get("/status")
@router.get("/api/status")
async def status(request: Request) -> dict[str, Any]:
    return await _collect_status_payload(request)


@router.get("/accounts/quotas")
@router.get("/api/accounts/quotas")
async def accounts_quotas(request: Request, force: int = 0) -> dict[str, Any]:
    data = await asyncio.to_thread(probe_all_accounts_quota, force=bool(force))
    broadcast = getattr(request.app.state, "broadcast", None)
    if callable(broadcast) and force:
        await broadcast({"type": "accounts_quota", "data": data})
    return data


@router.post("/switch")
@router.post("/api/accounts/switch")
async def api_switch_account(request: Request) -> JSONResponse:
    global _LAST_QUOTAS
    if str(request.headers.get("X-Agy-Auto-Switch-Claim") or "").lower() == "true":
        record_ha_control_heartbeat()
    try:
        body = await request.json()
    except (ValueError, TypeError):
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    email = (
        str((body or {}).get("account") or (body or {}).get("email") or "").strip() if isinstance(body, dict) else ""
    )
    if not email:
        return JSONResponse({"ok": False, "error": "missing_email"}, status_code=400)
    prev_email = (_LAST_QUOTAS or {}).get("active_account")
    res = await asyncio.to_thread(switch_active_account, email)
    if res.get("ok"):
        from remote_control_manager import restart_and_verify_remote_control

        reason = str((body or {}).get("reason") or "manual_or_ha_switch").strip() or "manual_or_ha_switch"
        record_local_switch(prev_email, email, reason, "switched")
        acp = request.app.state.acp_client
        if getattr(acp, "connected", False):
            await acp.restart()
        rc = await asyncio.to_thread(
            restart_and_verify_remote_control, _get_remote_name(), stop_first=True, expected_email=email
        )
        res["remote_control"] = rc
        res["remote_control_restarted"] = bool(rc.get("ok"))
        data = await asyncio.to_thread(get_cached_accounts_snapshot)
        _LAST_QUOTAS = data
        _schedule_quota_refresh()
        broadcast = getattr(request.app.state, "broadcast", None)
        if callable(broadcast):
            await broadcast({"type": "accounts_quota", "data": data})
        audit = getattr(request.app.state, "audit_log", None)
        if audit is not None:
            audit.record(
                "account_switch",
                "ok" if rc.get("ok") else "warn",
                {"from": prev_email, "account": email, "reason": reason, "rc_ok": bool(rc.get("ok"))},
            )
    return JSONResponse(res, status_code=200 if res.get("ok") else 400)


@router.get("/api/accounts/pin")
async def api_get_account_pin() -> dict[str, Any]:
    from account_policy import load_account_policy
    from remote_control_manager import get_remote_control_health

    return {"ok": True, "policy": load_account_policy(), "remote_control": get_remote_control_health()}


@router.post("/api/accounts/pin")
async def api_set_account_pin(request: Request) -> JSONResponse:
    from account_policy import save_account_policy
    from remote_control_manager import restart_and_verify_remote_control

    try:
        body = await request.json()
    except (ValueError, TypeError):
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    if not isinstance(body, dict):
        return JSONResponse({"ok": False, "error": "invalid_payload"}, status_code=400)
    pref = str(body.get("preferred_account") or body.get("account") or body.get("email") or "").strip()
    mode = str(body.get("pin_mode") or ("auto_return" if pref else "off")).strip().lower()
    switch_now = bool(body.get("switch_now", bool(pref)))
    try:
        policy = await asyncio.to_thread(save_account_policy, pref, mode)
    except ValueError as exc:
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=400)
    payload: dict[str, Any] = {"ok": True, "policy": policy}
    if switch_now and pref:
        sw = await asyncio.to_thread(switch_active_account, pref)
        payload["switch"] = sw
        if sw.get("ok"):
            record_local_switch((_LAST_QUOTAS or {}).get("active_account"), pref, "pin_switch", "switched")
            acp = request.app.state.acp_client
            if getattr(acp, "connected", False):
                await acp.restart()
            rc = await asyncio.to_thread(
                restart_and_verify_remote_control, _get_remote_name(), stop_first=True, expected_email=pref
            )
            payload["remote_control"] = rc
            payload["ok"] = bool(rc.get("ok"))
        else:
            payload["ok"] = False
    return JSONResponse(payload, status_code=200 if payload["ok"] else 500)


@router.post("/api/accounts/rotate")
async def api_rotate_account(request: Request) -> JSONResponse:
    global _LAST_QUOTAS
    try:
        body = await request.json()
    except (ValueError, TypeError):
        body = {}
    force = bool(body.get("force", False)) if isinstance(body, dict) else False
    res = await asyncio.to_thread(rotate_active_account, force=force)
    if res.get("ok"):
        acp = request.app.state.acp_client
        if getattr(acp, "connected", False):
            await acp.restart()
        await asyncio.to_thread(_restart_remote_control_with_name, _get_remote_name(), True)
        data = await asyncio.to_thread(get_cached_accounts_snapshot)
        _LAST_QUOTAS = data
        _schedule_quota_refresh()
        broadcast = getattr(request.app.state, "broadcast", None)
        if callable(broadcast):
            await broadcast({"type": "accounts_quota", "data": data})
        audit = getattr(request.app.state, "audit_log", None)
        if audit is not None:
            audit.record("account_rotate", "ok", {"account": res.get("active_account")})
    return JSONResponse(res, status_code=200 if res.get("ok") else 400)


@router.post("/api/accounts/alias")
async def api_set_account_alias(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except (ValueError, TypeError):
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    if not isinstance(body, dict):
        return JSONResponse({"ok": False, "error": "invalid_payload"}, status_code=400)
    query = str(body.get("query") or body.get("account") or body.get("email") or "").strip()
    alias = body.get("alias")
    if not query:
        return JSONResponse({"ok": False, "error": "missing_query"}, status_code=400)
    try:
        import agy_auth_client

        if not agy_auth_client.is_available():
            return JSONResponse({"ok": False, "error": "agy_auth_not_found"}, status_code=503)
        if alias is None or str(alias).strip() == "":
            res = await asyncio.to_thread(agy_auth_client.clear_alias, query)
        else:
            res = await asyncio.to_thread(agy_auth_client.set_alias, query, str(alias).strip())
        return JSONResponse({"ok": True, **res})
    except Exception as exc:
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=400)


@router.post("/api/accounts/clean")
async def api_clean_accounts(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except (ValueError, TypeError):
        body = {}
    dry_run = bool(body.get("dry_run", False)) if isinstance(body, dict) else False
    try:
        import agy_auth_client

        if not agy_auth_client.is_available():
            return JSONResponse({"ok": False, "error": "agy_auth_not_found"}, status_code=503)
        res = await asyncio.to_thread(agy_auth_client.clean, dry_run=dry_run)
        return JSONResponse({"ok": True, **res})
    except Exception as exc:
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=400)


@router.post("/api/accounts/export")
async def api_export_accounts(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except (ValueError, TypeError):
        body = {}
    queries = body.get("queries") if isinstance(body, dict) and isinstance(body.get("queries"), list) else None
    export_dir = (
        Path(str(body.get("dir") or "/data/agy-auth/exports"))
        if isinstance(body, dict)
        else Path("/data/agy-auth/exports")
    )
    try:
        import agy_auth_client

        if not agy_auth_client.is_available():
            return JSONResponse({"ok": False, "error": "agy_auth_not_found"}, status_code=503)
        res = await asyncio.to_thread(
            agy_auth_client.export_accounts,
            export_dir,
            [str(q) for q in queries] if queries else None,
        )
        return JSONResponse({"ok": True, "warning": "Exported credentials are plaintext; delete after use.", **res})
    except Exception as exc:
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=400)


@router.post("/accounts/logout")
@router.post("/api/accounts/logout")
async def api_logout_account(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except (ValueError, TypeError):
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    email = (
        str((body or {}).get("account") or (body or {}).get("email") or "").strip() if isinstance(body, dict) else ""
    )
    res = await asyncio.to_thread(logout_active_account, email)
    if res.get("ok"):
        data = await asyncio.to_thread(probe_all_accounts_quota)
        broadcast = getattr(request.app.state, "broadcast", None)
        if callable(broadcast):
            await broadcast({"type": "accounts_quota", "data": data})
        audit = getattr(request.app.state, "audit_log", None)
        if audit is not None:
            audit.record("account_logout", "ok", {"account": email or "active"})
    return JSONResponse(res, status_code=200 if res.get("ok") else 400)


@router.get("/api/accounts/family-groups")
async def api_get_family_groups() -> dict[str, Any]:
    return {"ok": True, **await asyncio.to_thread(load_family_config)}


@router.post("/api/accounts/family-groups")
async def api_set_family_groups(request: Request) -> dict[str, Any]:
    body = await request.json()
    groups = body.get("groups") if isinstance(body, dict) and isinstance(body.get("groups"), dict) else {}
    unlinked = body.get("unlinked") if isinstance(body, dict) and isinstance(body.get("unlinked"), list) else []
    saved = await asyncio.to_thread(save_family_config, groups, unlinked)
    return {"ok": True, **saved}


@router.post("/accounts/login")
@router.post("/api/accounts/login")
async def api_login_account(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        body = {}
    mgr: LoginManager = request.app.state.login_manager
    broadcast = request.app.state.broadcast
    action = str((body or {}).get("action") or "start")
    if action == "status":
        return JSONResponse({"ok": True, **mgr.snapshot()})
    if action == "cancel":
        await mgr.cancel(broadcast)
        return JSONResponse({"ok": True, **mgr.snapshot()})
    payload = body if isinstance(body, dict) else {}
    alias = str(payload.get("alias") or "").strip() or None
    gcp = bool(payload.get("gcp", False))
    project = str(payload.get("project") or payload.get("gcp_project") or "").strip() or None
    region = str(payload.get("region") or payload.get("gcp_region") or "").strip() or None
    res = await mgr.start(broadcast, alias=alias, gcp=gcp, project=project, region=region)
    return JSONResponse({"ok": res.get("status") != "error", **res})


@router.post("/accounts/login/code")
@router.post("/api/accounts/login/code")
async def api_login_account_code(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        body = {}
    code = str((body or {}).get("code") or "").strip()
    mgr: LoginManager = request.app.state.login_manager
    broadcast = request.app.state.broadcast
    acp = request.app.state.acp_client

    async def _on_login_success() -> None:
        from quota_service import sync_current_oauth_to_accounts

        await asyncio.to_thread(sync_current_oauth_to_accounts)
        if getattr(acp, "connected", False):
            await acp.restart()
        data = await asyncio.to_thread(probe_all_accounts_quota, force=True)
        await broadcast({"type": "accounts_quota", "data": data})

    res = await mgr.submit_code(code, broadcast, on_success=_on_login_success)
    return JSONResponse({"ok": res.get("status") != "error", **res})


@router.get("/api/capabilities")
async def capabilities() -> dict[str, Any]:
    return await build_capabilities_snapshot()


@router.post("/resume")
async def api_resume(request: Request) -> dict[str, Any]:
    body = await request.json()
    conv_id = str((body or {}).get("conversation_id") or (body or {}).get("session_id") or "").strip() or None
    prompt = str((body or {}).get("prompt") or "").strip() or None
    return await asyncio.to_thread(
        resume_conversation, conv_id=conv_id, prompt=prompt, trigger="api", cli_data_dir=CLI_DATA_DIR
    )


@router.post("/config/auto-resume")
async def api_auto_resume(request: Request) -> dict[str, Any]:
    body = await request.json()
    enabled = bool((body or {}).get("enabled", True))
    res = await asyncio.to_thread(set_auto_resume_enabled, enabled)
    return {"ok": True, "auto_resume": bool(res)}


@router.post("/api/recovery/action")
async def api_recovery_action(request: Request) -> JSONResponse:
    """Handle manual escalation actions (resume | switch | cancel) from HA/Telegram."""
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    eng = getattr(request.app.state, "recovery_engine", None)
    if eng is None:
        return JSONResponse({"ok": False, "error": "recovery_engine_unavailable"}, status_code=503)
    session_id = str((body or {}).get("session_id") or "active").strip()
    action = str((body or {}).get("action") or "").strip().lower()
    res = eng.handle_manual_action(session_id, action)
    if not res.get("ok"):
        return JSONResponse(res, status_code=400)
    if action in ("resume", "switch"):
        from cluster_sync import select_best_account

        acp = request.app.state.acp_client
        snap = await asyncio.to_thread(get_cached_accounts_snapshot)

        def _do_switch() -> dict[str, Any]:
            sel = select_best_account(
                list(snap.get("accounts") or []),
                dict(snap.get("account_quotas") or {}),
                snap.get("active_account"),
            )
            tgt = sel.get("recommended")
            return switch_active_account(str(tgt)) if tgt else {"ok": False, "error": "no_candidate"}

        run_res = await eng.execute_acp_resume(
            acp,
            session_id,
            needs_switch=(action == "switch"),
            switch_fn=_do_switch if action == "switch" else None,
            quota_snapshot=snap if action == "switch" else None,
            cli_data_dir=CLI_DATA_DIR,
        )
        res["execution"] = run_res
    return JSONResponse(res)


@router.post("/config/vector-sync")
async def api_vector_sync(request: Request) -> dict[str, Any]:
    body = await request.json()
    enabled = bool((body or {}).get("enabled", False))
    os.environ["AGY_VECTOR_SYNC_ENABLED"] = "true" if enabled else "false"
    status_info = await asyncio.to_thread(_collect_vector_memory_status)
    return {"ok": True, "vector_sync_enabled": enabled, "vector_memory": status_info}


@router.post("/api/vector/backfill")
async def api_vector_backfill(request: Request) -> JSONResponse:
    import subprocess

    try:
        body = await request.json()
    except Exception:
        body = {}
    dry_run = bool((body or {}).get("dry_run", False))
    if not dry_run and os.environ.get("AGY_VECTOR_SYNC_ENABLED", "false").strip().lower() not in {
        "1",
        "true",
        "yes",
        "on",
    }:
        return JSONResponse({"ok": False, "error": "vector_sync_disabled"}, status_code=400)
    cmd = ["agy-vector-sync", "--backfill"]
    if dry_run:
        cmd.append("--dry-run")
    proc = await asyncio.to_thread(
        subprocess.run,
        cmd,
        capture_output=True,
        text=True,
        timeout=120,
        check=False,
    )
    import json

    try:
        payload = json.loads(proc.stdout) if proc.stdout.strip() else {"ok": proc.returncode == 0}
    except ValueError:
        payload = {"ok": proc.returncode == 0, "stdout": proc.stdout[:500], "stderr": proc.stderr[:500]}
    return JSONResponse(payload, status_code=200 if proc.returncode == 0 else 500)


@router.post("/api/generate")
async def api_generate(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    payload_in = body if isinstance(body, dict) else {}
    prompt = str(payload_in.get("prompt") or "").strip()
    if not prompt:
        return JSONResponse({"ok": False, "error": "missing_prompt"}, status_code=400)
    backend = str(payload_in.get("backend") or "auto").lower()
    sdk = request.app.state.sdk_runner
    if backend == "sdk" or (
        backend == "auto" and sdk.is_available() and not getattr(request.app.state.acp_client, "connected", False)
    ):
        res = await sdk.run_prompt(
            prompt,
            cwd=payload_in.get("cwd"),
            model=payload_in.get("model"),
        )
        return JSONResponse(res, status_code=200 if res.get("ok") else 500)
    code, payload = await asyncio.to_thread(run_generate, payload_in, CLI_DATA_DIR)
    return JSONResponse(payload, status_code=code)


@router.post("/api/cleanup-orphans")
async def api_cleanup_orphans() -> dict[str, Any]:
    return await asyncio.to_thread(prune_orphaned_summaries, CLI_DATA_DIR)


@router.post("/update")
@router.post("/update-cli")
@router.post("/api/update-cli")
async def api_update_cli(request: Request) -> JSONResponse:
    res = await asyncio.to_thread(install_latest_cli)
    audit = getattr(request.app.state, "audit_log", None)
    if res.get("ok"):
        res["cli_version"] = res.get("version")
        if audit is not None:
            audit.record("cli_update", "ok", {"version": res.get("version")})
    else:
        logger.warning("CLI update failed: %s", res.get("error") or "unknown error")
        if audit is not None:
            audit.record("cli_update", "error", {"error": str(res.get("error") or "unknown")})
    return JSONResponse(res, status_code=200 if res.get("ok") else 500)


@router.get("/os-updates")
@router.get("/api/os-updates")
async def api_get_os_updates() -> dict[str, Any]:
    return {"ok": True, **await asyncio.to_thread(load_cached_os_updates)}


@router.post("/os-updates/check")
@router.post("/api/os-updates/check")
async def api_check_os_updates(request: Request) -> JSONResponse:
    res = await asyncio.to_thread(check_os_updates, force=True)
    broadcast = getattr(request.app.state, "broadcast", None)
    if callable(broadcast):
        await broadcast({"type": "os_updates", "data": res})
    audit = getattr(request.app.state, "audit_log", None)
    if audit is not None:
        audit.record("os_updates_check", "ok", {"pending_count": res.get("pending_count", 0)})
    return JSONResponse({"ok": True, **res})


@router.post("/os-updates/install")
@router.post("/api/os-updates/install")
async def api_install_os_updates(request: Request) -> JSONResponse:
    res = await asyncio.to_thread(install_os_updates)
    broadcast = getattr(request.app.state, "broadcast", None)
    if callable(broadcast):
        await broadcast({"type": "os_updates", "data": res})
    audit = getattr(request.app.state, "audit_log", None)
    if audit is not None:
        audit.record(
            "os_updates_install", "ok" if res.get("ok") else "error", {"last_install": res.get("last_install")}
        )
    return JSONResponse(res, status_code=200 if res.get("ok") else 500)


def _get_remote_name() -> str:
    try:
        from ha_addon_base.node_naming import resolve_remote_name

        return resolve_remote_name()
    except ImportError:
        return os.environ.get("AGY_REMOTE_NAME") or os.environ.get("AGY_NODE") or platform.node()


def _restart_remote_control_with_name(name: str, stop_first: bool = False) -> bool:
    from remote_control_manager import restart_and_verify_remote_control

    res = restart_and_verify_remote_control(name, stop_first=stop_first)
    return bool(res.get("ok"))


@router.post("/api/node/rename")
async def api_rename_node(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    new_name = " ".join(str((body or {}).get("remote_name") or (body or {}).get("name") or "").strip().split())
    if not new_name:
        return JSONResponse({"ok": False, "error": "missing_remote_name"}, status_code=400)
    try:
        from ha_addon_base.node_naming import persist_remote_name

        persist_remote_name(new_name, CLI_DATA_DIR / "remote_name")
    except ImportError:
        target = CLI_DATA_DIR / "remote_name"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(new_name + "\n", encoding="utf-8")
    os.environ["AGY_REMOTE_NAME"] = new_name
    restarted = await asyncio.to_thread(_restart_remote_control_with_name, new_name, True)
    return JSONResponse({"ok": True, "remote_name": new_name, "remote_control_restarted": restarted})


@router.post("/restart")
@router.post("/api/restart")
async def api_restart(request: Request) -> dict[str, Any]:
    acp = request.app.state.acp_client
    await acp.stop()
    return {"ok": True, "action": "restart"}
