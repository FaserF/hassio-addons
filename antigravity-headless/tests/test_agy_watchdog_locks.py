"""Unit tests for presence lock guards and stale-lock janitor in agy_watchdog."""

from __future__ import annotations

import fcntl
import importlib.util
import os
import subprocess
import sys
import time
from pathlib import Path

MODULE_PATH = Path(__file__).resolve().parents[1] / "rootfs/usr/local/bin/agy_watchdog.py"


def _load_watchdog():
    spec = importlib.util.spec_from_file_location("agy_watchdog", MODULE_PATH)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules["agy_watchdog"] = mod
    spec.loader.exec_module(mod)
    return mod


def test_is_presence_lock_held(tmp_path: Path) -> None:
    wd = _load_watchdog()
    pdir = tmp_path / "presence"
    pdir.mkdir()
    lock_file = pdir / "conv-1.lock"
    lock_file.write_text("", encoding="utf-8")

    assert wd.is_presence_lock_held(tmp_path, "conv-1") is False

    with open(lock_file, "a+", encoding="utf-8") as fh:
        fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        assert wd.is_presence_lock_held(tmp_path, "conv-1") is True
        fcntl.flock(fh.fileno(), fcntl.LOCK_UN)

    assert wd.is_presence_lock_held(tmp_path, "conv-1") is False


def test_cleanup_stale_presence_locks(tmp_path: Path) -> None:
    wd = _load_watchdog()
    pdir = tmp_path / "presence"
    pdir.mkdir()

    old_unlocked = pdir / "old-unlocked.lock"
    old_locked = pdir / "old-locked.lock"
    fresh = pdir / "fresh.lock"
    for f in (old_unlocked, old_locked, fresh):
        f.write_text("", encoding="utf-8")

    old_ts = time.time() - 3600
    os.utime(old_unlocked, (old_ts, old_ts))
    os.utime(old_locked, (old_ts, old_ts))

    with open(old_locked, "a+", encoding="utf-8") as fh:
        fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        removed = wd.cleanup_stale_presence_locks(tmp_path, max_age_seconds=900)
        assert removed == 1
        assert not old_unlocked.exists()
        assert old_locked.exists()
        assert fresh.exists()


def test_resume_skips_when_locked_and_uses_headless_prompt(tmp_path: Path, monkeypatch) -> None:
    wd = _load_watchdog()
    monkeypatch.setattr(wd.shutil, "which", lambda _name: "/usr/bin/tmux")

    calls: list[list[str]] = []

    def fake_run(cmd, **_kw):
        calls.append(list(cmd))
        return subprocess.CompletedProcess(cmd, 0 if cmd[1] != "has-session" else 1, "", "")

    monkeypatch.setattr(wd.subprocess, "run", fake_run)

    pdir = tmp_path / "presence"
    pdir.mkdir()
    lock_file = pdir / "conv-2.lock"
    lock_file.write_text("", encoding="utf-8")

    with open(lock_file, "a+", encoding="utf-8") as fh:
        fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        res = wd.resume_conversation("conv-2", trigger="watchdog", cli_data_dir=tmp_path)
        assert res["ok"] is False
        assert res["error"] == "conversation_locked_by_other_app"
        assert calls == []

    res = wd.resume_conversation("conv-2", prompt="Go", trigger="watchdog", cli_data_dir=tmp_path)
    assert res["ok"] is True
    assert any("-p" in " ".join(c) and "--remote-control" not in " ".join(c) for c in calls)


def test_transcript_tail_ignores_prose_and_requires_structured_error(tmp_path: Path) -> None:
    wd = _load_watchdog()
    fp = tmp_path / "transcript.jsonl"

    fp.write_text(
        '{"role":"assistant","text":"Found bug: RESOURCE_EXHAUSTED and error_or_rate_limit in logs"}\n',
        encoding="utf-8",
    )
    assert wd._classify_transcript_tail(fp) is None

    fp.write_text(
        '{"role":"assistant","status":"error","error":"HTTP 429 RESOURCE_EXHAUSTED"}\n',
        encoding="utf-8",
    )
    assert wd._classify_transcript_tail(fp) == "quota_rate_limit"

    fp.write_text(
        '{"role":"assistant","status":"error","error":"timed out waiting for peer"}\n',
        encoding="utf-8",
    )
    assert wd._classify_transcript_tail(fp) == "transient_error"


def test_inspect_unfinished_skips_active_and_fresh_pending(tmp_path: Path) -> None:
    wd = _load_watchdog()
    active_id = "11111111-1111-1111-1111-111111111111"
    fresh_pending_id = "22222222-2222-2222-2222-222222222222"
    stale_err_id = "33333333-3333-3333-3333-333333333333"

    for cid, line, age in (
        (active_id, '{"status":"error","error":"HTTP 429"}', 600),
        (fresh_pending_id, '{"role":"tool","text":"building"}', 180),
        (stale_err_id, '{"status":"error","error":"connection reset"}', 600),
    ):
        d = tmp_path / "brain" / cid
        d.mkdir(parents=True)
        fp = d / "transcript.jsonl"
        fp.write_text(line + "\n", encoding="utf-8")
        ts = time.time() - age
        os.utime(fp, (ts, ts))

    res = wd.inspect_unfinished_tasks(tmp_path, active_session_ids={active_id})
    assert res["unfinished_task_id"] == stale_err_id
    assert res["unfinished_task_reason"] == "transient_error"


def test_resume_uses_default_cli_dir_and_blocks_active_process(tmp_path: Path, monkeypatch) -> None:
    wd = _load_watchdog()
    monkeypatch.setenv("AGY_CLI_DATA_DIR", str(tmp_path))
    monkeypatch.setattr(wd.shutil, "which", lambda _name: "/usr/bin/tmux")
    monkeypatch.setattr(wd.subprocess, "run", lambda *_a, **_kw: subprocess.CompletedProcess([], 0, "", ""))

    pdir = tmp_path / "presence"
    pdir.mkdir()
    lock_file = pdir / "conv-3.lock"
    lock_file.write_text("", encoding="utf-8")
    with open(lock_file, "a+", encoding="utf-8") as fh:
        fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        res_locked = wd.resume_conversation("conv-3", trigger="api")
        assert res_locked["ok"] is False
        assert res_locked["error"] == "conversation_locked_by_other_app"

    monkeypatch.setattr(wd, "is_session_process_running", lambda cid: cid == "conv-4")
    res_proc = wd.resume_conversation("conv-4", trigger="watchdog", cli_data_dir=tmp_path)
    assert res_proc["ok"] is False
    assert res_proc["error"] == "conversation_active_or_locked"

    res_active = wd.resume_conversation(
        "conv-5", trigger="watchdog", cli_data_dir=tmp_path, active_session_ids={"conv-5"}
    )
    assert res_active["ok"] is False
    assert res_active["error"] == "conversation_active_or_locked"


def test_interactive_resume_omits_remote_control_when_daemon_active(tmp_path: Path, monkeypatch) -> None:
    wd = _load_watchdog()
    monkeypatch.setenv("AUTO_START_REMOTE_CONTROL", "true")
    monkeypatch.setattr(wd.shutil, "which", lambda name: f"/usr/bin/{name}")
    calls: list[list[str]] = []

    def fake_active(cmd, **_kw):
        calls.append(list(cmd))
        if "status" in cmd:
            return subprocess.CompletedProcess(cmd, 0, "Daemon status: active", "")
        return subprocess.CompletedProcess(cmd, 0 if cmd[1] != "has-session" else 1, "", "")

    monkeypatch.setattr(wd.subprocess, "run", fake_active)
    res = wd.resume_conversation("conv-6", trigger="interactive", cli_data_dir=tmp_path)
    assert res["ok"] is True
    assert any("new-session" in c and "--remote-control" not in " ".join(c) for c in calls)


def test_interactive_resume_uses_pid_fallback_when_status_fails(tmp_path: Path, monkeypatch) -> None:
    wd = _load_watchdog()
    monkeypatch.setenv("AUTO_START_REMOTE_CONTROL", "true")
    monkeypatch.setattr(wd.shutil, "which", lambda name: f"/usr/bin/{name}")
    d = tmp_path / "daemon"
    d.mkdir()
    (d / "cli-server.json").write_text('{"mode":"remote-control","pid":99999}', encoding="utf-8")
    monkeypatch.setattr(wd.os, "kill", lambda pid, sig: None if pid == 99999 else (_ for _ in ()).throw(OSError()))
    orig_read_bytes = Path.read_bytes

    def fake_read_bytes(self: Path) -> bytes:
        if str(self) == "/proc/99999/cmdline":
            return b"/usr/local/bin/agy-bin\x00remote-control\x00serve\x00"
        return orig_read_bytes(self)

    monkeypatch.setattr(Path, "read_bytes", fake_read_bytes)
    calls: list[list[str]] = []

    def fake_status_fail(cmd, **_kw):
        calls.append(list(cmd))
        if "status" in cmd:
            return subprocess.CompletedProcess(cmd, 1, "", "timeout")
        return subprocess.CompletedProcess(cmd, 0 if cmd[1] != "has-session" else 1, "", "")

    monkeypatch.setattr(wd.subprocess, "run", fake_status_fail)
    res = wd.resume_conversation("conv-7", trigger="interactive", cli_data_dir=tmp_path)
    assert res["ok"] is True
    assert any("new-session" in c and "--remote-control" not in " ".join(c) for c in calls)

    # Without live daemon PID, interactive resume does NOT fall back to unnamed --remote-control by default.
    (d / "cli-server.json").unlink()
    monkeypatch.delenv("AGY_ALLOW_INTERACTIVE_RC_FALLBACK", raising=False)
    monkeypatch.setenv("AGY_REMOTE_NAME", "Dell Worker")
    calls.clear()

    def fake_start_fail(cmd, **_kw):
        calls.append(list(cmd))
        if "status" in cmd or "start" in cmd:
            return subprocess.CompletedProcess(cmd, 1, "", "offline")
        return subprocess.CompletedProcess(cmd, 0 if cmd[1] != "has-session" else 1, "", "")

    monkeypatch.setattr(wd.subprocess, "run", fake_start_fail)
    res2 = wd.resume_conversation("conv-8", trigger="interactive", cli_data_dir=tmp_path)
    assert res2["ok"] is True
    assert any("start" in c and "--name" in c and "Dell Worker" in c for c in calls)
    assert any("new-session" in c and "--remote-control" not in " ".join(c) for c in calls)

    # Explicit opt-in enables the legacy --remote-control fallback.
    monkeypatch.setenv("AGY_ALLOW_INTERACTIVE_RC_FALLBACK", "true")
    calls.clear()
    res3 = wd.resume_conversation("conv-9", trigger="interactive", cli_data_dir=tmp_path)
    assert res3["ok"] is True
    assert any("new-session" in c and "--remote-control" in " ".join(c) for c in calls)


def test_resolve_remote_name_prefers_env(monkeypatch) -> None:
    wd = _load_watchdog()
    monkeypatch.setenv("AGY_REMOTE_NAME", "Custom Node")
    assert wd._resolve_remote_name() == "Custom Node"
