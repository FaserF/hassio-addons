"""Atomic Google account switching and logout helpers backed by `agy-auth`."""

from __future__ import annotations

import logging
import os
import tempfile
import threading
from collections.abc import Callable
from pathlib import Path
from typing import Any

from token_inspector import extract_account_email, mask_email

logger = logging.getLogger("antigravity.account_switcher")


def _try_agy_auth():
    try:
        import agy_auth_client

        if agy_auth_client.is_available():
            return agy_auth_client
    except ImportError as exc:
        logger.debug("agy_auth_client unavailable: %s", exc)
    return None


def switch_active_account_impl(
    email: str,
    *,
    accounts_dir: Path,
    oauth_file: Path,
    read_json: Callable[[Path], dict[str, Any] | None],
    sync_current: Callable[[], str | None],
    cache_lock: threading.Lock,
    quota_cache: dict[str, tuple[float, dict[str, Any]]],
    persist_cache: Callable[[], None],
    emit_event: bool = True,
) -> dict[str, Any]:
    """Switch active Google account via `agy-auth` (with atomic file fallback)."""
    target_email = email.strip()
    if not target_email:
        return {"ok": False, "error": "missing_email"}

    prev_em = extract_account_email(read_json(oauth_file)) if oauth_file.is_file() else ""
    auth_client = _try_agy_auth()
    if auth_client is not None:
        try:
            res = auth_client.switch(target_email, target="cli")
            acct = res.get("account") if isinstance(res.get("account"), dict) else {}
            resolved = str(acct.get("email") or res.get("email") or target_email).strip()
            with cache_lock:
                quota_cache.pop(resolved, None)
            persist_cache()
            from boot_account_guard import record_active_account

            record_active_account(resolved)
            if emit_event and prev_em != resolved:
                from account_events import record_account_event

                record_account_event("account_switch", from_email=prev_em, to_email=resolved, reason="switch")
            return {
                "ok": True,
                "active_account": resolved,
                "account_id": acct.get("id"),
                "alias": acct.get("alias"),
                "backend": "agy-auth",
                "restart_required": True,
            }
        except auth_client.AgyAuthError as exc:
            if exc.code not in ("account_not_found", "agy_auth_not_found"):
                return {
                    "ok": False,
                    "error": str(exc),
                    "error_code": exc.code,
                    "hint": exc.hint,
                }
            logger.debug("agy-auth switch fell back to legacy file store for %s: %s", target_email, exc)

    sync_current()
    src = accounts_dir / f"{target_email}.json"
    if not src.is_file():
        return {"ok": False, "error": f"Account not found: {target_email}"}
    try:
        oauth_file.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile("w", dir=str(oauth_file.parent), delete=False, encoding="utf-8") as tmp:
            tmp.write(src.read_text(encoding="utf-8"))
            tmp_path = Path(tmp.name)
        os.chmod(tmp_path, 0o600)
        os.replace(str(tmp_path), str(oauth_file))
        with cache_lock:
            quota_cache.pop(target_email, None)
        persist_cache()
        from boot_account_guard import record_active_account

        record_active_account(target_email)
        if emit_event and prev_em != target_email:
            from account_events import record_account_event

            record_account_event("account_switch", from_email=prev_em, to_email=target_email, reason="switch")
        return {"ok": True, "active_account": target_email, "backend": "legacy_file"}
    except OSError as exc:
        return {"ok": False, "error": str(exc)}


def rotate_active_account_impl(
    *,
    force: bool = False,
    target: str = "cli",
    cache_lock: threading.Lock,
    quota_cache: dict[str, tuple[float, dict[str, Any]]],
    persist_cache: Callable[[], None],
    emit_event: bool = True,
) -> dict[str, Any]:
    """Rotate to an account with remaining 5-hour quota via `agy-auth rotate`."""
    auth_client = _try_agy_auth()
    if auth_client is None:
        return {"ok": False, "error": "agy-auth binary not found", "error_code": "agy_auth_not_found"}
    try:
        res = auth_client.rotate(target=target, force=force)
        acct = res.get("account") if isinstance(res.get("account"), dict) else {}
        resolved = str(acct.get("email") or res.get("email") or "").strip()
        if resolved:
            with cache_lock:
                quota_cache.pop(resolved, None)
            persist_cache()
            from boot_account_guard import record_active_account

            record_active_account(resolved)
            from account_events import record_account_event

            record_account_event("account_switch", from_email="", to_email=resolved, reason="rotate")
        return {
            "ok": True,
            "active_account": resolved or None,
            "account_id": acct.get("id"),
            "alias": acct.get("alias"),
            "backend": "agy-auth",
            "restart_required": True,
            "detail": res,
        }
    except auth_client.AgyAuthError as exc:
        return {
            "ok": False,
            "error": str(exc),
            "error_code": exc.code,
            "hint": exc.hint,
        }


def logout_active_account_impl(
    email: str,
    *,
    accounts_dir: Path,
    oauth_file: Path,
    read_json: Callable[[Path], dict[str, Any] | None],
    cache_lock: threading.Lock,
    quota_cache: dict[str, tuple[float, dict[str, Any]]],
    persist_cache: Callable[[], None],
    emit_event: bool = True,
) -> dict[str, Any]:
    """Remove specified account (or current active account) from `agy-auth` and local store."""
    target = email.strip()
    removed: list[str] = []
    if not target:
        active = read_json(oauth_file)
        target = extract_account_email(active) if active else ""

    auth_client = _try_agy_auth()
    if auth_client is not None and target:
        try:
            auth_client.remove([target], logout=True, yes=True)
            removed.append(target)
        except auth_client.AgyAuthError as exc:
            logger.debug("agy-auth remove skipped/failed for %s (%s)", mask_email(target), type(exc).__name__)

    if oauth_file.is_file():
        active = read_json(oauth_file)
        active_em = extract_account_email(active) if active else ""
        if not target or active_em == target:
            oauth_file.unlink(missing_ok=True)
            tag = active_em or "active"
            if tag not in removed:
                removed.append(tag)
    if target:
        acct_file = accounts_dir / f"{target}.json"
        if acct_file.is_file():
            acct_file.unlink(missing_ok=True)
            if target not in removed:
                removed.append(target)
        with cache_lock:
            quota_cache.pop(target, None)
        persist_cache()
    return {"ok": True, "removed": removed}
