"""Deterministic offline mood shelves and track normalization for AI music engine."""

from __future__ import annotations

import hashlib
from datetime import datetime
from typing import Any
from urllib.parse import quote_plus

SHELF_META: tuple[tuple[str, str, str], ...] = (
    ("morning_focus", "Morning Focus", "Focus"),
    ("afternoon_flow", "Afternoon Flow", "Flow"),
    ("evening_chill", "Evening Chill", "Chill"),
    ("late_night_synth", "Late Night Synth", "Late Night"),
    ("spotify_discovery", "Spotify Discovery Mixes", "Discovery"),
)

_OFFLINE_SEED_TRACKS: tuple[tuple[str, str, str, str, str, str, str], ...] = (
    # (title, artist, album, mood, genre, bucket, reason)
    (
        "Dawn Arpeggio",
        "Nordic Pulse",
        "Clear Horizon",
        "morning_focus",
        "ambient",
        "taste_match",
        "Warm steady pulse tailored for morning focus",
    ),
    (
        "Paper Lanterns",
        "Koto Echo",
        "Quiet Desk",
        "morning_focus",
        "instrumental",
        "discovery",
        "Fresh instrumental discovery for deep work",
    ),
    (
        "Glass Coffee",
        "Bremen Lo-Fi",
        "Early Train",
        "morning_focus",
        "lofi",
        "taste_match",
        "Relaxed tempo matching your usual morning rhythm",
    ),
    (
        "Sunlit Code",
        "Vera & Co",
        "Minimal Days",
        "morning_focus",
        "electronic",
        "discovery",
        "Crisp minimal textures from an emerging duo",
    ),
    (
        "Midday Stride",
        "Canal District",
        "Transit Lines",
        "afternoon_flow",
        "indie",
        "taste_match",
        "Upbeat groove aligned with afternoon listening",
    ),
    (
        "Velvet Groove",
        "Solaris Trio",
        "Open Air",
        "afternoon_flow",
        "funk",
        "discovery",
        "New groove-forward recommendation for momentum",
    ),
    (
        "Amber Signals",
        "Hafen Studio",
        "Day Shift",
        "afternoon_flow",
        "house",
        "taste_match",
        "Clean melodic momentum for sustained flow",
    ),
    (
        "Coastline Drive",
        "Maren Sol",
        "Blue Hour",
        "afternoon_flow",
        "synthpop",
        "discovery",
        "Bright discovery pick expanding your daytime mix",
    ),
    (
        "Warm Vinyl",
        "Linden Lane",
        "Golden Dusk",
        "evening_chill",
        "jazz",
        "taste_match",
        "Familiar mellow warmth to wind down the evening",
    ),
    (
        "Soft Rain on Cedar",
        "Taro Matsui",
        "Tea House",
        "evening_chill",
        "ambient",
        "discovery",
        "New acoustic discovery for calm evenings",
    ),
    (
        "Terrace Breeze",
        "Calypso Slow",
        "Sunset Sets",
        "evening_chill",
        "downtempo",
        "taste_match",
        "Smooth downtempo match for relaxed playback",
    ),
    (
        "Still Water",
        "Clara Lind",
        "Harbor Lights",
        "evening_chill",
        "acoustic",
        "discovery",
        "Subtle vocal discovery suited for low volume",
    ),
    (
        "Neon Overpass",
        "Circuit 84",
        "Night Express",
        "late_night_synth",
        "synthwave",
        "taste_match",
        "Classic analog synth energy for late nights",
    ),
    (
        "Orbiting Echo",
        "Kassetten",
        "Midnight Tape",
        "late_night_synth",
        "retrowave",
        "discovery",
        "Underground synth discovery with deep bass",
    ),
    (
        "Cobalt Rain",
        "Mono Skyline",
        "After Hours",
        "late_night_synth",
        "electronic",
        "taste_match",
        "Hypnotic late-night groove matching your taste",
    ),
    (
        "Starlight Relay",
        "Vega Module",
        "Signal Lost",
        "late_night_synth",
        "dreamwave",
        "discovery",
        "Atmospheric fresh pick for midnight sessions",
    ),
    (
        "Daily Spark",
        "Alba & Waves",
        "Horizon Mix",
        "spotify_discovery",
        "indie",
        "discovery",
        "Spotify-style fresh discovery across new releases",
    ),
    (
        "Crossroads",
        "Rhein Collective",
        "City Lights",
        "spotify_discovery",
        "soul",
        "taste_match",
        "Taste-matched favorite inspired by saved libraries",
    ),
    (
        "Prism Drift",
        "Echo Harbor",
        "Spectrum",
        "spotify_discovery",
        "chillwave",
        "discovery",
        "High-novelty pick blended into your weekly mix",
    ),
    (
        "Magnetic",
        "Soraia",
        "Frequency",
        "spotify_discovery",
        "pop",
        "taste_match",
        "Reliable crossover hit with familiar energy",
    ),
)

_MOOD_ALIASES: dict[str, str] = {
    "morning": "morning_focus",
    "focus": "morning_focus",
    "afternoon": "afternoon_flow",
    "flow": "afternoon_flow",
    "evening": "evening_chill",
    "chill": "evening_chill",
    "night": "late_night_synth",
    "late_night": "late_night_synth",
    "synth": "late_night_synth",
    "discovery": "spotify_discovery",
    "spotify": "spotify_discovery",
}


def detect_time_of_day_mood(hour: int | None = None) -> tuple[str, str, str]:
    """Return (shelf_id, shelf_title, badge) for the given 24h hour."""
    h = datetime.now().hour if hour is None else hour % 24
    if 5 <= h < 12:
        return SHELF_META[0]
    if 12 <= h < 17:
        return SHELF_META[1]
    if 17 <= h < 22:
        return SHELF_META[2]
    return SHELF_META[3]


def normalize_mood_id(mood: str) -> str:
    raw = str(mood or "").strip().lower().replace("-", "_").replace(" ", "_")
    return _MOOD_ALIASES.get(raw, raw) if raw else ""


def _track_id(title: str, artist: str) -> str:
    digest = hashlib.sha1(f"{artist.lower()}::{title.lower()}".encode(), usedforsecurity=False).hexdigest()[:10]
    return f"ai_{digest}"


def normalize_track(
    raw: dict[str, Any],
    *,
    default_mood: str,
    default_source: str,
    default_bucket: str,
) -> dict[str, Any] | None:
    """Normalize a raw AI or offline track dict into the Launcher/Media Hub contract."""
    title = str(raw.get("title") or "").strip()
    artist = str(raw.get("artist") or "").strip()
    if not title or not artist:
        return None
    query = str(raw.get("spotify_query") or f"{artist} {title}").strip()
    spotify_uri = str(raw.get("spotify_uri") or "").strip()
    if not spotify_uri.startswith("spotify:"):
        spotify_uri = f"spotify:search:{quote_plus(query)}"
    bucket = str(raw.get("bucket") or default_bucket).strip().lower()
    if bucket not in ("discovery", "taste_match"):
        bucket = default_bucket
    return {
        "id": str(raw.get("id") or _track_id(title, artist)),
        "title": title,
        "artist": artist,
        "album": str(raw.get("album") or "Curated Mix").strip(),
        "genre": str(raw.get("genre") or "").strip().lower(),
        "reason": str(raw.get("reason") or "Selected for your listening mood").strip(),
        "mood": normalize_mood_id(str(raw.get("mood") or default_mood)) or default_mood,
        "source": str(raw.get("source") or default_source).strip() or default_source,
        "bucket": bucket,
        "artwork_url": str(raw.get("artwork_url") or "").strip(),
        "spotify_uri": spotify_uri,
        "spotify_query": query,
        "stream_url": str(raw.get("stream_url") or "").strip(),
    }


def offline_candidates() -> list[dict[str, Any]]:
    """Return normalized deterministic offline seed tracks for mood shelves."""
    out: list[dict[str, Any]] = []
    for title, artist, album, mood, genre, bucket, reason in _OFFLINE_SEED_TRACKS:
        src = "spotify_discovery" if bucket == "discovery" else "taste_match"
        norm = normalize_track(
            {
                "title": title,
                "artist": artist,
                "album": album,
                "mood": mood,
                "genre": genre,
                "bucket": bucket,
                "reason": reason,
            },
            default_mood=mood,
            default_source=src,
            default_bucket=bucket,
        )
        if norm:
            out.append(norm)
    return out


def build_shelves(
    blended_items: list[dict[str, Any]],
    fallback_pool: list[dict[str, Any]],
    *,
    requested_mood: str,
    hour: int | None,
    ai_items: list[dict[str, Any]] | None = None,
) -> tuple[dict[str, Any] | None, list[dict[str, Any]]]:
    """Assemble hero track and time-of-day ordered mood shelves."""
    tod_id, _tod_title, _tod_badge = detect_time_of_day_mood(hour)
    focus_id = normalize_mood_id(requested_mood) or tod_id

    ordered_meta = sorted(SHELF_META, key=lambda m: 0 if m[0] == focus_id else 1)
    shelves: list[dict[str, Any]] = []
    if ai_items:
        shelves.append({"id": "ai_curated", "title": "AI Curated For You", "badge": "OmniRoute AI", "items": ai_items})

    combined = blended_items + fallback_pool
    for sid, title, badge in ordered_meta:
        seen_ids: set[str] = set()
        items: list[dict[str, Any]] = []
        for it in combined:
            if it["mood"] == sid and it["id"] not in seen_ids:
                seen_ids.add(it["id"])
                items.append(it)
        shelves.append({"id": sid, "title": title, "badge": badge, "items": items or list(blended_items[:4])})

    hero = shelves[0]["items"][0] if shelves and shelves[0]["items"] else None
    return hero, shelves


def extract_ai_tracks(parsed: dict[str, Any] | None, default_mood: str) -> list[dict[str, Any]]:
    """Extract and normalize AI-suggested tracks from a parsed JSON object."""
    if not parsed or not isinstance(parsed.get("items"), list):
        return []
    out: list[dict[str, Any]] = []
    for idx, raw in enumerate(parsed["items"]):
        if not isinstance(raw, dict):
            continue
        bucket = str(raw.get("bucket") or ("discovery" if idx % 5 in (1, 3) else "taste_match"))
        norm = normalize_track(
            raw, default_mood=default_mood, default_source=f"omniroute_{bucket}", default_bucket=bucket
        )
        if norm:
            out.append(norm)
    return out
