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


VALID_NODE_PRIORITIES = frozenset({"low", "normal", "high"})


def resolve_node_priority(node_priority: str | None = None, *, is_primary: bool = False) -> str:
    """Resolve effective node priority ('low' | 'normal' | 'high') from explicit arg, env, or primary role."""
    explicit = str(node_priority or "").strip().lower()
    if explicit in VALID_NODE_PRIORITIES:
        return explicit
    env_val = os.environ.get("CLUSTER_NODE_PRIORITY", "").strip().lower()
    if env_val in VALID_NODE_PRIORITIES:
        return env_val
    return "high" if is_primary else "normal"


def _resolve_claude_threshold(val: float | None = None) -> float:
    if isinstance(val, (int, float)):
        return max(5.0, float(val))
    raw = os.environ.get("CLAUDE_FALLBACK_GEMINI_THRESHOLD_PCT", "").strip()
    try:
        return max(5.0, float(raw)) if raw else 15.0
    except ValueError:
        return 15.0


def _pct_ok(val: Any, min_pct: float = 5.0) -> bool:
    return not isinstance(val, (int, float)) or float(val) > min_pct


def _family_available(c: dict[str, Any], family: str, min_pct: float = 5.0) -> bool:
    if c.get("tos_healthy") is False:
        return False
    tok = str(c.get("token_status") or "").strip().lower()
    if tok in _BAD_TOKENS:
        return False
    if family == "claude":
        c5, cw = c.get("claude_5h_pct"), c.get("claude_weekly_pct")
        if c5 is None and cw is None:
            return False
        if bool(c.get("claude_exhausted")):
            return False
        return _pct_ok(c5, min_pct) and _pct_ok(cw, min_pct)
    if c.get("eligible") is False and not (
        c.get("claude_5h_pct") is not None or c.get("claude_weekly_pct") is not None
    ):
        return False
    if bool(c.get("gemini_exhausted")) or bool(c.get("quota_exhausted")):
        return False
    return _pct_ok(c.get("gemini_5h_pct"), min_pct) and _pct_ok(c.get("gemini_weekly_pct"), min_pct)


def _filter_eligible(candidates: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Keep candidates eligible for either Gemini or Claude (>5%)."""
    return [c for c in candidates if _family_available(c, "gemini") or _family_available(c, "claude")]


def _candidate_sort_key(
    c: dict[str, Any],
    *,
    node_priority: str,
    is_primary: bool,
    family: str = "gemini",
) -> tuple[Any, ...]:
    """Build deterministic priority-smart sort key (lower tuple = preferred)."""
    eff_col = int(c.get("peer_collision", 0))
    tok_rank = int(c.get("token_rank", 0))
    tier_rank = int(c.get("tier_rank", 0))
    paid_rank = int(c["paid_rank"]) if "paid_rank" in c and c["paid_rank"] is not None else (0 if tier_rank > 0 else 1)
    is_ultra_rank = int(c["is_ultra_rank"]) if "is_ultra_rank" in c else (1 if tier_rank >= 4 else 0)
    if family == "claude":
        wk_ts = float(c.get("claude_weekly_reset_ts") or 0.0)
        h5_ts = float(c.get("claude_h5_reset_ts") or 0.0)
        p5, pw = c.get("claude_5h_pct"), c.get("claude_weekly_pct")
    else:
        wk_ts = float(c.get("weekly_reset_ts") or 0.0)
        h5_ts = float(c.get("h5_reset_ts") or 0.0)
        p5, pw = c.get("gemini_5h_pct"), c.get("gemini_weekly_pct")
    started_7d_key = (0, wk_ts) if wk_ts > 0.0 else (1, 0.0)
    h5_reset_key = (0, h5_ts) if h5_ts > 0.0 else (1, 0.0)
    if isinstance(p5, (int, float)) and isinstance(pw, (int, float)):
        eff_pct = min(float(p5), float(pw))
    elif isinstance(p5, (int, float)):
        eff_pct = float(p5)
    elif isinstance(pw, (int, float)):
        eff_pct = float(pw)
    else:
        eff_pct = 0.0
    email = str(c.get("account") or "").lower()
    if node_priority == "high":
        return (eff_col, tok_rank, paid_rank, -tier_rank, started_7d_key, h5_reset_key, -eff_pct, email)
    return (eff_col, tok_rank, paid_rank, is_ultra_rank, started_7d_key, h5_reset_key, -eff_pct, -tier_rank, email)


def _gemini_eff_pct(c: dict[str, Any]) -> float | None:
    vals = [float(v) for v in (c.get("gemini_5h_pct"), c.get("gemini_weekly_pct")) if isinstance(v, (int, float))]
    return min(vals) if vals else None


def apply_primary_policy(
    candidates: list[dict[str, Any]],
    *,
    node_id: str,
    primary_id: str,
    peer_list: list[dict[str, Any]],
    configured_peer_ids: list[str],
    node_priority: str | None = None,
    claude_fallback_threshold: float | None = None,
) -> tuple[dict[str, Any] | None, bool, bool, str]:
    """Select recommended account using Gemini (>threshold) -> Claude (>5%) -> Gemini (5..threshold)."""
    candidates = _filter_eligible(candidates)
    thr = _resolve_claude_threshold(claude_fallback_threshold)
    is_primary = bool(primary_id and node_id.lower() == primary_id)
    eff_priority = resolve_node_priority(node_priority, is_primary=is_primary)
    primary_peer = next(
        (p for p in peer_list if str(p.get("node_id") or "").strip().lower() == primary_id),
        None,
    )
    primary_active = str(primary_peer.get("active_account") or "").strip().lower() if primary_peer else ""
    primary_online = bool(primary_peer) or any(pid.lower() == primary_id for pid in configured_peer_ids)
    higher_peer_online = any(
        str(p.get("node_priority") or ("high" if str(p.get("node_id") or "").lower() == primary_id else "normal"))
        .strip()
        .lower()
        in {"high", "normal"}
        for p in peer_list
        if str(p.get("node_id") or "").strip().lower() != node_id.lower()
    )
    reserved_for_primary = False
    reserved_for_higher = False

    if is_primary:
        pool = list(candidates)
    elif primary_id and len(candidates) == 1 and primary_online:
        pool, reserved_for_primary = [], True
    elif eff_priority == "low" and len(candidates) == 1 and higher_peer_online:
        pool, reserved_for_higher = [], True
    elif primary_id:
        pool = [c for c in candidates if str(c.get("account") or "").lower() != primary_active] or list(candidates)
    else:
        pool = list(candidates)

    gem_high = [
        c
        for c in pool
        if _family_available(c, "gemini") and ((_gemini_eff_pct(c) is None) or float(_gemini_eff_pct(c) or 0.0) > thr)
    ]
    claude_pool = [c for c in pool if _family_available(c, "claude")]
    gem_low = [c for c in pool if _family_available(c, "gemini") and c not in gem_high]

    chosen_family = "gemini"
    if gem_high:
        gem_high.sort(
            key=lambda c: _candidate_sort_key(c, node_priority=eff_priority, is_primary=is_primary, family="gemini")
        )
        recommended: dict[str, Any] | None = {**gem_high[0], "model_family": "gemini"}
    elif claude_pool:
        chosen_family = "claude"
        claude_pool.sort(
            key=lambda c: _candidate_sort_key(c, node_priority=eff_priority, is_primary=is_primary, family="claude")
        )
        recommended = {**claude_pool[0], "model_family": "claude"}
    elif gem_low:
        gem_low.sort(
            key=lambda c: _candidate_sort_key(c, node_priority=eff_priority, is_primary=is_primary, family="gemini")
        )
        recommended = {**gem_low[0], "model_family": "gemini"}
    else:
        recommended = None

    shared_last_survivor = bool(recommended and len(pool) == 1 and int(recommended.get("peer_collision", 0)) > 0)
    if reserved_for_primary:
        decision_reason = "reserved_for_primary"
    elif reserved_for_higher:
        decision_reason = "reserved_for_higher_priority"
    elif is_primary and recommended:
        decision_reason = "primary_highest_tier"
    elif not recommended:
        decision_reason = "no_healthy_candidates"
    elif shared_last_survivor:
        decision_reason = "shared_last_survivor"
    elif eff_priority == "high":
        wk_key = "claude_weekly_reset_ts" if chosen_family == "claude" else "weekly_reset_ts"
        decision_reason = "high_tier_7d_urgent" if float(recommended.get(wk_key) or 0.0) > 0 else "smart_headroom"
    else:
        is_ultra = int(recommended.get("is_ultra_rank", 1 if int(recommended.get("tier_rank", 0)) >= 4 else 0))
        paid_r = int(recommended.get("paid_rank", 0 if int(recommended.get("tier_rank", 0)) > 0 else 1))
        wk_key = "claude_weekly_reset_ts" if chosen_family == "claude" else "weekly_reset_ts"
        if is_ultra == 1 and paid_r == 0:
            decision_reason = "normal_ultra_fallback"
        elif float(recommended.get(wk_key) or 0.0) > 0:
            decision_reason = "normal_7d_urgent"
        else:
            decision_reason = (
                "smart_headroom" if int(recommended.get("peer_collision", 0)) == 0 else "best_available_collision"
            )
    if chosen_family == "claude" and recommended and not decision_reason.startswith("claude_fallback_"):
        decision_reason = f"claude_fallback_{decision_reason}"
    elif (
        gem_low
        and not gem_high
        and not claude_pool
        and recommended
        and not decision_reason.startswith("gemini_low_fallback_")
    ):
        decision_reason = f"gemini_low_fallback_{decision_reason}"
    return recommended, shared_last_survivor, reserved_for_primary, decision_reason
