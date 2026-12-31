"""Tests for switch_resume pre-switch capture, concurrent post-switch resume, and switch API wiring."""

from __future__ import annotations

import json
import sqlite3
import sys
import time
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

API_DIR = Path(__file__).resolve().parent
if str(API_DIR) not in sys.path:
    sys.path.insert(0, str(API_DIR))
BIN_DIR = API_DIR.parents[1] / "usr" / "local" / "bin"
if str(BIN_DIR) not in sys.path:
    sys.path.insert(0, str(BIN_DIR))

from switch_resume import (  # noqa: E402
    collect_resumable_sessions_before_switch,
    execute_switch_with_resume,
    reset_switch_cooldown_for_tests,
    resume_sessions_after_switch,
)


@pytest.fixture(autouse=True)
def _reset_cooldown() -> None:
    reset_switch_cooldown_for_tests()


def _create_summaries_db(cli_dir: Path, rows: list[tuple[str, str, str, int, str]]) -> None:
    db_path = cli_dir / "conversation_summaries.db"
    conn = sqlite3.connect(str(db_path))
    conn.execute(
        "CREATE TABLE conversation_summaries ("
        "conversation_id TEXT PRIMARY KEY, "
        "status TEXT, "
        "parent_conversation_id TEXT, "
        "non_top_level INTEGER, "
        "last_modified_time TEXT)"
    )
    conn.executemany(
        "INSERT INTO conversation_summaries VALUES (?, ?, ?, ?, ?)",
        rows,
    )
    conn.commit()
    conn.close()


def test_collect_resumable_sessions_filters_subagents_and_caps(tmp_path: Path) -> None:
    now_iso = time.strftime("%Y-%m-%d %H:%M:%S+00:00", time.gmtime())
    old_iso = time.strftime("%Y-%m-%d %H:%M:%S+00:00", time.gmtime(time.time() - 3600))
    _create_summaries_db(
        tmp_path,
        [
            ("top-run-1111", "CASCADE_RUN_STATUS_RUNNING", "", 0, now_iso),
            ("top-run-2222", "CASCADE_RUN_STATUS_RUNNING", "", 0, now_iso),
            ("top-run-3333", "CASCADE_RUN_STATUS_RUNNING", "", 0, now_iso),
            ("top-run-4444", "CASCADE_RUN_STATUS_RUNNING", "", 0, now_iso),
            ("top-old-5555", "CASCADE_RUN_STATUS_RUNNING", "", 0, old_iso),
            ("sub-run-6666", "CASCADE_RUN_STATUS_RUNNING", "top-run-1111", 1, now_iso),
            ("sub-run-7777", "CASCADE_RUN_STATUS_RUNNING", "", 1, now_iso),
        ],
    )
    # Add a recent quota-interrupted transcript for a top-level session
    tx_dir = tmp_path / "brain" / "top-err-8888" / ".system_generated" / "logs"
    tx_dir.mkdir(parents=True)
    tx_file = tx_dir / "transcript.jsonl"
    tx_file.write_text(
        json.dumps({"status": "error", "error": {"message": "RESOURCE_EXHAUSTED"}}) + "\n", encoding="utf-8"
    )

    # Add a recent interrupted transcript for a subagent (must be excluded)
    sub_tx = tmp_path / "brain" / "sub-run-6666" / ".system_generated" / "logs"
    sub_tx.mkdir(parents=True)
    (sub_tx / "transcript.jsonl").write_text(
        json.dumps({"status": "error", "error": {"message": "HTTP 429"}}) + "\n", encoding="utf-8"
    )

    acp = SimpleNamespace(active_session_id="top-acp-9999")
    with patch("switch_resume.get_active_session_ids", return_value={"top-act-0000", "sub-run-6666"}):
        found = collect_resumable_sessions_before_switch(tmp_path, acp, max_sessions=5, recent_window_sec=900.0)

    assert len(found) == 5
    assert "sub-run-6666" not in found
    assert "sub-run-7777" not in found
    assert "top-old-5555" not in found
    assert "top-acp-9999" in found
    assert "top-act-0000" in found


@pytest.mark.asyncio
async def test_resume_sessions_after_switch_spawns_independently_and_skips_active(tmp_path: Path) -> None:
    spawned: list[list[str]] = []

    def _fake_popen(cmd: list[str], **_kwargs: object) -> MagicMock:
        spawned.append(cmd)
        return MagicMock()

    with (
        patch("switch_resume.shutil.which", return_value="/usr/local/bin/agy"),
        patch("switch_resume.get_active_session_ids", return_value={"already-active"}),
        patch("switch_resume.subprocess.Popen", side_effect=_fake_popen),
    ):
        resumed = await resume_sessions_after_switch(
            ["sess-aaaa-1111", "already-active", "sess-bbbb-2222", "sess-aaaa-1111"],
            None,
            cli_data_dir=tmp_path,
        )

    assert resumed == ["sess-aaaa-1111", "sess-bbbb-2222"]
    assert len(spawned) == 2
    assert spawned[0][:4] == ["/usr/local/bin/agy", "--dangerously-skip-permissions", "--resume", "sess-aaaa-1111"]
    assert spawned[1][:4] == ["/usr/local/bin/agy", "--dangerously-skip-permissions", "--resume", "sess-bbbb-2222"]


@pytest.mark.asyncio
async def test_execute_switch_with_resume_honors_auto_resume_flag(tmp_path: Path) -> None:
    acp = SimpleNamespace(connected=True, restart=AsyncMock(), active_session_id="sess-top-1")
    recorded: list[tuple] = []

    def _rec(frm: str | None, to: str, reason: str, decision: str, resumed_chats_count: int = 0) -> None:
        recorded.append((frm, to, reason, decision, resumed_chats_count))

    with (
        patch(
            "switch_resume.collect_resumable_session_specs_before_switch",
            return_value=[{"session_id": "sess-top-1"}, {"session_id": "sess-top-2"}],
        ) as m_cap,
        patch(
            "switch_resume.resume_sessions_detailed",
            AsyncMock(return_value=(["sess-top-1", "sess-top-2"], [], [], False)),
        ) as m_res,
        patch("account_events.record_account_event") as m_ev,
    ):
        res, rc, ids = await execute_switch_with_resume(
            from_email="a@example.com",
            target_email="b@example.com",
            reason="quota_exhausted",
            acp_client=acp,
            cli_data_dir=tmp_path,
            switch_fn=lambda em: {"ok": True, "active_account": em},
            restart_rc_fn=lambda _em: {"ok": True},
            record_switch_fn=_rec,
            auto_resume=True,
        )

    assert res["ok"] is True and rc["ok"] is True
    assert ids == ["sess-top-1", "sess-top-2"]
    assert recorded[-1] == ("a@example.com", "b@example.com", "quota_exhausted", "switched", 2)
    assert m_cap.call_count == 1 and m_res.call_count == 1
    assert m_ev.call_args.kwargs["resumed_chats_count"] == 2

    with (
        patch("switch_resume.collect_resumable_session_specs_before_switch") as m_cap2,
        patch("switch_resume.resume_sessions_detailed", AsyncMock()) as m_res2,
        patch("account_events.record_account_event"),
    ):
        _, _, ids2 = await execute_switch_with_resume(
            from_email="b@example.com",
            target_email="c@example.com",
            reason="manual",
            acp_client=acp,
            cli_data_dir=tmp_path,
            switch_fn=lambda em: {"ok": True, "active_account": em},
            restart_rc_fn=lambda _em: {"ok": True},
            record_switch_fn=_rec,
            auto_resume=False,
            force=True,
        )
    assert ids2 == []
    m_cap2.assert_not_called()
    m_res2.assert_not_called()


@pytest.mark.asyncio
async def test_execute_switch_cooldown_blocks_non_forced_and_allows_force(tmp_path: Path) -> None:
    acp = SimpleNamespace(connected=False, restart=AsyncMock(), active_session_id=None)
    calls: list[str] = []

    def _switch(em: str) -> dict[str, object]:
        calls.append(em)
        return {"ok": True, "active_account": em}

    with patch("account_events.record_account_event") as m_ev:
        r1, _, _ = await execute_switch_with_resume(
            from_email="a@example.com",
            target_email="b@example.com",
            reason="local_auto",
            acp_client=acp,
            cli_data_dir=tmp_path,
            switch_fn=_switch,
            restart_rc_fn=lambda _em: {"ok": True},
            record_switch_fn=lambda *_a, **_kw: None,
            auto_resume=False,
            cooldown_seconds=30.0,
            force=False,
        )
        r2, _, _ = await execute_switch_with_resume(
            from_email="a@example.com",
            target_email="c@example.com",
            reason="manual_or_ha_switch",
            acp_client=acp,
            cli_data_dir=tmp_path,
            switch_fn=_switch,
            restart_rc_fn=lambda _em: {"ok": True},
            record_switch_fn=lambda *_a, **_kw: None,
            auto_resume=False,
            cooldown_seconds=30.0,
            force=False,
        )
        r3, _, _ = await execute_switch_with_resume(
            from_email="b@example.com",
            target_email="c@example.com",
            reason="manual",
            acp_client=acp,
            cli_data_dir=tmp_path,
            switch_fn=_switch,
            restart_rc_fn=lambda _em: {"ok": True},
            record_switch_fn=lambda *_a, **_kw: None,
            auto_resume=False,
            cooldown_seconds=30.0,
            force=True,
        )

    assert r1["ok"] is True and not r1.get("skipped")
    assert r2["ok"] is True and r2["skipped"] == "switch_cooldown" and r2["account"] == "b@example.com"
    assert r3["ok"] is True and not r3.get("skipped")
    assert calls == ["b@example.com", "c@example.com"]
    assert m_ev.call_count == 2


@pytest.mark.asyncio
async def test_execute_switch_concurrent_calls_serialize_and_coalesce(tmp_path: Path) -> None:
    import asyncio

    acp = SimpleNamespace(connected=False, restart=AsyncMock(), active_session_id=None)
    calls: list[str] = []

    def _slow_switch(em: str) -> dict[str, object]:
        time.sleep(0.05)
        calls.append(em)
        return {"ok": True, "active_account": em}

    with patch("account_events.record_account_event"):
        (r1, _, _), (r2, _, _) = await asyncio.gather(
            execute_switch_with_resume(
                from_email="a@example.com",
                target_email="b@example.com",
                reason="local_auto",
                acp_client=acp,
                cli_data_dir=tmp_path,
                switch_fn=_slow_switch,
                restart_rc_fn=lambda _em: {"ok": True},
                record_switch_fn=lambda *_a, **_kw: None,
                auto_resume=False,
                cooldown_seconds=30.0,
                force=False,
            ),
            execute_switch_with_resume(
                from_email="a@example.com",
                target_email="c@example.com",
                reason="manual_or_ha_switch",
                acp_client=acp,
                cli_data_dir=tmp_path,
                switch_fn=_slow_switch,
                restart_rc_fn=lambda _em: {"ok": True},
                record_switch_fn=lambda *_a, **_kw: None,
                auto_resume=False,
                cooldown_seconds=30.0,
                force=False,
            ),
        )

    assert len(calls) == 1
    skipped = [r for r in (r1, r2) if r.get("skipped") == "switch_cooldown"]
    assert len(skipped) == 1


def test_collect_resumable_includes_error_and_tos_tail_within_30m(tmp_path: Path) -> None:
    import os

    from agy_watchdog import _classify_transcript_tail

    now_iso = time.strftime("%Y-%m-%d %H:%M:%S+00:00", time.gmtime(time.time() - 1200))  # 20m ago
    _create_summaries_db(
        tmp_path,
        [
            ("top-err-20m", "CASCADE_RUN_STATUS_ERROR", "", 0, now_iso),
            ("top-fail-20m", "CASCADE_RUN_STATUS_FAILED", "", 0, now_iso),
        ],
    )
    tos_sid = "33333333-3333-3333-3333-333333333333"
    tx_dir = tmp_path / "brain" / tos_sid / ".system_generated" / "logs"
    tx_dir.mkdir(parents=True)
    tx_fp = tx_dir / "transcript.jsonl"
    tx_fp.write_text(
        json.dumps({"status": "error", "error": {"message": "PermissionDenied HTTP 403 violation of Terms of Service"}})
        + "\n"
        + json.dumps({"type": "telemetry", "event": "shutdown"})
        + "\n",
        encoding="utf-8",
    )
    os.utime(tx_fp, (time.time() - 1200, time.time() - 1200))
    assert _classify_transcript_tail(tx_fp) == "tos_violation"

    with patch("switch_resume.get_active_session_ids", return_value=set()):
        found = collect_resumable_sessions_before_switch(tmp_path, None)
    assert "top-err-20m" in found
    assert "top-fail-20m" in found
    assert tos_sid in found


@pytest.mark.asyncio
async def test_resume_waits_for_preswitch_lock_and_passes_turbo_flag(tmp_path: Path, monkeypatch) -> None:
    from switch_resume import resume_sessions_detailed

    monkeypatch.setenv("AGY_DEFAULT_MODE", "turbo")
    monkeypatch.setenv("AGY_ALLOW_TURBO", "true")
    lock_checks = {"n": 0}

    def _active_ids(_dir: Path) -> set[str]:
        lock_checks["n"] += 1
        return {"sess-lock-1111"} if lock_checks["n"] <= 2 else set()

    spawned: list[list[str]] = []

    def _fake_popen(cmd: list[str], **_kwargs: object) -> MagicMock:
        spawned.append(cmd)
        proc = MagicMock()
        proc.wait.return_value = 0
        return proc

    with (
        patch("switch_resume.shutil.which", return_value="/usr/local/bin/agy"),
        patch("switch_resume.get_active_session_ids", side_effect=_active_ids),
        patch("switch_resume.list_running_resume_session_ids", return_value=[]),
        patch("switch_resume.subprocess.Popen", side_effect=_fake_popen),
    ):
        resumed, failed, _, _ = await resume_sessions_detailed(
            ["sess-lock-1111"],
            cli_data_dir=tmp_path,
            verify_wait_sec=0.01,
            pre_switch_sids={"sess-lock-1111"},
            lock_wait_sec=2.0,
        )

    assert resumed == ["sess-lock-1111"]
    assert failed == []
    assert "--dangerously-skip-permissions" in spawned[0]
