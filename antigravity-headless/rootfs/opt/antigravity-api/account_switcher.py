"""Atomic Google account switching and logout helpers for quota_service."""

from __future__ import annotations

import os
import tempfile
import threading
from collections.abc import Callable
from pathlib import Path
from typing import Any

from token_inspector import extract_account_email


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
) -> dict[str, Any]:
    """Atomically switch active Google account OAuth token."""
    target_email = email.strip()
    if not target_email:
        return {"ok": False, "error": "missing_email"}
    sync_current()
    src = accounts_dir / f"{target_email}.json"
    if not src.is_file():
        return {"ok": False, "error": f"Account not found: {target_email}"}
    try:
        prev_em = extract_account_email(read_json(oauth_file)) if oauth_file.is_file() else ""
        oauth_file.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile("w", dir=str(oauth_file.parent), delete=False, encoding="utf-8") as tmp:
            tmp.write(src.read_text(encoding="utf-8"))
            tmp_path = Path(tmp.name)
        os.chmod(tmp_path, 0o600)
        os.replace(str(tmp_path), str(oauth_file))
        with cache_lock:
            quota_cache.pop(target_email, None)
        persist_cache()
        if prev_em != target_email:
            from account_events import record_account_event

            record_account_event("account_switch", from_email=prev_em, to_email=target_email, reason="switch")
        return {"ok": True, "active_account": target_email}
    except OSError as exc:
        return {"ok": False, "error": str(exc)}


def logout_active_account_impl(
    email: str,
    *,
    accounts_dir: Path,
    oauth_file: Path,
    read_json: Callable[[Path], dict[str, Any] | None],
    cache_lock: threading.Lock,
    quota_cache: dict[str, tuple[float, dict[str, Any]]],
    persist_cache: Callable[[], None],
) -> dict[str, Any]:
    """Remove specified account (or current active account) from local OAuth storage."""
    target = email.strip()
    removed: list[str] = []
    if not target:
        active = read_json(oauth_file)
        target = extract_account_email(active) if active else ""
    if oauth_file.is_file():
        active = read_json(oauth_file)
        active_em = extract_account_email(active) if active else ""
        if not target or active_em == target:
            oauth_file.unlink(missing_ok=True)
            removed.append(active_em or "active")
    if target:
        acct_file = accounts_dir / f"{target}.json"
        if acct_file.is_file():
            acct_file.unlink(missing_ok=True)
            removed.append(target)
        with cache_lock:
            quota_cache.pop(target, None)
        persist_cache()
    return {"ok": True, "removed": removed}
