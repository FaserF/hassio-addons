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

from agy_quota_probe import detect_cli_tos_error
from token_inspector import inspect_token_health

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
            oauth_dst.write_text(json.dumps(oauth_data), encoding="utf-8")
            os.chmod(oauth_dst, 0o600)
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
                logger.info("Refreshed OAuth token locally for %s", email)
                return refreshed
    except Exception as exc:
        logger.debug("Local token refresh skipped for %s: %s", email, exc)
    return oauth_data


def run_agy_usage_json(oauth_data: dict[str, Any]) -> dict[str, Any] | None:
    """Run `agy usage --json` in an isolated temporary HOME for the given OAuth payload."""
    agy_bin = resolve_unpatched_agy_bin()
    if not agy_bin:
        return None
    try:
        with tempfile.TemporaryDirectory(prefix="agy_usage_") as tmp_home:
            cli_dir = Path(tmp_home) / ".gemini" / "antigravity-cli"
            cli_dir.mkdir(parents=True, exist_ok=True)
            oauth_dst = cli_dir / "antigravity-oauth-token"
            oauth_dst.write_text(json.dumps(oauth_data), encoding="utf-8")
            os.chmod(oauth_dst, 0o600)
            proc = subprocess.run(
                [agy_bin, "usage", "--json"],
                env={**os.environ, "HOME": tmp_home},
                capture_output=True,
                text=True,
                timeout=35,
                check=False,
            )
            if proc.returncode == 0 and proc.stdout.strip():
                data = json.loads(proc.stdout)
                return data if isinstance(data, dict) else None
    except Exception as exc:
        logger.debug("agy usage --json failed: %s", exc)
    return None


def probe_tos_via_cli(
    oauth_data: dict[str, Any],
    email: str,
    *,
    tos_cache: dict[str, tuple[float, tuple[bool, str]]],
    cache_lock: threading.Lock,
    ttl_seconds: float,
    force: bool = False,
) -> tuple[bool, str]:
    """Verify whether an account has a live ToS/403 ban by running a minimal `agy -p ok` check."""
    now = time.time()
    with cache_lock:
        cached = tos_cache.get(email)
    if not force and cached and (now - cached[0]) < ttl_seconds:
        return cached[1]
    agy_bin = resolve_unpatched_agy_bin()
    if not agy_bin:
        return True, "ok"
    try:
        with tempfile.TemporaryDirectory(prefix="agy_tos_") as tmp_home:
            cli_dir = Path(tmp_home) / ".gemini" / "antigravity-cli"
            cli_dir.mkdir(parents=True, exist_ok=True)
            oauth_dst = cli_dir / "antigravity-oauth-token"
            oauth_dst.write_text(json.dumps(oauth_data), encoding="utf-8")
            os.chmod(oauth_dst, 0o600)
            proc = subprocess.run(
                [agy_bin, "-p", "ok"],
                env={**os.environ, "HOME": tmp_home},
                capture_output=True,
                text=True,
                timeout=35,
                check=False,
            )
            combined = (proc.stdout or "") + "\n" + (proc.stderr or "")
            tos_info = detect_cli_tos_error(proc.returncode, proc.stdout or "", proc.stderr or "")
            if tos_info and tos_info.get("tos_healthy") is False:
                res = (False, str(tos_info.get("tos_status") or "tos_violation"))
                with cache_lock:
                    tos_cache[email] = (now, res)
                return res
            if proc.returncode != 0 and ("401" in combined or "unauthenticated" in combined.lower()):
                res = (False, "auth_expired")
                with cache_lock:
                    tos_cache[email] = (now, res)
                return res
            if proc.returncode == 0:
                res = (True, "ok")
                with cache_lock:
                    tos_cache[email] = (now, res)
                return res
    except Exception as exc:
        logger.debug("ToS CLI probe failed for %s: %s", email, exc)
    return True, "ok"
