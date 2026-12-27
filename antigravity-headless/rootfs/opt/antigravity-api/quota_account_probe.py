"""Account quota probing, ToS ban checks, and agy-auth overlay helpers."""

from __future__ import annotations

import logging
import threading
import time
from collections.abc import Callable
from pathlib import Path
from typing import Any

from agy_quota_probe import extract_quota_buckets
from token_inspector import inspect_token_health

logger = logging.getLogger("antigravity.quota_service")


def get_confirmed_tos_ban(email: str) -> dict[str, Any] | None:
    try:
        from tos_log_watcher import is_account_banned

        return is_account_banned(email)
    except ImportError:
        return None


def verify_account_not_banned(email: str) -> tuple[bool, str]:
    """Verify whether an account has any confirmed ToS ban in /data/tos_bans.json."""
    ban = get_confirmed_tos_ban(email)
    if ban:
        return False, str(ban.get("status") or "tos_violation")
    return True, "ok"


def get_agy_auth_overlay() -> tuple[dict[str, Any], dict[str, dict[str, Any]]]:
    """Return (summary, per_email_metadata) from `agy-auth` when available."""
    try:
        import agy_auth_client
        from agy_auth_key_backup import get_key_backup_status

        available = agy_auth_client.is_available()
        if not available:
            return {"available": False, "key_backup": get_key_backup_status()}, {}
        summary: dict[str, Any] = {
            "available": True,
            "version": agy_auth_client.version(),
            "key_backup": get_key_backup_status(),
        }
        try:
            st = agy_auth_client.status()
            summary["slot"] = st.get("slot")
            summary["session_flag"] = st.get("session_flag")
        except agy_auth_client.AgyAuthError as exc:
            logger.debug("agy-auth status skipped: %s", exc)
        meta: dict[str, dict[str, Any]] = {}
        try:
            listed = agy_auth_client.list_accounts(no_usage=True, no_sync=True)
            for item in listed.get("accounts") or []:
                if isinstance(item, dict) and item.get("email"):
                    em = str(item["email"]).strip()
                    meta[em] = {
                        "account_id": item.get("id"),
                        "alias": item.get("alias"),
                        "auth_method": item.get("auth_method"),
                        "gcp_project": item.get("gcp_project"),
                        "plan": item.get("plan"),
                    }
        except agy_auth_client.AgyAuthError as exc:
            logger.debug("agy-auth list metadata skipped: %s", exc)
        return summary, meta
    except Exception as exc:
        logger.debug("agy-auth overlay skipped: %s", exc)
        return {"available": False}, {}


def probe_account_payload(
    oauth_data: dict[str, Any],
    email: str,
    *,
    force: bool = False,
    is_active: bool = False,
    file_mtime: float | None = None,
    quota_cache: dict[str, tuple[float, dict[str, Any]]],
    tos_cache: dict[str, tuple[float, tuple[bool, str]]],
    cache_lock: threading.Lock,
    quota_cache_ttl: float,
    accounts_dir: Path,
    file_mtime_fn: Callable[[Path], float | None],
    refresh_token_fn: Callable[[dict[str, Any], str, bool], dict[str, Any]],
    run_usage_fn: Callable[[dict[str, Any]], Any],
    probe_tos_fn: Callable[..., tuple[bool, str]],
) -> dict[str, Any]:
    now = time.time()
    with cache_lock:
        cached = quota_cache.get(email)
    prev_info = dict(cached[1]) if cached else {}
    tok_health = inspect_token_health(oauth_data, file_mtime=file_mtime)
    if tok_health["token_status"] == "expired_refreshable":
        oauth_data = refresh_token_fn(oauth_data, email, is_active)
        tok_health = inspect_token_health(oauth_data, file_mtime=file_mtime_fn(accounts_dir / f"{email}.json"))

    if not force and cached and (now - cached[0]) < quota_cache_ttl:
        out_cached = {**cached[1], **tok_health}
        ban = get_confirmed_tos_ban(email)
        if ban:
            out_cached.update(
                {
                    "tos_healthy": False,
                    "tos_status": ban.get("status") or "tos_violation",
                    "tos_reason": ban.get("reason"),
                    "eligible": False,
                    "quota_exhausted": True,
                    "gemini_rem": 0.0,
                }
            )
        return out_cached

    raw_usage_res = run_usage_fn(oauth_data)
    if isinstance(raw_usage_res, tuple):
        usage, cli_err = raw_usage_res
    else:
        usage, cli_err = raw_usage_res, {}
    buckets = extract_quota_buckets(usage) if isinstance(usage, dict) else {}
    if isinstance(cli_err, dict) and cli_err:
        for k, v in cli_err.items():
            buckets[k] = v

    if not buckets and prev_info:
        # Preserve last known quota on timeout/transient CLI failure rather than wiping data.
        return {**prev_info, **tok_health, "stale": True}

    ban = get_confirmed_tos_ban(email)
    if ban:
        # Confirmed ToS bans in /data/tos_bans.json can NEVER be cleared by `agy usage --json` returning 100%.
        tos_ok = False
        tos_status = str(ban.get("status") or "tos_violation")
        g_rem = 0.0
        g_wk = 0.0
        exhausted = True
    elif buckets.get("tos_healthy") is False:
        tos_ok = False
        tos_status = str(buckets.get("tos_status") or "tos_violation")
        with cache_lock:
            tos_cache[email] = (now, (tos_ok, tos_status))
    elif isinstance(usage, dict) and (
        buckets.get("gemini_rem") is not None or buckets.get("gemini_weekly_rem") is not None
    ):
        tos_ok = True
        tos_status = str(buckets.get("tos_status") or "ok")
        with cache_lock:
            tos_cache[email] = (now, (tos_ok, tos_status))
    else:
        tos_ok = bool(buckets.get("tos_healthy", prev_info.get("tos_healthy", True)))
        tos_status = str(buckets.get("tos_status") or prev_info.get("tos_status") or ("ok" if tos_ok else "violation"))

    if not ban:
        g_rem = buckets.get("gemini_rem")
        g_wk = buckets.get("gemini_weekly_rem")
        if isinstance(g_rem, (int, float)) and float(g_rem) <= 0.01:
            g_rem = 0.0
        if isinstance(g_wk, (int, float)) and float(g_wk) <= 0.01:
            g_wk = 0.0
            g_rem = 0.0
        exhausted = bool(buckets.get("quota_exhausted", False)) or (
            isinstance(g_rem, (int, float)) and float(g_rem) <= 0.01
        )

    if (
        tos_ok
        and tos_status not in ("ok", "rate_limited")
        and (force or (isinstance(g_rem, (int, float)) and float(g_rem) > 0.01))
    ):
        tos_ok, tos_status = probe_tos_fn(oauth_data, email, force=force)

    sub_label = buckets.get("subscription") or prev_info.get("subscription")
    plan_tier = buckets.get("plan_tier") or prev_info.get("plan_tier")
    if not sub_label or not plan_tier or str(plan_tier).lower() == "unknown":
        try:
            from agy_quota_probe import lookup_cached_tier

            cached_tier = lookup_cached_tier(email)
            if cached_tier:
                cached_sub = cached_tier.get("subscription")
                cached_plan = cached_tier.get("plan_tier")
                if cached_plan and str(cached_plan).lower() != "unknown":
                    plan_tier = cached_plan
                    sub_label = cached_sub or sub_label
                else:
                    sub_label = sub_label or cached_sub
        except Exception as exc:
            logger.debug("Tier cache lookup failed for %s: %s", email, exc)
    else:
        if plan_tier and str(plan_tier).lower() != "unknown":
            try:
                from agy_quota_probe import store_cached_tier

                store_cached_tier(
                    email,
                    str(plan_tier),
                    str(sub_label),
                    float(buckets.get("weekly_budget_usd") or 0.0),
                    float(buckets.get("five_hour_budget_usd") or 0.0),
                )
            except Exception as exc:
                logger.debug("Tier cache store failed for %s: %s", email, exc)

    info: dict[str, Any] = {
        "email": email,
        "gemini_rem": g_rem,
        "gemini_weekly_rem": g_wk,
        "claude_rem": 0.0
        if isinstance(buckets.get("claude_rem"), (int, float)) and float(buckets["claude_rem"]) <= 0.01
        else buckets.get("claude_rem"),
        "claude_weekly_rem": 0.0
        if isinstance(buckets.get("claude_weekly_rem"), (int, float)) and float(buckets["claude_weekly_rem"]) <= 0.01
        else buckets.get("claude_weekly_rem"),
        "gemini_reset": buckets.get("gemini_reset"),
        "claude_reset": buckets.get("claude_reset"),
        "gemini_weekly_reset": buckets.get("gemini_weekly_reset"),
        "claude_weekly_reset": buckets.get("claude_weekly_reset"),
        "tos_healthy": tos_ok,
        "tos_status": tos_status,
        "quota_exhausted": exhausted,
        "eligible": tos_ok and not exhausted,
        "subscription": sub_label,
        "plan_tier": plan_tier,
        "last_checked": int(now),
        "quota_source": "local",
        "stale": False,
        **tok_health,
    }
    if g_rem is not None or g_wk is not None or not tos_ok:
        with cache_lock:
            quota_cache[email] = (now, info)
    return info
