"""Direct local multi-account OAuth, staggered quota probing, and account switching."""

from __future__ import annotations

import json
import logging
import os
import platform
import tempfile
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from account_switcher import (
    logout_active_account_impl,
    rotate_active_account_impl,
    switch_active_account_impl,
)
from agy_quota_probe import (
    extract_quota_buckets,
    reconcile_family_accounts,
)
from config import ACCOUNTS_DIR, OAUTH_FILE
from quota_cache_store import load_quota_cache, save_quota_cache
from quota_cli_probe import (
    probe_tos_via_cli,
    refresh_local_token_file,
    run_agy_usage_json,
)
from quota_ranking import (
    TOS_BAD_STATUSES,
    _iso_reset,
    _iso_to_epoch,
    _present_account,
    account_rank_key,
    rank_accounts,
)
from token_inspector import extract_account_email, inspect_token_health

logger = logging.getLogger("antigravity.quota_service")

__all__ = [
    "TOS_BAD_STATUSES",
    "_iso_reset",
    "_iso_to_epoch",
    "_present_account",
    "account_rank_key",
    "export_accounts_map",
    "get_cached_accounts_snapshot",
    "list_accounts",
    "logout_active_account",
    "probe_all_accounts_quota",
    "probe_single_account",
    "rank_accounts",
    "refresh_cache_from_disk",
    "rotate_active_account",
    "switch_active_account",
    "sync_current_oauth_to_accounts",
]

_QUOTA_CACHE_TTL = 120.0
_PEER_FRESH_TTL = 180.0
_TOS_PROBE_TTL = 1800.0
_CACHE_LOCK = threading.Lock()
_QUOTA_CACHE: dict[str, tuple[float, dict[str, Any]]] = {}
_TOS_CACHE: dict[str, tuple[float, tuple[bool, str]]] = {}
_LAST_PROBE_ISO: str | None = None
_CACHE_LOADED = False


def _read_json(path: Path) -> dict[str, Any] | None:
    try:
        if not path.is_file():
            return None
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else None
    except (OSError, json.JSONDecodeError):
        return None


def _file_mtime(path: Path) -> float | None:
    try:
        return path.stat().st_mtime if path.is_file() else None
    except OSError:
        return None


def _write_json_atomic(path: Path, data: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", dir=str(path.parent), delete=False, encoding="utf-8") as tmp:
        json.dump(data, tmp)
        tmp_path = Path(tmp.name)
    try:
        os.chmod(tmp_path, 0o600)
    except OSError as exc:
        logger.debug("chmod skipped for %s: %s", tmp_path, exc)
    os.replace(str(tmp_path), str(path))


def refresh_cache_from_disk(*, force: bool = False) -> None:
    """Hydrate in-memory quota & ToS caches from persistent disk store."""
    global _CACHE_LOADED, _LAST_PROBE_ISO
    with _CACHE_LOCK:
        if _CACHE_LOADED and not force:
            return
        loaded = load_quota_cache()
        for em, info in (loaded.get("account_quotas") or {}).items():
            if not isinstance(em, str) or not isinstance(info, dict):
                continue
            ts = float(info.get("last_checked") or 0.0)
            prev = _QUOTA_CACHE.get(em)
            if not prev or ts > prev[0]:
                _QUOTA_CACHE[em] = (ts, dict(info))
        for em, entry in (loaded.get("tos_cache") or {}).items():
            if isinstance(em, str) and isinstance(entry, dict) and "ok" in entry:
                ts = float(entry.get("ts") or 0.0)
                prev_t = _TOS_CACHE.get(em)
                if not prev_t or ts > prev_t[0]:
                    _TOS_CACHE[em] = (ts, (bool(entry["ok"]), str(entry.get("status") or "ok")))
        if loaded.get("last_probe"):
            _LAST_PROBE_ISO = str(loaded["last_probe"])
        _CACHE_LOADED = True


def _persist_cache() -> None:
    with _CACHE_LOCK:
        quotas = {em: dict(info) for em, (_, info) in _QUOTA_CACHE.items()}
        tos = dict(_TOS_CACHE)
        lp = _LAST_PROBE_ISO
    save_quota_cache(quotas, tos, lp)


def sync_current_oauth_to_accounts() -> str | None:
    """Persist the currently active OAuth token into ACCOUNTS_DIR/<email>.json."""
    data = _read_json(OAUTH_FILE)
    if not data:
        return None
    email = extract_account_email(data)
    if not email:
        return None
    try:
        if not data.get("id_token_email"):
            data = {**data, "id_token_email": email}
        _write_json_atomic(ACCOUNTS_DIR / f"{email}.json", data)
        return email
    except OSError as exc:
        logger.debug("Failed syncing OAuth token to accounts dir: %s", exc)
        return None


def _account_files_map() -> dict[str, tuple[dict[str, Any], float | None]]:
    """Return {email: (oauth_dict, mtime)} across active OAUTH_FILE and ACCOUNTS_DIR."""
    found: dict[str, tuple[dict[str, Any], float | None]] = {}
    if ACCOUNTS_DIR.is_dir():
        for fp in sorted(ACCOUNTS_DIR.glob("*.json")):
            data = _read_json(fp)
            if not data:
                continue
            em = extract_account_email(data, fallback_stem=fp.stem)
            if em:
                found[em] = (data, _file_mtime(fp))
    active = _read_json(OAUTH_FILE)
    if active:
        em = extract_account_email(active)
        if em and em not in found:
            found[em] = (active, _file_mtime(OAUTH_FILE))
    return found


def list_accounts() -> list[str]:
    """List all known Google account emails from OAUTH_FILE and ACCOUNTS_DIR."""
    sync_current_oauth_to_accounts()
    return sorted(_account_files_map().keys())


def export_accounts_map() -> dict[str, dict[str, Any]]:
    """Return {email: oauth_json} map for all local accounts (for cluster sync)."""
    sync_current_oauth_to_accounts()
    return {em: data for em, (data, _) in sorted(_account_files_map().items())}


def _refresh_local_token_file(oauth_data: dict[str, Any], email: str, is_active: bool) -> dict[str, Any]:
    return refresh_local_token_file(
        oauth_data,
        email,
        is_active,
        accounts_dir=ACCOUNTS_DIR,
        oauth_file=OAUTH_FILE,
        write_atomic=_write_json_atomic,
    )


def _run_agy_usage_json(oauth_data: dict[str, Any]) -> tuple[dict[str, Any] | None, dict[str, Any]]:
    return run_agy_usage_json(oauth_data)


def _probe_tos_via_cli(oauth_data: dict[str, Any], email: str, *, force: bool = False) -> tuple[bool, str]:
    return probe_tos_via_cli(
        oauth_data,
        email,
        tos_cache=_TOS_CACHE,
        cache_lock=_CACHE_LOCK,
        ttl_seconds=_TOS_PROBE_TTL,
        force=force,
    )


def _merge_token_health(info: dict[str, Any], oauth_data: dict[str, Any], mtime: float | None = None) -> dict[str, Any]:
    health = inspect_token_health(oauth_data, file_mtime=mtime)
    return {**info, **health}


def _probe_account_payload(
    oauth_data: dict[str, Any],
    email: str,
    *,
    force: bool = False,
    is_active: bool = False,
    file_mtime: float | None = None,
) -> dict[str, Any]:
    now = time.time()
    with _CACHE_LOCK:
        cached = _QUOTA_CACHE.get(email)
    prev_info = dict(cached[1]) if cached else {}
    tok_health = inspect_token_health(oauth_data, file_mtime=file_mtime)
    if tok_health["token_status"] == "expired_refreshable":
        oauth_data = _refresh_local_token_file(oauth_data, email, is_active)
        tok_health = inspect_token_health(oauth_data, file_mtime=_file_mtime(ACCOUNTS_DIR / f"{email}.json"))

    if not force and cached and (now - cached[0]) < _QUOTA_CACHE_TTL:
        out_cached = {**cached[1], **tok_health}
        ban = _get_confirmed_tos_ban(email)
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

    raw_usage_res = _run_agy_usage_json(oauth_data)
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

    ban = _get_confirmed_tos_ban(email)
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
        with _CACHE_LOCK:
            _TOS_CACHE[email] = (now, (tos_ok, tos_status))
    elif isinstance(usage, dict) and (
        buckets.get("gemini_rem") is not None or buckets.get("gemini_weekly_rem") is not None
    ):
        tos_ok = True
        tos_status = str(buckets.get("tos_status") or "ok")
        with _CACHE_LOCK:
            _TOS_CACHE[email] = (now, (tos_ok, tos_status))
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
        tos_ok, tos_status = _probe_tos_via_cli(oauth_data, email, force=force)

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
        with _CACHE_LOCK:
            _QUOTA_CACHE[email] = (now, info)
    return info


def _get_confirmed_tos_ban(email: str) -> dict[str, Any] | None:
    try:
        from tos_log_watcher import is_account_banned

        return is_account_banned(email)
    except ImportError:
        return None


def verify_account_not_banned(email: str) -> tuple[bool, str]:
    """Verify whether an account has any confirmed ToS ban in /data/tos_bans.json."""
    ban = _get_confirmed_tos_ban(email)
    if ban:
        return False, str(ban.get("status") or "tos_violation")
    return True, "ok"


def _get_agy_auth_overlay() -> tuple[dict[str, Any], dict[str, dict[str, Any]]]:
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


def _assemble_snapshot(
    active_email: str | None,
    accounts: list[str],
    account_quotas: dict[str, dict[str, Any]],
    last_probe: str | None,
    *,
    cache_warm: bool,
) -> dict[str, Any]:
    agy_auth_summary, agy_auth_meta = _get_agy_auth_overlay()
    for em, info in account_quotas.items():
        if isinstance(info, dict) and em in agy_auth_meta:
            for k, v in agy_auth_meta[em].items():
                if v is not None and info.get(k) is None:
                    info[k] = v
        ban = _get_confirmed_tos_ban(em)
        if ban and isinstance(info, dict):
            info["tos_healthy"] = False
            info["tos_status"] = str(ban.get("status") or "tos_violation")
            info["tos_reason"] = ban.get("reason")
            info["eligible"] = False
            info["quota_exhausted"] = True
            info["gemini_rem"] = 0.0
            info["gemini_weekly_rem"] = 0.0
    family_groups = reconcile_family_accounts(account_quotas)
    presented = {em: _present_account(info) for em, info in account_quotas.items()}
    ranked = rank_accounts(presented)
    for idx, em in enumerate(ranked, start=1):
        presented[em]["priority_rank"] = idx
    active_info = presented.get(active_email, {}) if active_email else {}
    healthy_count = sum(1 for v in presented.values() if v.get("eligible"))
    status_counts = {
        "ok": sum(1 for v in presented.values() if v.get("status") == "ok"),
        "exhausted": sum(1 for v in presented.values() if v.get("status") == "quota_exhausted"),
        "tos_violation": sum(1 for v in presented.values() if v.get("status") == "tos_violation"),
        "unknown": sum(1 for v in presented.values() if v.get("status") == "unknown"),
    }
    return {
        "ok": True,
        "authenticated": bool(active_email),
        "active_account": active_email,
        "accounts": accounts,
        "accounts_count": len(accounts),
        "total_accounts": len(accounts),
        "healthy_accounts": healthy_count,
        "status_counts": status_counts,
        "account_quotas": presented,
        "family_groups": family_groups,
        "gemini_rem": active_info.get("gemini_rem"),
        "gemini_weekly_rem": active_info.get("gemini_weekly_rem"),
        "claude_rem": active_info.get("claude_rem"),
        "claude_weekly_rem": active_info.get("claude_weekly_rem"),
        "quota_scale": "fraction",
        "gemini_5h_pct": active_info.get("gemini_5h_pct"),
        "gemini_weekly_pct": active_info.get("gemini_weekly_pct"),
        "claude_5h_pct": active_info.get("claude_5h_pct"),
        "claude_weekly_pct": active_info.get("claude_weekly_pct"),
        "gemini_reset": active_info.get("gemini_reset"),
        "claude_reset": active_info.get("claude_reset"),
        "gemini_weekly_reset": active_info.get("gemini_weekly_reset"),
        "claude_weekly_reset": active_info.get("claude_weekly_reset"),
        "tos_status": active_info.get("tos_status", "ok"),
        "tos_healthy": active_info.get("tos_healthy", True),
        "quota_exhausted": bool(active_info.get("quota_exhausted", False)),
        "subscription": active_info.get("subscription"),
        "plan_tier": active_info.get("plan_tier"),
        "last_probe": last_probe,
        "cache_warm": cache_warm,
        "agy_auth": agy_auth_summary,
    }


def get_cached_accounts_snapshot() -> dict[str, Any]:
    """Instant, zero-subprocess snapshot combining disk/memory quota cache and live token health."""
    refresh_cache_from_disk()
    sync_current_oauth_to_accounts()
    active_data = _read_json(OAUTH_FILE)
    active_email = extract_account_email(active_data) if active_data else None
    files = _account_files_map()
    accounts = sorted(files.keys())
    account_quotas: dict[str, dict[str, Any]] = {}
    warm = False
    with _CACHE_LOCK:
        cache_copy = {em: dict(info) for em, (_, info) in _QUOTA_CACHE.items()}
        lp = _LAST_PROBE_ISO
    for em in accounts:
        oauth_data, mtime = files[em]
        base = cache_copy.get(em) or {"email": em, "tos_healthy": True, "tos_status": "ok"}
        if base.get("last_checked"):
            warm = True
        account_quotas[em] = _merge_token_health(base, oauth_data, mtime)
    return _assemble_snapshot(active_email, accounts, account_quotas, lp, cache_warm=warm)


def probe_all_accounts_quota(*, force: bool = False, max_accounts_per_tick: int = 4) -> dict[str, Any]:
    """Staggered CLI-only quota probe: active first, peer-fresh skipped, persisted to disk."""
    global _LAST_PROBE_ISO
    refresh_cache_from_disk(force=not _CACHE_LOADED)
    # Re-ingest any peer-merged disk updates written by cluster_sync.
    refresh_cache_from_disk(force=True)
    sync_current_oauth_to_accounts()
    active_data = _read_json(OAUTH_FILE)
    active_email = extract_account_email(active_data) if active_data else None
    files = _account_files_map()
    accounts = sorted(files.keys())
    now = time.time()

    with _CACHE_LOCK:
        cached_map = {em: (ts, dict(info)) for em, (ts, info) in _QUOTA_CACHE.items()}

    account_quotas: dict[str, dict[str, Any]] = {}
    if active_email and active_email in files:
        a_data, a_mtime = files[active_email]
        account_quotas[active_email] = _probe_account_payload(
            a_data, active_email, force=force, is_active=True, file_mtime=a_mtime
        )

    stale_targets: list[tuple[float, str, dict[str, Any], float | None]] = []
    for em in accounts:
        if em == active_email:
            continue
        data, mtime = files[em]
        c_entry = cached_map.get(em)
        c_ts = c_entry[0] if c_entry else 0.0
        c_info = c_entry[1] if c_entry else {}
        is_peer = c_info.get("quota_source") == "peer"
        ttl = _PEER_FRESH_TTL if is_peer else _QUOTA_CACHE_TTL
        if not force and c_ts > 0 and (now - c_ts) < ttl:
            account_quotas[em] = _merge_token_health(c_info, data, mtime)
        else:
            stale_targets.append((c_ts, em, data, mtime))

    # Probe oldest-checked accounts first; cap per cycle on non-force runs to avoid ARM64 timeouts.
    stale_targets.sort(key=lambda item: item[0])
    limit = len(stale_targets) if force else max(1, int(max_accounts_per_tick))
    to_probe = stale_targets[:limit]
    deferred = stale_targets[limit:]

    for _, em, data, mtime in deferred:
        prev = cached_map.get(em)
        base = dict(prev[1]) if prev else {"email": em, "tos_healthy": True, "tos_status": "ok"}
        account_quotas[em] = _merge_token_health(base, data, mtime)

    if to_probe:
        workers = 2 if platform.machine().lower() in ("aarch64", "arm64") else 4
        with ThreadPoolExecutor(max_workers=workers) as pool:
            probed = list(
                pool.map(
                    lambda t: _probe_account_payload(t[2], t[1], force=force, is_active=False, file_mtime=t[3]),
                    to_probe,
                )
            )
        for (_, em, _, _), info in zip(to_probe, probed):
            account_quotas[em] = info

    _LAST_PROBE_ISO = datetime.now(UTC).isoformat()
    _persist_cache()
    return _assemble_snapshot(active_email, accounts, account_quotas, _LAST_PROBE_ISO, cache_warm=True)


def probe_single_account(email: str, *, force: bool = True) -> dict[str, Any] | None:
    """Force-probe a single account locally (e.g. before auto-switching onto it)."""
    target = str(email or "").strip()
    if not target:
        return None
    refresh_cache_from_disk(force=not _CACHE_LOADED)
    files = _account_files_map()
    if target not in files:
        return None
    oauth_data, mtime = files[target]
    info = _probe_account_payload(oauth_data, target, force=force, is_active=False, file_mtime=mtime)
    _persist_cache()
    return _present_account(info)


def switch_active_account(email: str) -> dict[str, Any]:
    """Atomically switch active Google account OAuth token."""
    return switch_active_account_impl(
        email,
        accounts_dir=ACCOUNTS_DIR,
        oauth_file=OAUTH_FILE,
        read_json=_read_json,
        sync_current=sync_current_oauth_to_accounts,
        cache_lock=_CACHE_LOCK,
        quota_cache=_QUOTA_CACHE,
        persist_cache=_persist_cache,
    )


def rotate_active_account(*, force: bool = False) -> dict[str, Any]:
    """Rotate to an account with remaining 5-hour quota via `agy-auth rotate`."""
    return rotate_active_account_impl(
        force=force,
        target="cli",
        cache_lock=_CACHE_LOCK,
        quota_cache=_QUOTA_CACHE,
        persist_cache=_persist_cache,
    )


def logout_active_account(email: str = "") -> dict[str, Any]:
    """Remove specified account (or current active account) from local OAuth storage."""
    return logout_active_account_impl(
        email,
        accounts_dir=ACCOUNTS_DIR,
        oauth_file=OAUTH_FILE,
        read_json=_read_json,
        cache_lock=_CACHE_LOCK,
        quota_cache=_QUOTA_CACHE,
        persist_cache=_persist_cache,
    )
