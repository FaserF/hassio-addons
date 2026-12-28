"""Unit tests for switch_compact, /compact fallback, resume cwd/retries, and account_events fields."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from unittest.mock import MagicMock, patch

import pytest

API_DIR = Path(__file__).resolve().parent
BIN_DIR = API_DIR.parents[1] / "usr" / "local" / "bin"
for p in (str(BIN_DIR), str(API_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

import account_events as ae  # noqa: E402
import switch_compact as sc  # noqa: E402
import switch_resume as sr  # noqa: E402
import switch_resume_spawn as srs  # noqa: E402


def _make_transcript(cli_dir: Path, sid: str, content: str) -> Path:
    fp = cli_dir / "brain" / sid / ".system_generated" / "logs" / "transcript.jsonl"
    fp.parent.mkdir(parents=True, exist_ok=True)
    fp.write_text(content, encoding="utf-8")
    return fp


def test_measure_active_bytes_and_should_compact(tmp_path: Path) -> None:
    sid = "sess-compact-1"
    small = json.dumps({"role": "user", "text": "hi"}) + "\n"
    _make_transcript(tmp_path, sid, small)
    need, active_b, pct = sc.should_compact_before_resume(tmp_path, sid, enabled=True, threshold_kb=150)
    assert need is False and active_b == len(small.encode("utf-8")) and 0.0 <= pct < 5.0

    # Large pre-checkpoint history + small post-checkpoint tail -> should NOT compact
    old = ("x" * 200000) + "\n"
    ckpt = json.dumps({"type": "CHECKPOINT", "summary": "saved"}) + "\n"
    tail = json.dumps({"role": "user", "text": "continue"}) + "\n"
    _make_transcript(tmp_path, sid, old + ckpt + tail)
    need2, active2, _ = sc.should_compact_before_resume(tmp_path, sid, enabled=True, threshold_kb=150)
    assert need2 is False and active2 == len(tail.encode("utf-8"))

    # Large post-checkpoint tail -> SHOULD compact
    big_tail = (json.dumps({"role": "user", "text": "a" * 160000}) + "\n")
    _make_transcript(tmp_path, sid, ckpt + big_tail)
    need3, active3, pct3 = sc.should_compact_before_resume(tmp_path, sid, enabled=True, threshold_kb=150)
    assert need3 is True and active3 >= 150 * 1024 and pct3 > 20.0

    # Disabled flag always returns False
    assert sc.should_compact_before_resume(tmp_path, sid, enabled=False, threshold_kb=1) == (False, 0, 0.0)


def test_build_smart_compact_prompt_extracts_context_and_caps(tmp_path: Path) -> None:
    sid = "sess-prompt-1"
    lines = [
        json.dumps({"title": "Fix quota switcher"}),
        json.dumps({"role": "user", "text": "Please update /root/repo/quota_ranking.py and run pytest"}),
        json.dumps({"status": "error", "error": {"message": "RESOURCE_EXHAUSTED HTTP 429"}}),
    ]
    _make_transcript(tmp_path, sid, "\n".join(lines) + "\n")
    prompt = sc.build_smart_compact_prompt(tmp_path, sid, "Continue.", hint="Switch resume", max_chars=260)
    assert prompt.startswith("/compact ")
    assert len(prompt) <= 260
    assert "Switch resume" in prompt
    assert "/root/repo/quota_ranking.py" in prompt
    assert "RESOURCE_EXHAUSTED" in prompt


@pytest.mark.asyncio
async def test_resume_triggers_compact_and_never_disables_slash_commands(tmp_path: Path) -> None:
    sid = "sess-big-1111"
    _make_transcript(tmp_path, sid, json.dumps({"role": "user", "text": "work " * 40000}) + "\n")
    spawned: list[tuple[list[str], dict]] = []

    def _fake_popen(cmd: list[str], **kw):
        spawned.append((cmd, kw))
        proc = MagicMock()
        proc.wait.return_value = 0
        proc.poll.return_value = 0
        return proc

    with (
        patch("switch_resume.shutil.which", return_value="/usr/local/bin/agy"),
        patch("switch_resume.get_active_session_ids", return_value=set()),
        patch("switch_resume.list_running_resume_session_ids", return_value=[]),
        patch("switch_resume.subprocess.Popen", side_effect=_fake_popen),
    ):
        resumed, failed, compacted, fallback = await sr.resume_sessions_detailed(
            [{"session_id": sid, "cwd": str(tmp_path), "checkpoint_hint": "Big task"}],
            cli_data_dir=tmp_path,
            verify_wait_sec=0.01,
            auto_resume_compact=True,
            compact_threshold_kb=50,
        )
    assert resumed == [sid] and failed == [] and compacted == [sid] and fallback is False
    cmd, kw = spawned[0]
    assert "--disable-slash-commands" not in cmd
    assert cmd[cmd.index("-p") + 1].startswith("/compact ")
    assert kw.get("cwd") == str(tmp_path)


def test_compact_rejection_falls_back_to_plain_prompt(tmp_path: Path) -> None:
    sid = "sess-fb-1111"
    calls: list[list[str]] = []

    def _fake_popen(cmd: list[str], **kw):
        calls.append(cmd)
        proc = MagicMock()
        if cmd[cmd.index("-p") + 1].startswith("/compact "):
            fh = kw.get("stdout")
            if fh is not None:
                fh.write("Error: /compact is not available in print mode\n")
                fh.flush()
            proc.wait.return_value = 1
        else:
            proc.wait.return_value = 0
        return proc

    ok, err, meta = srs.spawn_resume_with_compact_fallback(
        "/usr/local/bin/agy",
        sid,
        "Account switched. Continue.",
        compact_prompt="/compact preserve state",
        log_dir=tmp_path / "logs",
        verify_wait_sec=0.1,
        popen_fn=_fake_popen,
    )
    assert ok is True and err is None
    assert meta == {"compacted": False, "compact_fallback": True}
    assert len(calls) == 2
    assert calls[0][calls[0].index("-p") + 1].startswith("/compact ")
    assert calls[1][calls[1].index("-p") + 1] == "Account switched. Continue."


def test_spawn_retries_and_reports_failed_session_ids(tmp_path: Path) -> None:
    calls: list[list[str]] = []

    def _fail_popen(cmd: list[str], **kw):
        calls.append(cmd)
        fh = kw.get("stdout")
        if fh is not None:
            fh.write("transient boom\n")
            fh.flush()
        proc = MagicMock()
        proc.wait.return_value = 2
        return proc

    ok, err = srs.spawn_and_verify_resume(
        "/usr/local/bin/agy",
        "sess-fail-1",
        "Continue.",
        cwd=str(tmp_path),
        log_dir=tmp_path / "logs",
        verify_wait_sec=0.1,
        retries=1,
        popen_fn=_fail_popen,
    )
    assert ok is False and len(calls) == 2
    assert err is not None and err["session_id"] == "sess-fail-1" and err["exit_code"] == 2
    assert "transient boom" in err["log_tail"]


def test_account_events_sanitizes_compacted_ids_and_appeal_url(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("AGY_ACCOUNT_EVENTS_FILE", str(tmp_path / "events.json"))
    ev = ae.record_account_event(
        "account_switch",
        from_email="a@x",
        to_email="b@x",
        compacted_session_ids=[f"s-{i}" for i in range(15)],
        appeal_url="https://accounts.google.com/appeal/ok",
    )
    assert len(ev["compacted_session_ids"]) == 10
    assert ev["appeal_url"] == "https://accounts.google.com/appeal/ok"

    ev_bad_url = ae.record_account_event(
        "auth_issue",
        email="bad@x",
        status="tos_violation",
        appeal_url="javascript:alert(1)",
    )
    assert "appeal_url" not in ev_bad_url
