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
