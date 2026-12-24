"""Local 24/7 watchdog, interrupted-task detector, and auto-resume helpers for Antigravity Headless."""

from __future__ import annotations

import fcntl
import json
import logging
import os
import re
import shlex
import shutil
import subprocess
import threading
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

LOG = logging.getLogger("agy-status-server")

_ERROR_RE = re.compile(
    r"(RESOURCE_EXHAUSTED|HTTP\s*429|quota\s+exceeded|rate[_\s-]?limit|interrupted|aborted|timed\s*out)",
    re.IGNORECASE,
)
_UUID_RE = re.compile(r"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})", re.IGNORECASE)

_LOCK = threading.Lock()
_STATE: dict[str, Any] = {
    "auto_resume_enabled": os.environ.get("AGY_AUTO_RESUME", "true").strip().lower() == "true",
    "last_resumed_task_id": None,
    "last_resumed_at": None,
    "last_resume_trigger": None,
}
_RESUME_HISTORY: dict[str, tuple[int, float]] = {}


def is_auto_resume_enabled() -> bool:
    with _LOCK:
        return bool(_STATE["auto_resume_enabled"])


def set_auto_resume_enabled(enabled: bool) -> bool:
    with _LOCK:
        _STATE["auto_resume_enabled"] = bool(enabled)
        return bool(_STATE["auto_resume_enabled"])


def get_resume_state() -> dict[str, Any]:
    with _LOCK:
        return dict(_STATE)


def _extract_conv_id(fp: Path) -> str:
    m = _UUID_RE.search(str(fp))
    return m.group(1) if m else fp.parent.name


def _classify_transcript_tail(fp: Path) -> str | None:
    """Return interruption reason if transcript tail indicates an unfinished turn, else None."""
    try:
        st = fp.stat()
        with fp.open("rb") as fh:
            if st.st_size > 16384:
                fh.seek(st.st_size - 16384)
            tail = fh.read().decode("utf-8", errors="replace")
        lines = [ln.strip() for ln in tail.splitlines() if ln.strip()]
        if not lines:
            return None
        last = lines[-1]
        try:
            obj = json.loads(last)
        except json.JSONDecodeError:
            return "incomplete_turn"
        if not isinstance(obj, dict):
            return None
        role = str(obj.get("role") or obj.get("type") or "").lower()
        status = str(obj.get("status") or "").lower()
        if obj.get("error") or status in {"error", "failed", "interrupted", "cancelled"}:
            return "error_or_rate_limit" if _ERROR_RE.search(last) else "interrupted"
        if role in {"user", "tool", "tool_result", "function"}:
            return "pending_response"
        if obj.get("tool_calls") or obj.get("toolUse"):
            return "pending_tool_call"
        if _ERROR_RE.search(last):
            return "error_or_rate_limit"
    except OSError as exc:
        LOG.debug("Failed inspecting transcript %s: %s", fp, exc)
    return None


def inspect_unfinished_tasks(cli_data_dir: Path, max_age_hours: int = 24) -> dict[str, Any]:
    """Scan recent local transcripts (0 external API calls) for unfinished/interrupted tasks."""
    now = time.time()
    cutoff = now - (max_age_hours * 3600)
    unfinished: list[tuple[float, str, str]] = []
    if not cli_data_dir.is_dir():
        return {
            "unfinished_tasks_count": 0,
            "unfinished_task_id": None,
            "unfinished_task_age_minutes": None,
            "unfinished_task_reason": None,
        }
    try:
        candidates = sorted(
            cli_data_dir.rglob("transcript*.jsonl"),
            key=lambda p: p.stat().st_mtime,
            reverse=True,
        )[:8]
        for fp in candidates:
            mtime = fp.stat().st_mtime
            if mtime < cutoff:
                continue
            reason = _classify_transcript_tail(fp)
            if reason:
                unfinished.append((mtime, _extract_conv_id(fp), reason))
    except OSError as exc:
        LOG.debug("Unfinished task scan failed: %s", exc)

    if not unfinished:
        return {
            "unfinished_tasks_count": 0,
            "unfinished_task_id": None,
            "unfinished_task_age_minutes": None,
            "unfinished_task_reason": None,
        }
    latest_mtime, latest_id, latest_reason = unfinished[0]
    return {
        "unfinished_tasks_count": len(unfinished),
        "unfinished_task_id": latest_id,
        "unfinished_task_age_minutes": round((now - latest_mtime) / 60.0, 1),
        "unfinished_task_reason": latest_reason,
    }


def is_presence_lock_held(cli_data_dir: Path, conv_id: str | None) -> bool:
    """Return True if presence/<conv_id>.lock is currently flocked by another process."""
    if not conv_id:
        return False
    lock_path = cli_data_dir / "presence" / f"{conv_id}.lock"
    if not lock_path.is_file():
        return False
    try:
        with open(lock_path, "a+", encoding="utf-8") as fh:
            try:
                fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError:
                return True
            fcntl.flock(fh.fileno(), fcntl.LOCK_UN)
    except OSError as exc:
        LOG.debug("Presence lock probe failed for %s: %s", conv_id, exc)
    return False


def cleanup_stale_presence_locks(cli_data_dir: Path, max_age_seconds: int = 900) -> int:
    """Remove unlocked presence/*.lock files older than max_age_seconds."""
    pdir = cli_data_dir / "presence"
    if not pdir.is_dir():
        return 0
    now = time.time()
    removed = 0
    for lock_path in pdir.glob("*.lock"):
        try:
            age = now - lock_path.stat().st_mtime
            if age < max_age_seconds:
                continue
            with open(lock_path, "a+", encoding="utf-8") as fh:
                try:
                    fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                except BlockingIOError:
                    continue
                lock_path.unlink(missing_ok=True)
                removed += 1
        except OSError as exc:
            LOG.debug("Stale lock cleanup skipped %s: %s", lock_path.name, exc)
    if removed:
        LOG.info("Removed %d stale unlocked presence lock file(s)", removed)
    return removed


def resume_conversation(
    conv_id: str | None = None,
    prompt: str | None = None,
    trigger: str = "manual",
    cli_data_dir: Path | None = None,
) -> dict[str, Any]:
    """Resume an interrupted conversation without leaving persistent presence locks."""
    if shutil.which("tmux") is None:
        return {"ok": False, "error": "tmux_not_installed"}
    if cli_data_dir is not None and is_presence_lock_held(cli_data_dir, conv_id):
        LOG.info("Skipping resume for %s: presence lock held by another app", conv_id)
        return {
            "ok": False,
            "error": "conversation_locked_by_other_app",
            "conversation_id": conv_id,
            "trigger": trigger,
        }
    msg = (prompt or "Continue and complete the interrupted task.").strip()
    if trigger == "interactive":
        agy_bin = shutil.which("agy") or shutil.which("agy-bin")
        daemon_active = False
        if agy_bin and os.environ.get("AUTO_START_REMOTE_CONTROL", "true") == "true":
            try:
                st = subprocess.run(
                    [agy_bin, "remote-control", "status"],
                    capture_output=True,
                    text=True,
                    timeout=8,
                    check=False,
                )
                daemon_active = "daemon status: active" in f"{st.stdout}\n{st.stderr}".lower()
            except (OSError, subprocess.SubprocessError):
                daemon_active = False
        rc_flag = (
            "--remote-control "
            if os.environ.get("AUTO_START_REMOTE_CONTROL", "true") == "true" and not daemon_active
            else ""
        )
        if conv_id:
            cmd = f"agy {rc_flag}--resume {shlex.quote(conv_id)} -i {shlex.quote(msg)}"
        else:
            cmd = f"agy {rc_flag}--continue -i {shlex.quote(msg)}"
    else:
        if conv_id:
            cmd = f"agy --resume {shlex.quote(conv_id)} -p {shlex.quote(msg)}"
        else:
            cmd = f"agy --continue -p {shlex.quote(msg)}"
    has = subprocess.run(["tmux", "has-session", "-t", "agy"], capture_output=True, check=False)
    if has.returncode == 0:
        res = subprocess.run(["tmux", "respawn-pane", "-k", "-t", "agy", cmd], check=False)
    else:
        res = subprocess.run(["tmux", "new-session", "-d", "-s", "agy", cmd], check=False)
    now_iso = datetime.now(tz=UTC).isoformat()
    with _LOCK:
        _STATE["last_resumed_task_id"] = conv_id or "latest"
        _STATE["last_resumed_at"] = now_iso
        _STATE["last_resume_trigger"] = trigger
    LOG.info("Resumed conversation (%s, trigger=%s, rc=%s)", conv_id or "continue", trigger, res.returncode)
    return {
        "ok": res.returncode == 0,
        "conversation_id": conv_id or "latest",
        "trigger": trigger,
        "resumed_at": now_iso,
    }


def try_claim_resume(
    conv_id: str | None,
    age_minutes: float | None,
    *,
    max_retries: int = 3,
    cooldown_seconds: float = 600.0,
    min_age_minutes: float = 2.0,
    now: float | None = None,
) -> bool:
    """Atomically guard auto-resume with min-age, cooldown, and retry-cap limits."""
    if not conv_id or age_minutes is None or float(age_minutes) < min_age_minutes:
        return False
    ts = time.time() if now is None else now
    with _LOCK:
        retries, last_ts = _RESUME_HISTORY.get(conv_id, (0, 0.0))
        if retries >= max_retries or (ts - last_ts) < cooldown_seconds:
            return False
        _RESUME_HISTORY[conv_id] = (retries + 1, ts)
        return True


def reset_resume_history(conv_id: str | None = None) -> None:
    """Clear auto-resume retry tracking (all entries or a single conversation)."""
    with _LOCK:
        if conv_id is None:
            _RESUME_HISTORY.clear()
        else:
            _RESUME_HISTORY.pop(conv_id, None)


def start_watchdog(
    cli_data_dir: Path,
    agent_activity_fn: Any,
    is_authenticated_fn: Any,
    is_rate_limited_fn: Any,
    interval_seconds: int = 60,
) -> None:
    """Start 24/7 local watchdog thread to keep tmux alive and auto-resume stalled tasks."""

    def _loop() -> None:
        while True:
            time.sleep(interval_seconds)
            try:
                cleanup_stale_presence_locks(cli_data_dir)
                if shutil.which("tmux") and os.environ.get("AUTO_START_REMOTE_CONTROL", "true") == "true":
                    has = subprocess.run(["tmux", "has-session", "-t", "agy"], capture_output=True, check=False)
                    if has.returncode != 0:
                        agy_bin = shutil.which("agy") or shutil.which("agy-bin")
                        daemon_active = False
                        if agy_bin:
                            st = subprocess.run(
                                [agy_bin, "remote-control", "status"],
                                capture_output=True,
                                text=True,
                                timeout=8,
                                check=False,
                            )
                            daemon_active = "daemon status: active" in f"{st.stdout}\n{st.stderr}".lower()
                        if not daemon_active:
                            LOG.warning("Watchdog: tmux session 'agy' missing; restarting agy --remote-control")
                            subprocess.run(
                                ["tmux", "new-session", "-d", "-s", "agy", "agy --remote-control"], check=False
                            )
                            continue
                if not is_auto_resume_enabled() or not is_authenticated_fn():
                    continue
                limited, _ = is_rate_limited_fn()
                if limited:
                    continue
                _, agents_running, _ = agent_activity_fn()
                if agents_running > 0:
                    continue
                tasks = inspect_unfinished_tasks(cli_data_dir)
                conv_id = tasks.get("unfinished_task_id")
                age_min = tasks.get("unfinished_task_age_minutes")
                if not try_claim_resume(conv_id, age_min):
                    continue
                resume_conversation(conv_id, trigger="watchdog", cli_data_dir=cli_data_dir)
            except Exception as exc:
                LOG.debug("Watchdog iteration error: %s", exc)

    t = threading.Thread(target=_loop, name="agy-watchdog", daemon=True)
    t.start()
