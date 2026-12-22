"""Unified scrobbling payload builder for Last.fm, ListenBrainz, Maloja, and HA (WS4)."""

from __future__ import annotations

import time
from dataclasses import dataclass
from typing import Any

SCROBBLE_TARGETS = ("lastfm", "listenbrainz", "maloja", "home_assistant")


@dataclass(slots=True)
class ScrobbleTrack:
    title: str
    artist: str
    album: str = ""
    duration_sec: int = 0
    started_at: int = 0


def should_scrobble(listened_sec: float, duration_sec: float) -> bool:
    """Standard scrobble threshold: >= 30s track played for >= 50% or >= 4 minutes."""
    if duration_sec < 30:
        return False
    return listened_sec >= min(240.0, duration_sec * 0.5)


def build_listenbrainz_payload(track: ScrobbleTrack) -> dict[str, Any]:
    ts = track.started_at or int(time.time())
    return {
        "listen_type": "single",
        "payload": [
            {
                "listened_at": ts,
                "track_metadata": {
                    "artist_name": track.artist,
                    "track_name": track.title,
                    "release_name": track.album,
                    "additional_info": {"duration": track.duration_sec} if track.duration_sec > 0 else {},
                },
            }
        ],
    }


def build_maloja_payload(track: ScrobbleTrack, api_key: str) -> dict[str, Any]:
    return {
        "key": api_key,
        "artist": track.artist,
        "title": track.title,
        "album": track.album,
        "time": track.started_at or int(time.time()),
        "duration": track.duration_sec,
    }
