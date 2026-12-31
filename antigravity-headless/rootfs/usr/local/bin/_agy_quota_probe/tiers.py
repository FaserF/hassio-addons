"""Tier normalization, 24h tier cache, CLI version/ToS detection, and timestamp parsing."""

from __future__ import annotations

import json
import logging
import os
import re
import time
from datetime import datetime
from pathlib import Path
from typing import Any

LOG = logging.getLogger("agy-status-server")

_SEMVER_RE = re.compile(r"\b(\d+\.\d+\.\d+(?:[-+._a-zA-Z0-9]*)?)\b")
_GOOGLE_URL_RE = re.compile(r"https://(?:accounts\.google\.com|support\.google\.com)/[^\s\"'<>\\)]+")
DEFAULT_TOS_APPEAL_URL = "https://support.google.com/accounts/contact/suspended"
_URL_KEYS = ("validationUrl", "validation_url", "appealUrl", "appeal_url")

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
    if low in ("antigravity", "google antigravity"):
        return "unknown", "Unknown", 0.0, 0.0
    return "unknown", text, 0.0, 0.0


def _tier_cache_path() -> Path:
    base = Path(os.environ.get("AGY_CLI_DATA_DIR", "/root/.gemini/antigravity-cli"))
    return base / "tier_cache.json"


def lookup_cached_tier(email: str, max_age_secs: float = 86400.0) -> dict[str, Any] | None:
    """Return tier for email: manual override > AGY_TIER_OVERRIDES > auto tier_cache."""
    em = email.strip().lower()
    if not em:
        return None
    try:
        from _agy_quota_probe.tier_store import load_tier_overrides

        ov_entry = load_tier_overrides().get(em)
        if ov_entry:
            return dict(ov_entry)
    except Exception as exc:  # noqa: BLE001
        LOG.debug("Persistent tier store lookup failed: %s", exc)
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
            return {**entry, "source": str(entry.get("source") or "auto")}
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        LOG.debug("Tier cache read failed: %s", exc)
    return None


def store_cached_tier(email: str, plan_tier: str, subscription: str, wk_usd: float = 0.0, fh_usd: float = 0.0) -> None:
    """Persist subscription tier metadata to local 24h cache (never overwriting manual overrides)."""
    em = email.strip().lower()
    if not em or not plan_tier or plan_tier == "unknown":
        return
    try:
        from _agy_quota_probe.tier_store import load_tier_overrides

        if load_tier_overrides().get(em, {}).get("source") == "manual":
            return
    except Exception as exc:  # noqa: BLE001
        LOG.debug("Persistent tier store check skipped: %s", exc)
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


def extract_google_url(obj: Any) -> str | None:
    """Extract validation/appeal or Google accounts/support URL from JSON payloads or raw text."""
    if isinstance(obj, dict):
        for key in _URL_KEYS:
            val = obj.get(key)
            if isinstance(val, str) and val.strip().startswith("https://"):
                return val.strip()[:512]
        for sub_key in ("ineligibleTiers", "error", "details", "command"):
            if sub_key in obj:
                found = extract_google_url(obj[sub_key])
                if found:
                    return found
        for val in obj.values():
            found = extract_google_url(val)
            if found:
                return found
    elif isinstance(obj, list):
        for item in obj:
            found = extract_google_url(item)
            if found:
                return found
    elif isinstance(obj, str):
        m = _GOOGLE_URL_RE.search(obj)
        if m:
            return m.group(0).rstrip(".,;:")[:512]
    return None


def build_tos_appeal_url(email: str, captured_url: str | None = None) -> str:
    """Return captured Google appeal/validation URL or the canonical Google support appeal URL."""
    _ = email
    cand = str(captured_url or "").strip()
    if cand.startswith("https://"):
        return cand[:512]
    return DEFAULT_TOS_APPEAL_URL


def _extract_reason_detail(parsed: dict[str, Any] | None, combined: str) -> str:
    if isinstance(parsed, dict):
        tiers = parsed.get("ineligibleTiers")
        if isinstance(tiers, list) and tiers and isinstance(tiers[0], dict):
            msg = str(tiers[0].get("reasonMessage") or tiers[0].get("validationMessage") or "").strip()
            if msg:
                return msg[:240]
        err = parsed.get("error") or (parsed.get("command") or {}).get("error")
        if isinstance(err, dict) and err.get("message"):
            return str(err["message"]).strip()[:240]
        if isinstance(err, str) and err.strip():
            return err.strip()[:240]
    for line in combined.splitlines():
        low = line.lower()
        if any(tok in low for tok in _TOS_REASON_TOKENS):
            return line.strip()[:240]
    return combined.strip()[:240]


def detect_cli_tos_error(returncode: int, stdout: str, stderr: str) -> dict[str, Any]:
    """Detect ToS bans, auth errors, or rate limits from CLI stdout/stderr (even on non-zero exit)."""
    combined = f"{stdout or ''}\n{stderr or ''}".strip()
    parsed: dict[str, Any] | None = None
    if stdout and stdout.strip().startswith("{"):
        try:
            raw_parsed = json.loads(stdout)
            if isinstance(raw_parsed, dict):
                parsed = raw_parsed
                tiers = parsed.get("ineligibleTiers")
                if isinstance(tiers, list) and tiers:
                    first = tiers[0] if isinstance(tiers[0], dict) else {}
                    reason = str(first.get("reasonCode") or "account_ineligible").strip().lower()
                    url = extract_google_url(first) or extract_google_url(parsed) or extract_google_url(combined)
                    return {
                        "tos_healthy": False,
                        "tos_status": reason,
                        "eligible": False,
                        "appeal_url": build_tos_appeal_url("", url),
                        "reason_detail": _extract_reason_detail(parsed, combined),
                    }
                err_obj = parsed.get("error") or (parsed.get("command") or {}).get("error")
                if err_obj:
                    combined = f"{combined}\n{json.dumps(err_obj)}"
        except json.JSONDecodeError as exc:
            LOG.debug("Could not parse CLI stdout as JSON for ToS check: %s", exc)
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
            url = extract_google_url(parsed) or extract_google_url(combined)
            return {
                "tos_healthy": False,
                "tos_status": status,
                "eligible": False,
                "appeal_url": build_tos_appeal_url("", url),
                "reason_detail": _extract_reason_detail(parsed, combined),
            }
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


def _as_ts(val: Any) -> float | None:
    """Convert epoch seconds/ms or ISO string into UTC epoch seconds."""
    if isinstance(val, (int, float)) and float(val) > 0:
        f = float(val)
        return f / 1000.0 if f > 1e12 else f
    if isinstance(val, str) and val.strip():
        return parse_iso_ts(val.strip())
    return None
