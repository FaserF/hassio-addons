"""API tests for modular routers: settings persistence, search filters, SSRF stream proxy, extensions."""

from __future__ import annotations

import sys
from pathlib import Path

from app.routes_playback import _is_safe_public_url
from app.routes_settings import apply_runtime_settings, load_runtime_settings

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))


class _DummyObj:
    def __init__(self, **kwargs: object) -> None:
        self.__dict__.update(kwargs)


def test_global_runtime_settings_override_and_persist(tmp_path: Path) -> None:
    defaults = load_runtime_settings(tmp_path, {"audio_format": "flac", "cache_max_mb": 256, "novnc_enabled": True})
    assert defaults["audio_format"] == "flac"
    assert defaults["cache_max_mb"] == 256
    assert defaults["amoled_mode"] is False

    state = _DummyObj(
        ui_prefs=dict(defaults),
        options={"auto_update_plugins": False},
        audio=_DummyObj(default_format="flac", default_bitrate="320k"),
        cache=_DummyObj(max_mb=256, ttl_days=30),
        public_guest_mode_enabled=False,
        novnc_enabled=True,
        allowed_spotify_accounts=[],
        allowed_youtube_accounts=[],
        group_sessions=_DummyObj(default_dedup=True),
        extensions=_DummyObj(local_cli_bridge_enabled=False, allowed_cli_commands=[]),
    )

    updated = apply_runtime_settings(
        state,
        {
            "audio_format": "mp3",
            "audio_bitrate": "256k",
            "amoled_mode": True,
            "glass_blur": 16,
            "density": "compact",
            "cache_max_mb": 1024,
            "public_guest_mode_enabled": True,
            "auto_update_plugins": True,
            "ignored_unknown_key": "should_not_persist",
        },
        tmp_path,
    )
    assert updated["audio_format"] == "mp3"
    assert updated["amoled_mode"] is True
    assert updated["glass_blur"] == 16
    assert updated["density"] == "compact"
    assert "ignored_unknown_key" not in updated
    assert state.audio.default_format == "mp3"
    assert state.cache.max_mb == 1024
    assert state.public_guest_mode_enabled is True
    assert state.options["auto_update_plugins"] is True

    reloaded = load_runtime_settings(tmp_path, {"audio_format": "flac", "cache_max_mb": 256})
    assert reloaded["audio_format"] == "mp3"
    assert reloaded["amoled_mode"] is True
    assert reloaded["cache_max_mb"] == 1024


def test_stream_proxy_ssrf_guard() -> None:
    assert _is_safe_public_url("https://cdn.example.com/audio.flac") is True
    assert _is_safe_public_url("http://127.0.0.1:8198/health") is False
    assert _is_safe_public_url("http://localhost/secret") is False
    assert _is_safe_public_url("http://169.254.169.254/latest/meta-data/") is False
    assert _is_safe_public_url("http://192.168.1.1/admin") is False
    assert _is_safe_public_url("http://10.0.0.5/internal") is False
    assert _is_safe_public_url("file:///etc/passwd") is False
    assert _is_safe_public_url("http://ha.local:8123/api") is False


def test_default_ncs_tracks_in_home_shelves() -> None:
    from types import SimpleNamespace

    from app.routes_library import DEFAULT_NCS_TRACKS, build_library_router
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    async def _warm() -> None:
        return None

    fake_state = SimpleNamespace(
        home_shelves=lambda: [],
        warm_extensions=_warm,
        extensions=SimpleNamespace(active_ui_look=lambda: {}),
    )
    app = FastAPI()
    app.include_router(build_library_router(fake_state, lambda: SimpleNamespace(role="owner"), lambda: None))
    client = TestClient(app)
    res = client.get("/api/v1/library/home")
    assert res.status_code == 200
    shelves = res.json()["shelves"]
    assert shelves[0]["id"] == "default-ncs-test"
    titles = [t["title"] for t in shelves[0]["items"]]
    assert len(DEFAULT_NCS_TRACKS) == 2
    assert any("On & On" in t for t in titles)
    assert any("Invincible" in t for t in titles)


def test_guest_mode_auto_enabled_with_public_streaming_plugin(tmp_path: Path) -> None:
    from types import SimpleNamespace

    from app.auth import AuthManager
    from app.routes_auth import build_auth_router
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    class _FakeUsers:
        async def get_state(self, *args: object, **kwargs: object) -> dict[str, object]:
            return {}

    fake_state = SimpleNamespace(
        auth=AuthManager(tmp_path),
        users=_FakeUsers(),
        options={},
        public_guest_mode_enabled=False,
        effective_guest_mode_enabled=lambda: True,
        allowed_spotify_accounts=[],
        allowed_youtube_accounts=[],
    )
    app = FastAPI()
    app.include_router(build_auth_router(fake_state))  # type: ignore[arg-type]
    client = TestClient(app)

    me = client.get("/api/v1/auth/me")
    assert me.status_code == 200
    assert me.json()["public_guest_mode_enabled"] is True

    guest = client.post("/api/v1/auth/guest")
    assert guest.status_code == 200
    assert guest.json()["role"] == "guest"


def test_extensions_summary_includes_inline_settings_and_schema(tmp_path: Path) -> None:
    import json
    from types import SimpleNamespace

    from app.routes_extensions import _enriched_extensions_summary

    ext_dir = tmp_path / "demo_ext"
    ext_dir.mkdir()
    (ext_dir / "manifest.json").write_text(
        json.dumps(
            {
                "id": "demo.ext",
                "name": "Demo Ext",
                "description": "Test desc",
                "settings": [{"key": "quality", "label": "Quality", "type": "text", "default": "high"}],
            }
        ),
        encoding="utf-8",
    )
    ext_obj = SimpleNamespace(
        directory=ext_dir,
        manifest=SimpleNamespace(network_hosts=[]),
        repo_url="",
        sha256="abc123",
        settings={"quality": "lossless"},
    )
    fake_state = SimpleNamespace(
        extensions=SimpleNamespace(
            extensions={"demo.ext": ext_obj},
            list_extensions_summary=lambda: [{"id": "demo.ext", "name": "Demo Ext", "version": "1.0.0"}],
        )
    )
    items = _enriched_extensions_summary(fake_state)
    assert len(items) == 1
    assert items[0]["settings"] == {"quality": "lossless"}
    assert items[0]["schema"][0]["key"] == "quality"
    assert items[0]["settings_count"] == 1


def test_has_public_streaming_plugin_accepts_dotted_audio_source() -> None:
    from types import SimpleNamespace

    from app.routes_auth_helpers import has_public_streaming_plugin

    fake_ext = SimpleNamespace(
        enabled=True,
        is_private=False,
        load_error=None,
        manifest=SimpleNamespace(
            id="app.myspoti.youtube.echoadapt",
            actions={"audio.source": object(), "download.source": object()},
        ),
    )
    assert has_public_streaming_plugin({"app.myspoti.youtube.echoadapt": fake_ext}) is True


def test_hls_detection_and_header_cache() -> None:
    from app.routes_playback import _cache_stream_headers, _get_cached_stream_headers, _is_hls_url

    assert _is_hls_url("https://playback.media-streaming.soundcloud.cloud/abc/playlist.m3u8?expires=123") is True
    assert _is_hls_url("https://cdn.example.com/stream?format=hls") is True
    assert _is_hls_url("https://cdn.example.com/audio.mp3") is False

    url = "https://cdn.example.com/live/playlist.m3u8"
    _cache_stream_headers(url, {"Referer": "https://soundcloud.com/", "X-Test": "1"})
    hdrs = _get_cached_stream_headers(url)
    assert hdrs["Referer"] == "https://soundcloud.com/"
    assert hdrs["X-Test"] == "1"


def test_linked_providers_redacts_cookies_and_merges_in_auth_providers(tmp_path: Path) -> None:
    import asyncio
    from types import SimpleNamespace

    from app import routes_auth
    from app.auth import SESSION_COOKIE_NAME, AuthManager, AuthPrincipal
    from app.users import UserStateManager
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    class _FakeDb:
        def __init__(self) -> None:
            self.rows: dict[str, dict[str, object]] = {}

        async def fetch_one(self, _q: str, params: tuple[object, ...]) -> dict[str, object] | None:
            return self.rows.get(str(params[0]))

        async def upsert(self, _t: str, pk: str, row: dict[str, object]) -> None:
            self.rows[str(row[pk])] = dict(row)

    users = UserStateManager(_FakeDb())  # type: ignore[arg-type]
    pub = asyncio.run(
        users.link_provider_account(
            "oidc:fabian",
            "spotify",
            {"id": "sp1", "display_name": "Fabian Spotify", "profile_url": "https://open.spotify.com/user/sp1"},
            cookie_value="sp_dc_secret_value",
            role="owner",
        )
    )
    assert pub["connected"] is True
    assert pub["display_name"] == "Fabian Spotify"
    assert "cookie_value" not in pub
    assert asyncio.run(users.get_linked_provider_cookies("oidc:fabian"))["spotify"] == "sp_dc_secret_value"

    async def _no_cdp(_state: object, _prov: str) -> None:
        return None

    orig = routes_auth._detect_cdp_profile
    routes_auth._detect_cdp_profile = _no_cdp  # type: ignore[assignment]
    try:
        auth_mgr = AuthManager(tmp_path)
        fake_state = SimpleNamespace(
            auth=auth_mgr,
            users=users,
            options={},
            public_url="https://music.example.com",
            public_guest_mode_enabled=True,
            allowed_spotify_accounts=[],
            allowed_youtube_accounts=[],
        )
        app = FastAPI()
        app.include_router(routes_auth.build_auth_router(fake_state))  # type: ignore[arg-type]
        client = TestClient(app)
        cookie = auth_mgr.issue_session_cookie(
            AuthPrincipal(user_id="oidc:fabian", role="owner", provider="oidc", display_name="Fabian")
        )
        client.cookies.set(SESSION_COOKIE_NAME, cookie)
        res = client.get("/api/v1/auth/providers")
        assert res.status_code == 200
        body = res.json()
        assert body["spotify"]["connected"] is True
        assert body["spotify"]["display_name"] == "Fabian Spotify"
        assert body["spotify"]["live"] is False
        assert "sp_dc_secret_value" not in res.text
    finally:
        routes_auth._detect_cdp_profile = orig


def test_cast_deduplication_local_wins_and_hides_virtual(monkeypatch: object) -> None:
    import httpx
    from app.routes_cast import build_cast_router
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    monkeypatch.setenv("SUPERVISOR_TOKEN", "test-sup")  # type: ignore[attr-defined]

    class _FakeAudio:
        def discover_chromecasts(self, timeout: float = 3.5, *, force_refresh: bool = False) -> list[dict]:
            return [
                {
                    "id": "uuid-tv",
                    "name": "Wohnzimmer TV",
                    "model": "Smart TV Pro",
                    "host": "192.168.1.85",
                    "port": 8009,
                },
                {"id": "uuid-bath", "name": "Bad Speaker", "model": "Nest Mini", "host": "192.168.1.99", "port": 8009},
            ]

    class _FakeResp:
        status_code = 200

        def json(self) -> list[dict]:
            return [
                {
                    "entity_id": "media_player.smart_tv_pro",
                    "state": "off",
                    "attributes": {"friendly_name": "Wohnzimmer TV"},
                },
                {
                    "entity_id": "media_player.office_sonos",
                    "state": "idle",
                    "attributes": {"friendly_name": "Office Sonos"},
                },
                {
                    "entity_id": "media_player.jellyha_jellyfin_user_fabian",
                    "state": "idle",
                    "attributes": {"friendly_name": "JellyHA User"},
                },
            ]

    class _FakeClient:
        def __init__(self, *args: object, **kwargs: object) -> None:
            pass

        async def __aenter__(self) -> _FakeClient:
            return self

        async def __aexit__(self, *args: object) -> None:
            return None

        async def get(self, *args: object, **kwargs: object) -> _FakeResp:
            return _FakeResp()

    monkeypatch.setattr(httpx, "AsyncClient", _FakeClient)  # type: ignore[attr-defined]

    state = _DummyObj(audio=_FakeAudio(), cast=_DummyObj(), port=8198)
    app = FastAPI()
    app.include_router(build_cast_router(state, lambda: {"user_id": "owner"}))
    client = TestClient(app)

    res = client.get("/api/v1/cast/devices")
    assert res.status_code == 200
    body = res.json()
    names = [d["name"] for d in body["devices"]]
    assert names == ["Wohnzimmer TV", "Bad Speaker", "Office Sonos"]
    assert body["devices"][0]["kind"] == "chromecast"
    assert body["virtual_hidden_count"] == 1

    res_all = client.get("/api/v1/cast/devices?include_virtual=true")
    assert len(res_all.json()["devices"]) == 4
    assert res_all.json()["virtual_hidden_count"] == 0
