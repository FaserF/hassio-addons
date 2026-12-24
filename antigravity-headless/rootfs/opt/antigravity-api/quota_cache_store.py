"""Persistent atomic disk cache for account quotas and ToS probe results."""

from __future__ import annotations

import json
import logging
import os
import tempfile
import threading
import time
from pathlib import Path
from typing import Any

LOG = logging.getLogger("antigravity.quota_cache_store")

_LOCK = threading.Lock()
_LOCAL_TOKEN_KEYS = frozenset(
    {"token_status", "token_expires_at", "token_expiry_ts", "has_refresh_token", "token_updated_at"}
)
_CLEARABLE_ON_FRESH = frozenset(
    {
        "gemini_reset",
        "claude_reset",
        "gemini_weekly_reset",
        "claude_weekly_reset",
        "family_group",
        "tos_source_account",
    }
)


def _cache_path() -> Path:
    return Path(os.environ.get("AGY_QUOTA_CACHE_FILE", "/data/quota_cache.json"))


def load_quota_cache() -> dict[str, Any]:
    """Load persisted quota and ToS cache from disk safely."""
    fp = _cache_path()
    with _LOCK:
        if not fp.is_file():
            return {"account_quotas": {}, "tos_cache": {}, "last_probe": None}
        try:
            raw = json.loads(fp.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            LOG.debug("Failed reading quota cache %s: %s", fp, exc)
            return {"account_quotas": {}, "tos_cache": {}, "last_probe": None}
    if not isinstance(raw, dict):
        return {"account_quotas": {}, "tos_cache": {}, "last_probe": None}
    return {
        "account_quotas": raw.get("account_quotas") if isinstance(raw.get("account_quotas"), dict) else {},
        "tos_cache": raw.get("tos_cache") if isinstance(raw.get("tos_cache"), dict) else {},
        "last_probe": raw.get("last_probe") if isinstance(raw.get("last_probe"), str) else None,
    }


def _write_unlocked(payload: dict[str, Any]) -> None:
    fp = _cache_path()
    try:
        fp.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile("w", dir=str(fp.parent), delete=False, encoding="utf-8") as tmp:
            json.dump(payload, tmp, separators=(",", ":"))
            tmp_path = Path(tmp.name)
        try:
            os.chmod(tmp_path, 0o600)
        except OSError as exc:
            LOG.debug("chmod skipped on %s: %s", tmp_path, exc)
        os.replace(str(tmp_path), str(fp))
    except OSError as exc:
        LOG.debug("Failed persisting quota cache %s: %s", fp, exc)


def save_quota_cache(
    account_quotas: dict[str, dict[str, Any]],
    tos_cache: dict[str, tuple[float, tuple[bool, str]]] | dict[str, Any] | None = None,
    last_probe: str | None = None,
) -> None:
    """Atomically persist account quotas and ToS cache to disk (chmod 0600)."""
    clean_quotas: dict[str, dict[str, Any]] = {}
    for em, info in account_quotas.items():
        if isinstance(em, str) and isinstance(info, dict):
            clean_quotas[em] = dict(info)

    clean_tos: dict[str, dict[str, Any]] = {}
    for em, entry in (tos_cache or {}).items():
        if not isinstance(em, str):
            continue
        if isinstance(entry, tuple) and len(entry) == 2 and isinstance(entry[1], tuple):
            clean_tos[em] = {"ts": float(entry[0]), "ok": bool(entry[1][0]), "status": str(entry[1][1])}
        elif isinstance(entry, dict) and "ok" in entry:
            clean_tos[em] = {
                "ts": float(entry.get("ts") or 0.0),
                "ok": bool(entry.get("ok")),
                "status": str(entry.get("status") or "ok"),
            }

    payload = {
        "account_quotas": clean_quotas,
        "tos_cache": clean_tos,
        "last_probe": last_probe,
        "saved_at": int(time.time()),
    }
    with _LOCK:
        _write_unlocked(payload)


def merge_peer_quotas(
    peer_quotas: dict[str, dict[str, Any]] | None,
    *,
    max_age_sec: int = 300,
    now: float | None = None,
) -> int:
    """Merge fresher peer quota snapshots into persisted cache without overwriting local token health."""
    if not isinstance(peer_quotas, dict) or not peer_quotas:
        return 0
    cur = time.time() if now is None else float(now)
    merged_count = 0
    current = load_quota_cache()
    stored: dict[str, dict[str, Any]] = dict(current.get("account_quotas") or {})

    for em, incoming in peer_quotas.items():
        if not isinstance(em, str) or not isinstance(incoming, dict):
            continue
        inc_ts = float(incoming.get("last_checked") or 0.0)
        if inc_ts <= 0.0 or (cur - inc_ts) > max_age_sec:
            continue
        has_signal = (
            incoming.get("gemini_rem") is not None
            or incoming.get("gemini_weekly_rem") is not None
            or incoming.get("quota_exhausted") is True
            or incoming.get("tos_healthy") is False
        )
        if not has_signal:
            continue
        existing = stored.get(em) if isinstance(stored.get(em), dict) else {}
        prev_ts = float(existing.get("last_checked") or 0.0)
        if inc_ts <= prev_ts:
            continue
        updated = dict(existing)
        incoming_fresh = not bool(incoming.get("stale", False))
        for k, v in incoming.items():
            if k in _LOCAL_TOKEN_KEYS:
                continue
            if v is None and updated.get(k) is not None:
                if incoming_fresh and k in _CLEARABLE_ON_FRESH:
                    updated[k] = None
                continue
            updated[k] = v
        updated["email"] = em
        updated["last_checked"] = int(inc_ts)
        updated["quota_source"] = incoming.get("quota_source") or "peer"
        updated["stale"] = False
        stored[em] = updated
        merged_count += 1

    if merged_count > 0:
        save_quota_cache(stored, current.get("tos_cache"), current.get("last_probe"))
    return merged_count
