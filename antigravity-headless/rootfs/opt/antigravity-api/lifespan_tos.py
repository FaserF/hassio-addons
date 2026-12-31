"""Periodic ToS log watching and due ToS ban re-check hooks for main_lifespan."""

from __future__ import annotations

import asyncio
import logging
import os
import time
from collections.abc import Awaitable, Callable
from pathlib import Path
from typing import Any

from agy_watchdog import is_auto_resume_enabled
from cluster_sync import select_best_account
from quota_service import get_cached_accounts_snapshot, probe_single_account, recheck_account_tos, switch_active_account
from remote_control_manager import restart_and_verify_remote_control
from routers.status import _get_remote_name, record_local_switch
from switch_resume import execute_switch_with_resume
from tos_log_watcher import find_due_tos_recheck, is_account_banned

logger = logging.getLogger("antigravity.api")
_LAST_NO_CANDIDATE_WARN_TS = 0.0


def _is_candidate_unhealthy(probed: dict[str, Any] | None) -> bool:
    if not isinstance(probed, dict):
        return False
    p5 = probed.get("gemini_rem")
    pw = probed.get("gemini_weekly_rem")
    return (
        probed.get("tos_healthy") is False
        or bool(probed.get("quota_exhausted"))
        or (isinstance(p5, (int, float)) and not isinstance(p5, bool) and float(p5) <= 0.05)
        or (isinstance(pw, (int, float)) and not isinstance(pw, bool) and float(pw) <= 0.02)
    )


async def maybe_failover_banned_active_account(
    *,
    active_email: str,
    recovery_engine: Any,
    audit_log: Any,
    acp_client: Any,
    cli_data_dir: Path,
    broadcast: Callable[[dict[str, Any]], Awaitable[None]],
    reason: str = "tos_ban_auto_switch",
    max_candidates: int = 3,
) -> dict[str, Any]:
    """Immediately fail over a ToS-banned active account, bypassing cooldown/pin/HA deferral."""
    global _LAST_NO_CANDIDATE_WARN_TS
    fresh = await asyncio.to_thread(get_cached_accounts_snapshot)
    accounts_list = list(fresh.get("accounts") or [])
    quotas_map = dict(fresh.get("account_quotas") or {})
    excluded_lower = {active_email.lower()}
    target: str | None = None
    for _attempt in range(max_candidates):
        filtered_accts = [a for a in accounts_list if str(a).strip().lower() not in excluded_lower]
        if not filtered_accts:
            break
        selection = await asyncio.to_thread(select_best_account, filtered_accts, quotas_map, active_email)
        cand = str(selection.get("recommended") or "").strip()
        if not cand or cand.lower() in excluded_lower:
            break
        probed = await asyncio.to_thread(probe_single_account, cand, force=True)
        if isinstance(probed, dict):
            quotas_map[cand] = probed
            if _is_candidate_unhealthy(probed):
                logger.info("ToS failover pre-probe rejected %s (unhealthy/exhausted); trying next", cand)
                excluded_lower.add(cand.lower())
                continue
        target = cand
        break

    if not target:
        now = time.monotonic()
        if _LAST_NO_CANDIDATE_WARN_TS == 0.0 or (now - _LAST_NO_CANDIDATE_WARN_TS) >= 60.0:
            _LAST_NO_CANDIDATE_WARN_TS = now
            logger.error("ToS failover found no healthy candidate for banned account %s", active_email)
            audit_log.record("tos_auto_switch_exhausted", "error", {"from": active_email, "reason": reason})
            decision = recovery_engine.evaluate(
                f"tos-exhausted:{active_email.lower()}",
                "auth_or_tos",
                summary=f"ToS ban on {active_email} with no healthy failover candidate available",
            )
            if decision.get("decision") == "escalate":
                await broadcast({"type": "recovery_escalation", "data": decision["escalation"]})
        return {"ok": False, "reason": "no_healthy_candidate"}

    sw, rc, resumed_ids = await execute_switch_with_resume(
        from_email=active_email,
        target_email=target,
        reason=reason,
        acp_client=acp_client,
        cli_data_dir=cli_data_dir,
        switch_fn=switch_active_account,
        restart_rc_fn=lambda em: restart_and_verify_remote_control(
            _get_remote_name(), stop_first=True, expected_email=em
        ),
        record_switch_fn=record_local_switch,
        auto_resume=await asyncio.to_thread(is_auto_resume_enabled),
        force=True,
    )
    if sw.get("ok") and not sw.get("skipped"):
        updated = await asyncio.to_thread(get_cached_accounts_snapshot)
        await broadcast({"type": "accounts_quota", "data": updated})
        audit_log.record(
            "tos_auto_switch",
            "ok" if rc.get("ok") else "warn",
            {
                "from": active_email,
                "to": target,
                "reason": reason,
                "rc_ok": bool(rc.get("ok")),
                "resumed_chats_count": len(resumed_ids),
                "failed_session_ids": list(sw.get("failed_session_ids") or []),
            },
        )
    return {"ok": bool(sw.get("ok")), "target": target, "rc_ok": bool(rc.get("ok")), "resumed_ids": resumed_ids}


async def run_tos_log_watch_tick(
    *,
    tos_watcher: Any,
    recovery_engine: Any,
    audit_log: Any,
    acp_client: Any,
    cli_data_dir: Path,
    broadcast: Callable[[dict[str, Any]], Awaitable[None]],
) -> None:
    """Poll cli-*.log for ToS violations and fail over immediately on log, probe, or cluster-sync bans."""
    snap = await asyncio.to_thread(get_cached_accounts_snapshot)
    active_em = str(snap.get("active_account") or "").strip() or None
    events = await asyncio.to_thread(tos_watcher.poll, active_email=active_em)
    active_hit = False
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
            active_hit = True

    if not active_em:
        return
    # Also catch bans originating from quota probes or cluster_sync merge_tos_bans (zero new log lines).
    active_banned = (
        active_hit
        or not snap.get("tos_healthy", True)
        or (await asyncio.to_thread(is_account_banned, active_em)) is not None
    )
    if active_banned:
        await maybe_failover_banned_active_account(
            active_email=active_em,
            recovery_engine=recovery_engine,
            audit_log=audit_log,
            acp_client=acp_client,
            cli_data_dir=cli_data_dir,
            broadcast=broadcast,
            reason="tos_ban_auto_switch",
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
