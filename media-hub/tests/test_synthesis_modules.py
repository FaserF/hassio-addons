"""Unit tests for Yuma + Revera + Spotishit synthesis backend modules (WS2-WS5)."""

from __future__ import annotations

import time
from pathlib import Path

from app.catalog_hybrid import deduplicate_catalog_tracks, export_m3u_playlist
from app.lyrics_aggregator import LyricLine, LyricsBundle, LyricsOffsetStore, LyricSyllable, select_best_lyrics
from app.routes_ha_bridge import build_ha_bridge_snapshot
from app.scrobbler import ScrobbleTrack, build_listenbrainz_payload, should_scrobble
from app.source_waterfall import SourceCandidate, resolve_stream_waterfall
from app.sponsorblock import SponsorSegment, evaluate_sponsor_action
from app.together_rooms import TogetherRoomManager
from app.vault import ProviderVault, sanitize_backup_payload


def test_vault_encrypt_roundtrip_and_backup_sanitizer(tmp_path: Path) -> None:
    vault = ProviderVault(tmp_path / "vault.enc", b"test-secret-key-bytes")
    saved = vault.set_secret("spotify", "sp_dc=secret_value_12345")
    assert saved["configured"] is True
    assert "secret_value" not in saved["preview"]

    now = time.time()
    payload = {
        "vault": {
            "spotify": {"value": "sp_dc=valid", "expires_at": now + 3600},
            "lastfm": {"value": "expired_key", "expires_at": now - 10},
        },
        "cookies": [
            {"name": "SAPISID", "expires": now - 5},
            {"name": "PREF", "expires": now + 3600},
        ],
    }
    clean, removed = sanitize_backup_payload(payload, now=now)
    assert "lastfm" not in clean["vault"]
    assert "spotify" in clean["vault"]
    assert len(clean["cookies"]) == 1
    assert any("lastfm" in r for r in removed)


def test_stream_waterfall_prefers_highest_tier_lossless() -> None:
    candidates = [
        SourceCandidate(tier="ytm_fallback", provider="ytm", stream_url="https://ytm/1", bitrate_kbps=160),
        SourceCandidate(
            tier="lossless_relay",
            provider="monochrome",
            stream_url="https://relay/1",
            codec="flac",
            bitrate_kbps=1100,
            lossless=True,
        ),
    ]
    winner = resolve_stream_waterfall(candidates, prefer_lossless=True)
    assert winner is not None
    assert winner.tier == "lossless_relay"
    assert winner.lossless is True


def test_sponsorblock_nine_category_action() -> None:
    segs = [SponsorSegment(category="sponsor", start_sec=10.0, end_sec=30.0)]
    hit = evaluate_sponsor_action(segs, 15.0)
    assert hit is not None
    assert hit["action"] == "auto_skip"
    assert hit["skip_to_sec"] == 30.0
    assert evaluate_sponsor_action(segs, 5.0) is None


def test_catalog_dedup_and_m3u_export() -> None:
    tracks = [
        {"title": "Midnight", "artist": "Artist A", "isrc": "US123", "duration_sec": 200, "url": "https://a/1"},
        {"title": "Midnight (Copy)", "artist": "Artist A", "isrc": "US123", "duration_sec": 200},
        {"title": "Midnight", "artist": "artist a!", "duration_sec": 200},
    ]
    deduped = deduplicate_catalog_tracks(tracks)
    assert len(deduped) == 1
    m3u = export_m3u_playlist("Test Mix", deduped)
    assert "#EXTM3U" in m3u
    assert "https://a/1" in m3u


def test_lyrics_selection_and_offset_store() -> None:
    plain = LyricsBundle(track_id="t1", provider="lrclib", lines=[LyricLine(0, 2000, "Hello")])
    rich = LyricsBundle(
        track_id="t1",
        provider="ttml",
        lines=[
            LyricLine(
                0,
                2000,
                "こんにちは",
                romanization="Konnichiwa",
                translation="Hello",
                syllables=[LyricSyllable("こん", 0, 500)],
            )
        ],
    )
    best = select_best_lyrics([plain, rich], offset_ms=-120)
    assert best is not None
    assert best.provider == "ttml"
    assert best.offset_ms == -120
    store = LyricsOffsetStore()
    assert store.set_offset("t1", 250) == 250
    assert store.get_offset("t1") == 250


def test_together_rooms_and_ha_bridge_snapshot() -> None:
    mgr = TogetherRoomManager()
    room = mgr.create_room("u1", name="Friday Jam")
    assert mgr.join_room(room.room_id, "u2") is not None
    synced = mgr.sync_state(room.room_id, track_id="trk-1", position_sec=42.5, playing=True)
    assert synced is not None
    assert synced["participant_count"] == 2
    assert mgr.add_reaction(room.room_id, "u2", "🔥") is not None

    class DummyState:
        together_rooms = mgr
        active_palette_hex = "#10b981"
        active_rgb_color = (16, 185, 129)
        automix_mode = "smart_dj_bass_swap"
        dsp_preset = "studio_reference"
        crossfade_duration = 8.0
        prefer_lossless = True
        sponsorblock_enabled = True
        allow_guest_mode = True
        tv_oled_blackout = False

    snap = build_ha_bridge_snapshot(DummyState())
    assert snap["active_listeners"] == 2
    assert snap["palette_hex"] == "#10b981"
    assert snap["rgb_color"] == [16, 185, 129]


def test_scrobbler_threshold_and_payload() -> None:
    assert should_scrobble(95, 180) is True
    assert should_scrobble(10, 180) is False
    payload = build_listenbrainz_payload(ScrobbleTrack(title="Song", artist="Band", duration_sec=200))
    assert payload["listen_type"] == "single"
    assert payload["payload"][0]["track_metadata"]["track_name"] == "Song"
