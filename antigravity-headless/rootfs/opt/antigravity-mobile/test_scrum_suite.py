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


def test_weekly_zero_caps_5h_and_family_tos_ban_zeroes_quota(tmp_path: Path) -> None:
    bin_dir = Path(__file__).resolve().parents[2] / "usr" / "local" / "bin"
    sys.path.insert(0, str(bin_dir))
    from agy_quota_probe import extract_quota_buckets, reconcile_family_accounts
    from cluster_sync import export_local_accounts, import_accounts_map

    # 1. Weekly 0% must cap 5h 100% -> 0%
    parsed = extract_quota_buckets(
        {
            "groups": [
                {
                    "name": "gemini",
                    "buckets": [
                        {"window": "fiveHour", "remainingPct": 100},
                        {"window": "weekly", "remainingPct": 0},
                    ],
                }
            ]
        }
    )
    assert parsed["gemini_weekly_rem"] == 0.0
    assert parsed["gemini_rem"] == 0.0
    assert parsed["quota_exhausted"] is True

    # 2. Family ToS ban zeroes quota across all family members even without weekly_reset on banned account
    quotas = {
        "banned@example.com": {
            "tos_healthy": False,
            "tos_status": "tos_violation",
            "family_group": "custom_family",
            "gemini_rem": 1.0,
            "gemini_weekly_rem": 1.0,
        },
        "sibling@example.com": {
            "tos_healthy": True,
            "tos_status": "ok",
            "family_group": "custom_family",
            "gemini_rem": 1.0,
            "gemini_weekly_rem": 1.0,
        },
    }
    groups = reconcile_family_accounts(quotas)
    assert "custom_family" in groups
    assert quotas["sibling@example.com"]["tos_healthy"] is False
    assert quotas["sibling@example.com"]["tos_status"] == "family_tos_ban"
    assert quotas["sibling@example.com"]["gemini_rem"] == 0.0
    assert quotas["sibling@example.com"]["gemini_weekly_rem"] == 0.0
    assert quotas["banned@example.com"]["gemini_rem"] == 0.0

    # 3. Cluster account export & import
    src_dir = tmp_path / "src_accts"
    dst_dir = tmp_path / "dst_accts"
    src_dir.mkdir()
    (src_dir / "a@example.com.json").write_text('{"id_token_email":"a@example.com","token":"x"}', encoding="utf-8")
    exported = export_local_accounts(src_dir)
    assert "a@example.com" in exported
    imported = import_accounts_map(dst_dir, exported)
    assert imported == ["a@example.com"]
    assert (dst_dir / "a@example.com.json").is_file()


def test_select_best_account_normalizes_mixed_scales() -> None:
    quota_data = {
        "active_account": "a@example.com",
        "accounts": ["a@example.com", "b@example.com", "c@example.com"],
        "account_quotas": {
            "a@example.com": {"gemini_rem": 0.91, "quota_exhausted": False, "tos_healthy": True},
            "b@example.com": {"gemini_rem": 90.0, "quota_exhausted": False, "tos_healthy": True},
            "c@example.com": {"gemini_rem": 0.95, "quota_exhausted": False, "tos_healthy": True},
        },
    }
    best, _ = select_best_account(quota_data, exclude_account="a@example.com")
    assert best == "c@example.com"


def test_check_and_resume_paused_keeps_healthy_active_and_respects_cooldown(tmp_path: Path) -> None:
    import asyncio
    from types import SimpleNamespace
    from unittest.mock import AsyncMock, patch

    import quota_recovery as qr

    store = ScrumStore(sqlite_path=tmp_path / "resume.db", force_sqlite=True)
    task = store.upsert_task(
        {"title": "Paused", "prompt": "continue work", "status": "paused_quota", "resume_after": 0.0}
    )
    acp = SimpleNamespace(
        active_session_id="sid-1",
        apply_model_and_thinking=AsyncMock(),
        send_prompt=AsyncMock(return_value={"id": "q1"}),
    )
    mgr = qr.QuotaRecoveryManager(store, acp, switch_cooldown_sec=120.0)
    healthy_quota = {
        "active_account": "a@example.com",
        "accounts": ["a@example.com", "b@example.com"],
        "account_quotas": {
            "a@example.com": {"gemini_rem": 0.80, "quota_exhausted": False, "tos_healthy": True},
            "b@example.com": {"gemini_rem": 0.98, "quota_exhausted": False, "tos_healthy": True},
        },
    }
    sw_mock = AsyncMock(return_value={"ok": True})
    with (
        patch.object(qr, "fetch_accounts_quota", AsyncMock(return_value=healthy_quota)),
        patch.object(qr, "switch_account", sw_mock),
    ):
        resumed = asyncio.run(mgr.check_and_resume_paused(None))  # type: ignore[arg-type]
    assert resumed == 1
    assert sw_mock.await_count == 0
    assert (store.get_task(task["task_id"]) or {}).get("status") == "running"

    # Exhausted active account DOES switch, then cooldown prevents an immediate second switch.
    store.upsert_task({"task_id": task["task_id"], "status": "paused_quota", "resume_after": 0.0})
    exhausted_quota = {
        "active_account": "a@example.com",
        "accounts": ["a@example.com", "b@example.com"],
        "account_quotas": {
            "a@example.com": {"gemini_rem": 0.0, "quota_exhausted": True, "tos_healthy": True},
            "b@example.com": {"gemini_rem": 0.90, "quota_exhausted": False, "tos_healthy": True},
        },
    }
    with (
        patch.object(qr, "fetch_accounts_quota", AsyncMock(return_value=exhausted_quota)),
        patch.object(qr, "switch_account", sw_mock),
    ):
        assert asyncio.run(mgr.check_and_resume_paused(None)) == 1  # type: ignore[arg-type]
        assert sw_mock.await_count == 1
        store.upsert_task({"task_id": task["task_id"], "status": "paused_quota", "resume_after": 0.0})
        assert asyncio.run(mgr.check_and_resume_paused(None)) == 0  # type: ignore[arg-type]
        assert sw_mock.await_count == 1


def test_scrum_orchestrator_ignores_transient_turn_spike_above_yellow(tmp_path: Path) -> None:
    from types import SimpleNamespace

    from quotanap_engine import QuotaNapEngine
    from scrum_orchestrator import ScrumOrchestrator

    eng = QuotaNapEngine(tmp_path)
    eng.record_quota_sample(remaining_5h_pct=91.0, remaining_weekly_pct=95.0, account="a@example.com", now=100.0)
    eng.record_quota_sample(remaining_5h_pct=82.5, remaining_weekly_pct=94.0, account="a@example.com", now=120.0)
    assert eng.state.traffic_light == "red"
    assert "turn_spike" in eng.state.breaker_reason

    acp = SimpleNamespace(add_turn_callback=lambda _cb: None)
    orch = ScrumOrchestrator(
        ScrumStore(sqlite_path=tmp_path / "orch.db", force_sqlite=True),
        acp,
        None,  # type: ignore[arg-type]
        lambda _msg: None,  # type: ignore[arg-type]
        quotanap_engine=eng,
    )
    assert orch._quotanap_blocks_agy() is False
    # Real 5h floor breach DOES block AGY.
    eng.record_quota_sample(remaining_5h_pct=8.0, remaining_weekly_pct=90.0, account="a@example.com", now=140.0)
    assert orch._quotanap_blocks_agy() is True
