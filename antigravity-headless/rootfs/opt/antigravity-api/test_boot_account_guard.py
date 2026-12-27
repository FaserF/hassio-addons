"""Unit tests for boot account persistence, restoration, and drift reporting."""

from __future__ import annotations

import sys
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent))

import account_events as ae  # noqa: E402
import boot_account_guard as bag  # noqa: E402


def test_first_boot_persists_without_event(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("AGY_LAST_ACTIVE_ACCOUNT_FILE", str(tmp_path / "last_active.json"))
    monkeypatch.setenv("AGY_ACCOUNT_EVENTS_FILE", str(tmp_path / "events.json"))
    monkeypatch.setenv("AGY_ACCOUNT_POLICY_FILE", str(tmp_path / "policy.json"))

    snap = {"active_account": "a@example.com", "accounts": ["a@example.com"], "account_quotas": {}}
    with (
        patch("quota_service.get_cached_accounts_snapshot", return_value=snap),
        patch("quota_service.switch_active_account") as mock_sw,
    ):
        res = bag.reconcile_boot_account()

    assert res == {"action": "unchanged", "active_account": "a@example.com"}
    assert bag.load_last_active_account() == "a@example.com"
    assert ae.list_account_events(limit=10) == []
    mock_sw.assert_not_called()


def test_reboot_restores_healthy_previous_account(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("AGY_LAST_ACTIVE_ACCOUNT_FILE", str(tmp_path / "last_active.json"))
    monkeypatch.setenv("AGY_ACCOUNT_EVENTS_FILE", str(tmp_path / "events.json"))
    monkeypatch.setenv("AGY_ACCOUNT_POLICY_FILE", str(tmp_path / "policy.json"))

    bag.record_active_account("prev@example.com")
    snap = {
        "active_account": "other@example.com",
        "accounts": ["prev@example.com", "other@example.com"],
        "account_quotas": {
            "prev@example.com": {"tos_healthy": True, "quota_exhausted": False},
        },
    }
    with (
        patch("quota_service.get_cached_accounts_snapshot", return_value=snap),
        patch("quota_service.switch_active_account", return_value={"ok": True}) as mock_sw,
    ):
        res = bag.reconcile_boot_account()

    assert res == {"action": "restored", "from": "other@example.com", "to": "prev@example.com"}
    mock_sw.assert_called_once_with("prev@example.com")
    assert bag.load_last_active_account() == "prev@example.com"
    assert ae.list_account_events(limit=10) == []


def test_reboot_emits_drift_event_when_previous_unhealthy_or_failed(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("AGY_LAST_ACTIVE_ACCOUNT_FILE", str(tmp_path / "last_active.json"))
    monkeypatch.setenv("AGY_ACCOUNT_EVENTS_FILE", str(tmp_path / "events.json"))
    monkeypatch.setenv("AGY_ACCOUNT_POLICY_FILE", str(tmp_path / "policy.json"))

    bag.record_active_account("prev@example.com")
    snap = {
        "active_account": "new@example.com",
        "accounts": ["prev@example.com", "new@example.com"],
        "account_quotas": {
            "prev@example.com": {"tos_healthy": True, "quota_exhausted": True},
        },
    }
    with (
        patch("quota_service.get_cached_accounts_snapshot", return_value=snap),
        patch("quota_service.switch_active_account") as mock_sw,
        patch("webhook_dispatcher.emit_webhook_event") as mock_wh,
    ):
        res = bag.reconcile_boot_account()

    assert res == {"action": "drift_reported", "from": "prev@example.com", "to": "new@example.com"}
    mock_sw.assert_not_called()
    assert bag.load_last_active_account() == "new@example.com"
    events = ae.list_account_events(limit=10)
    assert len(events) == 1
    assert events[0]["event_type"] == "account_switch"
    assert events[0]["from_email"] == "prev@example.com"
    assert events[0]["to_email"] == "new@example.com"
    assert events[0]["reason"] == "boot_account_changed"
    mock_wh.assert_called_once()
