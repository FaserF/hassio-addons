"""Unit tests for Antigravity conversation cleanup and opt-in pgvector ingestion."""

from __future__ import annotations

import json
import sqlite3
from datetime import UTC, datetime, timedelta
from pathlib import Path
from unittest.mock import patch

from session_cleanup import (
    CleanupConfig,
    classify_conversation,
    extract_repo_names,
    is_spam_conversation,
    run_cleanup,
)


def _create_db(store_dir: Path, rows: list[tuple]) -> Path:
    store_dir.mkdir(parents=True, exist_ok=True)
    db = store_dir / "conversation_summaries.db"
    conn = sqlite3.connect(str(db))
    conn.execute(
        """
        CREATE TABLE conversation_summaries (
            conversation_id TEXT PRIMARY KEY,
            title TEXT,
            preview TEXT,
            step_count INTEGER,
            last_modified_time TEXT,
            workspace_uris TEXT,
            project_id TEXT
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE conversations_fts (
            conversation_id TEXT,
            chunk_index INTEGER,
            user_body TEXT,
            agent_body TEXT
        )
        """
    )
    conn.executemany(
        "INSERT INTO conversation_summaries VALUES (?, ?, ?, ?, ?, ?, ?)",
        rows,
    )
    for r in rows:
        conn.execute("INSERT INTO conversations_fts VALUES (?, 0, ?, 'Done.')", (r[0], r[2]))
    conn.commit()
    conn.close()
    return db


def test_spam_detection() -> None:
    assert is_spam_conversation("", "Reply with OK", 2)
    assert is_spam_conversation("", "reply with OK only.", 2)
    assert is_spam_conversation("", "say ok", 2)
    assert is_spam_conversation("", "ping", 2)
    assert is_spam_conversation("", "Respond with exactly: ORACLE_AGY_ONLINE", 2)
    assert not is_spam_conversation("Real task", "Reply with OK after deploying", 12)


def test_ghost_zero_timestamp_classification() -> None:
    cfg = CleanupConfig(older_than_days=7, delete_spam=True)
    cutoff = datetime.now(tz=UTC) - timedelta(days=7)
    reason, _ = classify_conversation(
        {"title": "", "preview": "", "step_count": 0, "last_modified_time": "0001-01-01 00:00:00+00:00"},
        cfg,
        cutoff,
    )
    assert reason == "spam"


def test_extract_repo_names() -> None:
    ws = json.dumps(
        [
            "file:///c%3A/Users/fabian/GitHub/Jarvis",
            "file:///home/ubuntu/GitHub/ha-traderepublic",
        ]
    )
    assert extract_repo_names(ws) == ["Jarvis", "ha-traderepublic"]


def test_multi_workspace_keeps_when_one_active() -> None:
    cfg = CleanupConfig(
        older_than_days=7,
        archived_repos={"ha-traderepublic"},
        active_repos={"Jarvis"},
    )
    cutoff = datetime.now(tz=UTC) - timedelta(days=7)
    row = {
        "title": "Cross repo",
        "preview": "Sync",
        "step_count": 10,
        "last_modified_time": datetime.now(tz=UTC).isoformat(),
        "workspace_uris": json.dumps(
            ["file:///home/ubuntu/GitHub/ha-traderepublic", "file:///home/ubuntu/GitHub/Jarvis"]
        ),
    }
    reason, _ = classify_conversation(row, cfg, cutoff)
    assert reason is None


def test_cleanup_dry_run_and_live_exclusion(tmp_path: Path) -> None:
    now = datetime.now(tz=UTC)
    old = (now - timedelta(days=10)).isoformat()
    recent = (now - timedelta(days=1)).isoformat()
    cli_dir = tmp_path / "antigravity-cli"
    db = _create_db(
        cli_dir,
        [
            ("spam-1", "", "Reply with OK", 2, recent, '["file:///home/ubuntu/GitHub/Jarvis"]', "Jarvis"),
            ("old-1", "Old", "Old chat", 10, old, '["file:///home/ubuntu/GitHub/Jarvis"]', "Jarvis"),
            ("arch-1", "Arch", "Archived chat", 8, recent, '["file:///home/ubuntu/GitHub/ha-traderepublic"]', "old"),
            ("live-1", "Live", "Running chat", 12, old, '["file:///home/ubuntu/GitHub/Jarvis"]', "Jarvis"),
            ("keep-1", "Keep", "Active recent", 10, recent, '["file:///home/ubuntu/GitHub/Jarvis"]', "Jarvis"),
        ],
    )
    (cli_dir / "brain" / "old-1").mkdir(parents=True)
    (cli_dir / "brain" / "old-1" / "notes.md").write_text("hello", encoding="utf-8")

    cfg = CleanupConfig(
        dry_run=True,
        older_than_days=7,
        archived_repos={"ha-traderepublic"},
        active_repos={"Jarvis"},
        include_desktop_store=False,
    )
    dry = run_cleanup(cli_dir, cfg, live_session_ids={"live-1"})
    assert dry["matched"] == 3
    assert dry["deleted"] == 0
    assert dry["skipped_live"] == 1
    assert dry["by_reason"] == {"spam": 1, "expired": 1, "archived_repo": 1}

    cfg.dry_run = False
    live_res = run_cleanup(cli_dir, cfg, live_session_ids={"live-1"})
    assert live_res["deleted"] == 3
    assert not (cli_dir / "brain" / "old-1").exists()

    conn = sqlite3.connect(str(db))
    remaining = {r[0] for r in conn.execute("SELECT conversation_id FROM conversation_summaries")}
    conn.close()
    assert remaining == {"live-1", "keep-1"}


def test_opt_in_pgvector_skips_spam_and_respects_fail_safe(tmp_path: Path) -> None:
    now = datetime.now(tz=UTC)
    old = (now - timedelta(days=10)).isoformat()
    cli_dir = tmp_path / "antigravity-cli"
    db = _create_db(
        cli_dir,
        [
            ("spam-1", "", "Reply with OK", 2, old, "", ""),
            ("old-ok", "Useful", "Fixed deploy bug", 10, old, '["file:///home/ubuntu/GitHub/Jarvis"]', "Jarvis"),
            ("old-fail", "Fail", "Ingest fails", 10, old, '["file:///home/ubuntu/GitHub/Jarvis"]', "Jarvis"),
        ],
    )
    cfg = CleanupConfig(
        dry_run=False,
        older_than_days=7,
        include_desktop_store=False,
        ingest_to_pgvector=True,
        require_ingest_success=True,
        pgvector_dsn="postgresql://fake/db",
    )

    calls: list[str] = []

    def fake_ingest(_cfg, row, _reason, _repos, _digest):
        calls.append(row["conversation_id"])
        if row["conversation_id"] == "old-fail":
            return False, "db down"
        return True, None

    with patch("session_cleanup._ingest_chunk_pgvector", side_effect=fake_ingest):
        res = run_cleanup(cli_dir, cfg)

    assert calls == ["old-ok", "old-fail"]  # spam skipped!
    assert res["ingested"] == 1
    assert res["deleted"] == 2
    assert res["skipped_ingest_error"] == 1

    conn = sqlite3.connect(str(db))
    remaining = {r[0] for r in conn.execute("SELECT conversation_id FROM conversation_summaries")}
    conn.close()
    assert remaining == {"old-fail"}


def test_fts_spam_orphan_and_subagent_cleanup(tmp_path: Path) -> None:
    now = datetime.now(tz=UTC)
    recent = (now - timedelta(minutes=30)).isoformat()
    cli_dir = tmp_path / "antigravity-cli"
    convs = cli_dir / "conversations"
    convs.mkdir(parents=True)
    db = cli_dir / "conversation_summaries.db"
    conn = sqlite3.connect(str(db))
    conn.execute(
        "CREATE TABLE conversation_summaries (conversation_id TEXT PRIMARY KEY, title TEXT, preview TEXT, "
        "step_count INTEGER, last_modified_time TEXT, workspace_uris TEXT, project_id TEXT, "
        "parent_conversation_id TEXT, non_top_level INTEGER, pinned INTEGER)"
    )
    conn.execute(
        "CREATE TABLE conversations_fts (conversation_id TEXT, chunk_index INTEGER, user_body TEXT, agent_body TEXT)"
    )
    conn.executemany(
        "INSERT INTO conversation_summaries VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
            ("fts-spam", "", "", 2, recent, "", "p", "", 0, 0),
            ("orphan-1", "", "", 5, recent, "", "p", "", 0, 0),
            ("sub-1", "", "", 10, recent, "", "p", "parent-1", 1, 0),
            ("top-untitled", "", "", 10, recent, "", "p", "", 0, 0),
            ("keep-1", "Real Task", "", 10, recent, "", "p", "", 0, 0),
        ],
    )
    conn.execute("INSERT INTO conversations_fts VALUES ('fts-spam', 0, 'Reply with OK only.', 'OK')")
    conn.commit()
    conn.close()
    for cid in ("fts-spam", "sub-1", "top-untitled", "keep-1"):
        (convs / f"{cid}.db").write_bytes(b"sqlite")

    assert CleanupConfig().delete_untitled_subagents is True

    cfg = CleanupConfig(
        dry_run=False,
        older_than_days=0,
        delete_spam=True,
        delete_empty=True,
        delete_orphans=True,
        delete_untitled_top_level=True,
        include_desktop_store=False,
    )
    res = run_cleanup(cli_dir, cfg)
    assert res["deleted"] == 4
    assert not (convs / "fts-spam.db").exists()
    assert not (convs / "sub-1.db").exists()
    assert not (convs / "top-untitled.db").exists()
    assert (convs / "keep-1.db").exists()


def test_list_sessions_hides_subagents_by_default(tmp_path: Path) -> None:
    from cli_history import list_sessions

    db = tmp_path / "conversation_summaries.db"
    conn = sqlite3.connect(str(db))
    conn.execute(
        "CREATE TABLE conversation_summaries (conversation_id TEXT PRIMARY KEY, title TEXT, preview TEXT, "
        "step_count INTEGER, last_modified_time TEXT, workspace_uris TEXT, status TEXT, project_id TEXT, "
        "agent_name TEXT, parent_conversation_id TEXT, non_top_level INTEGER)"
    )
    now_iso = datetime.now(tz=UTC).isoformat()
    conn.executemany(
        "INSERT INTO conversation_summaries VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
            ("top-1", "Main Chat", "hi", 5, now_iso, "", "IDLE", "proj", "", "", 0),
            ("sub-1", "", "sub", 5, now_iso, "", "IDLE", "proj", "research", "top-1", 1),
        ],
    )
    conn.commit()
    conn.close()

    hidden = list_sessions(cli_dir=tmp_path)
    assert [s["id"] for s in hidden["sessions"]] == ["top-1"]
    shown = list_sessions(cli_dir=tmp_path, include_subagents=True)
    assert {s["id"] for s in shown["sessions"]} == {"top-1", "sub-1"}
