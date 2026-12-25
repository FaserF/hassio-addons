"""Unit tests for unified autonomous recovery engine."""

from __future__ import annotations

import asyncio
import sys
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock

API_DIR = Path(__file__).resolve().parent
if str(API_DIR) not in sys.path:
    sys.path.insert(0, str(API_DIR))

from recovery_engine import RecoveryEngine, classify_failure  # noqa: E402


def test_classify_failure_categories() -> None:
    """Classifier distinguishes quota, transient, stall, auth/ToS, and destructive prompts."""
    assert classify_failure("HTTP 429 RESOURCE_EXHAUSTED") == "quota_exhausted"
    assert classify_failure("quota_rate_limit") == "quota_exhausted"
    assert classify_failure("error_or_rate_limit") is None
    assert classify_failure("pending_tool_call", last_activity_age_sec=120, stall_timeout_sec=900) is None
    assert classify_failure("pending_response", last_activity_age_sec=120, stall_timeout_sec=900) is None
    assert classify_failure("pending_tool_call", last_activity_age_sec=1000, stall_timeout_sec=900) == "stalled"
    assert classify_failure("HTTP 502 Bad Gateway timeout") == "transient_error"
    assert classify_failure("invalid_grant token expired") == "auth_or_tos"
    assert classify_failure("please confirm git push --force") == "destructive_prompt"
    assert classify_failure("", last_activity_age_sec=1000, stall_timeout_sec=900) == "stalled"
    assert classify_failure("normal message", last_activity_age_sec=30, stall_timeout_sec=900) is None


def test_retry_backoff_and_escalation_after_max_retries(tmp_path: Path, monkeypatch) -> None:
    """Transient errors retry up to max_retries with backoff, then escalate exactly once."""
    monkeypatch.setenv("AGY_RECOVERY_STATE_FILE", str(tmp_path / "rec.json"))
    eng = RecoveryEngine(max_retries=3, stall_timeout_sec=900)

    r1 = eng.evaluate("s1", "transient_error", "502", now=100.0)
    assert r1["decision"] == "retry" and r1["attempt"] == 1
    assert eng.evaluate("s1", "transient_error", "502", now=110.0)["decision"] == "backoff"

    r2 = eng.evaluate("s1", "transient_error", "502", now=230.0)
    assert r2["decision"] == "retry" and r2["attempt"] == 2

    r3 = eng.evaluate("s1", "transient_error", "502", now=540.0)
    assert r3["decision"] == "retry" and r3["attempt"] == 3

    esc = eng.evaluate("s1", "transient_error", "502", now=900.0)
    assert esc["decision"] == "escalate"
    assert esc["escalation"]["actions"] == ["resume", "switch", "cancel"]
    assert eng.evaluate("s1", "transient_error", "502", now=950.0)["decision"] == "skip"


def test_immediate_escalation_for_auth_and_destructive(tmp_path: Path, monkeypatch) -> None:
    """Auth/ToS and destructive prompts never auto-retry."""
    monkeypatch.setenv("AGY_RECOVERY_STATE_FILE", str(tmp_path / "rec.json"))
    eng = RecoveryEngine(max_retries=3)
    assert eng.evaluate("s_auth", "auth_or_tos", "invalid_grant", now=10.0)["decision"] == "escalate"
    assert eng.evaluate("s_dest", "destructive_prompt", "rm -rf /", now=10.0)["decision"] == "escalate"


def test_manual_actions_and_acp_resume(tmp_path: Path, monkeypatch) -> None:
    """Manual resume/switch/cancel updates ledger and execute_acp_resume cleans/requeues."""
    monkeypatch.setenv("AGY_RECOVERY_STATE_FILE", str(tmp_path / "rec.json"))
    eng = RecoveryEngine(max_retries=3)
    assert eng.handle_manual_action("s1", "cancel")["ok"] is True
    assert eng.evaluate("s1", "transient_error", "502", now=10.0)["reason"] == "cancelled"
    assert eng.handle_manual_action("s1", "resume")["ok"] is True
    assert eng.evaluate("s1", "quota_exhausted", "429", now=10.0)["needs_switch"] is True

    acp = MagicMock()
    acp.active_session_id = "s_new"
    acp.snapshot_and_clean_queue = AsyncMock(return_value=[{"text": "follow up"}])
    acp.restart = AsyncMock()
    acp.new_session = AsyncMock()
    acp.send_prompt = AsyncMock()
    acp.requeue_cleaned_prompts = AsyncMock()
    res = asyncio.run(
        eng.execute_acp_resume(
            acp,
            "s1",
            needs_switch=True,
            switch_fn=lambda: {"ok": True, "active_account": "next@example.com"},
        )
    )
    assert res == {"ok": True, "switched_to": "next@example.com", "requeued": 1, "in_place": False}
    acp.requeue_cleaned_prompts.assert_awaited_once()


def test_execute_acp_resume_skips_switch_when_healthy_and_blocks_active_session(tmp_path: Path, monkeypatch) -> None:
    """Do not rotate a healthy account or spawn a duplicate session for an active chat."""
    monkeypatch.setenv("AGY_RECOVERY_STATE_FILE", str(tmp_path / "rec.json"))
    eng = RecoveryEngine(max_retries=3)

    acp = MagicMock()
    acp.active_session_id = "s_new"
    acp.snapshot_and_clean_queue = AsyncMock(return_value=[])
    acp.restart = AsyncMock()
    acp.resume_session = AsyncMock()
    acp.new_session = AsyncMock()
    acp.send_prompt = AsyncMock()

    switch_called = False

    def _switch():
        nonlocal switch_called
        switch_called = True
        return {"ok": True, "active_account": "other@example.com"}

    healthy_snap = {
        "active_account": "primary@example.com",
        "quota_exhausted": False,
        "tos_healthy": True,
        "gemini_rem": 0.618,
        "gemini_weekly_rem": 0.72,
    }
    res_healthy = asyncio.run(
        eng.execute_acp_resume(
            acp,
            "11111111-1111-1111-1111-111111111111",
            needs_switch=True,
            switch_fn=_switch,
            quota_snapshot=healthy_snap,
        )
    )
    assert res_healthy["switched_to"] is None
    assert switch_called is False

    res_active = asyncio.run(
        eng.execute_acp_resume(
            acp,
            "22222222-2222-2222-2222-222222222222",
            needs_switch=True,
            switch_fn=_switch,
            active_session_ids={"22222222-2222-2222-2222-222222222222"},
        )
    )
    assert res_active["ok"] is False
    assert res_active["skipped"] == "conversation_active_or_locked"
    assert switch_called is False
    acp.new_session.assert_not_awaited()
    acp.send_prompt.assert_not_awaited()
