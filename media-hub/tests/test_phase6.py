"""Phase 6 unit & integration tests: Store, DB/Cache, Group Sessions, Auth & 7 Community Plugins."""

from __future__ import annotations

import io
import json
import sys
import zipfile
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.auth import AuthManager, is_account_allowed  # noqa: E402
from app.cache import MediaCacheService, canonical_track_key  # noqa: E402
from app.cast import HybridCastManager  # noqa: E402
from app.db import DatabaseManager  # noqa: E402
from app.extensions import normalize_home_shelves, parse_manifest  # noqa: E402
from app.group_sessions import GroupSessionManager  # noqa: E402
from app.store import ExtensionManager  # noqa: E402


def _make_ext_zip(manifest: dict, js_code: str) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("manifest.json", json.dumps(manifest))
        zf.writestr(manifest.get("main", "main.js"), js_code)
    return buf.getvalue()


def test_community_extensions_compatibility() -> None:
    """Verify manifests & hooks for all 7 community extension targets."""
    community_manifests = [
        {
            "id": "dev.melzo.ext",
            "name": "Melzo-Extension",
            "version": "1.0.0",
            "versionCode": 1,
            "apiVersion": 1,
            "author": "prakha194",
            "main": "main.js",
            "provides": ["audio-source", "search"],
            "permissions": ["network"],
        },
        {
            "id": "dev.y1ad.soundcloud",
            "name": "myspoti-soundcloud",
            "version": "1.0.0",
            "versionCode": 1,
            "apiVersion": 1,
            "author": "y1ad",
            "main": "main.js",
            "provides": ["audio-source"],
            "permissions": ["network"],
        },
        {
            "id": "dev.tscadden.scadify",
            "name": "scadify-soundcloud",
            "version": "1.2.0",
            "versionCode": 3,
            "apiVersion": 1,
            "author": "TScadden",
            "main": "main.js",
            "provides": ["audio-source", "download-source", "search"],
            "permissions": ["network"],
        },
        {
            "id": "dev.solidsnake.solid",
            "name": "solid-source-myspoti",
            "version": "1.0.0",
            "versionCode": 1,
            "apiVersion": 1,
            "author": "solidsnakeater",
            "main": "main.js",
            "provides": ["audio-source", "download-source"],
            "permissions": ["network"],
        },
        {
            "id": "dev.solidsnake.flac",
            "name": "lossless-flac-myspoti",
            "version": "1.0.0",
            "versionCode": 1,
            "apiVersion": 1,
            "author": "solidsnakeater",
            "main": "main.js",
            "provides": ["audio-source", "download-source"],
            "permissions": ["network"],
        },
        {
            "id": "dev.solidsnake.ytm",
            "name": "youtubemusic-myspoti",
            "version": "1.0.0",
            "versionCode": 1,
            "apiVersion": 1,
            "author": "solidsnakeater",
            "main": "main.js",
            "provides": ["audio-source", "search"],
            "permissions": ["network"],
        },
        {
            "id": "dev.vansh.freshhome",
            "name": "orpheon-fresh-home",
            "version": "1.0.0",
            "versionCode": 1,
            "apiVersion": 1,
            "author": "VanshBhardwaj24",
            "main": "main.js",
            "actions": [{"name": "storage", "why": "Home feed cache"}],
        },
    ]
    for raw in community_manifests:
        parsed = parse_manifest(raw)
        assert parsed.id == raw["id"]

    shelves = normalize_home_shelves(
        [
            {
                "extension_id": "dev.vansh.freshhome",
                "extension_name": "orpheon-fresh-home",
                "result": [
                    {
                        "title": "Fresh Picks",
                        "layout": "carousel",
                        "items": [{"title": "Track A", "artist": "Artist A"}],
                    }
                ],
            }
        ]
    )
    assert len(shelves) == 1
    assert shelves[0]["title"] == "Fresh Picks"


def test_store_sha256_preview_and_3_error_autodisable(tmp_path: Path) -> None:
    mgr = ExtensionManager(tmp_path)
    zbytes = _make_ext_zip(
        {
            "id": "test.crash",
            "name": "Crasher",
            "version": "1.0.0",
            "versionCode": 1,
            "apiVersion": 1,
            "author": "Test",
            "main": "main.js",
            "actions": [{"name": "storage", "why": "Test"}],
        },
        "myspoti.provide('audio-source', function(){ throw new Error('boom'); });",
    )
    preview = mgr.preview_zip_bytes(zbytes)
    assert preview["id"] == "test.crash"
    assert preview["id_collision"] is False

    with pytest.raises(Exception):
        mgr.install_zip_bytes(zbytes, expected_sha256="0000")

    mgr.install_zip_bytes(zbytes)
    for _ in range(3):
        mgr.call_ordered("audio-source", {"title": "x", "artist": "y"})
    assert mgr.extensions["test.crash"].enabled is False
    assert mgr.extensions["test.crash"].error_count == 3


@pytest.mark.asyncio
async def test_db_cache_and_group_session_math(tmp_path: Path) -> None:
    db = DatabaseManager(tmp_path / "test.db")
    await db.initialize()
    cache = MediaCacheService(db, max_mb=1, ttl_days=7)
    ck1 = await cache.record_play(
        {"title": "Song One", "artist": "Artist A", "duration_s": 200, "isrc": "US123"},
        provider="scadify",
        quality="flac",
        stream_url="https://example.com/1.flac",
    )
    ck2 = canonical_track_key("Artist A", "Song One", 202, "US123")
    assert ck1 == ck2
    await cache.set_liked({"title": "Song One", "artist": "Artist A", "duration_s": 200, "isrc": "US123"}, True)
    stats = await cache.get_liked_and_frequent()
    assert len(stats["liked"]) == 1

    auth = AuthManager(tmp_path)
    gs = GroupSessionManager(db, auth)
    sess = await gs.create_session(
        host_user_id="owner",
        host_display_name="Fabian",
        host_avatar_url="",
        configured_providers=["spotify", "soundcloud"],
    )
    assert gs.sync_interval_seconds() == 7.0

    _, t1, dedup1 = await gs.add_track(
        sess.token,
        {"title": "Track A", "artist": "Art", "duration_s": 180},
        participant_id="u1",
        participant_name="Alice",
    )
    assert dedup1 is False
    _, t2, _ = await gs.add_track(
        sess.token,
        {"title": "Track B", "artist": "Art", "duration_s": 180},
        participant_id="u2",
        participant_name="Bob",
    )
    _, t1_dup, dedup2 = await gs.add_track(
        sess.token,
        {"title": "Track A", "artist": "Art", "duration_s": 181},
        participant_id="u2",
        participant_name="Bob",
    )
    assert dedup2 is True
    assert t1_dup.item_id == t1.item_id
    assert len(t1_dup.requesters) == 2
    assert sess.queue[0].item_id == t1.item_id

    changed = await gs.apply_manual_reorder(sess.token, "spotify", [t2.item_id, t1.item_id])
    assert changed is True
    assert sess.queue[0].item_id == t2.item_id
    assert await gs.apply_manual_reorder(sess.token, "spotify", [t2.item_id, t1.item_id]) is False

    await db.close()


def test_auth_allowlist_and_client_only_download(tmp_path: Path) -> None:
    assert (
        is_account_allowed(
            "spotify", "https://open.spotify.com/user/faserf", ["https://open.spotify.com/user/faserf"], []
        )
        is True
    )
    assert is_account_allowed("spotify", "otheruser", ["https://open.spotify.com/user/faserf"], []) is False
    assert is_account_allowed("youtube_music", "@faserf11", [], ["https://music.youtube.com/@faserf11"]) is True

    auth = AuthManager(tmp_path)
    cast = HybridCastManager(auth, public_url="https://music.example.com")
    signed = cast.create_signed_stream_url(user_id="owner", track_url="https://cdn.example.com/a.mp3")
    assert "/api/v1/cast/stream/" in signed["stream_url"]
    assert cast.verify_stream_token(signed["token"]) is not None


def test_repo_resolver_url_patterns() -> None:
    from app.repo_resolver import _GH_REPO_RE, _GL_REPO_RE, _synthesized_feed

    gh = _GH_REPO_RE.match("https://github.com/prakha194/Melzo-Extension")
    assert gh is not None and gh.groups() == ("prakha194", "Melzo-Extension")
    gl = _GL_REPO_RE.match("https://gitlab.com/solidsnakeater/youtubemusic-myspoti")
    assert gl is not None and gl.groups() == ("solidsnakeater", "youtubemusic-myspoti")
    feed = _synthesized_feed(
        "https://gitlab.com/solidsnakeater/youtubemusic-myspoti",
        "solidsnakeater",
        {"id": "dev.solidsnake.ytm", "name": "YTM", "version": "1.2.0", "versionCode": 3},
        "https://gitlab.com/solidsnakeater/youtubemusic-myspoti/-/archive/HEAD/youtubemusic-myspoti-HEAD.zip",
    )
    assert feed["error"] is None
    assert feed["extensions"][0]["id"] == "dev.solidsnake.ytm"
    assert feed["extensions"][0]["versionCode"] == 3


def test_search_normalizer_and_integration_installer_disabled() -> None:
    import asyncio

    from app.integration_installer import ensure_ha_revera_integration
    from app.search_normalizer import normalize_search_entries

    raw = [
        {
            "extension_id": "io.github.tscadden.scadify.soundcloud",
            "extension_name": "SoundCloud",
            "result": [
                {
                    "type": "tracks",
                    "title": "SoundCloud",
                    "items": [
                        {
                            "uri": "deezer:track:1",
                            "title": "One More Time",
                            "subtitle": "Daft Punk",
                            "image": "https://img.example.com/1.jpg",
                        },
                        {
                            "uri": "deezer:track:1",
                            "title": "One More Time",
                            "subtitle": "Daft Punk",
                        },
                    ],
                }
            ],
        }
    ]
    items = normalize_search_entries(raw)
    assert len(items) == 1
    assert items[0]["title"] == "One More Time"
    assert items[0]["artist"] == "Daft Punk"
    assert items[0]["artwork"] == "https://img.example.com/1.jpg"
    assert items[0]["provider"] == "SoundCloud"

    res = asyncio.run(ensure_ha_revera_integration(enabled=False))
    assert res == {"status": "disabled"}
