"""Tests for /api/ws/playback, dual mDNS TXT builder, revocable device tokens, outbox, and bundle routes."""

from __future__ import annotations

from pathlib import Path
from types import SimpleNamespace

from app.auth import AuthManager, AuthPrincipal
from app.cdp_host import MdnsAdvertiser
from app.main import app, state
from app.outbox import OutboxStore
from fastapi.testclient import TestClient


def test_mdns_txt_properties_match_discovery_contract() -> None:
    props = MdnsAdvertiser.build_txt_properties("192.168.1.50", 8098, "1.5.0", instance_id="ha-main")
    assert props["service"] == "media_hub"
    assert props["instance_id"] == "ha-main"
    assert props["base_url"] == "http://192.168.1.50:8098"
    assert "tv_qr" in props["auth_modes"]
    assert "bearer" in props["auth_modes"]
    assert props["bootstrap_api"] == "/api/v1/ecosystem/bootstrap"


def test_device_token_issue_list_revoke_and_reject(tmp_path: Path) -> None:
    mgr = AuthManager(tmp_path)
    principal = AuthPrincipal(user_id="u1", role="user", display_name="TV")
    tok = mgr.issue_device_token(principal, device_name="Living Room TV")
    verified = mgr.verify_token(tok)
    assert verified is not None and verified["kind"] == "device"
    jti = verified["jti"]
    assert len(mgr.list_device_tokens()) == 1
    assert mgr.revoke_device_token(jti) is True
    assert mgr.verify_token(tok) is None

    # API list + revoke + 401/4401 check using a proxied header so LAN bypass does not apply
    client = TestClient(app)
    live_tok = state.auth.issue_device_token(AuthPrincipal(user_id="u2", role="user"), device_name="QA TV")
    live_jti = state.auth.verify_token(live_tok)["jti"]
    listed = client.get("/api/v1/auth/devices")
    assert listed.status_code == 200
    assert any(d["token_id"] == live_jti for d in listed.json()["devices"])

    rev = client.delete(f"/api/v1/auth/devices/{live_jti}")
    assert rev.status_code == 200
    bad_http = client.get(
        "/api/v1/status",
        headers={"Authorization": f"Bearer {live_tok}", "X-Forwarded-Host": "proxy.test"},
    )
    assert bad_http.status_code == 401
    try:
        with client.websocket_connect(
            f"/api/ws/playback?token={live_tok}",
            headers={"X-Forwarded-Host": "proxy.test"},
        ) as ws:
            ws.receive_json()
        assert False, "Expected revoked token websocket rejection"
    except Exception as exc:  # noqa: BLE001
        assert "4401" in str(exc) or "WebSocketDisconnect" in type(exc).__name__


def test_playback_websocket_snapshot_report_and_command_ack() -> None:
    client = TestClient(app)
    with client.websocket_connect("/api/ws/playback") as ws:
        snap = ws.receive_json()
        assert snap["type"] == "snapshot"
        ws.send_json({"type": "pong"})
        ws.send_json(
            {
                "type": "report",
                "device_id": "tv_test",
                "device_name": "Test TV",
                "position_ms": 4200,
                "is_playing": True,
                "track": {"id": "trk1", "title": "Song A"},
            }
        )
        diff = ws.receive_json()
        assert diff["type"] == "state"
        assert diff["state"]["active_device_id"] == "tv_test"

        ws.send_json({"type": "command", "request_id": "r1", "action": "volume", "volume": 0.6})
        got_ack = False
        for _ in range(5):
            msg = ws.receive_json()
            if msg.get("type") == "ack" and msg.get("request_id") == "r1":
                assert msg["ok"] is True
                got_ack = True
                break
        assert got_ack is True


def test_sync_outbox_applies_ops_persists_idempotency_and_bundle_route(tmp_path: Path) -> None:
    state.outbox_store = OutboxStore(tmp_path)
    client = TestClient(app)

    r1 = client.post(
        "/api/v1/sync/outbox",
        json={
            "ops": [
                {"op_id": "op-like-1", "kind": "like", "track": {"title": "Midnight", "artist": "Synth"}},
                {"op_id": "op-off-1", "kind": "lyrics_offset", "track_id": "trk_m", "offset_ms": 250},
                {"op_id": "op-bad-1", "kind": "mystery_op"},
            ]
        },
    )
    assert r1.status_code == 200
    body1 = r1.json()
    assert body1["accepted"] == ["op-like-1", "op-off-1"]
    res_map = {r["op_id"]: r for r in body1["results"]}
    assert res_map["op-like-1"]["ok"] is True and res_map["op-like-1"]["liked"] is True
    assert res_map["op-bad-1"]["ok"] is False
    assert state.lyrics_offsets.get_offset("trk_m") == 250

    # Reload OutboxStore from disk to verify persistence across restarts
    state.outbox_store = OutboxStore(tmp_path)
    r2 = client.post(
        "/api/v1/sync/outbox",
        json={"ops": [{"op_id": "op-like-1", "kind": "like", "track": {"title": "Midnight", "artist": "Synth"}}]},
    )
    assert r2.status_code == 200
    assert r2.json()["skipped_duplicates"] == ["op-like-1"]

    # Bundle manifest + download route (404 unknown, 400 traversal, 200 valid zip)
    bm = client.get("/api/v1/extensions/bundle-manifest")
    assert bm.status_code == 200
    assert client.get("/api/v1/extensions/nonexistent/bundle").status_code == 404
    assert client.get("/api/v1/extensions/..%2Fetc/bundle").status_code in (400, 404)

    ext_dir = tmp_path / "demo_ext"
    ext_dir.mkdir()
    (ext_dir / "manifest.json").write_text('{"id":"demo_ext","version":"1.0.0"}', encoding="utf-8")
    state.extensions.extensions["demo_ext"] = SimpleNamespace(directory=ext_dir, sha256="abc")
    try:
        z = client.get("/api/v1/extensions/demo_ext/bundle")
        assert z.status_code == 200
        assert z.headers["content-type"] == "application/zip"
        assert len(z.content) > 20
    finally:
        state.extensions.extensions.pop("demo_ext", None)
