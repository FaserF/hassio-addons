"""End-to-end FastAPI route tests for newly wired synthesis endpoints."""

from __future__ import annotations

from pathlib import Path
from types import SimpleNamespace

from app.auth import AuthPrincipal
from app.lyrics_aggregator import LyricsOffsetStore
from app.routes_synthesis import build_synthesis_router
from app.together_rooms import TogetherRoomManager
from app.vault import ProviderVault
from fastapi import FastAPI
from fastapi.testclient import TestClient


def _make_client(tmp_path: Path) -> TestClient:
    app = FastAPI()
    state = SimpleNamespace(
        vault=ProviderVault(tmp_path / "vault.enc", b"test-secret-bytes-123456"),
        together_rooms=TogetherRoomManager(),
        lyrics_offsets=LyricsOffsetStore(),
    )
    principal = AuthPrincipal(user_id="owner:1", role="owner", via_ingress=True)
    app.include_router(build_synthesis_router(state, lambda: principal, lambda: principal))
    return TestClient(app)


def test_synthesis_routes_e2e(tmp_path: Path) -> None:
    client = _make_client(tmp_path)

    # Vault CRUD + sanitized import
    put_res = client.put("/api/v1/vault", json={"provider": "spotify", "value": "sp_dc=abc123456"})
    assert put_res.status_code == 200
    assert put_res.json()["entry"]["configured"] is True

    list_res = client.get("/api/v1/vault")
    assert list_res.status_code == 200
    assert any(e["provider"] == "spotify" and e["configured"] for e in list_res.json()["entries"])

    imp_res = client.post(
        "/api/v1/vault/import",
        json={"vault": {"lastfm": {"value": "old", "expires_at": 1}}},
    )
    assert imp_res.status_code == 200
    assert any("lastfm" in x for x in imp_res.json()["sanitized_removed"])

    # Claim guest
    claim_res = client.post("/api/v1/auth/claim-guest", json={"likedTracks": [{"id": "1"}], "history": []})
    assert claim_res.status_code == 200
    assert claim_res.json()["merged"]["liked_tracks"] == 1

    # Together room lifecycle
    room_res = client.post("/api/v1/together/rooms", json={"name": "Test Room"})
    assert room_res.status_code == 200
    room_id = room_res.json()["room"]["room_id"]
    assert (
        client.post(
            f"/api/v1/together/rooms/{room_id}/sync", json={"track_id": "t1", "position_sec": 12, "playing": True}
        ).status_code
        == 200
    )
    assert client.post(f"/api/v1/together/rooms/{room_id}/react", json={"emoji": "🎧"}).status_code == 200

    # Lyrics offset
    assert client.put("/api/v1/lyrics/offset/t1", json={"offset_ms": -150}).json()["offset_ms"] == -150
    assert client.get("/api/v1/lyrics/offset/t1").json()["offset_ms"] == -150

    # SponsorBlock & catalog
    sb = client.post(
        "/api/v1/sponsorblock/evaluate",
        json={"position_sec": 15, "segments": [{"category": "sponsor", "start_sec": 10, "end_sec": 25}]},
    )
    assert sb.json()["action"]["action"] == "auto_skip"
    m3u = client.post(
        "/api/v1/catalog/export-m3u",
        json={"name": "Demo", "tracks": [{"title": "A", "artist": "B", "duration_sec": 180, "url": "https://x/1"}]},
    )
    assert "#EXTM3U" in m3u.json()["playlist_m3u"]
