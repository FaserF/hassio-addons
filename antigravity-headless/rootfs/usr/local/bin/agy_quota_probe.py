"""ToS-safe local quota & AGY-Context-Plugin normalizer for Antigravity Headless."""

from __future__ import annotations

import json
import logging
import os
import platform
import re
import shutil
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path
from typing import Any

LOG = logging.getLogger("agy-status-server")

_SEMVER_RE = re.compile(r"\b(\d+\.\d+\.\d+(?:[-+._a-zA-Z0-9]*)?)\b")

_TOS_REASON_TOKENS = (
    "tos_violation",
    "terms of service",
    "terms_of_service",
    "account_ineligible",
    "ineligible",
    "validation_required",
    "verification_required",
    "verify your account",
    "http 403",
    "403 forbidden",
    "suspended",
    "account disabled",
    "banned",
)
_AUTH_ERROR_TOKENS = (
    "invalid_grant",
    "token expired",
    "unauthenticated",
    "401 unauthorized",
    "not signed in",
    "auth_expired",
)
_RATE_LIMIT_TOKENS = (
    "resource_exhausted",
    "http 429",
    "429 too many requests",
    "quota exceeded",
    "rate_limit",
    "rate limit",
)
_NON_TOS_STATUSES = frozenset(
    {"ok", "disabled", "rate_limited", "auth_expired", "missing_token", "unauthenticated", "family_quota_exhausted"}
)

_TIER_LIMITS: dict[str, tuple[str, float, float]] = {
    "ultra": ("Ultra", 250.0, 25.0),
    "pro": ("Pro", 100.0, 15.0),
    "pro_trial": ("Pro Trial", 35.0, 5.0),
    "plus": ("Plus", 50.0, 8.0),
    "free": ("Free", 10.0, 2.0),
}


def normalize_subscription_tier(raw_sub: str | None) -> tuple[str, str, float, float]:
    """Return (plan_tier, display_label, weekly_budget_usd, five_hour_budget_usd)."""
    text = str(raw_sub or "").strip()
    low = text.lower()
    if not low:
        return "unknown", "Unknown", 0.0, 0.0
    if "ultra" in low:
        return "ultra", *_TIER_LIMITS["ultra"]
    if "trial" in low and ("pro" in low or "g1" in low or "ai" in low):
        return "pro_trial", *_TIER_LIMITS["pro_trial"]
    if "pro" in low or "standard" in low:
        return "pro", *_TIER_LIMITS["pro"]
    if "plus" in low:
        return "plus", *_TIER_LIMITS["plus"]
    if "free" in low or "trial" in low:
        return "free", *_TIER_LIMITS["free"]
    return "unknown", text, 0.0, 0.0


def _tier_cache_path() -> Path:
    base = Path(os.environ.get("AGY_CLI_DATA_DIR", "/root/.gemini/antigravity-cli"))
    return base / "tier_cache.json"


def lookup_cached_tier(email: str, max_age_secs: float = 86400.0) -> dict[str, Any] | None:
    """Return cached subscription tier for email if fresher than max_age_secs."""
    em = email.strip().lower()
    if not em:
        return None
    env_override = os.environ.get("AGY_TIER_OVERRIDES", "").strip()
    if env_override:
        try:
            ov = json.loads(env_override)
            if isinstance(ov, dict) and ov.get(em):
                k, lbl, wk, fh = normalize_subscription_tier(str(ov[em]))
                return {
                    "plan_tier": k,
                    "subscription": lbl,
                    "weekly_budget_usd": wk,
                    "five_hour_budget_usd": fh,
                    "source": "override",
                }
        except json.JSONDecodeError:
            LOG.warning("Invalid AGY_TIER_OVERRIDES JSON")
    cp = _tier_cache_path()
    if not cp.is_file():
        return None
    try:
        data = json.loads(cp.read_text(encoding="utf-8"))
        entry = data.get(em) if isinstance(data, dict) else None
        if isinstance(entry, dict) and (time.time() - float(entry.get("ts") or 0)) < max_age_secs:
            return entry
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        LOG.debug("Tier cache read failed: %s", exc)
    return None


def store_cached_tier(email: str, plan_tier: str, subscription: str, wk_usd: float = 0.0, fh_usd: float = 0.0) -> None:
    """Persist subscription tier metadata to local 24h cache."""
    em = email.strip().lower()
    if not em or not plan_tier or plan_tier == "unknown":
        return
    cp = _tier_cache_path()
    try:
        existing: dict[str, Any] = {}
        if cp.is_file():
            loaded = json.loads(cp.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                existing = loaded
        existing[em] = {
            "plan_tier": plan_tier,
            "subscription": subscription,
            "weekly_budget_usd": wk_usd,
            "five_hour_budget_usd": fh_usd,
            "ts": time.time(),
        }
        cp.parent.mkdir(parents=True, exist_ok=True)
        cp.write_text(json.dumps(existing, indent=2, sort_keys=True), encoding="utf-8")
    except (OSError, json.JSONDecodeError) as exc:
        LOG.debug("Tier cache write failed: %s", exc)


def detect_cli_tos_error(returncode: int, stdout: str, stderr: str) -> dict[str, Any]:
    """Detect ToS bans, auth errors, or rate limits from CLI stdout/stderr (even on non-zero exit)."""
    combined = f"{stdout or ''}\n{stderr or ''}".strip()
    if stdout and stdout.strip().startswith("{"):
        try:
            parsed = json.loads(stdout)
            if isinstance(parsed, dict):
                tiers = parsed.get("ineligibleTiers")
                if isinstance(tiers, list) and tiers:
                    first = tiers[0] if isinstance(tiers[0], dict) else {}
                    reason = str(first.get("reasonCode") or "account_ineligible").strip().lower()
                    return {"tos_healthy": False, "tos_status": reason, "eligible": False}
                err_obj = parsed.get("error") or (parsed.get("command") or {}).get("error")
                if err_obj:
                    combined = f"{combined}\n{json.dumps(err_obj)}"
        except json.JSONDecodeError:
            pass
    if returncode == 0 and not any(tok in combined.lower() for tok in _TOS_REASON_TOKENS):
        return {}
    low = combined.lower()
    for tok in _TOS_REASON_TOKENS:
        if tok in low:
            status = tok.replace(" ", "_")
            if tok in ("terms of service", "terms_of_service"):
                status = "tos_violation"
            elif tok in ("http 403", "403 forbidden", "verify your account"):
                status = "verification_required"
            elif tok in ("account disabled",):
                status = "account_ineligible"
            return {"tos_healthy": False, "tos_status": status, "eligible": False}
    for tok in _AUTH_ERROR_TOKENS:
        if tok in low:
            return {"tos_healthy": False, "tos_status": "auth_expired", "eligible": False}
    for tok in _RATE_LIMIT_TOKENS:
        if tok in low:
            return {"quota_exhausted": True, "tos_status": "rate_limited", "eligible": False}
    return {}


def parse_cli_version(stdout: str) -> str | None:
    """Extract clean SemVer string from `agy --version` output."""
    text = (stdout or "").strip()
    if not text:
        return None
    m = _SEMVER_RE.search(text.splitlines()[0])
    if m:
        return m.group(1)
    first = text.splitlines()[0].split()
    return first[-1] if first else None


def parse_iso_ts(ts_str: str) -> float | None:
    """Parse ISO-8601 timestamp into UTC epoch seconds or None."""
    if not ts_str:
        return None
    try:
        return datetime.fromisoformat(ts_str.replace("Z", "+00:00")).timestamp()
    except ValueError:
        return None


def _build_user_agent(cli_ver: str | None = None) -> str:
    ver = cli_ver or "1.5.30"
    arch = "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64"
    return f"antigravity/{ver} {platform.system().lower()}/{arch}"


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

    # Subscription / plan calibration (from context-tui --json)
    cal = payload.get("quotaCalibration")
    if isinstance(cal, dict) and cal.get("detectedPlan"):
        tier_key, tier_label, wk_usd, fh_usd = normalize_subscription_tier(str(cal["detectedPlan"]))
        out["subscription"] = tier_label
        out["plan_tier"] = tier_key
        if wk_usd > 0:
            out["weekly_budget_usd"] = wk_usd
            out["five_hour_budget_usd"] = fh_usd

    # Family ID / group if explicitly provided
    fam_id = (
        payload.get("familyGroup") or payload.get("family_group") or payload.get("familyId") or payload.get("family_id")
    )
    if isinstance(fam_id, str) and fam_id.strip():
        out["family_group"] = fam_id.strip()

    # Ineligible / ToS fields if present in payload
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

    # Unwrap `agy usage --json` (`command.data.groups`) or `context-tui --json` (`liveQuota.groups`)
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
                if rem_f is not None and wk_rem_f is not None:
                    eff_rem: float | None = min(rem_f, wk_rem_f)
                else:
                    eff_rem = rem_f if rem_f is not None else wk_rem_f
                if kind == "gemini":
                    out.update(
                        {
                            "gemini_rem": eff_rem,
                            "gemini_weekly_rem": wk_rem_f,
                            "gemini_reset": rst,
                            "gemini_weekly_reset": wk_rst,
                        }
                    )
                elif kind == "claude":
                    out.update(
                        {
                            "claude_rem": eff_rem,
                            "claude_weekly_rem": wk_rem_f,
                            "claude_reset": rst,
                            "claude_weekly_reset": wk_rst,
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
                out.update(
                    {
                        f"{kind}_rem": rem_f,
                        f"{kind}_reset": rst,
                        f"{kind}_weekly_reset": wk_rst,
                    }
                )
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
    # If context-tui exited with found: false (no sessions yet), don't emit empty/None metrics unless cost/quota exist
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


def _refresh_local_token(oauth_payload: dict[str, Any], cli_ver: str | None = None) -> str:
    """Return valid OAuth access_token, refreshing locally via isolated `agy models` if expired."""
    tok_obj = oauth_payload.get("token") if isinstance(oauth_payload.get("token"), dict) else {}
    access_tok = str(tok_obj.get("access_token") or "").strip()
    exp = parse_iso_ts(str(tok_obj.get("expiry") or "")) or 0.0
    if access_tok and exp > time.time() + 120:
        return access_tok
    if not shutil.which("agy"):
        return access_tok
    try:
        with tempfile.TemporaryDirectory(prefix="agy_tok_") as tmpdir:
            gdir = Path(tmpdir) / ".gemini" / "antigravity-cli"
            gdir.mkdir(parents=True, exist_ok=True)
            tf = gdir / "antigravity-oauth-token"
            payload_str = json.dumps(oauth_payload)
            if os.name != "nt":
                fd = os.open(tf, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
                with os.fdopen(fd, "w", encoding="utf-8") as handle:
                    handle.write(payload_str)
            else:
                tf.write_text(payload_str, encoding="utf-8")
            env = {
                **os.environ,
                "HOME": tmpdir,
                "XDG_CONFIG_HOME": tmpdir,
                "XDG_CACHE_HOME": tmpdir,
                "XDG_RUNTIME_DIR": tmpdir,
            }
            subprocess.run(["agy", "models"], env=env, capture_output=True, text=True, timeout=20, check=False)
            refreshed = json.loads(tf.read_text(encoding="utf-8"))
            if isinstance(refreshed, dict) and isinstance(refreshed.get("token"), dict):
                return str(refreshed["token"].get("access_token") or access_tok).strip()
    except Exception as exc:  # noqa: BLE001
        LOG.debug("Local isolated token refresh failed (%s)", type(exc).__name__)
    return access_tok


def probe_oauth_cloudcode(oauth_payload: dict[str, Any], cli_ver: str | None = None) -> dict[str, Any]:
    """Optional direct CloudCode probe (disabled by default for strict ToS safety)."""
    if os.environ.get("AGY_ALLOW_DIRECT_CLOUDCODE", "false").strip().lower() != "true":
        return {}
    token = _refresh_local_token(oauth_payload, cli_ver=cli_ver)
    if not token:
        return {}
    ua = _build_user_agent(cli_ver)
    out: dict[str, Any] = {}
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json", "User-Agent": ua}

    # 1. Quota & reset windows via fetchAvailableModels (0 chats, 0 tokens)
    for base in ("https://daily-cloudcode-pa.googleapis.com", "https://cloudcode-pa.googleapis.com"):
        try:
            req = urllib.request.Request(
                f"{base}/v1internal:fetchAvailableModels", data=b"{}", headers=headers, method="POST"
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
            models = data.get("models") if isinstance(data, dict) else None
            if not isinstance(models, dict):
                continue
            for kind, keys, substr in (
                (
                    "gemini",
                    ("gemini-4-hydrogen-sonar", "gemini-3.8-flash-tiered", "gemini-2.5-pro", "gemini-3-flash"),
                    "gemini",
                ),
                ("claude", ("claude-sonnet-4-6", "claude-opus-4-6-thinking", "gpt-oss-120b-medium"), "claude"),
            ):
                matched = [
                    models[k]["quotaInfo"]
                    for k in keys
                    if isinstance(models.get(k), dict) and isinstance(models[k].get("quotaInfo"), dict)
                ]
                if not matched:
                    matched = [
                        v["quotaInfo"]
                        for k, v in models.items()
                        if substr in k and isinstance(v, dict) and isinstance(v.get("quotaInfo"), dict)
                    ]
                if matched:
                    worst = min(matched, key=lambda q: float(q.get("remainingFraction") or 0.0))
                    rem = worst.get("remainingFraction")
                    if rem is not None:
                        out[f"{kind}_rem"] = float(rem)
                    rst = parse_iso_ts(str(worst.get("resetTime") or ""))
                    if rst:
                        out[f"{kind}_reset"] = rst
            break
        except Exception as exc:  # noqa: BLE001
            LOG.debug("CloudCode fetchAvailableModels failed on %s: %s", base, exc)

    # 2. Subscription tier & eligibility via loadCodeAssist
    for base in ("https://daily-cloudcode-pa.googleapis.com", "https://cloudcode-pa.googleapis.com"):
        try:
            req = urllib.request.Request(
                f"{base}/v1internal:loadCodeAssist",
                data=json.dumps({"metadata": {"ideType": "ANTIGRAVITY"}}).encode("utf-8"),
                headers=headers,
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
            if isinstance(data, dict):
                if isinstance(data.get("currentTier"), dict):
                    tier = data["currentTier"]
                    sub = str(tier.get("name") or tier.get("id") or "").strip()
                    if sub:
                        t_key, t_label, wk_usd, fh_usd = normalize_subscription_tier(sub)
                        out["subscription"] = t_label
                        out["plan_tier"] = t_key
                        if wk_usd > 0:
                            out["weekly_budget_usd"] = wk_usd
                            out["five_hour_budget_usd"] = fh_usd
                tiers = data.get("ineligibleTiers")
                if isinstance(tiers, list) and tiers:
                    first = tiers[0] if isinstance(tiers[0], dict) else {}
                    out["tos_healthy"] = False
                    out["tos_status"] = str(first.get("reasonCode") or "ineligible").lower()
                break
        except urllib.error.HTTPError as exc:
            if exc.code in (401, 403):
                out["tos_healthy"] = False
                out["tos_status"] = "verification_required" if exc.code == 403 else "auth_expired"
                break
        except Exception as exc:  # noqa: BLE001
            LOG.debug("CloudCode loadCodeAssist failed on %s: %s", base, exc)

    if isinstance(out.get("gemini_rem"), (int, float)) and out["gemini_rem"] <= 0.05:
        out["quota_exhausted"] = True
    return out


def _as_ts(val: Any) -> float | None:
    if isinstance(val, (int, float)) and float(val) > 0:
        f = float(val)
        return f / 1000.0 if f > 1e12 else f
    if isinstance(val, str) and val.strip():
        return parse_iso_ts(val.strip())
    return None


def load_family_config() -> dict[str, Any]:
    """Load optional manual family group overrides from AGY_FAMILY_GROUPS_FILE."""
    cfg_path = Path(os.environ.get("AGY_FAMILY_GROUPS_FILE", "/data/family_groups.json"))
    if not cfg_path.is_file():
        return {"groups": {}, "unlinked": []}
    try:
        data = json.loads(cfg_path.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            return {"groups": {}, "unlinked": []}
        return {
            "groups": data.get("groups") if isinstance(data.get("groups"), dict) else {},
            "unlinked": data.get("unlinked") if isinstance(data.get("unlinked"), list) else [],
        }
    except (OSError, json.JSONDecodeError):
        return {"groups": {}, "unlinked": []}


def save_family_config(groups: dict[str, list[str]], unlinked: list[str]) -> dict[str, Any]:
    """Persist manual family group overrides to AGY_FAMILY_GROUPS_FILE."""
    cfg_path = Path(os.environ.get("AGY_FAMILY_GROUPS_FILE", "/data/family_groups.json"))
    cfg_path.parent.mkdir(parents=True, exist_ok=True)
    payload = {"groups": groups, "unlinked": sorted({e.strip().lower() for e in unlinked if e.strip()})}
    cfg_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


def reconcile_family_accounts(account_quotas: dict[str, dict[str, Any]]) -> dict[str, list[str]]:
    """Group Google Family accounts by manual config, explicit ID, or shared reset, propagating ToS & quota."""
    cfg = load_family_config()
    unlinked_set = {str(e).strip().lower() for e in cfg.get("unlinked", [])}
    explicit_groups: dict[str, list[str]] = {}
    manual_assigned: set[str] = set()
    for gid, members in (cfg.get("groups") or {}).items():
        if isinstance(members, list):
            clean_m = [str(m).strip() for m in members if str(m).strip() in account_quotas]
            if len(clean_m) > 1:
                explicit_groups[str(gid)] = clean_m
                manual_assigned.update(m.lower() for m in clean_m)

    reset_buckets: list[tuple[float, list[str]]] = []

    for email in sorted(account_quotas):
        info = account_quotas[email]
        if not isinstance(info, dict):
            continue
        if email.lower() in unlinked_set or email.lower() in manual_assigned:
            continue
        fg = info.get("family_group")
        if isinstance(fg, str) and fg.strip():
            explicit_groups.setdefault(fg.strip(), []).append(email)
            continue
        rst = _as_ts(info.get("gemini_weekly_reset")) or _as_ts(info.get("claude_weekly_reset"))
        if rst is None:
            continue
        matched = False
        for bucket_ts, members in reset_buckets:
            if abs(bucket_ts - rst) <= 2.0:
                members.append(email)
                matched = True
                break
        if not matched:
            reset_buckets.append((rst, [email]))

    groups: dict[str, list[str]] = {}
    for gid, members in explicit_groups.items():
        if len(members) > 1:
            groups[gid] = members
    idx = 1
    for _, members in reset_buckets:
        if len(members) > 1:
            while f"family_{idx}" in groups:
                idx += 1
            groups[f"family_{idx}"] = members
            idx += 1

    quota_fields = (
        "gemini_rem",
        "gemini_weekly_rem",
        "claude_rem",
        "claude_weekly_rem",
        "gemini_reset",
        "claude_reset",
        "gemini_weekly_reset",
        "claude_weekly_reset",
    )

    for gid, members in groups.items():
        # 1. Find any member with a ToS / ineligibility ban (propagates to entire family)
        banned_source: tuple[str, str] | None = None
        for em in members:
            inf = account_quotas[em]
            st = str(inf.get("tos_status") or "ok").strip().lower()
            if inf.get("tos_healthy") is False and st not in _NON_TOS_STATUSES:
                banned_source = (em, st)
                break

        # 2. Find freshest member with quota data and any exhausted member
        freshest_info: dict[str, Any] | None = None
        freshest_ts = -1.0
        any_exhausted = False
        for em in members:
            inf = account_quotas[em]
            if inf.get("quota_exhausted"):
                any_exhausted = True
            ts = float(inf.get("last_checked") or 0)
            has_q = inf.get("gemini_rem") is not None or inf.get("claude_rem") is not None
            if has_q and ts >= freshest_ts:
                freshest_ts = ts
                freshest_info = inf

        # 3. Sync family metadata, shared quota, and ToS status across all members
        for em in members:
            inf = account_quotas[em]
            inf["family_group"] = gid
            inf["family_members"] = members
            if freshest_info is not None:
                cur_ts = float(inf.get("last_checked") or 0)
                for qk in quota_fields:
                    if inf.get(qk) is None or cur_ts < freshest_ts:
                        if freshest_info.get(qk) is not None:
                            inf[qk] = freshest_info[qk]
            if any_exhausted:
                inf["quota_exhausted"] = True
                inf["eligible"] = False
                if inf.get("gemini_rem") is None or float(inf.get("gemini_rem") or 0) > 0.05:
                    inf["gemini_rem"] = 0.0
                if str(inf.get("tos_status") or "ok").lower() == "ok":
                    inf["tos_status"] = "family_quota_exhausted"
            if banned_source is not None:
                src_em, src_st = banned_source
                inf["tos_healthy"] = False
                inf["eligible"] = False
                inf["quota_exhausted"] = True
                inf["gemini_rem"] = 0.0
                inf["gemini_weekly_rem"] = 0.0
                inf["claude_rem"] = 0.0
                inf["claude_weekly_rem"] = 0.0
                if em != src_em:
                    inf["tos_source_account"] = src_em
                    if str(inf.get("tos_status") or "ok").lower() in ("ok", "family_quota_exhausted"):
                        inf["tos_status"] = "family_tos_ban"
                else:
                    inf["tos_status"] = src_st
            else:
                gw = inf.get("gemini_weekly_rem")
                gr = inf.get("gemini_rem")
                if isinstance(gw, (int, float)):
                    if isinstance(gr, (int, float)):
                        inf["gemini_rem"] = min(float(gr), float(gw))
                    if float(gw) <= 0.05:
                        inf["quota_exhausted"] = True
                        inf["eligible"] = False
                cw = inf.get("claude_weekly_rem")
                cr = inf.get("claude_rem")
                if isinstance(cw, (int, float)) and isinstance(cr, (int, float)):
                    inf["claude_rem"] = min(float(cr), float(cw))

    return groups
