"""Unit tests for opt-in Primary Cluster Server priority in cluster_sync.py."""

from __future__ import annotations

import importlib.util
import sys
import time
from pathlib import Path

BIN_DIR = Path(__file__).resolve().parents[2] / "usr" / "local" / "bin"
if str(BIN_DIR) not in sys.path:
    sys.path.insert(0, str(BIN_DIR))
CLUSTER_SYNC_PATH = BIN_DIR / "cluster_sync.py"
SPEC = importlib.util.spec_from_file_location("cluster_sync_under_test", CLUSTER_SYNC_PATH)
assert SPEC and SPEC.loader
cs = importlib.util.module_from_spec(SPEC)
sys.modules["cluster_sync_under_test"] = cs
SPEC.loader.exec_module(cs)


def _q(tier: str, rem: float = 0.9) -> dict:
    return {"plan_tier": tier, "gemini_rem": rem, "gemini_weekly_rem": rem, "tos_healthy": True}


def test_plan_tier_rank_order() -> None:
    assert (
        cs.plan_tier_rank("free")
        < cs.plan_tier_rank("plus")
        < cs.plan_tier_rank("pro_trial")
        < cs.plan_tier_rank("pro")
        < cs.plan_tier_rank("ultra")
    )


def test_primary_gets_highest_tier(monkeypatch) -> None:
    monkeypatch.setenv("CLUSTER_PRIMARY_NODE", "dell")
    monkeypatch.setattr(cs, "NODE_ID", "dell")
    cs._PEER_STATES.clear()
    cs._PEER_STATES["oracle"] = {
        "node_id": "oracle",
        "active_account": "other@x",
        "busy": False,
        "received_at": int(time.time()),
    }
    res = cs.select_best_account(
        ["free@x", "plus@x", "trial@x", "pro@x", "ultra@x"],
        {
            "free@x": _q("free", 1.0),
            "plus@x": _q("plus", 1.0),
            "trial@x": _q("pro_trial", 1.0),
            "pro@x": _q("pro", 1.0),
            "ultra@x": _q("ultra", 0.8),
        },
    )
    assert res["recommended"] == "ultra@x"
    assert res["decision_reason"] == "primary_highest_tier"


def test_non_primary_reserves_sole_account_for_primary(monkeypatch) -> None:
    monkeypatch.setenv("CLUSTER_PRIMARY_NODE", "dell")
    monkeypatch.setattr(cs, "NODE_ID", "oracle")
    cs._PEER_STATES.clear()
    cs._PEER_STATES["dell"] = {
        "node_id": "dell",
        "active_account": "solo@x",
        "busy": False,
        "received_at": int(time.time()),
    }
    res = cs.select_best_account(["solo@x"], {"solo@x": _q("pro", 0.9)})
    assert res["recommended"] is None
    assert res["reserved_for_primary"] is True
    assert res["decision_reason"] == "reserved_for_primary"


def test_non_primary_yields_top_tier_to_primary(monkeypatch) -> None:
    monkeypatch.setenv("CLUSTER_PRIMARY_NODE", "dell")
    monkeypatch.setattr(cs, "NODE_ID", "oracle")
    cs._PEER_STATES.clear()
    cs._PEER_STATES["dell"] = {
        "node_id": "dell",
        "active_account": "ultra@x",
        "busy": False,
        "received_at": int(time.time()),
    }
    res = cs.select_best_account(
        ["plus@x", "trial@x", "pro@x", "ultra@x"],
        {
            "plus@x": _q("plus", 0.9),
            "trial@x": _q("pro_trial", 0.9),
            "pro@x": _q("pro", 0.9),
            "ultra@x": _q("ultra", 0.9),
        },
    )
    assert res["recommended"] == "pro@x"
    assert res["reserved_for_primary"] is False


def test_primary_avoids_idle_peer_when_free_account_exists(monkeypatch) -> None:
    monkeypatch.setenv("CLUSTER_PRIMARY_NODE", "dell")
    monkeypatch.setattr(cs, "NODE_ID", "dell")
    cs._PEER_STATES.clear()
    cs._PEER_STATES["oracle"] = {
        "node_id": "oracle",
        "active_account": "ultra@x",
        "busy": False,
        "received_at": int(time.time()),
    }
    res = cs.select_best_account(
        ["pro@x", "ultra@x"],
        {"pro@x": _q("pro", 0.9), "ultra@x": _q("ultra", 0.95)},
    )
    assert res["recommended"] == "pro@x"


def test_low_priority_yields_sole_account_to_normal_peer(monkeypatch) -> None:
    monkeypatch.delenv("CLUSTER_PRIMARY_NODE", raising=False)
    monkeypatch.setattr(cs, "NODE_ID", "ha")
    cs._PEER_STATES.clear()
    cs._PEER_STATES["oracle"] = {
        "node_id": "oracle",
        "active_account": "solo@x",
        "node_priority": "normal",
        "busy": False,
        "received_at": int(time.time()),
    }
    res = cs.select_best_account(["solo@x"], {"solo@x": _q("pro", 0.9)}, node_priority="low")
    assert res["recommended"] is None
    assert res["decision_reason"] == "reserved_for_higher_priority"
