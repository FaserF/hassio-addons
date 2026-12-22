"""Unit tests for cli_history read-only SQLite + transcript loader."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path

from cli_history import compute_cli_usage_stats, get_session_history, list_projects, list_sessions


def _seed_cli_dir(tmp_path: Path) -> Path:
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
            ("c1", "Fix login", "OAuth bug", 12, "2026-12-20T10:00:00Z", "file:///repo/app", "IDLE", "my-app", "agy"),
            ("c2", "Empty chat", "", 0, "0001-01-01 00:00:00+00:00", "", "IDLE", "default-cli-project", ""),
            (
                "c3",
                "HA dashboard",
                "Add card",
                5,
                "2026-12-21T08:30:00Z",
                "file:///config",
                "IDLE",
                "default-cli-project",
                "",
            ),
        ],
    )
    conn.executemany(
        "INSERT INTO conversations_fts VALUES (?,?,?,?,?,?,?)",
        [
            ("c1", 0, "Fix login", "app", "my-app", "Why does login fail?", "Check token expiry."),
            ("c3", 0, "HA dashboard", "config", "CLI Project", "Add a quota card", "Done."),
        ],
    )
    conn.commit()
    conn.close()

    tdir = tmp_path / "brain" / "c3" / ".system_generated" / "logs"
    tdir.mkdir(parents=True)
    (tdir / "transcript.jsonl").write_text(
        json.dumps({"role": "user", "text": "Hello from transcript", "timestamp": "2026-12-21T08:30:00Z"})
        + "\n"
        + json.dumps(
            {"role": "assistant", "text": "Hi!", "thinking": "brief thought", "timestamp": "2026-12-21T08:31:00Z"}
        )
        + "\n",
        encoding="utf-8",
    )
    return tmp_path


def test_list_projects_excludes_empty_by_default(tmp_path: Path) -> None:
    cli_dir = _seed_cli_dir(tmp_path)
    projs = list_projects(cli_dir=cli_dir)
    names = {p["name"] for p in projs}
    assert names == {"my-app", "config"}


def test_list_sessions_filters_empty_and_searches_fts(tmp_path: Path) -> None:
    cli_dir = _seed_cli_dir(tmp_path)
    res = list_sessions(cli_dir=cli_dir, include_empty=False)
    assert res["total"] == 2
    assert res["total_db"] == 3
    assert res["empty_count"] == 1

    all_res = list_sessions(cli_dir=cli_dir, include_empty=True)
    assert all_res["total"] == 3

    found = list_sessions(cli_dir=cli_dir, query="expiry")
    assert [s["id"] for s in found["sessions"]] == ["c1"]


def test_get_session_history_transcript_and_fts_fallback(tmp_path: Path) -> None:
    cli_dir = _seed_cli_dir(tmp_path)
    h_tr = get_session_history("c3", cli_dir=cli_dir)
    assert h_tr["ok"] is True
    assert h_tr["source"] == "transcript"
    assert h_tr["read_only"] is True
    assert len(h_tr["messages"]) == 2
    assert h_tr["messages"][1]["reasoning"] == "brief thought"

    h_fts = get_session_history("c1", cli_dir=cli_dir)
    assert h_fts["ok"] is True
    assert h_fts["source"] == "fts_archive"
    assert len(h_fts["messages"]) == 2


def test_compute_cli_usage_stats(tmp_path: Path) -> None:
    cli_dir = _seed_cli_dir(tmp_path)
    stats = compute_cli_usage_stats(cli_dir=cli_dir)
    assert stats["available"] is True
    assert stats["total_conversations"] == 3
    assert stats["total_sessions"] == 2
    assert stats["empty_conversations"] == 1
    assert stats["total_steps"] == 17
    assert stats["total_projects"] == 2
    assert stats["longest_streak_days"] >= 2
    assert len(stats["daily_activity"]) == 14
