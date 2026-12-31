"""Tests for persistent account tiers, OmniRoute tier resolution, and peer collision checks."""

from __future__ import annotations

import sys
import time
from pathlib import Path
from typing import Any

API_DIR = Path(__file__).resolve().parent
BIN_DIR = API_DIR.parents[1] / "usr" / "local" / "bin"
for p in (str(BIN_DIR), str(API_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

from _agy_quota_probe import tier_store  # noqa: E402
from _agy_quota_probe.tiers import lookup_cached_tier, store_cached_tier  # noqa: E402
from cluster_claims import (  # noqa: E402
    check_peer_collision,
    claim_local_account,
    clear_all_claims,
    get_active_claims,
    record_ha_claims,
)


def test_manual_tier_override_beats_auto_and_omniroute(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("AGY_ACCOUNT_TIERS_FILE", str(tmp_path / "account_tiers.json"))
    monkeypatch.setenv("AGY_CLI_DATA_DIR", str(tmp_path))

    saved = tier_store.save_tier_override("User@Example.com", "pro_trial", source="manual", updated_at=100.0)
    assert saved is not None
    assert saved["plan_tier"] == "pro_trial"

    # Non-manual updates must never clobber manual override.
    tier_store.save_tier_override("user@example.com", "pro", source="omniroute", updated_at=200.0)
    tier_store.merge_tier_overrides(
        {"user@example.com": {"plan_tier": "ultra", "source": "omniroute", "updated_at": 300.0}}
    )
    store_cached_tier("user@example.com", "pro", "Pro")

    got = lookup_cached_tier("user@example.com")
    assert got is not None
    assert got["plan_tier"] == "pro_trial"
    assert got["source"] == "manual"


def test_omniroute_tier_resolution_prefers_subscription_trial() -> None:
    norm = tier_store.resolve_omniroute_tier(
        {"plan": "Pro", "tier": "g1-pro-tier", "subscriptionTier": "Google AI Pro · Trial"}
    )
    assert norm is not None and norm[0] == "pro_trial"

    norm_plus = tier_store.resolve_omniroute_tier(
        {"plan": "Plus", "tier": "g1-plus-tier", "subscriptionTier": "Antigravity Starter Quota"}
    )
    assert norm_plus is not None and norm_plus[0] == "plus"

    norm_free = tier_store.resolve_omniroute_tier(
        {"plan": "Antigravity starter quota", "tier": "free-tier", "subscriptionTier": "Antigravity Starter Quota"}
    )
    assert norm_free is not None and norm_free[0] == "free"

    norm_pro = tier_store.resolve_omniroute_tier(
        {"plan": "Pro", "tier": "g1-pro-tier", "subscriptionTier": "Google AI Pro"}
    )
    assert norm_pro is not None and norm_pro[0] == "pro"


def test_peer_collision_detects_idle_busy_claims_and_family() -> None:
    clear_all_claims()
    claim_local_account("claimed@x", "oracle", ttl=60.0, now=time.time())
    record_ha_claims({"ha_claimed@x": "ha"}, ttl=60.0, now=time.time())
    assert "claimed@x" in get_active_claims(exclude_node="dell")
    assert "ha_claimed@x" in get_active_claims(exclude_node="dell")

    quotas: dict[str, dict[str, Any]] = {
        "busy@x": {"gemini_rem": 0.9, "gemini_weekly_rem": 0.9, "tos_healthy": True, "family_group": "fam1"},
        "sib@x": {"gemini_rem": 0.9, "gemini_weekly_rem": 0.9, "tos_healthy": True, "family_group": "fam1"},
        "free@x": {"gemini_rem": 0.9, "gemini_weekly_rem": 0.9, "tos_healthy": True},
        "claimed@x": {"gemini_rem": 0.9, "gemini_weekly_rem": 0.9, "tos_healthy": True},
    }
    peers = [{"node_id": "oracle", "active_account": "busy@x", "busy": False}]

    res_idle = check_peer_collision(
        "busy@x",
        self_node_id="dell",
        peer_list=peers,
        account_quotas=quotas,
        local_accounts=list(quotas),
    )
    assert res_idle["colliding"] is True
    assert res_idle["peer_nodes"] == ["oracle"]
    assert res_idle["has_free_alternative"] is True

    res_fam = check_peer_collision(
        "sib@x",
        self_node_id="dell",
        peer_list=peers,
        account_quotas=quotas,
        local_accounts=list(quotas),
    )
    assert res_fam["colliding"] is True
    assert res_fam["family_members"] == ["busy@x"]

    res_claimed = check_peer_collision(
        "claimed@x",
        self_node_id="dell",
        peer_list=peers,
        account_quotas=quotas,
        local_accounts=list(quotas),
    )
    assert res_claimed["colliding"] is True
    assert res_claimed["peer_nodes"] == ["oracle"]
    clear_all_claims()


def test_overlay_tier_overrides_fills_missing_and_manual_wins(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("AGY_ACCOUNT_TIERS_FILE", str(tmp_path / "account_tiers.json"))
    tier_store.save_tier_override("ultra@x", "ultra", source="manual", updated_at=100.0)
    tier_store.save_tier_override("pro@x", "pro", source="omniroute", updated_at=100.0)

    quotas: dict[str, dict[str, Any]] = {
        "ultra@x": {"plan_tier": "pro", "subscription": "Pro"},
        "pro@x": {"plan_tier": None, "subscription": None},
    }
    tier_store.overlay_tier_overrides(quotas)
    assert quotas["ultra@x"]["plan_tier"] == "ultra"
    assert quotas["ultra@x"]["tier_source"] == "manual"
    assert quotas["pro@x"]["plan_tier"] == "pro"
    assert quotas["pro@x"]["tier_source"] == "omniroute"
