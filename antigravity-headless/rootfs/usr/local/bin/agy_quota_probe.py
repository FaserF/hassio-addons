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
        rem_f = float(rem) / 100.0 if float(rem) > 1.0 else float(rem)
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
        out["subscription"] = str(cal["detectedPlan"])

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

    g_rem = out.get("gemini_rem")
    if isinstance(g_rem, (int, float)) and g_rem <= 0.05:
        out["quota_exhausted"] = True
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
    sess_quota_pct = kpis.get("sessionQuotaPct")
    if sess_quota_pct is None and isinstance(cal.get("weeklyBudgetUsd"), (int, float)) and cal["weeklyBudgetUsd"] > 0:
        sess_quota_pct = round((cost_today / float(cal["weeklyBudgetUsd"])) * 100.0, 1)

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
    }
    if isinstance(cal, dict) and cal.get("detectedPlan"):
        out["subscription"] = str(cal["detectedPlan"])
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
            tf.write_text(json.dumps(oauth_payload), encoding="utf-8")
            os.chmod(tf, 0o600)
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
        LOG.debug("Local isolated token refresh failed: %s", exc)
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
                        out["subscription"] = sub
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
