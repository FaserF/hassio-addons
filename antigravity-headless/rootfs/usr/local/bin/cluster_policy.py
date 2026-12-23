"""Tier ranking and opt-in Primary Cluster Server selection policy."""

from __future__ import annotations

from typing import Any


def plan_tier_rank(plan_tier: Any = None, subscription: Any = None) -> int:
    """Rank account tiers: Free (0) < Plus (1) < Pro Trial (2) < Pro (3) < Ultra (4)."""
    raw = f"{plan_tier or ''} {subscription or ''}".strip().lower()
    if "ultra" in raw:
        return 4
    if "trial" in raw:
        return 2
    if "pro" in raw:
        return 3
    if "plus" in raw:
        return 1
    return 0


def apply_primary_policy(
    candidates: list[dict[str, Any]],
    *,
    node_id: str,
    primary_id: str,
    peer_list: list[dict[str, Any]],
    configured_peer_ids: list[str],
) -> tuple[dict[str, Any] | None, bool, bool, str]:
    """Select the recommended account honoring opt-in Primary Server priority."""
    is_primary = bool(primary_id and node_id.lower() == primary_id)
    primary_peer = next(
        (p for p in peer_list if str(p.get("node_id") or "").strip().lower() == primary_id),
        None,
    )
    primary_active = str(primary_peer.get("active_account") or "").strip().lower() if primary_peer else ""
    primary_online = bool(primary_peer) or any(pid.lower() == primary_id for pid in configured_peer_ids)
    reserved_for_primary = False

    if is_primary:
        pool = list(candidates)
        pool.sort(
            key=lambda c: (
                -c["tier_rank"],
                -c["gemini_5h_pct"],
                c["rank_tier"],
                c["weekly_reset_ts"],
                c["keep_cur"],
                c["account"].lower(),
            )
        )
    elif primary_id and len(candidates) == 1 and primary_online:
        pool, reserved_for_primary = [], True
    elif primary_id:
        pool = [c for c in candidates if c["account"].lower() != primary_active] or list(candidates)
        pool.sort(
            key=lambda c: (
                c["peer_collision"],
                c["tier_rank"],
                c["rank_tier"],
                c["weekly_reset_ts"],
                c["keep_cur"],
                c["account"].lower(),
            )
        )
    else:
        pool = list(candidates)
        pool.sort(
            key=lambda c: (
                c["peer_collision"],
                c["rank_tier"],
                c["weekly_reset_ts"],
                c["keep_cur"],
                c["account"].lower(),
            )
        )

    recommended = pool[0] if pool else None
    shared_last_survivor = bool(recommended and len(pool) == 1 and recommended["peer_collision"] > 0)
    if reserved_for_primary:
        decision_reason = "reserved_for_primary"
    elif is_primary and recommended:
        decision_reason = "primary_highest_tier"
    elif not recommended:
        decision_reason = "no_healthy_candidates"
    elif shared_last_survivor:
        decision_reason = "shared_last_survivor"
    else:
        decision_reason = "smart_spread" if recommended["peer_collision"] == 0 else "best_available_collision"
    return recommended, shared_last_survivor, reserved_for_primary, decision_reason
