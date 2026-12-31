"""Persist last active Google account and reconcile drift across container reboots."""

from __future__ import annotations

import json
import logging
import os
import tempfile
import threading
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from token_inspector import mask_email

logger = logging.getLogger("antigravity.boot_account_guard")

_LOCK = threading.Lock()
_INVALID_ACCOUNTS = frozenset({"", "unknown", "unavailable", "none", "null"})


def last_active_account_path() -> Path:
    """Return path to the persisted last active account JSON file."""
    return Path(os.environ.get("AGY_LAST_ACTIVE_ACCOUNT_FILE", "/data/last_active_account.json"))


def _clean_email(value: object) -> str | None:
    em = str(value or "").strip()
    if em.lower() in _INVALID_ACCOUNTS:
        return None
    return em


def load_last_active_account() -> str | None:
    """Load the persisted last active Google account email if available."""
    fp = last_active_account_path()
    if not fp.is_file():
        return None
    try:
        raw = json.loads(fp.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        logger.debug("Failed reading last active account file %s: %s", fp, exc)
        return None
    if not isinstance(raw, dict):
        return None
    return _clean_email(raw.get("email"))


def record_active_account(email: str | None, *, node_id: str = "") -> bool:
    """Atomically persist the current active Google account email."""
    em = _clean_email(email)
    if not em:
        return False
    node = node_id or os.environ.get("AGY_NODE") or os.environ.get("HOSTNAME") or "local"
    with _LOCK:
        existing = load_last_active_account()
        if existing and existing.lower() == em.lower():
            return False
        fp = last_active_account_path()
        ts = time.time()
        payload = {
            "email": em,
            "node_id": node,
            "ts": ts,
            "iso": datetime.fromtimestamp(ts, UTC).isoformat().replace("+00:00", "Z"),
        }
        try:
            fp.parent.mkdir(parents=True, exist_ok=True)
            with tempfile.NamedTemporaryFile("w", dir=str(fp.parent), delete=False, encoding="utf-8") as tmp:
                json.dump(payload, tmp, separators=(",", ":"))
                tmp_path = Path(tmp.name)
            try:
                os.chmod(tmp_path, 0o600)
            except OSError as exc:
                logger.debug("chmod skipped on %s: %s", tmp_path, exc)
            os.replace(str(tmp_path), str(fp))
            return True
        except OSError as exc:
            logger.warning("Failed persisting last active account %s: %s", fp, exc)
            return False


def _find_account_info(quotas: dict[str, Any], email: str) -> dict[str, Any]:
    target_l = email.lower()
    for key, info in quotas.items():
        if str(key).strip().lower() == target_l and isinstance(info, dict):
            return info
    return {}


def reconcile_boot_account() -> dict[str, Any]:
    """Restore previous active account on boot if healthy, else emit boot_account_changed."""
    from account_events import record_account_event
    from account_policy import load_account_policy, should_block_auto_switch
    from quota_service import get_cached_accounts_snapshot, switch_active_account

    prev = load_last_active_account()
    snap = get_cached_accounts_snapshot()
    cur = _clean_email(snap.get("active_account"))
    if not cur:
        return {"action": "noop", "reason": "no_active_account"}

    if not prev or prev.lower() == cur.lower():
        record_active_account(cur)
        return {"action": "unchanged", "active_account": cur}

    accounts = [str(a).strip() for a in (snap.get("accounts") or []) if _clean_email(a)]
    prev_match = next((a for a in accounts if a.lower() == prev.lower()), None)
    quotas = dict(snap.get("account_quotas") or {})
    prev_info = _find_account_info(quotas, prev_match or prev)
    policy = load_account_policy()

    is_healthy = (
        bool(prev_match) and prev_info.get("tos_healthy") is not False and not bool(prev_info.get("quota_exhausted"))
    )
    policy_blocked = should_block_auto_switch(cur, policy)

    if is_healthy and not policy_blocked and prev_match:
        res = switch_active_account(prev_match)
        if isinstance(res, dict) and res.get("ok"):
            record_active_account(prev_match)
            logger.info("Restored pre-reboot active account %s (was %s)", mask_email(prev_match), mask_email(cur))
            return {"action": "restored", "from": cur, "to": prev_match}
        err_code = res.get("error") if isinstance(res, dict) else type(res).__name__
        logger.warning(
            "Failed restoring pre-reboot account %s (staying on %s): %s",
            mask_email(prev_match),
            mask_email(cur),
            err_code,
        )

    record_account_event(
        "account_switch",
        from_email=prev,
        to_email=cur,
        reason="boot_account_changed",
        source="local",
    )
    record_active_account(cur)
    return {"action": "drift_reported", "from": prev, "to": cur}
