"""Account quota presentation, ISO reset normalization, and 7d-first ranking."""

from __future__ import annotations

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


def account_rank_key(
    email: str,
    info: dict[str, Any],
    *,
    busy_accounts: set[str] | None = None,
    busy_families: set[str] | None = None,
) -> tuple[int, int, float, str]:
    """Deterministic 7d-first priority key (lower tuple = higher priority).

    Tier 0: Eligible with quota > 0 and 7d refresh NOT started yet.
    Tier 1: Eligible with quota > 0 and 7d refresh started (soonest 7d reset first).
    Tier 2: Exhausted (quota == 0, sorted by soonest available_at first).
    Tier 3: Unknown / no probe data.
    Tier 4: ToS violation / auth invalid / ineligible.
    """
    status = str(info.get("status") or "unknown").lower()
    tos_bad = info.get("tos_healthy") is False or status in TOS_BAD_STATUSES or status == "tos_violation"
    g5 = info.get("gemini_rem")
    gw = info.get("gemini_weekly_rem")
    no_data = g5 is None and gw is None
    exhausted = bool(info.get("quota_exhausted")) or status == "quota_exhausted"
    fg = str(info.get("family_group") or "")
    peer_collision = (
        1 if ((busy_accounts and email in busy_accounts) or (busy_families and fg and fg in busy_families)) else 0
    )

    if tos_bad:
        return (4, peer_collision, float("inf"), email.lower())
    if no_data and not exhausted:
        return (3, peer_collision, float("inf"), email.lower())
    if exhausted:
        avail_ts = _iso_to_epoch(
            info.get("available_at") or info.get("gemini_weekly_reset") or info.get("gemini_reset")
        )
        return (2, peer_collision, avail_ts if avail_ts is not None else float("inf"), email.lower())

    weekly_reset_ts = _iso_to_epoch(info.get("gemini_weekly_reset"))
    if weekly_reset_ts is None:
        return (0, peer_collision, 0.0, email.lower())
    return (1, peer_collision, weekly_reset_ts, email.lower())


def rank_accounts(
    account_quotas: dict[str, dict[str, Any]],
    *,
    busy_accounts: set[str] | None = None,
    busy_families: set[str] | None = None,
) -> list[str]:
    """Return account emails sorted by deterministic 7d-first priority."""
    return sorted(
        account_quotas.keys(),
        key=lambda em: account_rank_key(
            em,
            account_quotas.get(em) or {},
            busy_accounts=busy_accounts,
            busy_families=busy_families,
        ),
    )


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
