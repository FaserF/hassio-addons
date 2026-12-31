"""Periodic ToS log watching and due ToS ban re-check hooks for main_lifespan."""

from __future__ import annotations

import asyncio
import logging
import os
from collections.abc import Awaitable, Callable
from pathlib import Path
from typing import Any

from cluster_sync import select_best_account
from quota_service import get_cached_accounts_snapshot, recheck_account_tos, switch_active_account
from remote_control_manager import restart_and_verify_remote_control
from routers.status import _get_remote_name, record_local_switch
from tos_log_watcher import find_due_tos_recheck

logger = logging.getLogger("antigravity.api")


async def run_tos_log_watch_tick(
    *,
    tos_watcher: Any,
    recovery_engine: Any,
    audit_log: Any,
    acp_client: Any,
    cli_data_dir: Path,
    broadcast: Callable[[dict[str, Any]], Awaitable[None]],
) -> None:
    """Poll cli-*.log for new ToS violations, escalate, and auto-switch if active account is banned."""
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
            "tos_ban_detected",
            "warn",
            {"email": banned_em, "cascade_id": cascade_id, "reason": reason_txt, "appeal_url": ev.get("appeal_url")},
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
                            acp_client, cascade_id, needs_switch=False, cli_data_dir=cli_data_dir
                        )


async def run_due_tos_recheck_tick(
    broadcast: Callable[[dict[str, Any]], Awaitable[None]],
) -> dict[str, Any] | None:
    """Re-check at most one overdue banned account per tick (zero API calls when none due)."""
    if os.environ.get("AGY_TOS_RECHECK_ENABLED", "true").strip().lower() in {"0", "false", "no", "off"}:
        return None
    due_em = await asyncio.to_thread(find_due_tos_recheck)
    if not due_em:
        return None
    rc_res = await asyncio.to_thread(recheck_account_tos, due_em, manual_unban=False)
    if rc_res.get("recovered"):
        await broadcast({"type": "tos_recovered", "email": due_em, "data": rc_res})
        await broadcast({"type": "accounts_quota", "data": await asyncio.to_thread(get_cached_accounts_snapshot)})
    else:
        await broadcast({"type": "tos_alert", "email": due_em, "data": rc_res})
    return rc_res
