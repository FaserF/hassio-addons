"""Unit tests for routers/fleet_ops.py."""

from __future__ import annotations

from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient
from routers.fleet_ops import router


def _client() -> TestClient:
    app = FastAPI()
    app.include_router(router)
    return TestClient(app)


def test_fleet_ops_status() -> None:
    client = _client()
    with (
        patch("routers.fleet_ops.get_fleet_github_sync_status", return_value={"status": "disabled", "enabled": False}),
        patch("routers.fleet_ops.get_runner_ops_status", return_value={"enabled": False, "active_runners": 0}),
    ):
        resp = client.get("/api/fleet-ops/status")
    assert resp.status_code == 200
    data = resp.json()
    assert data["github_sync"]["status"] == "disabled"
    assert data["runners"]["active_runners"] == 0


def test_fleet_ops_triggers() -> None:
    client = _client()
    with (
        patch("routers.fleet_ops.run_fleet_github_sync", return_value={"ok": True, "dry_run": True}) as mock_sync,
        patch("routers.fleet_ops.reconcile_runners", return_value={"ok": True, "queued": 0}) as mock_rec,
        patch("routers.fleet_ops.reap_idle_runners", return_value={"ok": True, "reaped_count": 1}),
        patch("routers.fleet_ops.prune_runner_caches", return_value={"ok": True, "files_deleted": 2}),
    ):
        assert client.post("/api/fleet-ops/github-sync?dry_run=true&repo=demo").json()["ok"] is True
        mock_sync.assert_called_once_with(apply=False, target_repo="demo")
        assert client.post("/api/fleet-ops/runners/reconcile?dry_run=true").json()["ok"] is True
        mock_rec.assert_called_once_with(target_repo="", dry_run=True)
        assert client.post("/api/fleet-ops/runners/reap").json()["reaped_count"] == 1
        assert client.post("/api/fleet-ops/runners/prune").json()["files_deleted"] == 2
