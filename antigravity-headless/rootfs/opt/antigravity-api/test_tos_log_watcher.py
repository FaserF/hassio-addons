"""Unit tests for live cli-*.log ToS-ban watcher, persistent ban lock, and in-place resume."""

from __future__ import annotations

import asyncio
import sys
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, patch

API_DIR = Path(__file__).resolve().parent
if str(API_DIR) not in sys.path:
    sys.path.insert(0, str(API_DIR))

import pytest  # noqa: E402
import recovery_engine as rec_mod  # noqa: E402
import tos_log_watcher as tlw  # noqa: E402


@pytest.fixture(autouse=True)
def _isolate_tos_state_files(tmp_path: Path, monkeypatch) -> None:
    """Never let unit tests write to live /data/account_events.json or /data/tos_watcher_state.json."""
    monkeypatch.setenv("AGY_ACCOUNT_EVENTS_FILE", str(tmp_path / "account_events.json"))
    monkeypatch.setenv("AGY_TOS_WATCHER_STATE_FILE", str(tmp_path / "tos_watcher_state.json"))
    monkeypatch.setenv("AGY_TOS_BANS_FILE", str(tmp_path / "tos_bans.json"))


def test_scan_log_lines_extracts_email_and_cascade_id() -> None:
    """Real Antigravity CLI ToS log lines must map to exact email and cascade_id."""
    lines = [
        "I1224 22:07:08.286799 1 server_oauth.go:390] applyAuthResult: email=ftuerkiye@gmail.com, authMethod=consumer",
        "I1224 22:02:10.534612 5124 latency_breakdown.go:168] cascade_id:071491ea-7209-462b-811e-6aa6dc50f5b1 status:OK",
        "E1224 22:02:10.778177 5149 errorreport.go:271] conversation title generation for 071491ea-7209-462b-811e-6aa6dc50f5b1: transport error (PermissionDenied, HTTP 403): This service has been disabled in this account for violation of Terms of Service.",
        "I1224 22:03:10.171167 6259 auth_status_telemetry.go:83] [auth-status] ms=0 reason=tos_violation rpc=get_auth_status valid=false",
    ]
    events = tlw.scan_log_lines(lines)
    assert events
    assert events[0]["email"] == "ftuerkiye@gmail.com"
    assert events[0]["cascade_id"] == "071491ea-7209-462b-811e-6aa6dc50f5b1"
    assert events[0]["status"] == "tos_violation"


def test_tos_ban_persists_and_merges_across_peers(tmp_path: Path, monkeypatch) -> None:
    """Confirmed bans persist atomically and union-merge from peers without losing local records."""
    monkeypatch.setenv("AGY_TOS_BANS_FILE", str(tmp_path / "tos_bans.json"))
    rec = tlw.record_tos_ban("ftuerkiye@gmail.com", reason="HTTP 403 ToS")
    assert rec["email"] == "ftuerkiye@gmail.com"
    assert tlw.is_account_banned("ftuerkiye@gmail.com") is not None

    added = tlw.merge_tos_bans(
        {
            "ftuerkiye@gmail.com": {"status": "tos_violation", "reason": "dup"},
            "peerban@example.com": {"status": "tos_violation", "reason": "peer"},
        }
    )
    assert added == 1
    assert tlw.is_account_banned("peerban@example.com") is not None
    assert tlw.clear_tos_ban("peerban@example.com") is True
    assert tlw.is_account_banned("peerban@example.com") is None


def test_watcher_poll_is_incremental(tmp_path: Path, monkeypatch) -> None:
    """TosLogWatcher reads only newly appended bytes on subsequent polls."""
    log_dir = tmp_path / "logs"
    log_dir.mkdir()
    log_file = log_dir / "cli-20261224_220000.log"
    log_file.write_text(
        "I1224 22:00:00 applyAuthResult: email=ban@example.com, authMethod=consumer\n", encoding="utf-8"
    )
    monkeypatch.setenv("AGY_TOS_BANS_FILE", str(tmp_path / "tos_bans.json"))

    watcher = tlw.TosLogWatcher(log_dir=log_dir)
    assert watcher.poll() == []

    with log_file.open("a", encoding="utf-8") as fh:
        fh.write("I1224 22:01:00 [auth-status] ms=0 reason=tos_violation rpc=get_auth_status valid=false\n")
    ev = watcher.poll()
    assert len(ev) == 1
    assert ev[0]["email"] == "ban@example.com"
    assert watcher.poll() == []


def test_watcher_headless_auth_and_stale_log_do_not_blame_active_email(tmp_path: Path, monkeypatch) -> None:
    """Headless auth header identity prevents trailing 403s from blaming a newly switched active_email."""
    import os

    log_dir = tmp_path / "logs"
    log_dir.mkdir()
    old_log = log_dir / "cli-20261231_161714.log"
    new_log = log_dir / "cli-20261231_162000.log"
    old_log.write_text(
        'I1231 16:17:14.000 1 auth.go:1] Headless auth: authenticated as "banned@example.com"\n',
        encoding="utf-8",
    )
    new_log.write_text(
        'I1231 16:20:00.000 2 auth.go:1] Headless auth: authenticated as "innocent@example.com"\n',
        encoding="utf-8",
    )
    os.utime(old_log, (1000, 1000))
    os.utime(new_log, (2000, 2000))
    monkeypatch.setenv("AGY_TOS_BANS_FILE", str(tmp_path / "tos_bans.json"))

    watcher = tlw.TosLogWatcher(log_dir=log_dir)
    assert watcher.poll(active_email="innocent@example.com") == []

    # Trailing 403 written into old_log after switch must blame banned, never innocent.
    with old_log.open("a", encoding="utf-8") as fh:
        fh.write("E1231 16:17:26 transport error (PermissionDenied, HTTP 403): violation of Terms of Service.\n")
    os.utime(old_log, (1500, 1500))
    ev = watcher.poll(active_email="innocent@example.com")
    assert len(ev) == 1
    assert ev[0]["email"] == "banned@example.com"
    assert tlw.is_account_banned("innocent@example.com") is None
    assert tlw.is_account_banned("banned@example.com") is not None


def test_watcher_unidentified_older_log_does_not_blame_active_email(tmp_path: Path, monkeypatch) -> None:
    """An older log without an identity line must not blame the currently active account."""
    import os

    log_dir = tmp_path / "logs"
    log_dir.mkdir()
    old_log = log_dir / "cli-old.log"
    new_log = log_dir / "cli-new.log"
    old_log.write_text("E1231 16:17:26 reason=tos_violation\n", encoding="utf-8")
    new_log.write_text("I1231 16:20:00 ok\n", encoding="utf-8")
    os.utime(old_log, (1000, 1000))
    os.utime(new_log, (2000, 2000))
    monkeypatch.setenv("AGY_TOS_BANS_FILE", str(tmp_path / "tos_bans.json"))

    watcher = tlw.TosLogWatcher(log_dir=log_dir)
    assert watcher.poll(active_email="innocent@example.com") == []
    assert tlw.is_account_banned("innocent@example.com") is None


def test_watcher_persists_offsets_across_restart_without_reban(tmp_path: Path, monkeypatch) -> None:
    """A restarted TosLogWatcher must resume from persisted offsets and not re-ban historical lines."""
    log_dir = tmp_path / "logs"
    log_dir.mkdir()
    log_file = log_dir / "cli-20261231_180000.log"
    log_file.write_text(
        'I1231 18:00:00 1 auth.go:1] Headless auth: authenticated as "old@example.com"\n'
        "I1231 18:00:05 1 auth_status.go:1] [auth-status] ms=0 reason=tos_violation valid=false\n",
        encoding="utf-8",
    )
    state_file = tmp_path / "tos_watcher_state.json"
    monkeypatch.setenv("AGY_TOS_WATCHER_STATE_FILE", str(state_file))

    w1 = tlw.TosLogWatcher(log_dir=log_dir)
    ev1 = w1.poll(active_email="active@example.com")
    assert len(ev1) == 1 and ev1[0]["email"] == "old@example.com"
    assert state_file.is_file()

    # Clear ban and instantiate a fresh watcher simulating container restart.
    assert tlw.clear_tos_ban("old@example.com") is True
    w2 = tlw.TosLogWatcher(log_dir=log_dir)
    assert w2.poll(active_email="active@example.com") == []
    assert tlw.is_account_banned("old@example.com") is None

    # Only newly appended bytes after restart should be scanned.
    with log_file.open("a", encoding="utf-8") as fh:
        fh.write("I1231 18:05:00 1 auth_status.go:1] [auth-status] ms=0 reason=tos_violation valid=false\n")
    ev2 = w2.poll(active_email="active@example.com")
    assert len(ev2) == 1 and ev2[0]["email"] == "old@example.com"


def test_execute_acp_resume_prefers_in_place(tmp_path: Path, monkeypatch) -> None:
    """Real session_id resumes in-place instead of spawning an empty new_session()."""
    monkeypatch.setenv("AGY_RECOVERY_STATE_FILE", str(tmp_path / "rec.json"))
    eng = rec_mod.RecoveryEngine(max_retries=3)
    acp = MagicMock()
    acp.active_session_id = "071491ea-7209-462b-811e-6aa6dc50f5b1"
    acp.snapshot_and_clean_queue = AsyncMock(return_value=[])
    acp.restart = AsyncMock()
    acp.new_session = AsyncMock()
    acp.send_prompt = AsyncMock()
    del acp.resume_session  # force agy_watchdog fallback path

    with patch("agy_watchdog.resume_conversation", return_value={"ok": True}) as mock_resume:
        res = asyncio.run(eng.execute_acp_resume(acp, "071491ea-7209-462b-811e-6aa6dc50f5b1"))
    assert res["in_place"] is True
    mock_resume.assert_called_once()
    acp.new_session.assert_not_awaited()
