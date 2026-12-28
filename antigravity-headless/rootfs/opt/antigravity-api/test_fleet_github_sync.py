"""Unit tests for fleet_github_sync."""

from __future__ import annotations

import json
import subprocess
from pathlib import Path
from unittest.mock import patch

import fleet_github_sync as fgs


def _cp(stdout: str = "", returncode: int = 0, stderr: str = "") -> subprocess.CompletedProcess[str]:
    return subprocess.CompletedProcess(args=["gh"], returncode=returncode, stdout=stdout, stderr=stderr)


def test_get_status_disabled_by_default(monkeypatch, tmp_path: Path) -> None:
    monkeypatch.setattr(fgs, "OPTIONS_FILE", tmp_path / "missing.json")
    monkeypatch.setattr(fgs, "STATE_FILE", tmp_path / "state.json")
    monkeypatch.delenv("FLEET_GITHUB_SYNC_ENABLED", raising=False)
    fgs._LAST_STATE.clear()
    status = fgs.get_fleet_github_sync_status()
    assert status["enabled"] is False
    assert status["status"] == "disabled"


def test_reconcile_webhook_dry_run_creates_missing() -> None:
    with patch.object(fgs, "_gh_api", return_value=(0, [])):
        stat, chg = fgs.reconcile_webhook("FaserF", "demo", "https://example.org/hook", "sec", apply=False)
    assert stat == "hook:would-create"
    assert chg == 1


def test_reconcile_webhook_ok_when_complete() -> None:
    existing = [{"id": 1, "active": True, "events": fgs.WANTED_EVENTS, "config": {"url": "https://example.org/hook"}}]
    with patch.object(fgs, "_gh_api", return_value=(0, existing)):
        stat, chg = fgs.reconcile_webhook("FaserF", "demo", "https://example.org/hook", "sec", apply=True)
    assert stat == "hook:ok"
    assert chg == 0


def test_run_fleet_github_sync_dry_run(monkeypatch, tmp_path: Path) -> None:
    monkeypatch.setattr(fgs, "STATE_FILE", tmp_path / "state.json")
    monkeypatch.setenv("FLEET_GITHUB_SYNC_ENABLED", "true")
    monkeypatch.setenv("FLEET_GITHUB_SYNC_OWNER", "FaserF")
    monkeypatch.setenv("FLEET_GITHUB_SYNC_WEBHOOK_URL", "https://example.org/hook")
    monkeypatch.setenv("BOT_APP_ID", "12345")
    fgs._LAST_STATE.clear()

    def _fake_run(cmd, **_kwargs):
        if cmd[:3] == ["gh", "repo", "list"]:
            return _cp(json.dumps([{"name": "demo", "isPrivate": False, "isFork": False}]))
        if cmd[:3] == ["gh", "secret", "list"]:
            return _cp(json.dumps([]))
        if cmd[:3] == ["gh", "variable", "list"]:
            return _cp(json.dumps([]))
        return _cp("")

    with (
        patch.object(fgs, "_gh_api", return_value=(0, [])),
        patch.object(fgs.subprocess, "run", side_effect=_fake_run),
    ):
        res = fgs.run_fleet_github_sync(apply=False)
    assert res["ok"] is True
    assert res["repos_checked"] == 1
    assert res["changes_applied"] >= 2
    assert res["dry_run"] is True
