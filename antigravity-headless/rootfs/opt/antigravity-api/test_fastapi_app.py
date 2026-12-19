"""Tests for the unified Antigravity Headless FastAPI application."""

from __future__ import annotations

import sys
from pathlib import Path

from fastapi.testclient import TestClient

API_DIR = Path(__file__).resolve().parent
MOBILE_DIR = API_DIR.parent / "antigravity-mobile"
BIN_DIR = API_DIR.parents[1] / "usr" / "local" / "bin"
for p in (str(API_DIR), str(MOBILE_DIR), str(BIN_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

from main import create_app  # noqa: E402


def test_health_and_sdk_status() -> None:
    app = create_app()
    with TestClient(app) as client:
        r = client.get("/api/health")
        assert r.status_code == 200
        data = r.json()
        assert data["ok"] is True
        assert data["port"] == 7681
        assert "cli_version" in data
        assert "arch" in data
        assert "running" in data
        assert "reachable" in data

        r_legacy = client.get("/health")
        assert r_legacy.status_code == 200

        r_sdk = client.get("/api/sdk/status")
        assert r_sdk.status_code == 200
        assert "sdk_installed" in r_sdk.json()

        r_scrum = client.get("/api/scrum/state")
        assert r_scrum.status_code == 200
        assert r_scrum.json()["ok"] is True

        r_usage = client.get("/api/usage/summary")
        assert r_usage.status_code == 200
        assert r_usage.json()["ok"] is True
        assert "tps" in r_usage.json()
        assert "ttft_ms" in r_usage.json()
        assert "today_tokens" in r_usage.json()

        r_quotas = client.get("/api/accounts/quotas")
        assert r_quotas.status_code == 200
        assert r_quotas.json()["ok"] is True
        assert "accounts" in r_quotas.json()

        r_sync = client.get("/cluster/accounts-sync")
        assert r_sync.status_code == 200
        assert r_sync.json()["ok"] is True
        assert "accounts" in r_sync.json()


def test_normalize_usage_summary() -> None:
    from routers.usage import normalize_usage_summary

    res = normalize_usage_summary(
        {
            "performance": {"tps": 42.5, "ttftMs": 310, "cacheHitRate": 88.2},
            "today": {"totalTokens": 12345, "costUsd": 0.4567},
            "context": {"percent": 34.0, "totalTokens": 4096},
            "models": [{"name": "gemini-4-hydrogen", "totalTokens": 12345}],
        }
    )
    assert res["available"] is True
    assert res["tps"] == 42.5
    assert res["ttft_ms"] == 310
    assert res["cache_hit_rate_pct"] == 88.2
    assert res["today_tokens"] == 12345
    assert res["today_cost_usd"] == 0.4567
    assert res["context_usage_pct"] == 34.0
    assert res["active_session_tokens"] == 4096
    assert len(res["top_models"]) == 1
