"""Unit tests for priority-smart switching, 7d-started-first, Ultra soft-avoid, and family/claim collision."""

from __future__ import annotations

import importlib.util
import sys
import time
from pathlib import Path

API_DIR = Path(__file__).resolve().parent
BIN_DIR = API_DIR.parents[1] / "usr" / "local" / "bin"
for p in (str(BIN_DIR), str(API_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

import quota_ranking as qr  # noqa: E402

SPEC = importlib.util.spec_from_file_location("cluster_sync_priority_test", BIN_DIR / "cluster_sync.py")
assert SPEC and SPEC.loader
cs = importlib.util.module_from_spec(SPEC)
sys.modules["cluster_sync_priority_test"] = cs
SPEC.loader.exec_module(cs)


def _q(
    tier: str,
    *,
    g5: float = 0.8,
    gw: float = 0.8,
    wk_reset: str | None = None,
    h5_reset: str | None = None,
    tok: str = "valid",
    fg: str | None = None,
    tos_healthy: bool = True,
    eligible: bool = True,
) -> dict:
    return {
        "plan_tier": tier,
        "gemini_rem": g5,
        "gemini_weekly_rem": gw,
        "gemini_weekly_reset": wk_reset,
        "gemini_reset": h5_reset,
        "token_status": tok,
        "family_group": fg,
        "tos_healthy": tos_healthy,
        "eligible": eligible,
    }


def test_quota_ranking_started_7d_before_unstarted_and_5h_tiebreak() -> None:
    quotas = {
        "unstarted@x": _q("pro", g5=0.9, gw=0.9, wk_reset=None),
        "later7d@x": _q("pro", g5=0.9, gw=0.9, wk_reset="2027-01-10T00:00:00Z"),
        "soon7d_late5h@x": _q("pro", g5=0.9, gw=0.9, wk_reset="2027-01-05T00:00:00Z", h5_reset="2027-01-01T12:00:00Z"),
        "soon7d_early5h@x": _q("pro", g5=0.9, gw=0.9, wk_reset="2027-01-05T00:00:00Z", h5_reset="2027-01-01T08:00:00Z"),
    }
    ranked = qr.rank_accounts(quotas, node_priority="high")
    assert ranked == ["soon7d_early5h@x", "soon7d_late5h@x", "later7d@x", "unstarted@x"]


def test_high_vs_normal_priority_and_soft_avoid_ultra(monkeypatch) -> None:
    monkeypatch.delenv("CLUSTER_PRIMARY_NODE", raising=False)
    monkeypatch.delenv("CLUSTER_NODE_PRIORITY", raising=False)
    cs._PEER_STATES.clear()
    quotas = {
        "free@x": _q("free", g5=1.0, gw=1.0, wk_reset="2027-01-02T00:00:00Z"),
        "plus@x": _q("plus", g5=0.8, gw=0.8, wk_reset="2027-01-05T00:00:00Z"),
        "pro@x": _q("pro", g5=0.8, gw=0.8, wk_reset="2027-01-06T00:00:00Z"),
        "ultra@x": _q("ultra", g5=0.95, gw=0.95, wk_reset="2027-01-03T00:00:00Z"),
    }
    high = cs.select_best_account(list(quotas), quotas, node_priority="high")
    assert high["recommended"] == "ultra@x"
    assert high["node_priority"] == "high"
    assert high["decision_reason"] == "high_tier_7d_urgent"

    normal = cs.select_best_account(list(quotas), quotas, node_priority="normal")
    assert normal["recommended"] == "plus@x"
    assert normal["node_priority"] == "normal"
    assert normal["decision_reason"] == "normal_7d_urgent"

    # When only Ultra + Free remain healthy, normal falls back to Ultra (paid before free)
    only_ultra_free = {"free@x": quotas["free@x"], "ultra@x": quotas["ultra@x"]}
    fb = cs.select_best_account(list(only_ultra_free), only_ultra_free, node_priority="normal")
    assert fb["recommended"] == "ultra@x"
    assert fb["decision_reason"] == "normal_ultra_fallback"


def test_cluster_node_priority_env_default(monkeypatch) -> None:
    monkeypatch.delenv("CLUSTER_PRIMARY_NODE", raising=False)
    monkeypatch.setenv("CLUSTER_NODE_PRIORITY", "high")
    cs._PEER_STATES.clear()
    quotas = {
        "plus@x": _q("plus", g5=0.9, gw=0.9),
        "ultra@x": _q("ultra", g5=0.9, gw=0.9),
    }
    res = cs.select_best_account(list(quotas), quotas)
    assert res["recommended"] == "ultra@x"
    assert res["node_priority"] == "high"


def test_family_siblings_and_ha_claims_anticollision(monkeypatch) -> None:
    monkeypatch.delenv("CLUSTER_PRIMARY_NODE", raising=False)
    monkeypatch.setenv("CLUSTER_NODE_PRIORITY", "normal")
    monkeypatch.setattr(cs, "NODE_ID", "node-a")
    cs._PEER_STATES.clear()
    cs._PEER_STATES["node-b"] = {
        "node_id": "node-b",
        "active_account": "fam1@x",
        "busy": True,
        "ha_claims": {"claimed1@x": "node-b"},
        "received_at": int(time.time()),
    }
    quotas = {
        "fam1@x": _q("pro", fg="fam_a", wk_reset="2027-01-02T00:00:00Z"),
        "fam2@x": _q("pro", fg="fam_a", wk_reset="2027-01-02T00:00:00Z"),
        "claimed1@x": _q("pro", fg="fam_c", wk_reset="2027-01-03T00:00:00Z"),
        "claimed_sib@x": _q("pro", fg="fam_c", wk_reset="2027-01-03T00:00:00Z"),
        "clean@x": _q("pro", fg="fam_clean", wk_reset="2027-01-09T00:00:00Z"),
        "dead_tok@x": _q("ultra", tok="expired_no_refresh"),
        "low_wk@x": _q("pro", g5=0.9, gw=0.04),
    }
    res = cs.select_best_account(list(quotas), quotas)
    assert res["recommended"] == "clean@x"
    assert "dead_tok@x" in res["skipped_reasons"]
    assert "low_wk@x" in res["skipped_reasons"]
    by_em = {c["account"]: c for c in res["candidates"]}
    assert by_em["fam2@x"]["peer_collision"] == 2
    assert by_em["claimed_sib@x"]["peer_collision"] == 2


def test_primary_prefers_refreshable_ultra_over_trial(monkeypatch) -> None:
    mobile_dir = API_DIR.parent / "antigravity-mobile"
    if str(mobile_dir) not in sys.path:
        sys.path.insert(0, str(mobile_dir))
    import quota_recovery as mqr

    monkeypatch.delenv("CLUSTER_NODE_PRIORITY", raising=False)
    monkeypatch.setenv("CLUSTER_PRIMARY_NODE", "dell")
    monkeypatch.setenv("AGY_NODE", "dell")
    quotas = {
        "trial@x": _q("pro_trial", g5=0.82, gw=0.95, tok="valid"),
        "ultra@x": {**_q("ultra", g5=0.78, gw=0.78, tok="expiring_soon"), "has_refresh_token": True},
    }
    picked, reset_ts = mqr.select_best_account({"accounts": list(quotas), "account_quotas": quotas})
    assert picked == "ultra@x"
    assert reset_ts is None
    assert qr.rank_accounts(quotas, is_primary=True)[0] == "ultra@x"
    monkeypatch.setattr(cs, "NODE_ID", "dell")
    cs._PEER_STATES.clear()
    assert cs.select_best_account(list(quotas), quotas)["recommended"] == "ultra@x"
