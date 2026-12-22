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

        r_scrum_tasks = client.get("/api/scrum/tasks")
        assert r_scrum_tasks.status_code == 200
        assert r_scrum_tasks.json()["ok"] is True
        assert isinstance(r_scrum_tasks.json()["tasks"], list)

        r_root = client.get("/")
        assert r_root.status_code == 200
        html = r_root.text
        assert "faserf-tokens.css" in html
        assert "faserf-themes.css" in html
        assert "accounts.js" in html
        assert "scrum.js" in html
        assert "quotanap.js" in html
        assert "btn-open-hub" in html
        assert "HA Fleet &amp; Multi-Account" not in html
        assert 'id="ha-drawer"' not in html

        r_legacy_ui = client.get("/legacy", follow_redirects=False)
        assert r_legacy_ui.status_code == 302
        assert r_legacy_ui.headers["location"] == "./"

        r_usage = client.get("/api/usage/summary")
        assert r_usage.status_code == 200
        assert r_usage.json()["ok"] is True
        assert "tps" in r_usage.json()
        assert "ttft_ms" in r_usage.json()
        assert "today_tokens" in r_usage.json()

        r_quotas = client.get("/api/accounts/quotas")
        assert r_quotas.status_code == 200
        q_json = r_quotas.json()
        assert q_json["ok"] is True
        assert "accounts" in q_json
        assert "status_counts" in q_json
        assert set(q_json["status_counts"].keys()) == {"ok", "exhausted", "tos_violation", "unknown"}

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


def test_present_account_normalization() -> None:
    from quota_service import _present_account

    tos_acc = _present_account(
        {
            "email": "banned@example.com",
            "tos_healthy": False,
            "tos_status": "tos_violation",
            "gemini_rem": 0.5,
            "gemini_weekly_rem": 0.5,
            "gemini_reset": "2026-12-21T00:00:00Z",
            "gemini_weekly_reset": "2026-12-27T00:00:00Z",
        }
    )
    assert tos_acc["status"] == "tos_violation"
    assert tos_acc["eligible"] is False
    assert tos_acc["gemini_rem"] == 0.0
    assert tos_acc["gemini_weekly_rem"] == 0.0
    assert tos_acc["gemini_reset"] is None
    assert tos_acc["gemini_weekly_reset"] is None
    assert tos_acc["available_at"] is None

    exh_acc = _present_account(
        {
            "email": "empty@example.com",
            "tos_healthy": True,
            "tos_status": "ok",
            "gemini_rem": 0.0,
            "gemini_weekly_rem": 0.0,
            "gemini_reset": "2026-12-20T12:00:00Z",
            "gemini_weekly_reset": "2026-12-22T12:00:00Z",
        }
    )
    assert exh_acc["status"] == "quota_exhausted"
    assert exh_acc["eligible"] is False
    assert exh_acc["gemini_reset"] is None
    assert exh_acc["available_at"] == "2026-12-22T12:00:00Z"

    ok_acc = _present_account(
        {
            "email": "ready@example.com",
            "tos_healthy": True,
            "tos_status": "ok",
            "gemini_rem": 0.68,
            "gemini_weekly_rem": 0.68,
            "gemini_reset": "2026-12-20T12:00:00Z",
            "gemini_weekly_reset": "2026-12-26T12:00:00Z",
        }
    )
    assert ok_acc["status"] == "ok"
    assert ok_acc["eligible"] is True
    assert ok_acc["gemini_reset"] == "2026-12-20T12:00:00Z"
    assert ok_acc["available_at"] is None


def test_watchdog_try_claim_resume_guards() -> None:
    from agy_watchdog import reset_resume_history, try_claim_resume

    reset_resume_history()
    conv = "e87e458e-d34e-49b5-a1d3-cf94428445b2"
    # Too recent or missing age must be rejected
    assert try_claim_resume(None, 10.0, now=1000.0) is False
    assert try_claim_resume(conv, None, now=1000.0) is False
    assert try_claim_resume(conv, 1.5, now=1000.0) is False
    # First claim succeeds
    assert try_claim_resume(conv, 5.0, now=1000.0) is True
    # Cooldown prevents immediate retry (60s loop bug)
    assert try_claim_resume(conv, 6.0, now=1060.0) is False
    # Second and third claims succeed after cooldown
    assert try_claim_resume(conv, 15.0, now=1601.0) is True
    assert try_claim_resume(conv, 25.0, now=2202.0) is True
    # Retry cap (3) stops further automatic resumes
    assert try_claim_resume(conv, 35.0, now=5000.0) is False
    reset_resume_history(conv)
    assert try_claim_resume(conv, 35.0, now=5000.0) is True
    reset_resume_history()
