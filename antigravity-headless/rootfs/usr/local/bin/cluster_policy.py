"""Tier ranking and priority-smart Primary Cluster Server selection policy."""

from __future__ import annotations

import os
from datetime import datetime
from typing import Any

_BAD_TOKENS = frozenset({"expired_no_refresh", "corrupt", "missing"})


def parse_iso_epoch(val: Any) -> float | None:
    """Parse epoch seconds/ms or ISO-8601 string into UTC epoch seconds."""
    if val in (None, "", 0):
        return None
    if isinstance(val, (int, float)):
        f = float(val)
        return f / 1000.0 if f > 1e12 else f
    try:
        s = str(val).strip()
        return datetime.fromisoformat(s[:-1] + "+00:00" if s.endswith("Z") else s).timestamp()
    except ValueError:
        return None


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


def resolve_node_priority(node_priority: str | None = None, *, is_primary: bool = False) -> str:
    """Resolve effective node priority ('high' | 'normal') from explicit arg, env, or primary role."""
    explicit = str(node_priority or "").strip().lower()
    if explicit in {"high", "normal"}:
        return explicit
    env_val = os.environ.get("CLUSTER_NODE_PRIORITY", "").strip().lower()
    if env_val in {"high", "normal"}:
        return env_val
    return "high" if is_primary else "normal"


def _filter_eligible(candidates: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Drop ToS-bad, ineligible, exhausted, dead-token, and <=5% candidates."""
    out: list[dict[str, Any]] = []
    for c in candidates:
        if c.get("tos_healthy") is False or c.get("eligible") is False or bool(c.get("quota_exhausted")):
            continue
        tok = str(c.get("token_status") or "").strip().lower()
        if tok in _BAD_TOKENS:
            continue
        wk_pct = c.get("gemini_weekly_pct")
        if isinstance(wk_pct, (int, float)) and float(wk_pct) <= 5.0:
            continue
        h5_pct = c.get("gemini_5h_pct")
        if isinstance(h5_pct, (int, float)) and float(h5_pct) <= 5.0:
            continue
        out.append(c)
    return out


def _candidate_sort_key(
    c: dict[str, Any],
    *,
    node_priority: str,
    is_primary: bool,
) -> tuple[Any, ...]:
    """Build deterministic priority-smart sort key (lower tuple = preferred)."""
    raw_col = int(c.get("peer_collision", 0))
    # Primary node can reclaim idle peer accounts (col==1) to keep highest tier,
    # while still respecting busy peers and explicit HA claims (col>=2).
    eff_col = 0 if (is_primary and raw_col == 1) else raw_col
    tok_rank = int(c.get("token_rank", 0))
    tier_rank = int(c.get("tier_rank", 0))
    paid_rank = int(c["paid_rank"]) if "paid_rank" in c and c["paid_rank"] is not None else (0 if tier_rank > 0 else 1)
    is_ultra_rank = int(c["is_ultra_rank"]) if "is_ultra_rank" in c else (1 if tier_rank >= 4 else 0)
    wk_ts = float(c.get("weekly_reset_ts") or 0.0)
    started_7d_key = (0, wk_ts) if wk_ts > 0.0 else (1, 0.0)
    h5_ts = float(c.get("h5_reset_ts") or 0.0)
    h5_reset_key = (0, h5_ts) if h5_ts > 0.0 else (1, 0.0)
    g5 = c.get("gemini_5h_pct")
    gw = c.get("gemini_weekly_pct")
    if isinstance(g5, (int, float)) and isinstance(gw, (int, float)):
        eff_pct = min(float(g5), float(gw))
    elif isinstance(g5, (int, float)):
        eff_pct = float(g5)
    elif isinstance(gw, (int, float)):
        eff_pct = float(gw)
    else:
        eff_pct = 0.0
    email = str(c.get("account") or "").lower()
    if node_priority == "high":
        return (eff_col, tok_rank, paid_rank, -tier_rank, started_7d_key, h5_reset_key, -eff_pct, email)
    return (eff_col, tok_rank, paid_rank, is_ultra_rank, started_7d_key, h5_reset_key, -eff_pct, tier_rank, email)


def apply_primary_policy(
    candidates: list[dict[str, Any]],
    *,
    node_id: str,
    primary_id: str,
    peer_list: list[dict[str, Any]],
    configured_peer_ids: list[str],
    node_priority: str | None = None,
) -> tuple[dict[str, Any] | None, bool, bool, str]:
    """Select the recommended account honoring priority-smart and Primary Server policy."""
    candidates = _filter_eligible(candidates)
    is_primary = bool(primary_id and node_id.lower() == primary_id)
    eff_priority = resolve_node_priority(node_priority, is_primary=is_primary)
    primary_peer = next(
        (p for p in peer_list if str(p.get("node_id") or "").strip().lower() == primary_id),
        None,
    )
    primary_active = str(primary_peer.get("active_account") or "").strip().lower() if primary_peer else ""
    primary_online = bool(primary_peer) or any(pid.lower() == primary_id for pid in configured_peer_ids)
    reserved_for_primary = False

    if is_primary:
        pool = list(candidates)
    elif primary_id and len(candidates) == 1 and primary_online:
        pool, reserved_for_primary = [], True
    elif primary_id:
        pool = [c for c in candidates if str(c.get("account") or "").lower() != primary_active] or list(candidates)
    else:
        pool = list(candidates)

    pool.sort(key=lambda c: _candidate_sort_key(c, node_priority=eff_priority, is_primary=is_primary))
    recommended = pool[0] if pool else None
    shared_last_survivor = bool(recommended and len(pool) == 1 and int(recommended.get("peer_collision", 0)) > 0)
    if reserved_for_primary:
        decision_reason = "reserved_for_primary"
    elif is_primary and recommended:
        decision_reason = "primary_highest_tier"
    elif not recommended:
        decision_reason = "no_healthy_candidates"
    elif shared_last_survivor:
        decision_reason = "shared_last_survivor"
    elif eff_priority == "high":
        decision_reason = (
            "high_tier_7d_urgent" if float(recommended.get("weekly_reset_ts") or 0.0) > 0 else "smart_headroom"
        )
    else:
        is_ultra = int(recommended.get("is_ultra_rank", 1 if int(recommended.get("tier_rank", 0)) >= 4 else 0))
        paid_r = int(recommended.get("paid_rank", 0 if int(recommended.get("tier_rank", 0)) > 0 else 1))
        if is_ultra == 1 and paid_r == 0:
            decision_reason = "normal_ultra_fallback"
        elif float(recommended.get("weekly_reset_ts") or 0.0) > 0:
            decision_reason = "normal_7d_urgent"
        else:
            decision_reason = (
                "smart_headroom" if int(recommended.get("peer_collision", 0)) == 0 else "best_available_collision"
            )
    return recommended, shared_last_survivor, reserved_for_primary, decision_reason
