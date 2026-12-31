"""Account quota probing, ToS ban checks, and agy-auth overlay helpers."""

from __future__ import annotations

import logging
import threading
import time
from collections.abc import Callable
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from agy_quota_probe import extract_quota_buckets
from token_inspector import inspect_token_health, mask_email

logger = logging.getLogger("antigravity.quota_service")


def _ban_metadata_fields(email: str, ban: dict[str, Any]) -> dict[str, Any]:
    """Extract normalized ToS ban metadata fields for API/UI payloads."""
    appeal_url = ban.get("appeal_url")
    if not appeal_url:
        try:
            from agy_quota_probe import build_tos_appeal_url

            appeal_url = build_tos_appeal_url(email, None)
        except ImportError:
            appeal_url = None
    return {
        "tos_healthy": False,
        "tos_status": str(ban.get("status") or "tos_violation"),
        "tos_reason": ban.get("reason"),
        "tos_appeal_url": appeal_url,
        "tos_reason_detail": ban.get("reason_detail"),
        "tos_next_recheck_ts": ban.get("next_recheck_ts"),
        "tos_recheck_count": int(ban.get("recheck_count") or 0),
        "tos_confirmed_ban": True,
        "eligible": False,
        "quota_exhausted": True,
        "gemini_rem": 0.0,
    }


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
            out_cached.update(_ban_metadata_fields(email, ban))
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
        raw_g_rem = buckets.get("gemini_rem")
        raw_g_wk = buckets.get("gemini_weekly_rem")
        g_rem = float(raw_g_rem) if isinstance(raw_g_rem, (int, float)) else 0.0
        g_wk = float(raw_g_wk) if isinstance(raw_g_wk, (int, float)) else 0.0
        if g_rem <= 0.01:
            g_rem = 0.0
        if g_wk <= 0.01:
            g_wk = 0.0
            g_rem = 0.0
        exhausted = bool(buckets.get("quota_exhausted", False)) or g_rem <= 0.01

    if (
        tos_ok
        and tos_status not in ("ok", "rate_limited")
        and (force or (isinstance(g_rem, (int, float)) and float(g_rem) > 0.01))
    ):
        tos_ok, tos_status = probe_tos_fn(oauth_data, email, force=force)

    sub_label = buckets.get("subscription") or prev_info.get("subscription")
    plan_tier = buckets.get("plan_tier") or prev_info.get("plan_tier")
    tier_source: str | None = prev_info.get("tier_source")
    try:
        from agy_quota_probe import lookup_cached_tier

        cached_tier = lookup_cached_tier(email)
    except Exception as exc:  # noqa: BLE001
        logger.debug("Tier cache lookup failed for %s (%s)", mask_email(email), type(exc).__name__)
        cached_tier = None
    if cached_tier and cached_tier.get("source") in ("manual", "override"):
        cached_plan = cached_tier.get("plan_tier")
        if cached_plan and str(cached_plan).lower() != "unknown":
            plan_tier = cached_plan
            sub_label = cached_tier.get("subscription") or sub_label
            tier_source = str(cached_tier.get("source"))
    elif cached_tier and cached_tier.get("source") == "omniroute":
        cached_plan = str(cached_tier.get("plan_tier") or "").lower()
        live_plan = str(buckets.get("plan_tier") or "").lower()
        # Keep OmniRoute's pro_trial hint when Google only reports generic "pro",
        # otherwise let live Google tier (e.g. "ultra" or upgraded "pro") win.
        if (
            cached_plan
            and cached_plan != "unknown"
            and (not live_plan or live_plan == "unknown" or (cached_plan == "pro_trial" and live_plan == "pro"))
        ):
            plan_tier = cached_plan
            sub_label = cached_tier.get("subscription") or sub_label
            tier_source = "omniroute"
        elif live_plan and live_plan != "unknown":
            tier_source = "auto"
    elif not sub_label or not plan_tier or str(plan_tier).lower() == "unknown":
        if cached_tier:
            cached_sub = cached_tier.get("subscription")
            cached_plan = cached_tier.get("plan_tier")
            if cached_plan and str(cached_plan).lower() != "unknown":
                plan_tier = cached_plan
                sub_label = cached_sub or sub_label
                tier_source = str(cached_tier.get("source") or "auto")
            else:
                sub_label = sub_label or cached_sub
    else:
        if plan_tier and str(plan_tier).lower() != "unknown":
            tier_source = tier_source or "auto"
            try:
                from agy_quota_probe import store_cached_tier

                store_cached_tier(
                    email,
                    str(plan_tier),
                    str(sub_label),
                    float(buckets.get("weekly_budget_usd") or 0.0),
                    float(buckets.get("five_hour_budget_usd") or 0.0),
                )
            except Exception as exc:  # noqa: BLE001
                logger.debug("Tier cache store failed for %s (%s)", mask_email(email), type(exc).__name__)

    raw_c_rem = buckets.get("claude_rem")
    raw_c_wk = buckets.get("claude_weekly_rem")
    c_rem = (0.0 if float(raw_c_rem) <= 0.01 else float(raw_c_rem)) if isinstance(raw_c_rem, (int, float)) else None
    c_wk = (0.0 if float(raw_c_wk) <= 0.01 else float(raw_c_wk)) if isinstance(raw_c_wk, (int, float)) else None
    gemini_exhausted = (
        bool(ban)
        or bool(buckets.get("quota_exhausted", False))
        or (isinstance(g_rem, (int, float)) and g_rem <= 0.01)
        or (isinstance(g_wk, (int, float)) and g_wk <= 0.01)
    )
    claude_available = c_rem is not None or c_wk is not None
    claude_exhausted = (
        (not claude_available) or (c_rem is not None and c_rem <= 0.01) or (c_wk is not None and c_wk <= 0.01)
    )
    if not ban:
        exhausted = gemini_exhausted and claude_exhausted

    info: dict[str, Any] = {
        "email": email,
        "gemini_rem": g_rem,
        "gemini_weekly_rem": g_wk,
        "claude_rem": c_rem,
        "claude_weekly_rem": c_wk,
        "gemini_exhausted": gemini_exhausted,
        "claude_exhausted": claude_exhausted,
        "gemini_reset": buckets.get("gemini_reset"),
        "claude_reset": buckets.get("claude_reset"),
        "gemini_weekly_reset": buckets.get("gemini_weekly_reset"),
        "claude_weekly_reset": buckets.get("claude_weekly_reset"),
        "tos_healthy": tos_ok,
        "tos_status": tos_status,
        "tos_appeal_url": (ban.get("appeal_url") if ban else buckets.get("appeal_url")) or None,
        "tos_reason_detail": (ban.get("reason_detail") if ban else buckets.get("reason_detail")) or None,
        "tos_next_recheck_ts": ban.get("next_recheck_ts") if ban else None,
        "tos_recheck_count": int(ban.get("recheck_count") or 0) if ban else 0,
        "tos_confirmed_ban": bool(ban),
        "quota_exhausted": exhausted,
        "eligible": tos_ok and not exhausted,
        "subscription": sub_label,
        "plan_tier": plan_tier,
        "tier_source": tier_source,
        "last_checked": int(now),
        "quota_source": "local",
        "stale": False,
        **tok_health,
    }
    if ban:
        info.update(_ban_metadata_fields(email, ban))
        info["gemini_weekly_rem"] = 0.0
    if g_rem is not None or g_wk is not None or not tos_ok:
        with cache_lock:
            quota_cache[email] = (now, info)
    return info


def _clear_cached_tos_for_emails(
    emails: list[str],
    *,
    quota_cache: dict[str, tuple[float, dict[str, Any]]],
    tos_cache: dict[str, tuple[float, tuple[bool, str]]],
    cache_lock: threading.Lock,
    recovered_at: str,
) -> None:
    with cache_lock:
        for em in emails:
            for k in list(tos_cache.keys()):
                if k.lower() == em.lower():
                    tos_cache.pop(k, None)
            for k, (ts, entry) in list(quota_cache.items()):
                if k.lower() == em.lower():
                    updated = dict(entry)
                    updated["tos_healthy"] = True
                    updated["tos_status"] = "unbanned"
                    updated["tos_recovered_at"] = recovered_at
                    updated["tos_confirmed_ban"] = False
                    for drop_k in (
                        "tos_reason",
                        "tos_appeal_url",
                        "tos_reason_detail",
                        "tos_next_recheck_ts",
                        "tos_source_account",
                    ):
                        updated.pop(drop_k, None)
                    updated["tos_recheck_count"] = 0
                    updated["quota_exhausted"] = False
                    updated["eligible"] = True
                    quota_cache[k] = (ts, updated)


def recheck_account_tos_impl(
    email: str,
    *,
    manual_unban: bool = False,
    files_map: dict[str, tuple[dict[str, Any], float | None]],
    quota_cache: dict[str, tuple[float, dict[str, Any]]],
    tos_cache: dict[str, tuple[float, tuple[bool, str]]],
    cache_lock: threading.Lock,
    run_usage_fn: Callable[[dict[str, Any]], Any],
    persist_cache: Callable[[], None],
) -> dict[str, Any]:
    """Re-check or manually unban a ToS-flagged account and cascade sibling cleanup."""
    from tos_log_watcher import clear_tos_ban_with_siblings, is_account_banned, record_ban_recheck_attempt

    target = str(email or "").strip()
    if not target:
        return {"ok": False, "error": "missing_email"}
    low = target.lower()
    matched_key = next((k for k in files_map if k.lower() == low), None)
    oauth_data = files_map[matched_key][0] if matched_key else None
    ban = is_account_banned(low)
    now = time.time()
    now_iso = datetime.now(UTC).isoformat().replace("+00:00", "Z")

    if manual_unban:
        cleared = clear_tos_ban_with_siblings(low)
        all_cleared = sorted({low, *cleared})
        _clear_cached_tos_for_emails(
            all_cleared,
            quota_cache=quota_cache,
            tos_cache=tos_cache,
            cache_lock=cache_lock,
            recovered_at=now_iso,
        )
        info: dict[str, Any] = {
            "email": matched_key or target,
            "tos_healthy": True,
            "tos_status": "unbanned",
            "tos_recovered_at": now_iso,
            "tos_confirmed_ban": False,
        }
        if oauth_data is not None:
            raw_res = run_usage_fn(oauth_data)
            usage, cli_err = raw_res if isinstance(raw_res, tuple) else (raw_res, {})
            buckets = extract_quota_buckets(usage) if isinstance(usage, dict) else {}
            if isinstance(cli_err, dict):
                buckets.update(cli_err)
            if buckets.get("gemini_rem") is not None or buckets.get("gemini_weekly_rem") is not None:
                info.update(
                    {
                        "gemini_rem": buckets.get("gemini_rem"),
                        "gemini_weekly_rem": buckets.get("gemini_weekly_rem"),
                        "claude_rem": buckets.get("claude_rem"),
                        "claude_weekly_rem": buckets.get("claude_weekly_rem"),
                        "gemini_reset": buckets.get("gemini_reset"),
                        "gemini_weekly_reset": buckets.get("gemini_weekly_reset"),
                        "last_checked": int(now),
                    }
                )
        with cache_lock:
            quota_cache[matched_key or target] = (now, {**(quota_cache.get(matched_key or target, (0, {}))[1]), **info})
        persist_cache()
        return {
            "ok": True,
            "email": matched_key or target,
            "recovered": True,
            "manual_unban": True,
            "cleared_accounts": cleared,
            "tos_status": "unbanned",
            "tos_healthy": True,
            "tos_recovered_at": now_iso,
            "account_info": info,
        }

    if oauth_data is None:
        return {"ok": False, "error": "account_not_found", "email": target}
    raw_res = run_usage_fn(oauth_data)
    usage, cli_err = raw_res if isinstance(raw_res, tuple) else (raw_res, {})
    buckets = extract_quota_buckets(usage) if isinstance(usage, dict) else {}
    if isinstance(cli_err, dict) and cli_err:
        buckets.update(cli_err)
    has_quota = buckets.get("gemini_rem") is not None or buckets.get("gemini_weekly_rem") is not None
    tos_bad = buckets.get("tos_healthy") is False or (isinstance(cli_err, dict) and cli_err.get("tos_healthy") is False)
    if isinstance(usage, dict) and has_quota and not tos_bad:
        cleared = clear_tos_ban_with_siblings(low)
        _clear_cached_tos_for_emails(
            sorted({low, *cleared}),
            quota_cache=quota_cache,
            tos_cache=tos_cache,
            cache_lock=cache_lock,
            recovered_at=now_iso,
        )
        info = {
            "email": matched_key or target,
            "gemini_rem": buckets.get("gemini_rem"),
            "gemini_weekly_rem": buckets.get("gemini_weekly_rem"),
            "claude_rem": buckets.get("claude_rem"),
            "claude_weekly_rem": buckets.get("claude_weekly_rem"),
            "gemini_reset": buckets.get("gemini_reset"),
            "claude_reset": buckets.get("claude_reset"),
            "gemini_weekly_reset": buckets.get("gemini_weekly_reset"),
            "claude_weekly_reset": buckets.get("claude_weekly_reset"),
            "tos_healthy": True,
            "tos_status": "unbanned",
            "tos_recovered_at": now_iso,
            "tos_confirmed_ban": False,
            "tos_recheck_count": 0,
            "quota_exhausted": bool(buckets.get("quota_exhausted", False)),
            "eligible": not bool(buckets.get("quota_exhausted", False)),
            "last_checked": int(now),
            "quota_source": "local",
            "stale": False,
        }
        with cache_lock:
            quota_cache[matched_key or target] = (now, info)
        persist_cache()
        return {
            "ok": True,
            "email": matched_key or target,
            "recovered": True,
            "cleared_accounts": cleared,
            "tos_status": "unbanned",
            "tos_healthy": True,
            "tos_recovered_at": now_iso,
            "account_info": info,
        }

    new_url = (cli_err.get("appeal_url") if isinstance(cli_err, dict) else None) or buckets.get("appeal_url")
    new_detail = (cli_err.get("reason_detail") if isinstance(cli_err, dict) else None) or buckets.get("reason_detail")
    updated_ban = record_ban_recheck_attempt(low, now, appeal_url=new_url, reason_detail=new_detail) if ban else {}
    tos_st = str(
        (cli_err.get("tos_status") if isinstance(cli_err, dict) else None)
        or buckets.get("tos_status")
        or (updated_ban.get("status") if updated_ban else None)
        or "tos_violation"
    )
    if updated_ban:
        with cache_lock:
            prev = dict(quota_cache.get(matched_key or target, (now, {"email": matched_key or target}))[1])
            prev.update(_ban_metadata_fields(matched_key or target, updated_ban))
            quota_cache[matched_key or target] = (now, prev)
        persist_cache()
    return {
        "ok": True,
        "email": matched_key or target,
        "recovered": False,
        "tos_healthy": False,
        "tos_status": tos_st,
        "tos_appeal_url": updated_ban.get("appeal_url") or new_url,
        "tos_reason_detail": updated_ban.get("reason_detail") or new_detail,
        "tos_next_recheck_ts": updated_ban.get("next_recheck_ts"),
        "tos_recheck_count": int(updated_ban.get("recheck_count") or 0),
    }
