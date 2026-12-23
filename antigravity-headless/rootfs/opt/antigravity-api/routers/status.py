"""Unified status, quota, account rotation, cluster sync, and generation routes."""

from __future__ import annotations

import asyncio
import logging
import os
import platform
import time
from typing import Any

from agy_generate_api import prune_orphaned_summaries, run_generate
from agy_quota_probe import load_family_config, save_family_config
from agy_watchdog import get_resume_state, inspect_unfinished_tasks, resume_conversation, set_auto_resume_enabled
from cli_capabilities import build_capabilities_snapshot
from cli_updater import get_cached_cli_version, get_cli_version, install_latest_cli
from cluster_sync import (
    get_cluster_snapshot,
    get_cluster_summary,
    import_accounts_map,
    record_peer_snapshot,
    save_peers,
    select_best_account,
    sync_accounts_from_peers,
    sync_with_peers,
)
from config import ACCOUNTS_DIR, CLI_DATA_DIR, PORT
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from login_manager import LoginManager
from quota_service import (
    export_accounts_map,
    get_cached_accounts_snapshot,
    logout_active_account,
    probe_all_accounts_quota,
    switch_active_account,
)

from routers.usage import collect_usage_summary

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


def record_local_switch(from_email: str | None, to_email: str, reason: str, decision: str) -> None:
    """Record outcome of a local or HA-triggered account switch for diagnostics."""
    _AUTO_SWITCH_STATE["last_switch_ts"] = time.time()
    _AUTO_SWITCH_STATE["last_switch_from"] = from_email
    _AUTO_SWITCH_STATE["last_switch_to"] = to_email
    _AUTO_SWITCH_STATE["last_switch_reason"] = reason
    _AUTO_SWITCH_STATE["last_decision"] = decision


def get_auto_switch_diagnostics() -> dict[str, Any]:
    """Return compact local auto-switch diagnostics for /api/status."""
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
    if str(request.headers.get("X-Agy-Coordinator") or "").lower() == "ha":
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
        usage = await asyncio.wait_for(collect_usage_summary(hc), timeout=3.0)
        if isinstance(usage, dict):
            _LAST_USAGE = usage
    except Exception as exc:
        logger.debug("collect_usage_summary timed out or failed: %s", exc)
        usage = _LAST_USAGE or {"available": False}

    cluster_summary = await asyncio.to_thread(get_cluster_summary)
    return {
        "ok": True,
        "status": "online",
        "running": bool(getattr(acp, "is_running", False)),
        "reachable": True,
        "node": os.environ.get("AGY_NODE", platform.node()),
        "remote_name": _get_remote_name(),
        "runtime": os.environ.get("AGY_RUNTIME", "antigravity-headless"),
        "arch": "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64",
        "version": os.environ.get("APP_VERSION", "2.0.0"),
        "cli_version": cli_ver,
        "uptime_seconds": int(time.time() - _START_TS),
        "acp_connected": bool(getattr(acp, "connected", False)),
        "acp_running": bool(getattr(acp, "is_running", False)),
        "active_session_id": getattr(acp, "active_session_id", None),
        "sdk": sdk.status(),
        **quotas,
        "unfinished_tasks_count": int(unfinished.get("unfinished_tasks_count") or 0)
        if isinstance(unfinished, dict)
        else 0,
        "unfinished_tasks": unfinished,
        "auto_resume": resume_state,
        "auto_switch_diagnostics": get_auto_switch_diagnostics(),
        "cluster_summary": cluster_summary,
        "usage": usage,
    }


@router.get("/health")
@router.get("/api/health")
async def health(request: Request) -> dict[str, Any]:
    acp = request.app.state.acp_client
    sdk = request.app.state.sdk_runner
    cli_ver = get_cached_cli_version()
    _schedule_cli_version_refresh()
    running = bool(getattr(acp, "is_running", False))
    return {
        "ok": True,
        "status": "healthy",
        "state": "running" if running else "idle",
        "running": running,
        "reachable": True,
        "node": os.environ.get("AGY_NODE", platform.node()),
        "remote_name": _get_remote_name(),
        "runtime": os.environ.get("AGY_RUNTIME", "antigravity-headless"),
        "arch": "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64",
        "version": os.environ.get("APP_VERSION", "2.0.0"),
        "cli_version": cli_ver,
        "port": 7681,
        "acp_connected": bool(getattr(acp, "connected", False)),
        "sdk_available": sdk.is_available(),
        "uptime_seconds": int(time.time() - _START_TS),
    }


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
    if str(request.headers.get("X-Agy-Coordinator") or "").lower() == "ha":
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
        record_local_switch(prev_email, email, "manual_or_ha_switch", "switched")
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
            audit.record("account_switch", "ok", {"account": email})
    return JSONResponse(res, status_code=200 if res.get("ok") else 400)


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
    res = await mgr.start(broadcast)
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


@router.get("/api/servers")
async def list_servers() -> dict[str, Any]:
    snap = await asyncio.to_thread(
        get_cluster_snapshot, {"node": os.environ.get("AGY_NODE", "standalone"), "port": PORT}
    )
    return {"ok": True, "servers": snap.get("peers", []), "self": snap.get("self")}


@router.get("/cluster/state")
@router.get("/api/cluster/state")
async def cluster_state() -> dict[str, Any]:
    return await asyncio.to_thread(
        get_cluster_snapshot, {"node": os.environ.get("AGY_NODE", "standalone"), "port": PORT}
    )


@router.post("/cluster/sync")
@router.post("/api/cluster/sync")
async def cluster_sync(request: Request) -> dict[str, Any]:
    try:
        body = await request.json()
    except Exception:
        body = None
    state = await asyncio.to_thread(get_cached_accounts_snapshot)
    if isinstance(body, dict) and body.get("node_id"):
        await asyncio.to_thread(record_peer_snapshot, body)
        return {"ok": True, "node_id": os.environ.get("AGY_NODE", "standalone"), "port": PORT, **state}
    res = await asyncio.to_thread(
        sync_with_peers, {"node": os.environ.get("AGY_NODE", "standalone"), "port": PORT, **state}
    )
    acc_res = await asyncio.to_thread(sync_accounts_from_peers, ACCOUNTS_DIR)
    return {"ok": True, "peers_result": res, "accounts_sync": acc_res}


@router.get("/cluster/select")
@router.post("/cluster/select")
async def cluster_select() -> dict[str, Any]:
    state = await asyncio.to_thread(get_cached_accounts_snapshot)
    return await asyncio.to_thread(
        select_best_account,
        list(state.get("accounts") or []),
        dict(state.get("account_quotas") or {}),
        state.get("active_account"),
    )


@router.post("/cluster/rebalance")
@router.post("/api/cluster/rebalance")
async def cluster_rebalance(request: Request) -> dict[str, Any]:
    global _LAST_QUOTAS
    state = await asyncio.to_thread(get_cached_accounts_snapshot)
    cur = state.get("active_account")
    selection = await asyncio.to_thread(
        select_best_account,
        list(state.get("accounts") or []),
        dict(state.get("account_quotas") or {}),
        cur,
    )
    target = selection.get("recommended")
    if not target or (cur and str(target).lower() == str(cur).lower()):
        return {"ok": True, "switched": False, "active_account": cur, **selection}
    sw = await asyncio.to_thread(switch_active_account, str(target))
    if sw.get("ok"):
        record_local_switch(cur, str(target), str(selection.get("decision_reason") or "rebalance"), "switched")
        acp = request.app.state.acp_client
        if getattr(acp, "connected", False):
            await acp.restart()
        await asyncio.to_thread(_restart_remote_control_with_name, _get_remote_name(), True)
        _LAST_QUOTAS = await asyncio.to_thread(get_cached_accounts_snapshot)
        broadcast = getattr(request.app.state, "broadcast", None)
        if callable(broadcast):
            await broadcast({"type": "accounts_quota", "data": _LAST_QUOTAS})
    return {
        "ok": bool(sw.get("ok")),
        "switched": bool(sw.get("ok")),
        "active_account": target if sw.get("ok") else cur,
        **selection,
    }


@router.post("/cluster/accounts-sync")
@router.get("/cluster/accounts-sync")
@router.post("/api/cluster/accounts-sync")
@router.get("/api/cluster/accounts-sync")
async def cluster_accounts_sync(request: Request) -> dict[str, Any]:
    if request.method == "POST":
        body = await request.json()
        if isinstance(body, dict) and "accounts" in body:
            imported = await asyncio.to_thread(import_accounts_map, ACCOUNTS_DIR, body["accounts"])
            return {"ok": True, "imported": imported}
        return await asyncio.to_thread(sync_accounts_from_peers, ACCOUNTS_DIR)
    accounts_map = await asyncio.to_thread(export_accounts_map)
    return {"ok": True, "accounts": accounts_map, "count": len(accounts_map)}


@router.post("/cluster/peers")
async def cluster_peers(request: Request) -> dict[str, Any]:
    body = await request.json()
    raw_peers = body.get("peers", []) if isinstance(body, dict) else []
    norm_peers = [
        {"url": p.strip()} if isinstance(p, str) and p.strip() else p for p in raw_peers if isinstance(p, (str, dict))
    ]
    saved = await asyncio.to_thread(save_peers, norm_peers)
    return {"ok": True, "peers": saved, "count": len(saved)}


@router.post("/cluster/integrations-sync")
@router.post("/api/cluster/integrations-sync")
async def cluster_integrations_sync(request: Request) -> dict[str, Any]:
    try:
        body = await request.json()
    except Exception:
        body = {}
    return {"ok": True, "synced": True, "received": bool(body)}


@router.post("/resume")
async def api_resume(request: Request) -> dict[str, Any]:
    body = await request.json()
    conv_id = str((body or {}).get("conversation_id") or (body or {}).get("session_id") or "").strip() or None
    prompt = str((body or {}).get("prompt") or "").strip() or None
    return await asyncio.to_thread(resume_conversation, conv_id=conv_id, prompt=prompt, trigger="api")


@router.post("/config/auto-resume")
async def api_auto_resume(request: Request) -> dict[str, Any]:
    body = await request.json()
    enabled = bool((body or {}).get("enabled", True))
    res = await asyncio.to_thread(set_auto_resume_enabled, enabled)
    return {"ok": True, "auto_resume": bool(res)}


@router.post("/api/generate")
async def api_generate(request: Request) -> dict[str, Any]:
    body = await request.json()
    prompt = str((body or {}).get("prompt") or "").strip()
    if not prompt:
        return {"ok": False, "error": "missing_prompt"}
    backend = str((body or {}).get("backend") or "auto").lower()
    sdk = request.app.state.sdk_runner
    if backend == "sdk" or (
        backend == "auto" and sdk.is_available() and not getattr(request.app.state.acp_client, "connected", False)
    ):
        return await sdk.run_prompt(
            prompt,
            cwd=(body or {}).get("cwd"),
            model=(body or {}).get("model"),
        )
    return await asyncio.to_thread(run_generate, body or {})


@router.post("/api/cleanup-orphans")
async def api_cleanup_orphans() -> dict[str, Any]:
    return await asyncio.to_thread(prune_orphaned_summaries)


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


def _get_remote_name() -> str:
    try:
        from ha_addon_base.node_naming import resolve_remote_name

        return resolve_remote_name()
    except ImportError:
        return os.environ.get("AGY_REMOTE_NAME") or os.environ.get("AGY_NODE") or platform.node()


def _restart_remote_control_with_name(name: str, stop_first: bool = False) -> bool:
    import shutil
    import subprocess

    agy_bin = shutil.which("agy") or shutil.which("agy-bin")
    if not agy_bin:
        return False
    try:
        if stop_first:
            subprocess.run(
                [agy_bin, "remote-control", "stop"],
                capture_output=True,
                text=True,
                timeout=10,
                check=False,
            )
        res = subprocess.run(
            [agy_bin, "remote-control", "start", "--name", name],
            capture_output=True,
            text=True,
            timeout=15,
            check=False,
        )
        if res.returncode == 0:
            tmux_bin = shutil.which("tmux")
            if tmux_bin:
                subprocess.run([tmux_bin, "kill-session", "-t", "agy"], capture_output=True, check=False)
        return res.returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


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
