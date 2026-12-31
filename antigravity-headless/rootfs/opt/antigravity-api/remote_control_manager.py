"""Verified remote-control daemon restart and identity health tracking."""

from __future__ import annotations

import json
import logging
import shutil
import subprocess
import threading
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from config import CLI_DATA_DIR, OAUTH_FILE
from token_inspector import extract_account_email, mask_email

logger = logging.getLogger("antigravity.remote_control")

_STATE_LOCK = threading.Lock()
_LAST_RC_HEALTH: dict[str, Any] = {
    "ok": None,
    "connected": None,
    "verified_email": None,
    "expected_email": None,
    "last_restart_at": None,
    "error": None,
}


def get_remote_control_health() -> dict[str, Any]:
    """Return copy of the last remote-control restart verification status."""
    with _STATE_LOCK:
        return dict(_LAST_RC_HEALTH)


def _read_active_oauth_email(oauth_file: Path) -> str:
    if not oauth_file.is_file():
        return ""
    try:
        data = json.loads(oauth_file.read_text(encoding="utf-8"))
        return extract_account_email(data) if isinstance(data, dict) else ""
    except (OSError, json.JSONDecodeError) as exc:
        logger.warning("Failed reading OAuth file %s (%s)", oauth_file.name, type(exc).__name__)
        return ""


def _latest_cli_log(cli_data_dir: Path) -> Path | None:
    link = cli_data_dir / "cli.log"
    if link.exists():
        try:
            return link.resolve()
        except OSError:
            return link
    log_dir = cli_data_dir / "log"
    if not log_dir.is_dir():
        return None
    logs = sorted(log_dir.glob("cli-*.log"), key=lambda p: p.stat().st_mtime, reverse=True)
    return logs[0] if logs else None


def _poll_connection_log(
    cli_data_dir: Path,
    *,
    started_ts: float,
    expected_email: str,
    timeout_sec: float = 20.0,
) -> tuple[bool, str, str]:
    deadline = time.monotonic() + timeout_sec
    last_err = ""
    found_email = ""
    while time.monotonic() < deadline:
        log_file = _latest_cli_log(cli_data_dir)
        if log_file and log_file.is_file():
            try:
                if log_file.stat().st_mtime >= started_ts - 2.0:
                    raw = log_file.read_text(encoding="utf-8", errors="replace")
                    head = raw[:16000]
                    tail = raw[-16000:] if len(raw) > 16000 else raw
                    combined = head if head == tail else f"{head}\n{tail}"
                    if expected_email and f'authenticated as "{expected_email}"' in combined:
                        found_email = expected_email
                    if "Connection status: Connected" in tail:
                        return True, found_email, ""
            except OSError as exc:
                last_err = str(exc)
        time.sleep(0.5)
    return False, found_email, last_err or "timed_out_waiting_for_connected_log"


def _verify_rc_status_cli(agy_bin: str, expected_email: str) -> tuple[bool, str]:
    """Fallback check via `agy remote-control status` when log polling times out."""
    try:
        res = subprocess.run(
            [agy_bin, "remote-control", "status"],
            capture_output=True,
            text=True,
            timeout=5,
            check=False,
        )
    except (OSError, subprocess.SubprocessError):
        return False, ""
    out = f"{res.stdout or ''}\n{res.stderr or ''}"
    low = out.lower()
    if res.returncode != 0 or ("running" not in low and "connected" not in low and "signed in as:" not in low):
        return False, ""
    if expected_email:
        for line in out.splitlines():
            if "signed in as:" in line.lower():
                signed_em = line.split(":", 1)[1].strip().strip('"').lower()
                if signed_em and signed_em == expected_email.lower():
                    return True, expected_email
                return False, signed_em
        return False, ""
    return True, ""


def _prune_empty_conversations(cli_data_dir: Path) -> int:
    """Prune non-live empty/orphan conversations created by restarts or switches."""
    try:
        from agy_watchdog import get_active_session_ids
        from session_cleanup import CleanupConfig, run_cleanup

        live_ids = get_active_session_ids(cli_data_dir)
        cfg = CleanupConfig(
            dry_run=False,
            older_than_days=0,
            delete_spam=False,
            delete_empty=True,
            delete_orphans=True,
            delete_untitled_subagents=True,
            delete_archived_repos=False,
            empty_grace_minutes=0,
            include_desktop_store=False,
            ingest_to_pgvector=False,
        )
        report = run_cleanup(cli_data_dir, cfg, live_session_ids=live_ids)
        deleted = report.get("deleted") if isinstance(report, dict) else 0
        return int(deleted or 0)
    except Exception as exc:
        logger.debug("Empty conversation prune after restart skipped: %s", exc)
        return 0


def restart_and_verify_remote_control(
    name: str,
    *,
    stop_first: bool = True,
    expected_email: str | None = None,
    cli_data_dir: Path = CLI_DATA_DIR,
    oauth_file: Path = OAUTH_FILE,
    verify_timeout_sec: float = 20.0,
) -> dict[str, Any]:
    """Restart agy remote-control, retry once on transient failure, and verify email + log."""
    expected = str(expected_email or "").strip()
    active_email = _read_active_oauth_email(oauth_file)
    if expected and active_email and active_email.lower() != expected.lower():
        result = {
            "ok": False,
            "connected": False,
            "verified_email": active_email,
            "expected_email": expected,
            "last_restart_at": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
            "error": f"oauth_email_mismatch:{active_email}!={expected}",
        }
        logger.error(
            "Remote-control restart aborted due to account mismatch: %s != %s",
            mask_email(active_email),
            mask_email(expected),
        )
        with _STATE_LOCK:
            _LAST_RC_HEALTH.update(result)
        return result

    agy_bin = shutil.which("agy") or shutil.which("agy-bin")
    if not agy_bin:
        result = {
            "ok": False,
            "connected": False,
            "verified_email": active_email or None,
            "expected_email": expected or None,
            "last_restart_at": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
            "error": "agy_binary_not_found",
        }
        logger.error("Cannot restart remote-control: agy binary not found")
        with _STATE_LOCK:
            _LAST_RC_HEALTH.update(result)
        return result

    started_ts = time.time()
    last_error = ""
    start_ok = False
    for attempt in range(2):
        try:
            if stop_first or attempt > 0:
                subprocess.run(
                    [agy_bin, "remote-control", "stop"], capture_output=True, text=True, timeout=10, check=False
                )
                time.sleep(0.5)
            res = subprocess.run(
                [agy_bin, "remote-control", "start", "--name", name],
                capture_output=True,
                text=True,
                timeout=15,
                check=False,
            )
            if res.returncode == 0:
                start_ok = True
                tmux_bin = shutil.which("tmux")
                if tmux_bin:
                    subprocess.run([tmux_bin, "kill-session", "-t", "agy"], capture_output=True, check=False)
                break
            last_error = (res.stderr or res.stdout or f"exit_{res.returncode}").strip()[:200]
            logger.warning("remote-control start attempt %d failed: %s", attempt + 1, last_error)
            time.sleep(1.5)
        except (OSError, subprocess.SubprocessError) as exc:
            last_error = str(exc)
            logger.warning("remote-control start attempt %d error: %s", attempt + 1, exc)
            time.sleep(1.5)

    connected = False
    log_email = ""
    if not active_email and not expected:
        result = {
            "ok": bool(start_ok),
            "connected": False,
            "verified_email": None,
            "expected_email": None,
            "last_restart_at": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
            "error": None if start_ok else (last_error or "restart_failed"),
            "skipped_reason": "unauthenticated",
        }
        if start_ok:
            logger.info("Remote-control restarted (skipping connected-log verification: unauthenticated)")
        else:
            logger.warning("Remote-control restart failed while unauthenticated: %s", result["error"])
        with _STATE_LOCK:
            _LAST_RC_HEALTH.update(result)
        return result

    if start_ok:
        connected, log_email, poll_err = _poll_connection_log(
            cli_data_dir,
            started_ts=started_ts,
            expected_email=expected or active_email,
            timeout_sec=verify_timeout_sec,
        )
        if not connected:
            cli_ok, cli_em = _verify_rc_status_cli(agy_bin, expected or active_email)
            if cli_ok:
                connected = True
                log_email = cli_em or log_email
                last_error = ""
            else:
                last_error = poll_err

    pruned_empty = 0
    if start_ok and connected:
        pruned_empty = _prune_empty_conversations(cli_data_dir)
    result = {
        "ok": bool(start_ok and connected),
        "connected": connected,
        "verified_email": log_email or active_email or None,
        "expected_email": expected or None,
        "last_restart_at": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
        "pruned_empty_chats": pruned_empty,
        "error": None if (start_ok and connected) else (last_error or "restart_failed"),
    }
    if result["ok"]:
        logger.info("Remote-control restarted & verified connected (email=%s)", mask_email(result["verified_email"]))
    else:
        logger.error("Remote-control restart verification failed: %s", result["error"])
    with _STATE_LOCK:
        _LAST_RC_HEALTH.update(result)
    return result
