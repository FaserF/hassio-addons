"""Unit tests for 0-token session triage, hash-gated OmniRoute cache, and interactive API."""

from __future__ import annotations

import asyncio
import json
import sqlite3
import sys
from pathlib import Path
from unittest.mock import AsyncMock, patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

API_DIR = Path(__file__).resolve().parent
if str(API_DIR) not in sys.path:
    sys.path.insert(0, str(API_DIR))

from cli_history import list_sessions  # noqa: E402
from cli_session_meta import update_cli_session_annotations  # noqa: E402
from routers.sessions import router as sessions_router  # noqa: E402
from session_summarizer import SessionSummarizer  # noqa: E402
from session_triage import build_session_triage, compute_triage_counts  # noqa: E402


def _make_cli_fixture(tmp_path: Path, sid: str, events: list[dict]) -> Path:
    db = tmp_path / "conversation_summaries.db"
    with sqlite3.connect(str(db)) as conn:
        conn.execute(
            "CREATE TABLE conversation_summaries ("
            "conversation_id TEXT, title TEXT, preview TEXT, step_count INT, "
            "last_modified_time TEXT, workspace_uris TEXT, status TEXT, project_id TEXT, agent_name TEXT)"
        )
        conn.execute(
            "INSERT INTO conversation_summaries VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (sid, "Optimize Hub", "preview", len(events), "2026-12-26T22:55:00Z", "[]", "IDLE", "ha-agy-headless", ""),
        )
        conn.commit()
    tr = tmp_path / "brain" / sid / ".system_generated" / "logs" / "transcript.jsonl"
    tr.parent.mkdir(parents=True, exist_ok=True)
    tr.write_text("\n".join(json.dumps(e) for e in events), encoding="utf-8")
    return tmp_path


def test_triage_parses_ask_question_steps_and_swarm(tmp_path: Path) -> None:
    events = [
        {"step_index": 0, "type": "USER_INPUT", "content": "Upgrade hub"},
        {
            "step_index": 1,
            "type": "PLANNER_RESPONSE",
            "model": "gemini-4-carbon",
            "input_tokens": 50000,
            "tool_calls": [
                {
                    "name": "update_steps",
                    "args": {
                        "steps": json.dumps(
                            [
                                {"title": "Inspect", "status": "done"},
                                {"title": "Build", "status": "in_progress"},
                            ]
                        )
                    },
                },
                {
                    "name": "invoke_subagent",
                    "args": {"Role": "Tester"},
                },
                {
                    "name": "ask_question",
                    "args": {
                        "questions": json.dumps(
                            [
                                {
                                    "question": "Proceed with Wave B?",
                                    "options": ["(Recommended) Yes", "No"],
                                    "is_multi_select": False,
                                }
                            ]
                        )
                    },
                },
            ],
        },
        {"step_index": 2, "type": "GENERIC", "content": '{"conversationId": "sub-123"}'},
    ]
    cli = _make_cli_fixture(tmp_path, "sess-1", events)
    triage = build_session_triage("sess-1", cli_dir=cli)
    assert triage["triage_state"] == "needs_input"
    assert triage["source"] == "swarm"
    assert triage["swarm_role"] == "coordinator"
    assert "sub-123" in triage["child_session_ids"]
    assert triage["model"] == "gemini-4-carbon"
    assert triage["context_pct"] == 5.0
    assert len(triage["steps"]) == 2
    assert triage["pending_question"]["kind"] == "ask_question"
    assert triage["pending_question"]["options"][0]["recommended"] is True
    assert triage["pending_question"]["options"][0]["label"] == "Yes"
    counts = compute_triage_counts([triage])
    assert counts["needs_input"] == 1
    assert counts["total"] == 1


def test_triage_exit_plan_mode_waiting_approval(tmp_path: Path) -> None:
    events = [
        {"step_index": 0, "type": "USER_INPUT", "content": "Plan refactor"},
        {
            "step_index": 1,
            "type": "PLANNER_RESPONSE",
            "tool_calls": [{"name": "exit_plan_mode", "args": {"plan": "do x"}}],
        },
    ]
    cli = _make_cli_fixture(tmp_path, "sess-plan", events)
    triage = build_session_triage("sess-plan", cli_dir=cli)
    assert triage["triage_state"] == "waiting_approval"
    assert triage["pending_question"]["kind"] == "plan_approval"


def test_summarizer_hash_cache_avoids_duplicate_calls_and_fallbacks(tmp_path: Path) -> None:
    db = tmp_path / "cache.db"
    summ = SessionSummarizer(db_path=db, omniroute_url="http://localhost:20128/v1", debounce_sec=0.0)
    mock_call = AsyncMock(return_value="Waiting for Wave B approval")
    with patch.object(summ, "_call_omniroute", mock_call):
        r1 = asyncio.run(summ.summarize_if_changed("s1", "hash1", "a long enough context text here", "fallback"))
        r2 = asyncio.run(summ.summarize_if_changed("s1", "hash1", "a long enough context text here", "fallback"))
    assert r1["summary_source"] == "omniroute_cached"
    assert r2["summary_1l"] == "Waiting for Wave B approval"
    assert mock_call.await_count == 1

    # Offline fallback
    with patch.object(summ, "_call_omniroute", AsyncMock(return_value="")):
        r3 = asyncio.run(summ.summarize_if_changed("s1", "hash2", "another long enough context text", "local digest"))
    assert r3 == {"summary_1l": "local digest", "summary_source": "local_heuristic"}


def test_list_sessions_archive_filter_and_fastapi_routes(tmp_path: Path) -> None:
    cli = _make_cli_fixture(tmp_path, "sess-a", [{"step_index": 0, "type": "USER_INPUT", "content": "hi"}])
    update_cli_session_annotations("sess-a", archived=True, muted=True, cli_dir=cli)
    hidden = list_sessions(cli_dir=cli, include_triage=True, include_archived=False)
    shown = list_sessions(cli_dir=cli, include_triage=True, include_archived=True)
    assert hidden["sessions"] == []
    assert len(shown["sessions"]) == 1
    assert shown["sessions"][0]["triage_state"] == "archived"
    assert shown["sessions"][0]["muted"] is True

    app = FastAPI()
    app.include_router(sessions_router)
    app.state.acp_client = None
    app.state.session_watcher = None
    client = TestClient(app)

    assert client.post("/api/sessions/sess-a/cancel").json()["ok"] is True
    assert client.post("/api/sessions/sess-a/handoff", json={"target": "paseo"}).json()["status"] == "queued"
    assert client.post("/api/sessions/sess-a/handoff", json={}).status_code == 400
    assert client.post("/api/sessions/sess-a/answer", json={}).status_code == 400
    with patch("prompt_runner.execute_node_prompt", AsyncMock(return_value=(200, {"ok": True, "output": "ok"}))):
        r = client.post("/api/sessions/sess-a/answer", json={"approve": True})
        assert r.status_code == 200
        assert r.json()["ok"] is True
    assert "ready" in client.get("/api/events/stream").text
