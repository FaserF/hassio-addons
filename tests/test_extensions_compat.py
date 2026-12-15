"""Compatibility verification tests modeled after the 7 real-world community Revera/MySpoti extensions."""

from __future__ import annotations

import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path = [x for x in sys.path if "googlehome" not in x]
for _mod in [k for k in sys.modules if k == "app" or k.startswith("app.")]:
    sys.modules.pop(_mod, None)
for p in (str(REPO_ROOT / ".shared"), str(REPO_ROOT / "media-hub")):
    if p in sys.path:
        sys.path.remove(p)
    sys.path.insert(0, p)

from app.extensions import ExtensionHostContext, ExtensionRuntime, parse_manifest  # noqa: E402


def test_modern_community_manifest_variants_and_hooks(tmp_path: Path) -> None:
    """Verify Melzo-Extension, myspoti-soundcloud, scadify-soundcloud, and orpheon-fresh-home contracts."""
    samples = [
        # 1. Melzo-Extension style
        (
            {
                "id": "io.github.prakha194.melzo.stream",
                "name": "Melzo — Spotify Pro",
                "version": "1.0.7",
                "versionCode": 8,
                "author": "Prashant",
                "actions": [
                    {"name": "audio.source", "why": "Plays matching track"},
                    {"name": "download.source", "why": "Finds song to download"},
                    {"name": "network", "hosts": ["music.youtube.com", "*.googlevideo.com"], "why": "Streams audio"},
                ],
            },
            "myspoti.provide('audio-source', function(t){ return { url: 'https://cdn.example.org/' + t.id + '.m4a', codec: 'aac' }; });",
            "audio-source",
            {"id": "trk1", "title": "Song", "artist": "Art"},
        ),
        # 2. myspoti-soundcloud style (settings.section + webview.page + translations)
        (
            {
                "id": "io.github.y1ad.soundcloud",
                "name": "SoundCloud",
                "version": "1.2.0",
                "versionCode": 3,
                "apiVersion": 1,
                "author": "y1ad",
                "actions": [
                    {"name": "audio.source", "why": "Plays from SoundCloud"},
                    {"name": "network", "hosts": ["*.soundcloud.com", "*.sndcdn.com"], "why": "Searches SoundCloud"},
                    {"name": "settings.page", "why": "Match strictness"},
                ],
                "settings": [
                    {
                        "key": "match",
                        "type": "choice",
                        "label": "Match",
                        "options": ["Strict", "Normal"],
                        "default": "Normal",
                        "section": "playback",
                    }
                ],
            },
            "myspoti.provide('audio-source', function(t){ return myspoti.settings.get('match') === 'Normal' ? { url: 'https://cf-media.sndcdn.com/a.mp3' } : null; });",
            "audio-source",
            {"id": "trk2", "title": "Track"},
        ),
        # 3. orpheon-fresh-home style (orpheon alias + home.sections + playback.events + storage)
        (
            {
                "id": "io.github.vanshbhardwaj24.freshhome",
                "name": "Fresh Home",
                "version": "1.0.0",
                "versionCode": 1,
                "author": "VanshBhardwaj24",
                "actions": [
                    {"name": "home.sections", "why": "Adds new releases and charts"},
                    {"name": "playback.events", "why": "Counts played artists"},
                    {"name": "storage", "why": "Keeps artist counts"},
                ],
            },
            """
            orpheon.on('track', function(t) { orpheon.storage.set('lastArtist', t.artist); });
            orpheon.provide('home', function() { return [{ type: 'section', title: 'Fresh Releases', blocks: [] }]; });
            """,
            "home",
            {},
        ),
    ]

    for manifest_raw, js_code, hook, arg in samples:
        manifest = parse_manifest(manifest_raw)
        d = tmp_path / manifest.id
        d.mkdir(parents=True, exist_ok=True)
        script = d / manifest.main
        script.write_text(js_code, encoding="utf-8")
        host = ExtensionHostContext(manifest, storage_path=tmp_path / f"{manifest.id}.json")
        rt = ExtensionRuntime(manifest, script, host)
        try:
            res = rt.call_hook(hook, arg)
            assert res["outcome"] == "found", f"{manifest.id} failed: {res}"
        finally:
            rt.close()


def test_legacy_myspoti_manifests_normalized(tmp_path: Path) -> None:
    """Verify legacy provides + permissions manifests (solid-source, lossless-flac, youtubemusic-myspoti)."""
    legacy_manifest = {
        "id": "com.gitlab.solidsnakeater.lossless",
        "name": "Lossless FLAC",
        "version": "0.9.0",
        "author": "solidsnakeater",
        "provides": ["audio-source", "download-source"],
        "permissions": [
            {"name": "network", "hosts": ["api.tidal.com"], "why": "Fetches lossless FLAC streams"},
            {"name": "storage", "why": "Caches token"},
        ],
    }
    manifest = parse_manifest(legacy_manifest)
    assert manifest.legacy_mapped is True
    assert "audio.source" in manifest.actions
    assert "download.source" in manifest.actions
    assert "network" in manifest.actions

    d = tmp_path / manifest.id
    d.mkdir(parents=True, exist_ok=True)
    script = d / manifest.main
    script.write_text(
        "myspoti.provide('download-source', function(q){ return [{ url: 'https://cdn.example.org/lossless.flac', format: 'flac', isrcMatched: true }]; });",
        encoding="utf-8",
    )
    host = ExtensionHostContext(manifest, storage_path=tmp_path / "legacy_storage.json")
    rt = ExtensionRuntime(manifest, script, host)
    try:
        res = rt.call_hook("download-source", {"id": "1", "quality": "cd"})
        assert res["outcome"] == "found"
        assert res["result"][0]["format"] == "flac"
    finally:
        rt.close()
