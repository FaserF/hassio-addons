"""MCP tool definitions for the Antigravity Headless add-on (/api/mcp)."""

from __future__ import annotations

import asyncio
import os
import platform
import time
from datetime import UTC, datetime
from typing import Any

from agy_watchdog import inspect_unfinished_tasks, resume_conversation
from cluster_sync import get_cluster_snapshot, get_cluster_summary, sync_accounts_from_peers, sync_with_peers
from config import ACCOUNTS_DIR, CLI_DATA_DIR, PORT
from quota_service import (
    _iso_to_epoch,
    get_cached_accounts_snapshot,
    list_accounts,
    probe_all_accounts_quota,
    rank_accounts,
    switch_active_account,
)
from routers.status import (
    _get_remote_name,
    _restart_remote_control_with_name,
    get_auto_switch_diagnostics,
    record_local_switch,
)

try:
    from faserf_addon_sdk.mcp_core import McpServerCore  # type: ignore[import-not-found]
except ImportError:
    from mcp_core import McpServerCore


def _minutes_until(iso_or_epoch: Any, now_ts: float) -> float | None:
    ts = _iso_to_epoch(iso_or_epoch)
    if ts is None:
        return None
    diff = (ts - now_ts) / 60.0
    return round(max(0.0, diff), 1)


def _enrich_account_quotas(snapshot: dict[str, Any]) -> dict[str, Any]:
    now_ts = time.time()
    now_iso = datetime.fromtimestamp(now_ts, UTC).isoformat().replace("+00:00", "Z")
    raw_quotas = dict(snapshot.get("account_quotas") or {})
    ranked = rank_accounts(raw_quotas) if raw_quotas else []
    enriched: list[dict[str, Any]] = []
    for em in ranked or list(snapshot.get("accounts") or []):
        info = dict(raw_quotas.get(em) or {})
        g5 = info.get("gemini_rem")
        gw = info.get("gemini_weekly_rem")
        exhausted = bool(info.get("quota_exhausted")) or str(info.get("status") or "").lower() == "quota_exhausted"
        reset_5h = info.get("gemini_reset")
        reset_wk = info.get("gemini_weekly_reset")
        avail = info.get("available_at") or (reset_wk if exhausted else None) or (reset_5h if exhausted else None)
        enriched.append(
            {
                "email": em,
                "active": em == snapshot.get("active_account"),
                "status": info.get("status") or "unknown",
                "tier": info.get("tier"),
                "family_group": info.get("family_group"),
                "tos_healthy": info.get("tos_healthy", True),
                "quota_exhausted": exhausted,
                "gemini_5h_remaining_pct": round(float(g5) * 100.0, 1) if isinstance(g5, (int, float)) else None,
                "gemini_weekly_remaining_pct": round(float(gw) * 100.0, 1) if isinstance(gw, (int, float)) else None,
                "reset_5h_iso": reset_5h,
                "reset_5h_minutes": _minutes_until(reset_5h, now_ts),
                "reset_weekly_iso": reset_wk,
                "reset_weekly_minutes": _minutes_until(reset_wk, now_ts),
                "ready_at_iso": avail if exhausted else now_iso,
                "ready_in_minutes": _minutes_until(avail, now_ts) if exhausted else 0.0,
            }
        )
    next_ready = None
    exhausted_etas = [a for a in enriched if a["quota_exhausted"] and a["ready_at_iso"]]
    if exhausted_etas:
        exhausted_etas.sort(key=lambda a: a["ready_in_minutes"] if a["ready_in_minutes"] is not None else float("inf"))
        next_ready = {
            "email": exhausted_etas[0]["email"],
            "ready_at_iso": exhausted_etas[0]["ready_at_iso"],
            "ready_in_minutes": exhausted_etas[0]["ready_in_minutes"],
        }
    return {
        "node": os.environ.get("AGY_NODE", platform.node()),
        "checked_at": now_iso,
        "active_account": snapshot.get("active_account"),
        "recommended_account": ranked[0] if ranked else snapshot.get("active_account"),
        "next_account_ready": next_ready,
        "accounts": enriched,
        "ranked_order": ranked,
    }


def build_agy_addon_mcp_core(app_state_getter: Any) -> McpServerCore:
    """Create and populate the McpServerCore for the Antigravity Headless add-on."""
    core = McpServerCore(
        server_name="antigravity-headless",
        server_version=os.environ.get("APP_VERSION", "1.5.0"),
        instructions=(
            "Antigravity Headless node MCP server: inspect health, multi-account quotas with exact "
            "reset/ready ETAs, switch accounts, sync cluster peers, manage sessions, Scrum tasks, and QuotaNap."
        ),
    )

    @core.tool(
        "agy_get_health_status",
        "Get node health, ACP/SDK status, running state, active session, version, and CLI info.",
        read_only=True,
        category="status",
    )
    async def _health(_args: dict[str, Any]) -> dict[str, Any]:
        st = app_state_getter()
        acp = getattr(st, "acp_client", None)
        sdk = getattr(st, "sdk_runner", None)
        snap = await asyncio.to_thread(get_cached_accounts_snapshot)
        return {
            "ok": True,
            "node": os.environ.get("AGY_NODE", platform.node()),
            "port": PORT,
            "version": os.environ.get("APP_VERSION", "1.5.0"),
            "running": bool(getattr(acp, "is_running", False)) if acp else False,
            "acp_connected": bool(getattr(acp, "connected", False)) if acp else False,
            "active_session_id": getattr(acp, "active_session_id", None) if acp else None,
            "sdk_available": bool(sdk.is_available()) if sdk else False,
            "active_account": snap.get("active_account"),
            "quota_exhausted": bool(snap.get("quota_exhausted")),
            "tos_healthy": bool(snap.get("tos_healthy", True)),
        }

    @core.tool(
        "agy_get_quota_status",
        "Get all accounts with 5h/weekly remaining percentages, reset/ready ETA timestamps, countdown minutes, and ranking.",
        read_only=True,
        category="quota",
    )
    async def _quota_status(_args: dict[str, Any]) -> dict[str, Any]:
        snap = await asyncio.to_thread(get_cached_accounts_snapshot)
        return _enrich_account_quotas(snap)

    @core.tool(
        "agy_probe_quota",
        "Force a live quota probe across all configured Google accounts and return updated ETAs.",
        {"type": "object", "properties": {"force": {"type": "boolean", "default": True}}},
        read_only=False,
        category="quota",
    )
    async def _probe_quota(args: dict[str, Any]) -> dict[str, Any]:
        force = bool(args.get("force", True))
        snap = await asyncio.to_thread(probe_all_accounts_quota, force=force)
        return _enrich_account_quotas(snap)

    @core.tool(
        "agy_list_accounts",
        "List configured Google accounts, active account, and known cluster peers.",
        read_only=True,
        category="accounts",
    )
    async def _list_accounts(_args: dict[str, Any]) -> dict[str, Any]:
        snap = await asyncio.to_thread(get_cached_accounts_snapshot)
        accounts = await asyncio.to_thread(list_accounts)
        cluster = await asyncio.to_thread(get_cluster_summary)
        return {
            "active_account": snap.get("active_account"),
            "accounts": accounts,
            "cluster_summary": cluster,
        }

    @core.tool(
        "agy_switch_account",
        "Switch the active Antigravity Google account on this node and restart ACP if connected.",
        {
            "type": "object",
            "properties": {"email": {"type": "string", "description": "Target account email address"}},
            "required": ["email"],
        },
        read_only=False,
        category="accounts",
    )
    async def _switch_account(args: dict[str, Any]) -> dict[str, Any]:
        email = str(args.get("email") or "").strip()
        if not email:
            return {"ok": False, "error": "missing_email"}
        prev = (await asyncio.to_thread(get_cached_accounts_snapshot)).get("active_account")
        res = await asyncio.to_thread(switch_active_account, email)
        if res.get("ok"):
            record_local_switch(prev, email, "mcp_switch", "switched")
            acp = getattr(app_state_getter(), "acp_client", None)
            if acp is not None and getattr(acp, "connected", False):
                await acp.restart()
            await asyncio.to_thread(_restart_remote_control_with_name, _get_remote_name(), True)
        return res

    @core.tool(
        "agy_cluster_sync_accounts",
        "Synchronize account state and OAuth files with configured cluster peers.",
        read_only=False,
        category="cluster",
    )
    async def _cluster_sync(_args: dict[str, Any]) -> dict[str, Any]:
        snap = await asyncio.to_thread(get_cached_accounts_snapshot)
        st = app_state_getter()
        acp = getattr(st, "acp_client", None)
        payload = {
            "node": os.environ.get("AGY_NODE", "standalone"),
            "port": PORT,
            **snap,
            "busy": bool(getattr(acp, "is_running", False)) if acp else False,
        }
        peers_res = await asyncio.to_thread(sync_with_peers, payload)
        imported = await asyncio.to_thread(sync_accounts_from_peers, ACCOUNTS_DIR)
        return {
            "ok": True,
            "peers_sync": peers_res,
            "accounts_imported": imported,
            "cluster": await asyncio.to_thread(get_cluster_snapshot),
        }

    @core.tool(
        "agy_get_auto_switch_diagnostics",
        "Return local auto-switch diagnostics, cooldown ages, and last switch decision.",
        read_only=True,
        category="accounts",
    )
    async def _auto_switch_diag(_args: dict[str, Any]) -> dict[str, Any]:
        return get_auto_switch_diagnostics()

    @core.tool(
        "agy_list_sessions",
        "Inspect active ACP session and unfinished/interrupted local Antigravity conversations.",
        read_only=True,
        category="sessions",
    )
    async def _list_sessions(_args: dict[str, Any]) -> dict[str, Any]:
        acp = getattr(app_state_getter(), "acp_client", None)
        unfinished = await asyncio.to_thread(inspect_unfinished_tasks, CLI_DATA_DIR)
        return {
            "active_session_id": getattr(acp, "active_session_id", None) if acp else None,
            "is_running": bool(getattr(acp, "is_running", False)) if acp else False,
            "unfinished": unfinished,
        }

    @core.tool(
        "agy_resume_task",
        "Resume an interrupted or unfinished Antigravity conversation by optional conversation_id.",
        {
            "type": "object",
            "properties": {
                "conversation_id": {"type": "string"},
                "prompt": {"type": "string"},
            },
        },
        read_only=False,
        category="sessions",
    )
    async def _resume_task(args: dict[str, Any]) -> dict[str, Any]:
        cid = args.get("conversation_id")
        prompt = args.get("prompt")
        return await asyncio.to_thread(
            resume_conversation, conv_id=cid, prompt=prompt, trigger="mcp", cli_data_dir=CLI_DATA_DIR
        )

    @core.tool(
        "agy_run_prompt",
        "Dispatch a prompt to the local Antigravity agent via SDK or ACP.",
        {
            "type": "object",
            "properties": {
                "prompt": {"type": "string"},
                "cwd": {"type": "string"},
            },
            "required": ["prompt"],
        },
        read_only=False,
        category="sessions",
    )
    async def _run_prompt(args: dict[str, Any]) -> dict[str, Any]:
        prompt = str(args.get("prompt") or "").strip()
        if not prompt:
            return {"ok": False, "error": "empty_prompt"}
        st = app_state_getter()
        acp = getattr(st, "acp_client", None)
        sdk = getattr(st, "sdk_runner", None)
        cwd = str(args.get("cwd") or getattr(acp, "cwd", "/homeassistant"))
        if sdk is not None and sdk.is_available() and (acp is None or not acp.connected):
            return await sdk.run_prompt(prompt, cwd=cwd)
        if acp is None:
            return {"ok": False, "error": "acp_not_available"}
        await acp.ensure_connected()
        await acp.new_session()
        await acp.send_prompt(prompt)
        return {"ok": True, "session_id": acp.active_session_id}

    @core.tool(
        "agy_list_scrum_tasks",
        "List Scrum board tasks and orchestrator state.",
        read_only=True,
        category="scrum",
    )
    async def _list_scrum(_args: dict[str, Any]) -> dict[str, Any]:
        store = getattr(app_state_getter(), "scrum_store", None)
        if store is None:
            return {"ok": False, "tasks": []}
        return {"ok": True, "tasks": store.list_tasks()}

    @core.tool(
        "agy_scrum_action",
        "Upsert, delete, or tick a Scrum task (action: upsert|delete|tick).",
        {
            "type": "object",
            "properties": {
                "action": {"type": "string", "enum": ["upsert", "delete", "tick"]},
                "task_id": {"type": "string"},
                "task": {"type": "object"},
            },
            "required": ["action"],
        },
        read_only=False,
        category="scrum",
    )
    async def _scrum_action(args: dict[str, Any]) -> dict[str, Any]:
        st = app_state_getter()
        store = getattr(st, "scrum_store", None)
        orch = getattr(st, "scrum_orchestrator", None)
        if store is None:
            return {"ok": False, "error": "scrum_store_unavailable"}
        action = str(args.get("action") or "")
        if action == "upsert":
            task = store.upsert_task(dict(args.get("task") or {}))
            if orch is not None:
                await orch.broadcast_state()
            return {"ok": True, "task": task}
        if action == "delete":
            tid = str(args.get("task_id") or "")
            deleted = store.delete_task(tid)
            if orch is not None:
                await orch.broadcast_state()
            return {"ok": deleted}
        if action == "tick" and orch is not None:
            await orch.tick()
            return {"ok": True}
        return {"ok": False, "error": f"unsupported_action:{action}"}

    @core.tool(
        "agy_get_quotanap_status",
        "Get QuotaNap traffic light, burn rates, circuit breakers, and active handoff state.",
        read_only=True,
        category="quotanap",
    )
    async def _quotanap_status(_args: dict[str, Any]) -> dict[str, Any]:
        engine = getattr(app_state_getter(), "quotanap_engine", None)
        if engine is None:
            return {"enabled": False, "traffic_light": "green"}
        return engine.to_status_dict()

    @core.tool(
        "agy_quotanap_control",
        "Trigger a QuotaNap checkpoint or resume handoff (action: checkpoint|poll).",
        {
            "type": "object",
            "properties": {
                "action": {"type": "string", "enum": ["checkpoint", "poll"]},
                "reason": {"type": "string"},
                "next_action": {"type": "string"},
            },
            "required": ["action"],
        },
        read_only=False,
        category="quotanap",
    )
    async def _quotanap_control(args: dict[str, Any]) -> dict[str, Any]:
        engine = getattr(app_state_getter(), "quotanap_engine", None)
        if engine is None:
            return {"ok": False, "error": "quotanap_unavailable"}
        action = str(args.get("action") or "")
        if action == "checkpoint":
            res = engine.trigger_checkpoint(
                current_phase="mcp_checkpoint",
                next_action=str(args.get("next_action") or "Resume after quota reset"),
                reason=str(args.get("reason") or "mcp"),
            )
            return {"ok": True, **res, "status": engine.to_status_dict()}
        if action == "poll":
            quotas = await asyncio.to_thread(probe_all_accounts_quota, force=True)
            g5, gw = quotas.get("gemini_rem"), quotas.get("gemini_weekly_rem")
            engine.record_quota_sample(
                remaining_5h_pct=float(g5) * 100.0 if isinstance(g5, (int, float)) else None,
                remaining_weekly_pct=float(gw) * 100.0 if isinstance(gw, (int, float)) else None,
                account=str(quotas.get("active_account") or "") or None,
            )
            return {"ok": True, "status": engine.to_status_dict()}
        return {"ok": False, "error": f"unsupported_action:{action}"}

    from mcp_tools_fleet_ops import register_fleet_ops_mcp_tools
    from mcp_tools_scrum import register_scrum_mcp_tools

    register_scrum_mcp_tools(core, app_state_getter)
    register_fleet_ops_mcp_tools(core)
    return core
