"""Unit tests for A2A core/router, prompt_runner deadlock guard, compact, and usage/session helpers."""

from __future__ import annotations

import asyncio
import json
import sqlite3
import sys
from datetime import UTC, datetime
from pathlib import Path
from unittest.mock import MagicMock, patch

from a2a_core import A2ADispatcher, build_agent_card
from cli_history import (
    count_active_cli_runs,
    delete_cli_session,
    get_session_context_pct,
    list_sessions,
    update_cli_session_annotations,
)
from fastapi.testclient import TestClient
from prompt_runner import execute_node_prompt, run_compact_session
from routers.usage import _normalize_period_bucket, _normalize_subagent_stats, normalize_usage_summary

API_DIR = Path(__file__).resolve().parent
MOBILE_DIR = API_DIR.parent / "antigravity-mobile"
BIN_DIR = API_DIR.parents[1] / "usr" / "local" / "bin"
for p in (str(API_DIR), str(MOBILE_DIR), str(BIN_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

from main import create_app  # noqa: E402


def _seed_db(tmp_path: Path) -> Path:
    now_iso = datetime.now(UTC).strftime("%Y-%m-%d %H:%M:%S.123456789+00:00")
    db = tmp_path / "conversation_summaries.db"
    conn = sqlite3.connect(db)
    conn.execute(
        """
        CREATE TABLE conversation_summaries (
            conversation_id TEXT,
            title TEXT,
            preview TEXT,
            step_count INTEGER,
            last_modified_time TEXT,
            workspace_uris TEXT,
            status TEXT,
            project_id TEXT,
            agent_name TEXT
        )
        """
    )
    conn.execute(
        """
        CREATE VIRTUAL TABLE conversations_fts USING fts5(
            conversation_id, chunk_index, title, workspace, project, user_body, agent_body
        )
        """
    )
    conn.executemany(
        "INSERT INTO conversation_summaries VALUES (?,?,?,?,?,?,?,?,?)",
        [
            (
                "s-running",
                "Live task",
                "Working...",
                4,
                now_iso,
                "file:///repo",
                "CASCADE_RUN_STATUS_RUNNING",
                "p1",
                "",
            ),
            ("s-idle", "Done task", "Summary", 6, "2026-12-20T10:00:00Z", "file:///repo", "IDLE", "p1", ""),
        ],
    )
    conn.commit()
    conn.close()

    tdir = tmp_path / "brain" / "s-idle" / ".system_generated" / "logs"
    tdir.mkdir(parents=True)
    (tdir / "transcript.jsonl").write_text(
        json.dumps({"role": "user", "text": "Run checks", "timestamp": "2026-12-20T09:59:00Z"})
        + "\n"
        + json.dumps(
            {
                "role": "assistant",
                "text": "Checks passed. Would you like me to proceed?",
                "timestamp": "2026-12-20T10:00:00Z",
                "usage": {"total_tokens": 250000, "context_limit": 1000000},
            }
        )
        + "\n",
        encoding="utf-8",
    )
    return tmp_path


def test_active_runs_annotations_delete_and_context_pct(tmp_path: Path) -> None:
    cli_dir = _seed_db(tmp_path)
    cnt, ids = count_active_cli_runs(cli_dir, max_age_sec=900.0)
    assert cnt == 1
    assert ids == ["s-running"]

    # Pin/rename via sidecar overlay reflects immediately in list_sessions
    upd = update_cli_session_annotations("s-idle", pinned=True, title="Pinned Idle", cli_dir=cli_dir)
    assert upd["ok"] is True
    listed = list_sessions(cli_dir=cli_dir)
    by_id = {s["id"]: s for s in listed["sessions"]}
    assert by_id["s-running"]["is_running"] is True
    assert by_id["s-idle"]["pinned"] is True
    assert by_id["s-idle"]["title"] == "Pinned Idle"
    assert by_id["s-idle"]["waiting_for_user"] is True
    assert "proceed?" in (by_id["s-idle"]["pending_question"] or "")
    assert by_id["s-idle"]["last_user_activity_ts"] == "2026-12-20T09:59:00Z"

    # Context pct estimate from transcript tail
    assert get_session_context_pct("s-idle", cli_dir) == 25.0

    # Delete refuses running session, deletes idle session
    del_run = delete_cli_session("s-running", cli_dir)
    assert del_run["ok"] is False
    assert del_run["error"] == "session_running"
    assert del_run["status_code"] == 409

    del_idle = delete_cli_session("s-idle", cli_dir)
    assert del_idle["ok"] is True


def test_a2a_dispatcher_and_http_endpoints(monkeypatch: object) -> None:
    card = build_agent_card(name="Test Node", description="Desc", url="http://127.0.0.1:7681", capabilities=["ha"])
    assert card["name"] == "Test Node"
    assert "ha" in card["capabilities"]["tags"]

    async def _exec(body: dict[str, object]) -> tuple[int, dict[str, object]]:
        return 200, {"ok": True, "text": f"echo:{body['prompt']}", "session_id": "abc", "backend": "cli"}

    disp = A2ADispatcher(
        card_provider=lambda: card,
        status_provider=lambda: {"ok": True, "running": False},
        sessions_provider=lambda _p: {"sessions": [{"id": "s1"}]},
        prompt_executor=_exec,
    )
    r_card = asyncio.run(disp.handle({"jsonrpc": "2.0", "id": 1, "method": "agent/authenticatedExtendedCard"}))
    assert r_card["result"]["name"] == "Test Node"  # type: ignore[index]
    r_send = asyncio.run(
        disp.handle(
            {"jsonrpc": "2.0", "id": 2, "method": "message/send", "params": {"message": {"parts": [{"text": "hi"}]}}}
        )
    )
    tid = r_send["result"]["id"]  # type: ignore[index]
    assert r_send["result"]["output"] == "echo:hi"  # type: ignore[index]
    r_get = asyncio.run(disp.handle({"jsonrpc": "2.0", "id": 3, "method": "tasks/get", "params": {"id": tid}}))
    assert r_get["result"]["status"]["state"] == "completed"  # type: ignore[index]
    r_cancel = asyncio.run(disp.handle({"jsonrpc": "2.0", "id": 4, "method": "tasks/cancel", "params": {"id": tid}}))
    assert r_cancel["result"]["status"]["state"] == "canceled"  # type: ignore[index]

    app = create_app()
    with TestClient(app) as client:
        assert client.get("/.well-known/agent.json").status_code == 200
        assert client.get("/.well-known/agent-card.json").status_code == 200
        rpc = client.post("/a2a", json={"jsonrpc": "2.0", "id": 10, "method": "agents/status"})
        assert rpc.status_code == 200
        assert rpc.json()["result"]["ok"] is True


def test_prompt_runner_deadlock_guard_and_compact(tmp_path: Path, monkeypatch: object) -> None:
    cli_dir = _seed_db(tmp_path)
    monkeypatch.setattr("prompt_runner.CLI_DATA_DIR", cli_dir)  # type: ignore[attr-defined]
    state = MagicMock()
    state.sdk_runner.is_available.return_value = False
    state.acp_client.connected = False

    # Busy session without allow_busy_fork returns 409
    code, res = asyncio.run(execute_node_prompt(state, {"prompt": "ping", "session_id": "s-running"}))
    assert code == 409
    assert res["status"] == "busy_active_turn"

    # Compact refuses busy session
    c_code, c_res = run_compact_session("s-running")
    assert c_code == 409
    assert c_res["status"] == "busy_active_turn"

    # Busy fork proceeds ephemeral via CLI fallback
    with patch(
        "prompt_runner.run_generate", return_value=(200, {"ok": True, "response": "forked ok", "conversation_id": None})
    ):
        f_code, f_res = asyncio.run(
            execute_node_prompt(state, {"prompt": "ping", "session_id": "s-running", "allow_busy_fork": True})
        )
    assert f_code == 200
    assert f_res["ok"] is True
    assert f_res["text"] == "forked ok"
    assert f_res["output"] == "forked ok"
    assert f_res["response"] == "forked ok"
    assert f_res["backend"] == "cli"
    assert f_res["forked_from_busy"] is True


def test_usage_bucket_and_subagent_normalization() -> None:
    flat = _normalize_period_bucket(
        {
            "account": {
                "totalTokens": 5000,
                "inputTokens": 3000,
                "outputTokens": 2000,
                "costUsd": 1.25,
                "calls": 9,
                "conversationsCount": 3,
            }
        }
    )
    assert flat["total_tokens"] == 5000
    assert flat["input_tokens"] == 3000
    assert flat["output_tokens"] == 2000
    assert flat["cost_usd"] == 1.25
    assert flat["requests"] == 9
    assert flat["sessions"] == 3

    sa = _normalize_subagent_stats([{"name": "cli", "calls": 4}])
    assert isinstance(sa, dict)
    assert sa["cli"]["calls"] == 4

    norm = normalize_usage_summary(
        {
            "consumption": {
                "presets": {"7d": {"account": {"totalTokens": 999}}, "30d": {"session": {"costUsd": 2.5}}},
                "sourcesBreakdown": [{"name": "a"}],
            }
        }
    )
    assert norm["usage_7d"]["total_tokens"] == 999
    assert norm["usage_30d"]["cost_usd"] == 2.5
    assert isinstance(norm["subagent_stats"], dict)
