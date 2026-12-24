"""Unit tests for hardware_probe, addon_auth CIDR peer trust, MCP cluster token fallback, and tier guard."""

from __future__ import annotations

import sys
from pathlib import Path

from _agy_quota_probe.tiers import normalize_subscription_tier
from addon_auth import AddonAuthConfig, AddonAuthManager
from fastapi.testclient import TestClient
from hardware_probe import collect_hardware_metrics
from quota_service import _assemble_snapshot

API_DIR = Path(__file__).resolve().parent
MOBILE_DIR = API_DIR.parent / "antigravity-mobile"
BIN_DIR = API_DIR.parents[1] / "usr" / "local" / "bin"
for p in (str(API_DIR), str(MOBILE_DIR), str(BIN_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

from main import create_app  # noqa: E402


def _ip(*octets: int) -> str:
    return ".".join(str(part) for part in octets)


def test_is_ingress_peer_cidr_and_ipv4_mapped() -> None:
    mgr = AddonAuthManager(AddonAuthConfig())
    assert mgr.is_ingress_peer(_ip(172, 30, 32, 1)) is True
    assert mgr.is_ingress_peer(_ip(172, 30, 32, 2)) is True
    assert mgr.is_ingress_peer(_ip(172, 30, 33, 9)) is True
    assert mgr.is_ingress_peer(f"::ffff:{_ip(172, 30, 33, 9)}") is True
    assert mgr.is_ingress_peer("127.0.0.1") is True
    assert mgr.is_ingress_peer("::1") is True
    assert mgr.is_ingress_peer("::ffff:127.0.0.1") is True
    assert mgr.is_ingress_peer(_ip(172, 30, 34, 1)) is False
    assert mgr.is_ingress_peer(_ip(192, 168, 1, 50)) is False
    assert mgr.is_ingress_peer("not-an-ip") is False


def test_collect_hardware_metrics_shape_and_cache() -> None:
    hw1 = collect_hardware_metrics("/", ttl_seconds=60.0, force=True)
    for key in (
        "cpu_count",
        "load_1m",
        "cpu_load_pct",
        "ram_total_mb",
        "ram_free_mb",
        "ram_used_pct",
        "disk_free_gb",
        "disk_total_gb",
        "battery_pct",
        "on_battery",
        "thermal_c",
    ):
        assert key in hw1
    assert isinstance(hw1["cpu_count"], int) and hw1["cpu_count"] >= 1
    assert hw1["disk_total_gb"] is None or hw1["disk_total_gb"] > 0
    hw2 = collect_hardware_metrics("/", ttl_seconds=60.0, force=False)
    assert hw2 == hw1


def test_mcp_accepts_cluster_api_key_fallback(monkeypatch: object, tmp_path: Path) -> None:
    opts = tmp_path / "options.json"
    opts.write_text('{"mcp_enabled": true, "mcp_api_token": "primary-mcp-tok"}', encoding="utf-8")
    monkeypatch.setenv("MCP_ENABLED", "true")  # type: ignore[attr-defined]
    monkeypatch.setenv("MCP_API_TOKEN", "primary-mcp-tok")  # type: ignore[attr-defined]
    monkeypatch.setenv("CLUSTER_API_KEY", "shared-cluster-tok")  # type: ignore[attr-defined]
    monkeypatch.setenv("AGY_OPTIONS_FILE", str(opts))  # type: ignore[attr-defined]

    app = create_app()
    with TestClient(app) as client:
        r_bad = client.post(
            "/api/mcp",
            headers={"Authorization": "Bearer wrong-tok"},
            json={"jsonrpc": "2.0", "id": 1, "method": "ping"},
        )
        assert r_bad.status_code == 401
        r_cluster = client.post(
            "/api/mcp",
            headers={"Authorization": "Bearer shared-cluster-tok"},
            json={"jsonrpc": "2.0", "id": 1, "method": "ping"},
        )
        assert r_cluster.status_code == 200


def test_tier_normalization_and_top_level_quota_pct() -> None:
    assert normalize_subscription_tier("Antigravity") == ("unknown", "Unknown", 0.0, 0.0)
    assert normalize_subscription_tier("Google AI Pro")[0] == "pro"
    snap = _assemble_snapshot(
        "u@example.com",
        ["u@example.com"],
        {
            "u@example.com": {
                "email": "u@example.com",
                "gemini_rem": 0.75,
                "gemini_weekly_rem": 0.5,
                "claude_rem": 0.25,
                "claude_weekly_rem": 0.9,
                "tos_healthy": True,
                "tos_status": "ok",
            }
        },
        "2026-12-24T00:00:00Z",
        cache_warm=True,
    )
    assert snap["quota_scale"] == "fraction"
    assert snap["gemini_5h_pct"] == 75.0
    assert snap["gemini_weekly_pct"] == 50.0
    assert snap["claude_5h_pct"] == 25.0
    assert snap["claude_weekly_pct"] == 90.0
    assert snap["account_quotas"]["u@example.com"]["gemini_5h_pct"] == 75.0
