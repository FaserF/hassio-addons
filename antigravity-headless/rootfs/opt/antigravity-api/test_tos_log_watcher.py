"""Unit tests for live cli-*.log ToS-ban watcher, persistent ban lock, and in-place resume."""

from __future__ import annotations

import asyncio
import sys
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, patch

API_DIR = Path(__file__).resolve().parent
if str(API_DIR) not in sys.path:
    sys.path.insert(0, str(API_DIR))

import recovery_engine as rec_mod  # noqa: E402
import tos_log_watcher as tlw  # noqa: E402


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
