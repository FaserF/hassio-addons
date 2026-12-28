"""Unit tests for local zero-API account health, ring log, and overview filtering."""

from __future__ import annotations

import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import account_events as ae  # noqa: E402


def test_derive_health_state_matrix() -> None:
    assert ae.derive_health_state({"token_status": "corrupt"}) == ("reauth_required", "corrupt")
    assert ae.derive_health_state({"token_status": "expired", "has_refresh_token": False}) == (
        "reauth_required",
        "expired",
    )
    assert ae.derive_health_state({"tos_healthy": False, "tos_status": "tos_violation"}) == (
        "tos_issue",
        "tos_violation",
    )
    assert ae.derive_health_state({"quota_exhausted": True}) == ("exhausted", "quota_exhausted")
    assert ae.derive_health_state({"token_status": "expiring_soon"}) == ("expiring_soon", "token_expiring_soon")
    assert ae.derive_health_state({"status": "ok"}) == ("ok", None)
    assert ae.derive_health_state({}) == ("unknown", None)


def test_record_dedup_and_merge_peer_events(tmp_path: Path, monkeypatch) -> None:
    ev_file = tmp_path / "account_events.json"
    monkeypatch.setenv("AGY_ACCOUNT_EVENTS_FILE", str(ev_file))

    first = ae.record_account_event("auth_issue", node_id="node-a", email="a@example.com", status="expired", ts=1000.0)
    dup = ae.record_account_event("auth_issue", node_id="node-a", email="a@example.com", status="expired", ts=1100.0)
    assert first["event_id"] == dup["event_id"]

    ae.record_account_event(
        "account_switch",
        node_id="node-a",
        from_email="a@example.com",
        to_email="b@example.com",
        reason="quota_exhausted",
        ts=1200.0,
    )
    added = ae.merge_peer_events(
        [
            {"event_id": first["event_id"], "event_type": "auth_issue", "ts": 1000.0},
            {
                "event_id": "peer-ev-1",
                "event_type": "auth_issue",
                "node_id": "node-b",
                "email": "c@example.com",
                "status": "302_redirect",
                "ts": 1300.0,
                "access_token": "should-be-dropped",
            },
        ]
    )
    assert added == 1
    events = ae.list_account_events(limit=10)
    assert len(events) == 3
    assert events[0]["event_id"] == "peer-ev-1"
    assert "access_token" not in events[0]
    assert os.path.isfile(ev_file)


def test_build_accounts_overview_filters_and_sorts(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("AGY_ACCOUNT_EVENTS_FILE", str(tmp_path / "events.json"))
    agy_accounts = [
        {"email": "ok@example.com", "status": "ok", "gemini_rem": 0.8, "priority_rank": 1, "used_by_nodes": ["ha"]},
        {
            "email": "bad@example.com",
            "token_status": "corrupt",
            "gemini_rem": 0.2,
            "priority_rank": 3,
            "used_by_nodes": ["dell"],
        },
    ]
    agx_accounts = [
        {"name": "slot-pro", "logged_in": True, "tier_badge": "Pro"},
    ]
    res_all = ae.build_accounts_overview(agy_accounts, agx_accounts=agx_accounts, sort_by="health")
    assert res_all["counts"]["total"] == 3
    assert res_all["counts"]["ok"] == 2
    assert res_all["counts"]["reauth_required"] == 1
    assert res_all["accounts"][0]["email"] == "bad@example.com"

    res_issues = ae.build_accounts_overview(agy_accounts, agx_accounts=agx_accounts, status_filter="issues")
    assert len(res_issues["accounts"]) == 1
    assert res_issues["accounts"][0]["email"] == "bad@example.com"

    res_agx = ae.build_accounts_overview(agy_accounts, agx_accounts=agx_accounts, provider="agx")
    assert len(res_agx["accounts"]) == 1
    assert res_agx["accounts"][0]["name"] == "slot-pro"

    res_node = ae.build_accounts_overview(agy_accounts, agx_accounts=agx_accounts, node_filter="dell")
    assert len(res_node["accounts"]) == 1
    assert res_node["accounts"][0]["email"] == "bad@example.com"


def test_status_collect_supervisor_fields_filters_foreign_node_events(tmp_path: Path, monkeypatch) -> None:
    from types import SimpleNamespace

    rootfs = Path(__file__).resolve().parents[2]
    for extra in (rootfs / "usr" / "local" / "bin", rootfs / "opt" / "antigravity-mobile"):
        if str(extra) not in sys.path:
            sys.path.insert(0, str(extra))

    from routers import status as status_mod

    ev_file = tmp_path / "account_events.json"
    monkeypatch.setenv("AGY_ACCOUNT_EVENTS_FILE", str(ev_file))
    monkeypatch.setenv("AGY_NODE", "oracle")

    ae.record_account_event(
        "account_switch",
        node_id="oracle",
        from_email="old@example.com",
        to_email="own@example.com",
        reason="quota_exhausted",
        ts=1000.0,
    )
    ae.record_account_event(
        "account_switch",
        node_id="ha",
        from_email="x@example.com",
        to_email="foreign@example.com",
        reason="switch",
        source="peer",
        ts=2000.0,
    )
    ae.record_account_event(
        "auth_issue",
        node_id="ha",
        email="foreign-ban@example.com",
        status="tos_violation",
        source="peer",
        ts=2100.0,
    )

    fake_req = SimpleNamespace(
        app=SimpleNamespace(
            state=SimpleNamespace(
                acp_client=SimpleNamespace(),
                recovery_engine=None,
            )
        )
    )
    fields = status_mod._collect_supervisor_fields(fake_req)
    assert fields["last_account_switch"] is not None
    assert fields["last_account_switch"]["node_id"] == "oracle"
    assert fields["last_account_switch"]["to_email"] == "own@example.com"
    assert fields["last_auth_issue"] is None
