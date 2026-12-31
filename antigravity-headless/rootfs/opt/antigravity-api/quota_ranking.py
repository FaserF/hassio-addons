"""Account quota presentation, ISO reset normalization, and 7d-first ranking."""

from __future__ import annotations

import os
import time
from datetime import UTC, datetime
from typing import Any

TOS_BAD_STATUSES = frozenset(
    {
        "tos_violation",
        "verification_required",
        "validation_required",
        "http_403",
        "account_ineligible",
        "family_tos_ban",
    }
)


def _iso_reset(val: Any) -> str | None:
    """Normalize epoch seconds/ms or ISO strings to UTC ISO-8601 (what the Web UI Date.parse expects)."""
    if val in (None, "", 0):
        return None
    ts: float | None = None
    if isinstance(val, (int, float)):
        f = float(val)
        ts = f / 1000.0 if f > 1e12 else f
    elif isinstance(val, str):
        s = val.strip()
        try:
            f = float(s)
            ts = f / 1000.0 if f > 1e12 else f
        except ValueError:
            return s or None
    if not ts or ts <= 0:
        return None
    return datetime.fromtimestamp(ts, UTC).isoformat().replace("+00:00", "Z")


def _iso_to_epoch(val: Any) -> float | None:
    """Parse epoch seconds/ms or ISO-8601 string into UTC epoch seconds."""
    if val in (None, "", 0):
        return None
    if isinstance(val, (int, float)):
        f = float(val)
        return f / 1000.0 if f > 1e12 else f
    try:
        s = str(val).strip()
        if s.endswith("Z"):
            s = s[:-1] + "+00:00"
        return datetime.fromisoformat(s).timestamp()
    except ValueError:
        return None


_DEAD_TOKEN_STATUSES = frozenset({"expired_no_refresh", "corrupt", "missing"})


def _token_health_rank(info: dict[str, Any]) -> int:
    tok = str(info.get("token_status") or "").strip().lower()
    if tok == "expiring_soon":
        return 0 if info.get("has_refresh_token") is True else 1
    if tok == "expired_refreshable":
        return 2
    return 0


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


def _is_paid_tier(info: dict[str, Any]) -> int:
    raw = f"{info.get('plan_tier') or ''} {info.get('subscription') or ''}".strip().lower()
    return 1 if "free" in raw else 0


def _resolve_node_priority(node_priority: str | None = None, *, is_primary: bool = False) -> str:
    explicit = str(node_priority or "").strip().lower()
    if explicit in {"low", "normal", "high"}:
        return explicit
    env_val = os.environ.get("CLUSTER_NODE_PRIORITY", "").strip().lower()
    if env_val in {"low", "normal", "high"}:
        return env_val
    return "high" if is_primary else "normal"


def _to_pct_value(val: Any) -> float | None:
    if not isinstance(val, (int, float)) or isinstance(val, bool):
        return None
    f = float(val)
    return f * 100.0 if f <= 1.0 else f


def account_rank_key(
    email: str,
    info: dict[str, Any],
    *,
    busy_accounts: set[str] | None = None,
    busy_families: set[str] | None = None,
    node_priority: str | None = None,
    is_primary: bool = False,
) -> tuple[Any, ...]:
    """Deterministic priority-smart key (lower tuple = higher priority).

    Tier 0: Healthy eligible account (>5% on 5h and 7d when known), started 7d window
            (soonest reset) BEFORE unstarted 7d, respecting high/normal node priority.
    Tier 2: Exhausted (quota_exhausted or 5h/weekly <= 5%, soonest available_at first).
    Tier 3: Unknown / no probe data.
    Tier 4: ToS violation / auth invalid / dead token / ineligible.
    """
    status = str(info.get("status") or "unknown").lower()
    tok_status = str(info.get("token_status") or "").strip().lower()
    tos_bad = info.get("tos_healthy") is False or status in TOS_BAD_STATUSES or tok_status in _DEAD_TOKEN_STATUSES
    g5 = info.get("gemini_rem")
    gw = info.get("gemini_weekly_rem")
    g5_pct = _to_pct_value(g5)
    gw_pct = _to_pct_value(gw)
    no_data = g5_pct is None and gw_pct is None
    g5_low = g5_pct is not None and g5_pct <= 5.0
    gw_low = gw_pct is not None and gw_pct <= 5.0
    exhausted = bool(info.get("quota_exhausted")) or status == "quota_exhausted" or g5_low or gw_low
    fg = str(info.get("family_group") or "")
    peer_collision = (
        1 if ((busy_accounts and email in busy_accounts) or (busy_families and fg and fg in busy_families)) else 0
    )
    tok_rank = _token_health_rank(info)
    paid_rank = _is_paid_tier(info)
    tier_r = plan_tier_rank(info.get("plan_tier"), info.get("subscription"))
    is_ultra_rank = 1 if tier_r >= 4 else 0

    if tos_bad or (info.get("eligible") is False and not bool(info.get("quota_exhausted")) and not no_data):
        return (4, peer_collision, tok_rank, paid_rank, 0, (1, float("inf")), (1, 0.0), 0.0, 0, email.lower())
    if no_data and not exhausted:
        return (3, peer_collision, tok_rank, paid_rank, 0, (1, float("inf")), (1, 0.0), 0.0, 0, email.lower())
    if exhausted:
        avail_ts = _iso_to_epoch(
            info.get("available_at") or info.get("gemini_weekly_reset") or info.get("gemini_reset")
        )
        return (
            2,
            peer_collision,
            tok_rank,
            paid_rank,
            0,
            (0, avail_ts if avail_ts is not None else float("inf")),
            (1, 0.0),
            0.0,
            0,
            email.lower(),
        )

    weekly_reset_ts = _iso_to_epoch(info.get("gemini_weekly_reset"))
    h5_reset_ts = _iso_to_epoch(info.get("gemini_reset"))
    started_7d_key = (0, weekly_reset_ts) if weekly_reset_ts is not None else (1, 0.0)
    h5_reset_key = (0, h5_reset_ts) if h5_reset_ts is not None else (1, 0.0)
    if g5_pct is not None and gw_pct is not None:
        eff_pct = min(g5_pct, gw_pct)
    else:
        eff_pct = g5_pct if g5_pct is not None else (gw_pct if gw_pct is not None else 0.0)
    eff_prio = _resolve_node_priority(node_priority, is_primary=is_primary)
    if eff_prio == "high":
        return (
            0,
            peer_collision,
            tok_rank,
            paid_rank,
            -tier_r,
            started_7d_key,
            h5_reset_key,
            -eff_pct,
            0,
            email.lower(),
        )
    return (
        0,
        peer_collision,
        tok_rank,
        paid_rank,
        is_ultra_rank,
        started_7d_key,
        h5_reset_key,
        -eff_pct,
        -tier_r,
        email.lower(),
    )


def rank_accounts(
    account_quotas: dict[str, dict[str, Any]],
    *,
    busy_accounts: set[str] | None = None,
    busy_families: set[str] | None = None,
    node_priority: str | None = None,
    is_primary: bool = False,
) -> list[str]:
    """Return account emails sorted by deterministic priority-smart ranking."""
    return sorted(
        account_quotas.keys(),
        key=lambda em: account_rank_key(
            em,
            account_quotas.get(em) or {},
            busy_accounts=busy_accounts,
            busy_families=busy_families,
            node_priority=node_priority,
            is_primary=is_primary,
        ),
    )


def rank_accounts_with_cluster(account_quotas: dict[str, dict[str, Any]]) -> list[str]:
    """Rank accounts using live cluster peer busy state and node priority when available."""
    try:
        from cluster_sync import get_cluster_summary

        csum = get_cluster_summary()
        busy_set = {
            str(p["active_account"]) for p in csum.get("peers", []) if p.get("active_account") and p.get("busy")
        }
        node_prio = str(os.environ.get("CLUSTER_NODE_PRIORITY") or "").strip().lower() or None
        return rank_accounts(
            account_quotas,
            busy_accounts=busy_set,
            node_priority=node_prio,
            is_primary=bool(csum.get("is_primary")),
        )
    except Exception:  # noqa: BLE001
        return rank_accounts(account_quotas)


def _present_account(info: dict[str, Any], *, now_ts: float | None = None) -> dict[str, Any]:
    """Return an API/UI-friendly copy: future ISO reset times plus `available_at` (only when exhausted)."""
    out = dict(info)
    cur_ts = time.time() if now_ts is None else now_ts

    def _future_iso(val: Any) -> str | None:
        iso = _iso_reset(val)
        if not iso:
            return None
        ep = _iso_to_epoch(iso)
        if ep is None or ep <= cur_ts:
            return None
        return iso

    for key in ("gemini_reset", "claude_reset", "gemini_weekly_reset", "claude_weekly_reset"):
        out[key] = _future_iso(info.get(key))

    def _empty(val: Any) -> bool:
        return isinstance(val, (int, float)) and float(val) <= 0.01

    tos_bad = info.get("tos_healthy") is False or str(info.get("tos_status") or "ok") in TOS_BAD_STATUSES
    if tos_bad:
        out["tos_healthy"] = False
        for key in ("gemini_rem", "gemini_weekly_rem", "claude_rem", "claude_weekly_rem"):
            out[key] = 0.0
        for key in ("gemini_reset", "gemini_weekly_reset", "claude_reset", "claude_weekly_reset"):
            out[key] = None

    for fam in ("gemini", "claude"):
        if _empty(out.get(f"{fam}_weekly_rem")):
            out[f"{fam}_rem"] = 0.0 if out.get(f"{fam}_rem") is not None or fam == "gemini" else None
            out[f"{fam}_reset"] = None

    g5, gw = out.get("gemini_rem"), out.get("gemini_weekly_rem")
    no_data = g5 is None and gw is None
    exhausted = _empty(g5) or _empty(gw) or bool(info.get("quota_exhausted"))
    exhausted_resets = []
    if exhausted and not tos_bad:
        if out["gemini_weekly_reset"]:
            exhausted_resets.append(out["gemini_weekly_reset"])
        if out["gemini_reset"]:
            exhausted_resets.append(out["gemini_reset"])
    out["available_at"] = max(exhausted_resets) if exhausted_resets else None

    out["quota_exhausted"] = exhausted or tos_bad
    out["eligible"] = not (exhausted or tos_bad or no_data)
    if tos_bad:
        out["status"] = "tos_violation"
    elif out["quota_exhausted"]:
        out["status"] = "quota_exhausted"
    elif no_data:
        out["status"] = "unknown"
    else:
        out["status"] = "ok"
    rk = account_rank_key(str(out.get("email") or ""), out)
    out["rank_tier"] = rk[0]
    out["weekly_started"] = bool(out.get("gemini_weekly_reset"))

    # Explicit percentage fields (0..100) to avoid 1.0 == 1% vs 100% ambiguity in clients
    def _to_pct(val: Any) -> float | None:
        if not isinstance(val, (int, float)) or isinstance(val, bool):
            return None
        f = float(val)
        return round(max(0.0, min(100.0, f * 100.0)), 1)

    out["quota_scale"] = "fraction"
    out["gemini_5h_pct"] = _to_pct(out.get("gemini_rem"))
    out["gemini_weekly_pct"] = _to_pct(out.get("gemini_weekly_rem"))
    out["claude_5h_pct"] = _to_pct(out.get("claude_rem"))
    out["claude_weekly_pct"] = _to_pct(out.get("claude_weekly_rem"))
    return out
