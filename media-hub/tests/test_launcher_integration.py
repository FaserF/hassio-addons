"""Tests for launcher integration routes: ecosystem audio-prefs/proxy, TV pairing, and handoff."""

from __future__ import annotations

from pathlib import Path
from types import SimpleNamespace
from typing import Any

import httpx
import pytest
from app.auth import SESSION_COOKIE_NAME, AuthManager, AuthPrincipal
from app.pass_receiver import PassReceiver
from app.playback_ws import PlaybackRealtimeHub, build_playback_ws_router
from app.routes_auth import build_auth_router
from app.routes_ecosystem import build_ecosystem_router
from app.routes_handoff import build_handoff_router
from fastapi import FastAPI
from fastapi.testclient import TestClient


def _fake_user() -> AuthPrincipal:
    return AuthPrincipal(user_id="owner:1", role="owner", provider="test", display_name="Owner")


def _eco_state(options: dict[str, Any] | None = None) -> SimpleNamespace:
    saved: list[dict[str, Any]] = []
    st = SimpleNamespace(
        options=options
        or {
            "jellyfin_url": "http://jf.invalid:8096",
            "jellyfin_api_key": "jf key+1",
            "jellyfin_iptv_enabled": True,
            "seerr_url": "http://seerr.invalid:5055",
            "seerr_api_key": "seerr-key",
        },
        ui_prefs={
            "crossfade_s": 4,
            "dj_mix_enabled": False,
            "gapless_preload": True,
            "normalize_volume": True,
        },
    )

    def save_ui_prefs(updates: dict[str, Any]) -> dict[str, Any]:
        saved.append(dict(updates))
        st.ui_prefs.update(updates)
        return dict(st.ui_prefs)

    st.save_ui_prefs = save_ui_prefs
    st._saved_calls = saved
    return st


class _MockResponse:
    def __init__(self, payload: Any, status_code: int = 200) -> None:
        self._payload = payload
        self.status_code = status_code

    def raise_for_status(self) -> None:
        if self.status_code >= 400:
            raise httpx.HTTPStatusError("upstream error", request=None, response=None)  # type: ignore[arg-type]

    def json(self) -> Any:
        return self._payload


class _MockAsyncClient:
    def __init__(self, responses: dict[str, _MockResponse], **_: Any) -> None:
        self._responses = responses

    async def __aenter__(self) -> _MockAsyncClient:
        return self

    async def __aexit__(self, *_: Any) -> None:
        return None

    async def get(self, url: str, **_: Any) -> _MockResponse:
        for key, resp in self._responses.items():
            if key in url:
                return resp
        raise httpx.ConnectError(f"unexpected URL: {url}")


def test_ecosystem_audio_prefs_get_post_put_and_validation() -> None:
    st = _eco_state()
    app = FastAPI()
    app.include_router(build_ecosystem_router(st, _fake_user))
    client = TestClient(app)

    r_get = client.get("/api/v1/ecosystem/audio-prefs")
    assert r_get.status_code == 200
    assert r_get.json()["crossfade_s"] == 4
    assert r_get.json()["dj_mix_enabled"] is False
    assert r_get.json()["settings"]["gapless_preload"] is True

    r_post = client.post(
        "/api/v1/ecosystem/audio-prefs",
        json={"crossfade_s": 99, "dj_mix_enabled": True, "normalize_volume": False},
    )
    assert r_post.status_code == 200
    assert r_post.json()["crossfade_s"] == 12  # clamped to [0, 12]
    assert r_post.json()["dj_mix_enabled"] is True
    assert r_post.json()["normalize_volume"] is False
    assert st._saved_calls[-1]["dj_mix_enabled"] is True

    r_put = client.put("/api/v1/ecosystem/audio-prefs", json={"crossfade_s": -3, "gapless_preload": False})
    assert r_put.status_code == 200
    assert r_put.json()["crossfade_s"] == 0
    assert r_put.json()["gapless_preload"] is False

    assert client.put("/api/v1/ecosystem/audio-prefs", json={"crossfade_s": "nope"}).status_code == 400
    assert client.post("/api/v1/ecosystem/audio-prefs", json=["bad"]).status_code == 400


def test_ecosystem_jellyfin_iptv_and_seerr_routes(monkeypatch: pytest.MonkeyPatch) -> None:
    st = _eco_state()
    responses = {
        "/Items/Resume": _MockResponse(
            {
                "Items": [
                    {
                        "Id": "m1",
                        "Name": "Demo Movie",
                        "Type": "Movie",
                        "RunTimeTicks": 1000,
                        "UserData": {"PlaybackPositionTicks": 250},
                    }
                ]
            }
        ),
        "/Users": _MockResponse([{"Id": "u1"}]),
        "/LiveTv/Channels": _MockResponse(
            {
                "Items": [
                    {
                        "Id": "ch1",
                        "Number": "1",
                        "Name": "Demo TV",
                        "CurrentProgram": {"Name": "News"},
                    }
                ]
            }
        ),
        "/api/v1/discover/movies": _MockResponse(
            {"results": [{"id": 42, "title": "Space Film", "posterPath": "/p.jpg"}]}
        ),
    }
    monkeypatch.setattr(httpx, "AsyncClient", lambda **kw: _MockAsyncClient(responses, **kw))

    app = FastAPI()
    app.include_router(build_ecosystem_router(st, _fake_user))
    client = TestClient(app)

    cw = client.get("/api/v1/ecosystem/jellyfin/continue-watching")
    assert cw.status_code == 200
    item = cw.json()["items"][0]
    assert item["id"] == "m1"
    assert "api_key=jf+key%2B1" in item["hls_url"]

    iptv = client.get("/api/v1/ecosystem/iptv/channels")
    assert iptv.status_code == 200
    ch = iptv.json()["channels"][0]
    assert ch["name"] == "Demo TV"
    assert "api_key=jf+key%2B1" in ch["stream_url"]

    disc = client.get("/api/v1/ecosystem/seerr/discover?kind=MOVIES")
    assert disc.status_code == 200
    assert disc.json()["results"][0]["title"] == "Space Film"
    assert disc.json()["results"][0]["media_type"] == "movie"

    bad_req = client.post("/api/v1/ecosystem/seerr/request", json={"media_type": "movie", "media_id": "abc"})
    assert bad_req.status_code == 400


def test_tv_pair_start_poll_approve_and_tailnet_url(tmp_path: Path) -> None:
    auth_mgr = AuthManager(tmp_path)
    fake_state = SimpleNamespace(
        auth=auth_mgr,
        options={},
        port=8198,
        public_url="",
        allow_guest_mode=False,
        allowed_spotify_accounts=[],
        allowed_youtube_accounts=[],
    )
    app = FastAPI()
    app.include_router(build_auth_router(fake_state))  # type: ignore[arg-type]
    client = TestClient(app)

    r1 = client.post(
        "/api/v1/auth/tv/pair/start",
        headers={"X-Forwarded-Proto": "https, http", "X-Forwarded-Host": "media.example.test, proxy.internal"},
    )
    r2 = client.post(
        "/api/v1/auth/tv/pair/start",
        headers={"X-Forwarded-Proto": "https", "X-Forwarded-Host": "media.example.test"},
    )
    assert r1.status_code == 200 and r2.status_code == 200
    d1, d2 = r1.json(), r2.json()
    assert d1["token"] != d2["token"]
    assert d1["user_code"] != d2["user_code"]
    assert d1["approve_url"] == f"https://media.example.test/?tv_pair={d1['token']}"

    # Pending poll (POST body)
    assert client.post("/api/v1/auth/tv/pair/poll", json={"token": d1["token"]}).json()["status"] == "pending"
    assert client.post("/api/v1/auth/tv/pair/poll", json={}).status_code == 400

    # Unauthenticated external approve -> 401
    assert (
        client.post(
            "/api/v1/auth/tv/pair/approve",
            json={"user_code": d1["user_code"]},
            headers={"X-Forwarded-Host": "media.example.test"},
        ).status_code
        == 401
    )

    # Approve by owner using user_code without hyphen
    owner_cookie = auth_mgr.issue_session_cookie(
        AuthPrincipal(user_id="oidc:owner", role="owner", provider="oidc", display_name="Owner")
    )
    client.cookies.set(SESSION_COOKIE_NAME, owner_cookie)
    res_app = client.post(
        "/api/v1/auth/tv/pair/approve",
        json={"user_code": d1["user_code"].replace("-", "")},
    )
    assert res_app.status_code == 200

    # Poll returns access_token, device_token, role, and consumes session
    poll_ok = client.post("/api/v1/auth/tv/pair/poll", json={"token": d1["token"]})
    assert poll_ok.status_code == 200
    body = poll_ok.json()
    assert body["status"] == "approved"
    assert body["access_token"]
    assert body["access_token"] == body["device_token"]
    assert body["role"] == "owner"

    assert client.post("/api/v1/auth/tv/pair/poll", json={"token": d1["token"]}).json()["status"] == "expired"


def test_handoff_lifecycle_ws_broadcast_and_pass_qr() -> None:
    st = SimpleNamespace(
        auth=SimpleNamespace(verify_token=lambda _t: None),
        port=8198,
        public_url="https://hub.example.test",
        pass_receiver=PassReceiver(port=8198),
        playback_state=lambda: {
            "state": "playing",
            "track": {"id": "t99", "title": "Night Drive"},
            "position_ms": 15000,
        },
    )
    st.playback_hub = PlaybackRealtimeHub(st)

    app = FastAPI()
    app.include_router(build_playback_ws_router(st))
    app.include_router(build_handoff_router(st, _fake_user))
    client = TestClient(app)

    with client.websocket_connect("/api/ws/playback") as ws:
        snap = ws.receive_json()
        assert snap["type"] == "snapshot"

        ho = client.post(
            "/api/v1/handoff",
            json={"target_device": "tv", "source_device": "phone", "create_pass_qr": True},
        )
        assert ho.status_code == 200
        body = ho.json()
        assert body["ok"] is True
        assert body["track"]["id"] == "t99"
        assert body["position_ms"] == 15000
        assert body["is_playing"] is True
        assert body["ws_broadcast_clients"] == 1
        assert body["pass_invite_uri"].startswith("orpheon://pass?")
        assert len(body["qr_png_base64"]) > 50

        ws_msg = ws.receive_json()
        assert ws_msg["type"] == "handoff"
        assert ws_msg["handoff"]["handoff_id"] == body["handoff_id"]

    listed = client.get("/api/v1/handoff?target_device=tv")
    assert listed.status_code == 200
    assert len(listed.json()["handoffs"]) == 1

    claimed = client.post(f"/api/v1/handoff/{body['handoff_id']}/claim")
    assert claimed.status_code == 200
    assert claimed.json()["handoff"]["handoff_id"] == body["handoff_id"]
    assert client.post(f"/api/v1/handoff/{body['handoff_id']}/claim").status_code == 404

    # Flat payload sent by smarthome-launcher MediaHubHandoffClient
    flat = client.post(
        "/api/v1/handoff",
        json={
            "target_device": "phone",
            "track_id": "jf_42",
            "title": "Echoes",
            "artist": "Synthwave",
            "artwork_url": "https://img.example.test/cover.jpg",
            "position_ms": 21000,
            "duration_ms": 180000,
            "is_playing": True,
        },
    )
    assert flat.status_code == 200
    fbody = flat.json()
    assert fbody["target_device"] == "phone"
    assert fbody["track"]["id"] == "jf_42"
    assert fbody["track"]["title"] == "Echoes"
    assert fbody["track"]["duration_ms"] == 180000
