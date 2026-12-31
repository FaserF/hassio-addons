"""Tests for Antigravity Headless Mobile Web UI, Terminal proxy, and Multi-Account Quota API."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
import yaml
from aiohttp.test_utils import TestClient, TestServer

ADDON_DIR = Path(__file__).resolve().parent.parent / "antigravity-headless"
APP_DIR = ADDON_DIR / "rootfs" / "opt" / "antigravity-mobile"
if str(APP_DIR) not in sys.path:
    sys.path.insert(0, str(APP_DIR))


def test_config_yaml_contains_mobile_and_custom_mcp_options() -> None:
    cfg = yaml.safe_load((ADDON_DIR / "config.yaml").read_text(encoding="utf-8"))
    opts = cfg["options"]
    schema = cfg["schema"]
    for key in (
        "working_directory",
        "execution_mode",
        "allow_turbo_mode",
        "enable_safety_hooks",
        "auto_backup_before_edit",
        "enable_ha_mcp",
        "ha_mcp_url",
        "ha_mcp_token",
        "enable_terminal_tab",
        "gemini_api_key",
    ):
        assert key in opts, f"Missing option {key} in config.yaml"
        assert key in schema, f"Missing schema {key} in config.yaml"
    assert opts["execution_mode"] == "turbo"
    assert opts["allow_turbo_mode"] is False
    assert opts["enable_terminal_tab"] is True


def test_sync_current_oauth_to_accounts(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    import accounts_quota

    oauth_file = tmp_path / "antigravity-oauth-token"
    accounts_dir = tmp_path / "accounts"
    oauth_file.write_text(json.dumps({"id_token_email": "alice@example.com", "access_token": "tok"}), encoding="utf-8")

    monkeypatch.setattr(accounts_quota, "OAUTH_FILE", oauth_file)
    monkeypatch.setattr(accounts_quota, "ACCOUNTS_DIR", accounts_dir)
    monkeypatch.setattr("shutil.which", lambda _cmd: None)

    email = accounts_quota.sync_current_oauth_to_accounts()
    assert email == "alice@example.com"
    saved = accounts_dir / "alice@example.com.json"
    assert saved.is_file()
    assert json.loads(saved.read_text(encoding="utf-8"))["access_token"] == "tok"


@pytest.mark.asyncio
async def test_web_ui_health_and_accounts_quotas_routes(monkeypatch: pytest.MonkeyPatch) -> None:
    if sys.platform == "win32" and "pty" not in sys.modules:
        monkeypatch.setitem(sys.modules, "pty", MagicMock())
    server = pytest.importorskip(
        "server",
        reason="legacy antigravity-mobile server.py replaced by antigravity-api/main.py",
    )

    mock_acp = MagicMock()
    mock_acp.connected = True
    mock_acp.agent_info = {"name": "agy", "version": "1.5.30"}
    mock_acp.cwd = "/homeassistant"
    mock_acp.active_session_id = "sess-1"
    mock_acp.env = {}
    mock_acp._agy_binary.return_value = "agy"
    mock_acp.start = AsyncMock()
    mock_acp.stop = AsyncMock()
    mock_acp.new_session = AsyncMock()
    mock_acp.restart = AsyncMock()
    mock_acp.snapshot.return_value = {"connected": True, "activeSessionId": "sess-1"}

    app = server.create_app(acp=mock_acp, ttyd_url="http://127.0.0.1:7682")
    async with TestClient(TestServer(app)) as client:
        resp = await client.get("/api/health")
        assert resp.status == 200
        body = await resp.json()
        assert body["ok"] is True
        assert body["terminalEnabled"] is True

        fake_quotas = {
            "active_account": "a@example.com",
            "accounts": ["a@example.com", "b@example.com"],
            "account_quotas": {
                "a@example.com": {"email": "a@example.com", "gemini_rem": 90.0, "claude_rem": 80.0, "eligible": True},
                "b@example.com": {"email": "b@example.com", "gemini_rem": 50.0, "claude_rem": 100.0, "eligible": True},
            },
            "healthy_accounts": 2,
        }
        fake_quotas = {
            "active_account": "a@example.com",
            "accounts": ["a@example.com", "b@example.com"],
            "account_quotas": {
                "a@example.com": {"email": "a@example.com", "gemini_rem": 90.0, "claude_rem": 80.0, "eligible": True},
                "b@example.com": {"email": "b@example.com", "gemini_rem": 50.0, "claude_rem": 100.0, "eligible": True},
            },
            "healthy_accounts": 2,
        }
        with patch("server.fetch_accounts_quota", AsyncMock(return_value=fake_quotas)):
            q_resp = await client.get("/api/accounts/quotas")
            assert q_resp.status == 200
            q_data = await q_resp.json()
            assert q_data["healthy_accounts"] == 2
            assert len(q_data["account_quotas"]) == 2

        cap_resp = await client.get("/api/capabilities")
        assert cap_resp.status == 200
        cap_data = await cap_resp.json()
        assert cap_data["ok"] is True
        assert "efforts" in cap_data
        assert "ha_access" in cap_data

        srv_resp = await client.get("/api/servers")
        assert srv_resp.status == 200
        srv_data = await srv_resp.json()
        assert srv_data["ok"] is True
        assert len(srv_data["servers"]) >= 1


def test_cluster_sync_select_best_account() -> None:
    bin_dir = ADDON_DIR / "rootfs" / "usr" / "local" / "bin"
    if str(bin_dir) not in sys.path:
        sys.path.insert(0, str(bin_dir))
    import cluster_sync

    cluster_sync.record_peer_snapshot(
        {
            "node_id": "oracle",
            "busy": True,
            "agents_running": 1,
            "active_account": "busy@example.com",
        }
    )
    quotas = {
        "busy@example.com": {"gemini_rem": 0.95, "gemini_weekly_rem": 0.90, "eligible": True},
        "free@example.com": {"gemini_rem": 0.80, "gemini_weekly_rem": 0.85, "eligible": True},
        "empty@example.com": {"gemini_rem": 0.0, "quota_exhausted": True, "eligible": False},
    }
    res = cluster_sync.select_best_account(list(quotas.keys()), quotas, current_account="busy@example.com")
    assert res["recommended"] == "free@example.com"


def test_family_tos_propagation_and_cli_error_detection() -> None:
    bin_dir = ADDON_DIR / "rootfs" / "usr" / "local" / "bin"
    if str(bin_dir) not in sys.path:
        sys.path.insert(0, str(bin_dir))
    import agy_quota_probe

    err = agy_quota_probe.detect_cli_tos_error(1, "", "Error: HTTP 403 Forbidden - TOS_VIOLATION")
    assert err["tos_healthy"] is False
    assert err["tos_status"] == "tos_violation"

    quotas = {
        "admin@example.com": {
            "email": "admin@example.com",
            "gemini_rem": 0.0,
            "gemini_weekly_reset": 1797897319.0,
            "tos_healthy": False,
            "tos_status": "tos_violation",
            "eligible": False,
            "last_checked": 200,
        },
        "juz@example.com": {
            "email": "juz@example.com",
            "gemini_rem": 0.85,
            "gemini_weekly_reset": 1797897319.0,
            "tos_healthy": True,
            "tos_status": "ok",
            "eligible": True,
            "last_checked": 100,
        },
    }
    groups = agy_quota_probe.reconcile_family_accounts(quotas)
    assert groups == {"family_1": ["admin@example.com", "juz@example.com"]}
    assert quotas["juz@example.com"]["tos_healthy"] is False
    assert quotas["juz@example.com"]["tos_status"] == "family_tos_ban"
    assert quotas["juz@example.com"]["tos_source_account"] == "admin@example.com"
    assert quotas["juz@example.com"]["eligible"] is False
    assert quotas["juz@example.com"]["gemini_rem"] == 0.0


def test_pro_trial_vs_pro_limits_and_eta() -> None:
    bin_dir = ADDON_DIR / "rootfs" / "usr" / "local" / "bin"
    if str(bin_dir) not in sys.path:
        sys.path.insert(0, str(bin_dir))
    import agy_quota_probe

    trial_ctx = agy_quota_probe.extract_context_metrics(
        {
            "conversationId": "c-trial",
            "totalCost": {"today": {"usd": 2.5}, "last30Days": {"usd": 5.0}},
            "quotaCalibration": {"detectedPlan": "Pro Trial", "weeklyBudgetUsd": 100.0},
        }
    )
    pro_ctx = agy_quota_probe.extract_context_metrics(
        {
            "conversationId": "c-pro",
            "totalCost": {"today": {"usd": 2.5}, "last30Days": {"usd": 5.0}},
            "quotaCalibration": {"detectedPlan": "Pro", "weeklyBudgetUsd": 100.0},
        }
    )
    assert trial_ctx["plan_tier"] == "pro_trial"
    assert trial_ctx["weekly_budget_usd"] == 35.0
    assert trial_ctx["five_hour_budget_usd"] == 5.0
    assert trial_ctx["cost_session_quota_pct"] == round((2.5 / 35.0) * 100.0, 1)
    assert trial_ctx["burn_rate_eta"] == "~2h 30m"

    assert pro_ctx["plan_tier"] == "pro"
    assert pro_ctx["weekly_budget_usd"] == 100.0
    assert pro_ctx["five_hour_budget_usd"] == 15.0
    assert pro_ctx["cost_session_quota_pct"] == 2.5
    assert pro_ctx["burn_rate_eta"] != trial_ctx["burn_rate_eta"]
