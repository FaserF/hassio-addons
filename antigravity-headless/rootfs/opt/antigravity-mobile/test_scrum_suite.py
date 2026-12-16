"""Unit tests for ScrumStore (SQLite/MariaDB fallback), prompt_prefilter, quota_recovery, and repo_discovery."""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from prompt_prefilter import split_leading_commands
from quota_recovery import clean_queued_prompts, is_quota_error, select_best_account
from repo_discovery import discover_repos_sync
from scrum_store import ScrumStore


def test_scrum_store_crud_and_priority(tmp_path: Path) -> None:
    store = ScrumStore(sqlite_path=tmp_path / "test.db", force_sqlite=True)
    assert store.backend_info()["backend"] == "sqlite"

    t_low = store.upsert_task({"title": "Low", "prompt": "p3 task", "priority": "P3", "status": "planned"})
    t_high = store.upsert_task({"title": "High", "prompt": "p0 task", "priority": "P0", "status": "planned"})
    assert t_low["model"] == "hydrogen"
    assert t_low["thinking_level"] == "medium"

    nxt = store.next_due_task()
    assert nxt is not None
    assert nxt["task_id"] == t_high["task_id"]

    sub = store.add_subtask(t_high["task_id"], "Follow-up subtask")
    assert sub["prompt"] == "Follow-up subtask"
    fetched = store.get_task(t_high["task_id"])
    assert fetched is not None and len(fetched["subtasks"]) == 1

    assert store.delete_task(t_high["task_id"]) is True
    assert store.get_task(t_high["task_id"]) is None


def test_split_leading_commands() -> None:
    cmds, body = split_leading_commands("/plan /grill-me build a scrum board")
    assert cmds == "/plan /grill-me"
    assert body == "build a scrum board"

    cmds2, body2 = split_leading_commands("just plain text")
    assert cmds2 == ""
    assert body2 == "just plain text"


def test_quota_recovery_helpers() -> None:
    assert is_quota_error("HTTP 429 RESOURCE_EXHAUSTED") is True
    assert is_quota_error("syntax error") is False

    cleaned = clean_queued_prompts(
        [
            {"id": "1", "text": "[auto-resume] stale"},
            {"id": "2", "text": "  Add unit tests  "},
            {"id": "3", "text": "add   unit   tests"},
            {"id": "4", "text": "Run ruff check"},
        ]
    )
    assert [c["text"] for c in cleaned] == ["Add unit tests", "Run ruff check"]

    quota_data = {
        "active_account": "a@example.com",
        "accounts": ["a@example.com", "b@example.com", "c@example.com"],
        "account_quotas": {
            "a@example.com": {"gemini_rem": 0.0, "quota_exhausted": True, "tos_healthy": True},
            "b@example.com": {"gemini_rem": 0.4, "quota_exhausted": False, "tos_healthy": True},
            "c@example.com": {"gemini_rem": 0.9, "quota_exhausted": False, "tos_healthy": True},
        },
    }
    best, reset = select_best_account(quota_data, exclude_account="a@example.com")
    assert best == "c@example.com"
    assert reset is None


def test_repo_discovery_sync(tmp_path: Path) -> None:
    repo = tmp_path / "demo-repo"
    (repo / ".git").mkdir(parents=True)
    repos = discover_repos_sync([str(tmp_path)])
    assert any(r["name"] == "demo-repo" and r["is_git"] is True for r in repos)
