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

_TOS_ERROR_RE = re.compile(
    r"(tos_violation|terms\s+of\s+service|service\s+has\s+been\s+disabled|http\s*403|"
    r"PermissionDenied|account_ineligible|verification_required|verify\s+your\s+account)",
    re.IGNORECASE,
)
_QUOTA_ERROR_RE = re.compile(
    r"(RESOURCE_EXHAUSTED|HTTP\s*429|429\s+too\s+many|quota\s+exceeded|"
    r"rate[\s_-]?limit[\s_-]?exceeded|too\s+many\s+requests|quota_rate_limit)",
    re.IGNORECASE,
)
_TRANSIENT_ERROR_RE = re.compile(
    r"(interrupted|aborted|timed?\s*out|http\s*50[0234]|bad\s+gateway|"
    r"service\s+unavailable|connection\s+reset|broken\s+pipe|\beof\b)",
    re.IGNORECASE,
)
_UUID_RE = re.compile(r"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})", re.IGNORECASE)
_RESUME_ARG_RE = re.compile(r"--resume(?:=|\s+)([0-9a-f-]{8,})", re.IGNORECASE)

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


def _effective_cli_data_dir(cli_data_dir: Path | None) -> Path:
    if cli_data_dir is not None:
        return cli_data_dir
    return Path(os.environ.get("AGY_CLI_DATA_DIR", "/root/.gemini/antigravity-cli"))


def _extract_structured_error_text(obj: dict[str, Any], status: str) -> str:
    """Extract only structured error fields, never arbitrary assistant/tool prose."""
    parts: list[str] = []
    err = obj.get("error")
    if isinstance(err, dict):
        parts.extend(str(err.get(k) or "") for k in ("message", "reason", "code", "status", "details"))
    elif err:
        parts.append(str(err))
    for k in ("error_message", "errorMessage", "reason"):
        val = obj.get(k)
        if val:
            parts.append(str(val))
    if status in {"error", "failed", "interrupted", "cancelled"}:
        for k in ("message", "text"):
            val = obj.get(k)
            if isinstance(val, str) and val.strip():
                parts.append(val[:1000])
    return " ".join(p for p in parts if p).strip()


def _classify_structured_line(obj: dict[str, Any]) -> str | None:
    role = str(obj.get("role") or obj.get("type") or "").lower()
    status = str(obj.get("status") or "").lower()
    if obj.get("error") or status in {"error", "failed", "interrupted", "cancelled"}:
        err_text = _extract_structured_error_text(obj, status)
        if err_text and _TOS_ERROR_RE.search(err_text):
            return "tos_violation"
        if err_text and _QUOTA_ERROR_RE.search(err_text):
            return "quota_rate_limit"
        if err_text and _TRANSIENT_ERROR_RE.search(err_text):
            return "transient_error"
        return "interrupted"
    if role in {"user", "tool", "tool_result", "function"}:
        return "pending_response"
    if obj.get("tool_calls") or obj.get("toolUse"):
        return "pending_tool_call"
    return None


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
        try:
            last_obj = json.loads(lines[-1])
        except json.JSONDecodeError:
            return "incomplete_turn"
        if not isinstance(last_obj, dict):
            return None
        last_reason = _classify_structured_line(last_obj)
        if last_reason is not None:
            return last_reason
        # If the final line is a normal assistant reply, do not resurrect older errors.
        if str(last_obj.get("role") or last_obj.get("type") or "").lower() == "assistant":
            return None
        # Otherwise a trailing telemetry/shutdown record may sit after the actual error.
        for prev in reversed(lines[-5:-1]):
            try:
                prev_obj = json.loads(prev)
            except json.JSONDecodeError:
                continue
            if isinstance(prev_obj, dict):
                rsn = _classify_structured_line(prev_obj)
                if rsn in {"tos_violation", "quota_rate_limit", "transient_error", "interrupted"}:
                    return rsn
    except OSError as exc:
        LOG.debug("Failed inspecting transcript %s: %s", fp, exc)
    return None


def list_running_resume_session_ids() -> set[str]:
    """Return conversation IDs that currently have a live agy/agy-bin --resume process."""
    active: set[str] = set()
    proc_dir = Path("/proc")
    if not proc_dir.is_dir():
        return active
    my_pid = os.getpid()
    for entry in proc_dir.iterdir():
        if not entry.name.isdigit() or int(entry.name) == my_pid:
            continue
        try:
            raw = (entry / "cmdline").read_bytes()
        except OSError:
            continue
        if not raw:
            continue
        cmdline = raw.replace(b"\x00", b" ").decode("utf-8", errors="replace")
        if "agy" not in cmdline or "--resume" not in cmdline:
            continue
        m = _RESUME_ARG_RE.search(cmdline)
        if m:
            active.add(m.group(1))
    return active


def is_session_process_running(conv_id: str | None) -> bool:
    """Return True if a live agy/agy-bin --resume process exists for conv_id."""
    if not conv_id:
        return False
    cid = str(conv_id).strip().lower()
    return any(sid.lower() == cid for sid in list_running_resume_session_ids())


def list_held_presence_locks(cli_data_dir: Path | None) -> set[str]:
    """Return conversation IDs whose presence/*.lock file is currently flocked."""
    eff_dir = _effective_cli_data_dir(cli_data_dir)
    pdir = eff_dir / "presence"
    held: set[str] = set()
    if not pdir.is_dir():
        return held
    for lock_path in pdir.glob("*.lock"):
        try:
            with open(lock_path, "a+", encoding="utf-8") as fh:
                try:
                    fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                except BlockingIOError:
                    held.add(lock_path.stem)
                    continue
                fcntl.flock(fh.fileno(), fcntl.LOCK_UN)
        except OSError:
            continue
    return held


def get_active_session_ids(
    cli_data_dir: Path | None,
    extra_active_ids: set[str] | list[str] | None = None,
) -> set[str]:
    """Combine held presence locks, live --resume processes, and caller-supplied active IDs."""
    eff_dir = _effective_cli_data_dir(cli_data_dir)
    ids = set(extra_active_ids or ())
    ids |= list_held_presence_locks(eff_dir)
    ids |= list_running_resume_session_ids()
    return {str(sid).strip() for sid in ids if str(sid).strip()}


def _empty_unfinished() -> dict[str, Any]:
    return {
        "unfinished_tasks_count": 0,
        "unfinished_task_id": None,
        "unfinished_task_age_minutes": None,
        "unfinished_task_reason": None,
    }


def inspect_unfinished_tasks(
    cli_data_dir: Path,
    max_age_hours: int = 24,
    *,
    active_session_ids: set[str] | list[str] | None = None,
    min_error_age_seconds: float = 120.0,
    min_pending_age_seconds: float = 900.0,
) -> dict[str, Any]:
    """Scan recent local transcripts (0 external API calls) for unfinished/interrupted tasks."""
    now = time.time()
    cutoff = now - (max_age_hours * 3600)
    unfinished: list[tuple[float, str, str]] = []
    if not cli_data_dir.is_dir():
        return _empty_unfinished()
    skip_ids = {s.lower() for s in get_active_session_ids(cli_data_dir, active_session_ids)}
    try:
        candidates = sorted(cli_data_dir.rglob("transcript*.jsonl"), key=lambda p: p.stat().st_mtime, reverse=True)[:8]
        for fp in candidates:
            mtime = fp.stat().st_mtime
            if mtime < cutoff:
                continue
            conv_id = _extract_conv_id(fp)
            if conv_id.lower() in skip_ids:
                continue
            reason = _classify_transcript_tail(fp)
            if not reason:
                continue
            age_sec = now - mtime
            if (
                reason in {"pending_response", "pending_tool_call"} and age_sec < min_pending_age_seconds
            ) or age_sec < min_error_age_seconds:
                continue
            unfinished.append((mtime, conv_id, reason))
    except OSError as exc:
        LOG.debug("Unfinished task scan failed: %s", exc)
    if not unfinished:
        return _empty_unfinished()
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


def _resolve_remote_name() -> str:
    """Resolve canonical remote-control name (env first, then node_naming)."""
    explicit = os.environ.get("AGY_REMOTE_NAME", "").strip()
    if explicit:
        return explicit
    try:
        from ha_addon_base.node_naming import resolve_remote_name

        return resolve_remote_name()
    except Exception:
        return ""


def _is_rc_daemon_active(cli_data_dir: Path | None = None, agy_bin: str | None = None) -> bool:
    """Return True if remote-control daemon reports active or its PID is alive."""
    bin_path = agy_bin or shutil.which("agy") or shutil.which("agy-bin")
    if bin_path:
        try:
            st = subprocess.run(
                [bin_path, "remote-control", "status"], capture_output=True, text=True, timeout=8, check=False
            )
            if "daemon status: active" in f"{st.stdout}\n{st.stderr}".lower():
                return True
        except (OSError, subprocess.SubprocessError) as exc:
            LOG.debug("remote-control status probe failed: %s", exc)
    data_dir = _effective_cli_data_dir(cli_data_dir)
    for rel, need_mode in (("daemon/cli-server.json", True), ("antigravity-cli-daemon.pid", False)):
        path = data_dir / rel
        try:
            if not path.is_file():
                continue
            raw = path.read_text(encoding="utf-8").strip()
            if need_mode:
                meta = json.loads(raw)
                if meta.get("mode") != "remote-control":
                    continue
                pid = int(meta.get("pid") or 0)
            else:
                pid = int(raw.splitlines()[0].strip())
            if pid <= 0:
                continue
            os.kill(pid, 0)
            cmd = Path(f"/proc/{pid}/cmdline").read_bytes().replace(b"\x00", b" ").decode("utf-8", "replace")
            if "remote-control" in cmd and "serve" in cmd:
                return True
        except (OSError, ValueError, TypeError, json.JSONDecodeError):
            continue
    return False


def resume_conversation(
    conv_id: str | None = None,
    prompt: str | None = None,
    trigger: str = "manual",
    cli_data_dir: Path | None = None,
    active_session_ids: set[str] | list[str] | None = None,
) -> dict[str, Any]:
    """Resume an interrupted conversation without conflicting with active locks or processes."""
    if shutil.which("tmux") is None:
        return {"ok": False, "error": "tmux_not_installed"}
    effective_dir = _effective_cli_data_dir(cli_data_dir)
    if is_presence_lock_held(effective_dir, conv_id):
        LOG.info("Skipping resume for %s: presence lock held by another app", conv_id)
        return {
            "ok": False,
            "error": "conversation_locked_by_other_app",
            "conversation_id": conv_id,
            "trigger": trigger,
        }
    if conv_id and trigger != "manual_force":
        active_lower = {s.lower() for s in (active_session_ids or ())}
        if conv_id.lower() in active_lower or is_session_process_running(conv_id):
            LOG.info("Skipping resume for %s: conversation already active", conv_id)
            return {
                "ok": False,
                "error": "conversation_active_or_locked",
                "conversation_id": conv_id,
                "trigger": trigger,
            }
    msg = (prompt or "Continue and complete the interrupted task.").strip()
    if trigger == "interactive":
        agy_bin = shutil.which("agy") or shutil.which("agy-bin")
        auto_rc = os.environ.get("AUTO_START_REMOTE_CONTROL", "true") == "true"
        allow_fallback = os.environ.get("AGY_ALLOW_INTERACTIVE_RC_FALLBACK", "false").lower() == "true"
        daemon_active = auto_rc and _is_rc_daemon_active(cli_data_dir, agy_bin)
        if auto_rc and not daemon_active and agy_bin:
            rc_name = _resolve_remote_name()
            if rc_name:
                rs = subprocess.run(
                    [agy_bin, "remote-control", "start", "--name", rc_name],
                    capture_output=True,
                    text=True,
                    timeout=15,
                    check=False,
                )
                daemon_active = rs.returncode == 0
        rc_flag = "--remote-control " if (auto_rc and not daemon_active and allow_fallback) else ""
        cmd = (
            f"agy {rc_flag}--resume {shlex.quote(conv_id)} -i {shlex.quote(msg)}"
            if conv_id
            else f"agy {rc_flag}--continue -i {shlex.quote(msg)}"
        )
    else:
        cmd = (
            f"agy --resume {shlex.quote(conv_id)} -p {shlex.quote(msg)}"
            if conv_id
            else f"agy --continue -p {shlex.quote(msg)}"
        )
    has = subprocess.run(["tmux", "has-session", "-t", "agy"], capture_output=True, check=False)
    res = subprocess.run(
        ["tmux", "respawn-pane", "-k", "-t", "agy", cmd]
        if has.returncode == 0
        else ["tmux", "new-session", "-d", "-s", "agy", cmd],
        check=False,
    )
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
        last_rc_attempt = 0.0
        while True:
            time.sleep(interval_seconds)
            try:
                cleanup_stale_presence_locks(cli_data_dir)
                if os.environ.get("AUTO_START_REMOTE_CONTROL", "true") == "true":
                    agy_bin = shutil.which("agy") or shutil.which("agy-bin")
                    if agy_bin and not _is_rc_daemon_active(cli_data_dir, agy_bin):
                        now_mono = time.monotonic()
                        if last_rc_attempt == 0.0 or (now_mono - last_rc_attempt) >= 120.0:
                            last_rc_attempt = now_mono
                            remote_name = _resolve_remote_name()
                            if remote_name:
                                LOG.warning("Watchdog: restarting remote-control daemon (%s)", remote_name)
                                subprocess.run(
                                    [agy_bin, "remote-control", "start", "--name", remote_name],
                                    capture_output=True,
                                    text=True,
                                    timeout=15,
                                    check=False,
                                )
                    if (
                        shutil.which("tmux")
                        and subprocess.run(
                            ["tmux", "has-session", "-t", "agy"], capture_output=True, check=False
                        ).returncode
                        != 0
                    ):
                        subprocess.run(["tmux", "new-session", "-d", "-s", "agy", "bash -l"], check=False)
                        continue
                if (
                    not is_auto_resume_enabled()
                    or not is_authenticated_fn()
                    or is_rate_limited_fn()[0]
                    or agent_activity_fn()[1] > 0
                ):
                    continue
                tasks = inspect_unfinished_tasks(cli_data_dir)
                conv_id, age_min = tasks.get("unfinished_task_id"), tasks.get("unfinished_task_age_minutes")
                if try_claim_resume(conv_id, age_min):
                    resume_conversation(conv_id, trigger="watchdog", cli_data_dir=cli_data_dir)
            except Exception as exc:
                LOG.debug("Watchdog iteration error: %s", exc)

    t = threading.Thread(target=_loop, name="agy-watchdog", daemon=True)
    t.start()
