"""ToS-safe local quota & AGY-Context-Plugin normalizer for Antigravity Headless."""

from __future__ import annotations

import logging
import sys
from pathlib import Path
from typing import Any

_BIN_DIR = str(Path(__file__).resolve().parent)
if _BIN_DIR not in sys.path:
    sys.path.insert(0, _BIN_DIR)

from _agy_quota_probe.cloudcode import (  # noqa: E402
    _build_user_agent,
    _refresh_local_token,
    probe_oauth_cloudcode,
)
from _agy_quota_probe.family import (  # noqa: E402
    _NON_TOS_STATUSES,
    load_family_config,
    reconcile_family_accounts,
    save_family_config,
)
from _agy_quota_probe.tiers import (  # noqa: E402
    _AUTH_ERROR_TOKENS,
    _RATE_LIMIT_TOKENS,
    _SEMVER_RE,
    _TIER_LIMITS,
    _TOS_REASON_TOKENS,
    _as_ts,
    _tier_cache_path,
    build_tos_appeal_url,
    detect_cli_tos_error,
    extract_google_url,
    lookup_cached_tier,
    normalize_subscription_tier,
    parse_cli_version,
    parse_iso_ts,
    store_cached_tier,
)

LOG = logging.getLogger("agy-status-server")

__all__ = [
    "LOG",
    "_AUTH_ERROR_TOKENS",
    "_NON_TOS_STATUSES",
    "_RATE_LIMIT_TOKENS",
    "_SEMVER_RE",
    "_TIER_LIMITS",
    "_TOS_REASON_TOKENS",
    "_as_ts",
    "_build_user_agent",
    "_refresh_local_token",
    "_tier_cache_path",
    "build_tos_appeal_url",
    "detect_cli_tos_error",
    "extract_context_metrics",
    "extract_google_url",
    "extract_quota_buckets",
    "load_family_config",
    "lookup_cached_tier",
    "normalize_subscription_tier",
    "parse_cli_version",
    "parse_iso_ts",
    "probe_oauth_cloudcode",
    "reconcile_family_accounts",
    "save_family_config",
    "store_cached_tier",
]


def _classify_group_name(name: str, buckets: list[dict[str, Any]]) -> str:
    joined = f"{name} " + " ".join(f"{b.get('id', '')} {b.get('name', '')}" for b in buckets if isinstance(b, dict))
    low = joined.lower()
    if any(tok in low for tok in ("claude", "3p", "thirdparty", "third-party", "gpt-oss", "anthropic")):
        return "claude"
    if "gemini" in low:
        return "gemini"
    return ""


def _pick_bucket_window(buckets: list[dict[str, Any]]) -> tuple[float | None, float | None, float | None, float | None]:
    """Return (five_h_rem, five_h_reset_ts, weekly_rem, weekly_reset_ts) from a group's buckets."""
    five_h: list[tuple[float, float | None]] = []
    weekly: list[tuple[float, float | None]] = []
    fallback: list[tuple[float, float | None]] = []
    for b in buckets:
        if not isinstance(b, dict):
            continue
        rem = b.get("remainingFraction")
        if rem is None:
            rem = b.get("remaining_fraction")
        if rem is None:
            rem = b.get("remainingPct")
        if rem is None:
            continue
        rem_f = 0.0 if b.get("disabled") else (float(rem) / 100.0 if float(rem) > 1.0 else float(rem))
        if rem_f <= 0.01:
            rem_f = 0.0
        rst = parse_iso_ts(str(b.get("resetTime") or b.get("reset_time") or ""))
        win = str(b.get("window") or b.get("id") or b.get("name") or "").lower()
        if any(w in win for w in ("7d", "week", "weekly")):
            weekly.append((rem_f, rst))
        elif any(w in win for w in ("5h", "five", "hour")):
            five_h.append((rem_f, rst))
        else:
            fallback.append((rem_f, rst))
    primary = five_h or fallback
    rem_out: float | None = None
    rst_out: float | None = None
    if primary:
        worst = min(primary, key=lambda x: x[0])
        rem_out, rst_out = worst[0], worst[1]
    wk_rem_out: float | None = None
    wk_rst_out: float | None = None
    if weekly:
        worst_wk = min(weekly, key=lambda x: x[0])
        wk_rem_out, wk_rst_out = worst_wk[0], worst_wk[1]
    return rem_out, rst_out, wk_rem_out, wk_rst_out


def extract_quota_buckets(payload: dict[str, Any]) -> dict[str, Any]:
    """Normalize quota buckets & subscription from agy usage --json, context-tui --json, or legacy dicts."""
    out: dict[str, Any] = {}
    if not isinstance(payload, dict):
        return out

    cal = payload.get("quotaCalibration")
    if isinstance(cal, dict) and cal.get("detectedPlan"):
        tier_key, tier_label, wk_usd, fh_usd = normalize_subscription_tier(str(cal["detectedPlan"]))
        out["subscription"] = tier_label
        out["plan_tier"] = tier_key
        if wk_usd > 0:
            out["weekly_budget_usd"] = wk_usd
            out["five_hour_budget_usd"] = fh_usd

    fam_id = (
        payload.get("familyGroup") or payload.get("family_group") or payload.get("familyId") or payload.get("family_id")
    )
    if isinstance(fam_id, str) and fam_id.strip():
        out["family_group"] = fam_id.strip()

    tiers = payload.get("ineligibleTiers")
    if isinstance(tiers, list) and tiers:
        first = tiers[0] if isinstance(tiers[0], dict) else {}
        out["tos_healthy"] = False
        out["tos_status"] = str(first.get("reasonCode") or "account_ineligible").strip().lower()
        out["eligible"] = False
    elif payload.get("tos_healthy") is False:
        out["tos_healthy"] = False
        out["tos_status"] = str(payload.get("tos_status") or "tos_violation").strip().lower()
        out["eligible"] = False

    cmd_data = (payload.get("command") or {}).get("data") if isinstance(payload.get("command"), dict) else None
    q = (
        payload.get("liveQuota")
        or payload.get("quota")
        or (cmd_data if isinstance(cmd_data, dict) else None)
        or payload
    )
    if not isinstance(q, dict):
        return out

    groups = q.get("groups")
    if isinstance(groups, list):
        for grp in groups:
            if not isinstance(grp, dict):
                continue
            raw_buckets = grp.get("buckets")
            buckets: list[dict[str, Any]] = (
                [b for b in raw_buckets if isinstance(b, dict)] if isinstance(raw_buckets, list) else []
            )
            kind = _classify_group_name(str(grp.get("name") or ""), buckets)
            if not kind:
                continue
            rem_f, rst, wk_rem_f, wk_rst = _pick_bucket_window(buckets)
            if rem_f is not None or wk_rem_f is not None or rst is not None:
                eff_rem: float | None = (
                    min(rem_f, wk_rem_f)
                    if (rem_f is not None and wk_rem_f is not None)
                    else (rem_f if rem_f is not None else wk_rem_f)
                )
                out.update(
                    {
                        f"{kind}_rem": eff_rem,
                        f"{kind}_weekly_rem": wk_rem_f,
                        f"{kind}_reset": rst,
                        f"{kind}_weekly_reset": wk_rst,
                    }
                )
    else:
        for kind, group_keys in (
            ("gemini", ("gemini", "Gemini")),
            ("claude", ("claude", "3p", "thirdParty", "claudeGpt")),
        ):
            for gk in group_keys:
                grp = q.get(gk)
                if not isinstance(grp, dict):
                    continue
                five_h = grp.get("fiveHour") or grp.get("5h") or grp
                weekly = grp.get("weekly") or grp.get("7d") or {}
                rem = five_h.get("remainingPct") if isinstance(five_h, dict) else None
                if rem is None and isinstance(five_h, dict):
                    rem = five_h.get("remainingFraction")
                rem_f = (float(rem) / 100.0 if float(rem) > 1.0 else float(rem)) if rem is not None else None
                rst = parse_iso_ts(str((five_h or {}).get("resetTime") or ""))
                wk_rst = parse_iso_ts(str((weekly or {}).get("resetTime") or ""))
                out.update({f"{kind}_rem": rem_f, f"{kind}_reset": rst, f"{kind}_weekly_reset": wk_rst})
                break

    g_wk = out.get("gemini_weekly_rem")
    g_rem = out.get("gemini_rem")
    if isinstance(g_wk, (int, float)) and float(g_wk) <= 0.01:
        out["gemini_weekly_rem"] = 0.0
        out["gemini_rem"] = 0.0
        g_rem = 0.0
    elif isinstance(g_wk, (int, float)) and isinstance(g_rem, (int, float)):
        out["gemini_rem"] = 0.0 if min(float(g_rem), float(g_wk)) <= 0.01 else min(float(g_rem), float(g_wk))
        g_rem = out["gemini_rem"]
    elif isinstance(g_wk, (int, float)) and g_rem is None:
        out["gemini_rem"] = 0.0 if float(g_wk) <= 0.01 else float(g_wk)
        g_rem = out["gemini_rem"]
    elif isinstance(g_rem, (int, float)) and float(g_rem) <= 0.01:
        out["gemini_rem"] = 0.0
        g_rem = 0.0
    c_wk = out.get("claude_weekly_rem")
    c_rem = out.get("claude_rem")
    if isinstance(c_wk, (int, float)) and float(c_wk) <= 0.01:
        out["claude_weekly_rem"] = 0.0
        out["claude_rem"] = 0.0
    elif isinstance(c_wk, (int, float)) and isinstance(c_rem, (int, float)):
        out["claude_rem"] = 0.0 if min(float(c_rem), float(c_wk)) <= 0.01 else min(float(c_rem), float(c_wk))
    elif isinstance(c_rem, (int, float)) and float(c_rem) <= 0.01:
        out["claude_rem"] = 0.0
    if (isinstance(g_rem, (int, float)) and g_rem <= 0.01) or (isinstance(g_wk, (int, float)) and float(g_wk) <= 0.01):
        out["quota_exhausted"] = True
        out["eligible"] = False
    return out


def _pick_cost_usd(period_obj: Any) -> float | None:
    if isinstance(period_obj, (int, float)):
        return round(float(period_obj), 4)
    if isinstance(period_obj, dict):
        for k in ("usd", "totalUsd", "costUsd", "cost_usd", "total"):
            val = period_obj.get(k)
            if isinstance(val, (int, float)):
                return round(float(val), 4)
    return None


def extract_context_metrics(snap: dict[str, Any] | None) -> dict[str, Any]:
    """Extract local context, cache, efficiency, burn-rate & cost metrics from AGY-Context-Plugin."""
    if not isinstance(snap, dict):
        return {"context_plugin_available": False}
    if snap.get("found") is False and not snap.get("totalCost") and not snap.get("efficiency"):
        return {"context_plugin_available": False}

    ctx = snap.get("context") or snap.get("totals") or {}
    kpis = snap.get("kpis") or {}
    eff = snap.get("efficiency") or {}
    total_cost = snap.get("totalCost") or snap.get("cost") or snap.get("billing") or {}
    cal = snap.get("quotaCalibration") or {}
    eta = snap.get("burnRateEta") or snap.get("burnEta") or kpis.get("burnRateEta")

    used = (
        snap.get("usedTokens")
        if snap.get("usedTokens") is not None
        else (ctx.get("totalTokens") or snap.get("totalTokens") or kpis.get("tokensUsed") or 0)
    )
    limit = snap.get("contextLimit") or ctx.get("limit") or kpis.get("contextLimit") or 1048576
    pct = (
        snap.get("usedPercent")
        if snap.get("usedPercent") is not None
        else (ctx.get("usagePct") or kpis.get("contextPct"))
    )
    if pct is None and isinstance(used, (int, float)) and isinstance(limit, (int, float)) and limit > 0:
        pct = round((float(used) / float(limit)) * 100.0, 1)

    raw_hit = eff.get("effHit")
    if raw_hit is None:
        raw_hit = eff.get("lastHit")
    if raw_hit is None:
        raw_hit = kpis.get("sessionCacheHitPct") or kpis.get("cacheHitPct")
    if isinstance(raw_hit, (int, float)):
        hit_pct = round(float(raw_hit) * 100.0, 1) if float(raw_hit) <= 1.0 else round(float(raw_hit), 1)
    else:
        hit_pct = 0.0

    eff_score = (
        eff.get("score")
        if eff.get("score") is not None
        else (kpis.get("efficiencyScore") or snap.get("efficiencyScore") or 0.0)
    )
    cost_today = _pick_cost_usd(total_cost.get("today")) or _pick_cost_usd(total_cost.get("todayUsd")) or 0.0
    cost_30d = (
        _pick_cost_usd(total_cost.get("last30Days"))
        or _pick_cost_usd(total_cost.get("30d"))
        or _pick_cost_usd(total_cost.get("thirtyDayUsd"))
        or 0.0
    )
    tier_key, tier_label, tier_wk_usd, tier_fh_usd = normalize_subscription_tier(cal.get("detectedPlan"))
    raw_wk_budget = cal.get("weeklyBudgetUsd")
    if (
        isinstance(raw_wk_budget, (int, float))
        and float(raw_wk_budget) > 0
        and not (tier_key == "pro_trial" and float(raw_wk_budget) >= 80.0)
    ):
        weekly_budget_usd = float(raw_wk_budget)
    else:
        weekly_budget_usd = tier_wk_usd
    five_hour_budget_usd = tier_fh_usd if tier_fh_usd > 0 else round(weekly_budget_usd * 0.15, 2)

    sess_quota_pct = kpis.get("sessionQuotaPct")
    if sess_quota_pct is None and weekly_budget_usd > 0:
        sess_quota_pct = round((cost_today / weekly_budget_usd) * 100.0, 1)

    if (not eta or str(eta).strip().lower() == "idle") and cost_today > 0 and five_hour_budget_usd > 0:
        ratio = cost_today / five_hour_budget_usd
        if ratio >= 1.0:
            eta = "Exhausted"
        else:
            rem_hours = max(0.1, (1.0 - ratio) * 5.0)
            hrs = int(rem_hours)
            mins = int(round((rem_hours - hrs) * 60))
            eta = f"~{hrs}h {mins}m" if hrs > 0 else f"~{mins}m"

    accts = snap.get("accounts")
    accounts_usage = accts if isinstance(accts, dict) else {"accounts": accts or []}
    active_convs = snap.get("conversationCount")
    if active_convs is None:
        active_convs = 1 if snap.get("conversationId") else 0

    out: dict[str, Any] = {
        "context_plugin_available": True,
        "context_usage_pct": round(float(pct or 0.0), 1),
        "context_tokens_used": int(used or 0),
        "context_limit": int(limit or 0),
        "prompt_cache_hit_pct": hit_pct,
        "efficiency_score": round(float(eff_score or 0.0), 1) if isinstance(eff_score, (int, float)) else 0.0,
        "burn_rate_eta": str(eta) if eta else "Idle",
        "cost_today_usd": cost_today,
        "cost_30d_usd": cost_30d,
        "cost_session_quota_pct": round(float(sess_quota_pct or 0.0), 1),
        "active_conversations": int(active_convs),
        "accounts_usage": accounts_usage,
        "plan_tier": tier_key,
        "weekly_budget_usd": weekly_budget_usd,
        "five_hour_budget_usd": five_hour_budget_usd,
    }
    if isinstance(cal, dict) and cal.get("detectedPlan"):
        out["subscription"] = tier_label
    return out
