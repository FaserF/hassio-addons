"""Hybrid Spotify + YouTube Music catalog deduplication and M3U playlist transfer (WS3)."""

from __future__ import annotations

import re
from typing import Any


def _norm(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (value or "").lower()).strip()


def deduplicate_catalog_tracks(tracks: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Deduplicate catalog items by ISRC first, falling back to normalized title + artist."""
    seen_isrc: set[str] = set()
    seen_fuzzy: set[tuple[str, str]] = set()
    result: list[dict[str, Any]] = []
    for item in tracks:
        isrc = str(item.get("isrc") or "").strip().upper()
        if isrc:
            if isrc in seen_isrc:
                continue
            seen_isrc.add(isrc)
        title = _norm(str(item.get("title") or item.get("name") or ""))
        artist = _norm(str(item.get("artist") or ""))
        fuzzy_key = (title, artist)
        if title and fuzzy_key in seen_fuzzy:
            continue
        if title:
            seen_fuzzy.add(fuzzy_key)
        result.append(item)
    return result


def export_m3u_playlist(name: str, tracks: list[dict[str, Any]]) -> str:
    """Serialize tracks into an extended M3U8 playlist string."""
    lines = ["#EXTM3U", f"#PLAYLIST:{name.strip() or 'Media Hub Playlist'}"]
    for trk in tracks:
        dur = int(trk.get("duration_sec") or -1)
        artist = str(trk.get("artist") or "Unknown Artist")
        title = str(trk.get("title") or trk.get("name") or "Untitled")
        url = str(trk.get("url") or trk.get("uri") or trk.get("id") or "")
        lines.append(f"#EXTINF:{dur},{artist} - {title}")
        if url:
            lines.append(url)
    return "\n".join(lines) + "\n"
