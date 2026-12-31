"""Unified status, quota, account rotation, cluster sync, and generation routes."""

from __future__ import annotations

import asyncio
import logging
import os
import platform
import time
from typing import Any

from agy_watchdog import get_resume_state, inspect_unfinished_tasks
from cli_capabilities import build_capabilities_snapshot
from cli_history import count_active_cli_runs
from cli_updater import get_cached_cli_version, get_cli_version
from cluster_sync import get_cluster_summary
from config import CLI_DATA_DIR
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from hardware_probe import collect_hardware_metrics
from os_updater import (
    check_os_updates,
    get_cached_os_updates_summary,
    install_os_updates,
    load_cached_os_updates,
)
from quota_service import (
    get_cached_accounts_snapshot,
    probe_all_accounts_quota,
)

from routers.status_accounts import router as _accounts_router
from routers.status_ops import router as _ops_router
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
    except (OSError, ValueError, subprocess.TimeoutExpired) as exc:
        logger.debug("Optional hardware/quotanap probe skipped: %s", exc)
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
        "terminal_port": 7681,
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

    local_node = str(os.environ.get("AGY_NODE") or os.environ.get("HOSTNAME") or "").strip().lower()
    events = list_account_events(limit=25)

    def _is_local_ev(ev: dict[str, Any]) -> bool:
        ev_node = str(ev.get("node_id") or "").strip().lower()
        return not local_node or not ev_node or ev_node == local_node

    last_switch = next(
        (e for e in events if e.get("event_type") == "account_switch" and _is_local_ev(e)),
        None,
    )
    last_auth = next(
        (e for e in events if e.get("event_type") == "auth_issue" and _is_local_ev(e)),
        None,
    )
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
            except agy_auth_client.AgyAuthError as exc:
                logger.debug("agy_auth status probe skipped: %s", exc)
        return info
    except Exception:
        return {"available": False}


@router.get("/status")
@router.get("/api/status")
async def status(request: Request) -> dict[str, Any]:
    return await _collect_status_payload(request)


router.include_router(_accounts_router)
router.include_router(_ops_router)


@router.get("/api/capabilities")
async def capabilities() -> dict[str, Any]:
    return await build_capabilities_snapshot()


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
