"""Unit tests for the opt-in Antigravity Headless add-on MCP server (/api/mcp)."""

from __future__ import annotations

import sys
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

API_DIR = Path(__file__).resolve().parent
MOBILE_DIR = API_DIR.parent / "antigravity-mobile"
BIN_DIR = API_DIR.parents[1] / "usr" / "local" / "bin"
for p in (str(API_DIR), str(MOBILE_DIR), str(BIN_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

from main import create_app  # noqa: E402


def test_mcp_opt_in_disabled_by_default(monkeypatch: object) -> None:
    app = create_app()
    with TestClient(app) as client:
        r = client.post("/api/mcp", json={"jsonrpc": "2.0", "id": 1, "method": "initialize"})
        assert r.status_code == 404


def test_mcp_auth_tools_list_and_quota_eta(monkeypatch: object, tmp_path: Path) -> None:
    opts = tmp_path / "options.json"
    opts.write_text('{"mcp_enabled": true, "mcp_api_token": "test-agy-tok", "mcp_read_only": false}', encoding="utf-8")
    monkeypatch.setenv("MCP_ENABLED", "true")  # type: ignore[attr-defined]
    monkeypatch.setenv("MCP_API_TOKEN", "test-agy-tok")  # type: ignore[attr-defined]
    monkeypatch.setenv("MCP_READ_ONLY", "false")  # type: ignore[attr-defined]
    monkeypatch.setenv("AGY_OPTIONS_FILE", str(opts))  # type: ignore[attr-defined]

    app = create_app()
    fake_snap = {
        "active_account": "a@example.com",
        "accounts": ["a@example.com", "b@example.com"],
        "account_quotas": {
            "a@example.com": {
                "status": "quota_exhausted",
                "quota_exhausted": True,
                "gemini_rem": 0.0,
                "gemini_weekly_rem": 0.1,
                "gemini_reset": "2099-01-01T00:00:00Z",
                "available_at": "2099-01-01T00:00:00Z",
            },
            "b@example.com": {
                "status": "ok",
                "quota_exhausted": False,
                "gemini_rem": 0.85,
                "gemini_weekly_rem": 0.9,
            },
        },
        "tos_healthy": True,
    }
    with (
        patch("mcp_tools.get_cached_accounts_snapshot", return_value=fake_snap),
        TestClient(app) as client,
    ):
        assert client.post("/api/mcp", json={"jsonrpc": "2.0", "id": 1, "method": "ping"}).status_code == 401
        r_list = client.post(
            "/api/mcp",
            headers={"Authorization": "Bearer test-agy-tok"},
            json={"jsonrpc": "2.0", "id": 1, "method": "tools/list"},
        )
        assert r_list.status_code == 200
        names = {t["name"] for t in r_list.json()["result"]["tools"]}
        assert {
            "agy_get_health_status",
            "agy_get_quota_status",
            "agy_switch_account",
            "agy_cluster_sync_accounts",
        } <= names

        r_quota = client.post(
            "/api/mcp?token=test-agy-tok",
            json={"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "agy_get_quota_status"}},
        )
        assert r_quota.status_code == 200
        body = r_quota.json()["result"]["content"][0]["text"]
        assert "b@example.com" in body
        assert "next_account_ready" in body
        assert "ready_in_minutes" in body
