"""Isolated local `agy` CLI subprocess helpers for token refresh, usage, and ToS checks."""

from __future__ import annotations

import json
import logging
import os
import shutil
import subprocess
import tempfile
import threading
import time
from collections.abc import Callable
from pathlib import Path
from typing import Any

from token_inspector import inspect_token_health, mask_email


def _write_private_json(path: Path, data: dict[str, Any]) -> None:
    """Write sensitive OAuth JSON with restrictive 0o600 permissions from creation on POSIX."""
    payload = json.dumps(data)
    if os.name != "nt":
        flags = os.O_WRONLY | os.O_CREAT | os.O_TRUNC | getattr(os, "O_NOFOLLOW", 0)
        fd = os.open(path, flags, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            handle.write(payload)
    else:
        path.write_text(payload, encoding="utf-8")

logger = logging.getLogger("antigravity.quota_cli_probe")


def resolve_unpatched_agy_bin() -> str | None:
    """Resolve an unpatched native agy binary so quota/ToS probes never hit a stopped local proxy."""
    native = shutil.which("agy-native")
    if native:
        return native
    bin_path = shutil.which("agy-bin")
    if bin_path:
        parent = Path(bin_path).parent
        backups = sorted(parent.glob("agy-bin.bak-*"), key=lambda p: p.stat().st_mtime, reverse=True)
        for bak in backups:
            if bak.is_file() and os.access(bak, os.X_OK):
                return str(bak)
        return bin_path
    return shutil.which("agy")


def _read_json(path: Path) -> dict[str, Any] | None:
    try:
        if not path.is_file():
            return None
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else None
    except (OSError, json.JSONDecodeError):
        return None


def refresh_local_token_file(
    oauth_data: dict[str, Any],
    email: str,
    is_active: bool,
    *,
    accounts_dir: Path,
    oauth_file: Path,
    write_atomic: Callable[[Path, dict[str, Any]], None],
) -> dict[str, Any]:
    """Refresh an expired-but-refreshable OAuth payload via isolated `agy models` and persist it."""
    agy_bin = resolve_unpatched_agy_bin()
    if not agy_bin:
        return oauth_data
    try:
        with tempfile.TemporaryDirectory(prefix="agy_tokref_") as tmp_home:
            cli_dir = Path(tmp_home) / ".gemini" / "antigravity-cli"
            cli_dir.mkdir(parents=True, exist_ok=True)
            oauth_dst = cli_dir / "antigravity-oauth-token"
            _write_private_json(oauth_dst, oauth_data)
            subprocess.run(
                [agy_bin, "models"],
                env={**os.environ, "HOME": tmp_home},
                capture_output=True,
                text=True,
                timeout=25,
                check=False,
            )
            refreshed = _read_json(oauth_dst)
            if refreshed and inspect_token_health(refreshed)["token_status"] in ("valid", "expiring_soon"):
                if not refreshed.get("id_token_email"):
                    refreshed["id_token_email"] = email
                write_atomic(accounts_dir / f"{email}.json", refreshed)
                if is_active:
                    write_atomic(oauth_file, refreshed)
                logger.info("Refreshed OAuth token locally for %s", mask_email(email))
                return refreshed
    except Exception as exc:
        logger.debug("Local token refresh skipped for %s (%s)", mask_email(email), type(exc).__name__)
    return oauth_data


def run_agy_usage_json(
    oauth_data: dict[str, Any],
) -> tuple[dict[str, Any] | None, dict[str, Any]]:
    """Run `agy usage --json` in an isolated temporary HOME and return (payload, cli_error)."""
    agy_bin = resolve_unpatched_agy_bin()
    if not agy_bin:
        return None, {}
    try:
        from agy_quota_probe import detect_cli_tos_error
    except ImportError:
        detect_cli_tos_error = None  # type: ignore[assignment]
    try:
        with tempfile.TemporaryDirectory(prefix="agy_usage_", ignore_cleanup_errors=True) as tmp_home:
            cli_dir = Path(tmp_home) / ".gemini" / "antigravity-cli"
            cli_dir.mkdir(parents=True, exist_ok=True)
            oauth_dst = cli_dir / "antigravity-oauth-token"
            _write_private_json(oauth_dst, oauth_data)
            proc = subprocess.run(
                [agy_bin, "usage", "--json"],
                env={**os.environ, "HOME": tmp_home},
                capture_output=True,
                text=True,
                timeout=35,
                check=False,
            )
            cli_err: dict[str, Any] = {}
            if callable(detect_cli_tos_error):
                cli_err = detect_cli_tos_error(proc.returncode, proc.stdout or "", proc.stderr or "")
            if proc.returncode == 0 and proc.stdout.strip():
                try:
                    data = json.loads(proc.stdout)
                except json.JSONDecodeError as exc:
                    logger.debug("agy usage --json returned invalid JSON: %s", exc)
                    return None, cli_err
                if isinstance(data, dict):
                    return data, cli_err
            if cli_err:
                logger.info(
                    "Passive CLI usage probe detected status=%s (rc=%s)",
                    cli_err.get("tos_status"),
                    proc.returncode,
                )
            elif proc.returncode != 0:
                logger.debug("agy usage --json failed (rc=%s): %s", proc.returncode, (proc.stderr or "")[:200])
            return None, cli_err
    except Exception as exc:
        logger.debug("agy usage --json failed: %s", exc)
    return None, {}


def probe_tos_via_cli(
    oauth_data: dict[str, Any],
    email: str,
    *,
    tos_cache: dict[str, tuple[float, tuple[bool, str]]],
    cache_lock: threading.Lock,
    ttl_seconds: float,
    force: bool = False,
) -> tuple[bool, str]:
    """Return last passively observed ToS/auth status without invoking `agy -p ok` (zero-token policy)."""
    now = time.time()
    with cache_lock:
        cached = tos_cache.get(email)
    if cached and (now - cached[0]) < ttl_seconds:
        return cached[1]
    return (True, "unknown")
