"""Smart media cache, play-history tracker, and next-up pre-cacher."""

from __future__ import annotations

import asyncio
import hashlib
import json
import logging
import re
import time
from typing import Any, Awaitable, Callable

from app.db import DatabaseManager

logger = logging.getLogger("media_hub.cache")

_NON_ALNUM_RE = re.compile(r"[^a-z0-9]+")


def normalize_text(value: str) -> str:
    """Normalize track/artist text for canonical matching."""
    return _NON_ALNUM_RE.sub(" ", (value or "").lower()).strip()


def canonical_track_key(
    artist: str,
    title: str,
    duration_s: float = 0.0,
    isrc: str = "",
) -> str:
    """Compute a cross-platform canonical key using ISRC or (artist, title, duration bucket)."""
    clean_isrc = (isrc or "").strip().upper()
    if clean_isrc:
        return f"isrc:{clean_isrc}"
    bucket = round(float(duration_s or 0.0) / 5.0) * 5
    raw = f"{normalize_text(artist)}|{normalize_text(title)}|{bucket}"
    digest = hashlib.sha256(raw.encode("utf-8")).hexdigest()[:24]
    return f"canon:{digest}"


class MediaCacheService:
    """Tracks best providers/quality, liked/frequent media, and pre-caches next-up streams."""

    def __init__(
        self,
        db: DatabaseManager,
        max_mb: int = 512,
        ttl_days: int = 30,
    ) -> None:
        self.db = db
        self.max_mb = max_mb
        self.ttl_days = ttl_days
        self._precache_tasks: dict[str, asyncio.Task[None]] = {}

    async def record_play(
        self,
        track: dict[str, Any],
        provider: str = "",
        quality: str = "",
        stream_url: str = "",
    ) -> str:
        """Record track play count and update best detected provider/quality."""
        now = time.time()
        title = str(track.get("title") or "Unknown")
        artist = str(track.get("artist") or "Unknown")
        duration_s = float(track.get("duration_s") or track.get("duration") or 0.0)
        isrc = str(track.get("isrc") or "")
        ckey = canonical_track_key(artist, title, duration_s, isrc)

        existing = await self.db.fetch_one(
            "SELECT * FROM track_stats WHERE canonical_key = ?", (ckey,)
        )
        play_count = int(existing.get("play_count", 0)) + 1 if existing else 1
        liked = int(existing.get("liked", 0)) if existing else 0
        best_provider = provider or (existing.get("best_provider", "") if existing else "")
        best_quality = quality or (existing.get("best_quality", "") if existing else "")
        best_url = stream_url or (existing.get("best_url", "") if existing else "")

        await self.db.upsert(
            "track_stats",
            "canonical_key",
            {
                "canonical_key": ckey,
                "isrc": isrc,
                "title": title,
                "artist": artist,
                "duration_s": duration_s,
                "best_provider": best_provider,
                "best_quality": best_quality,
                "best_url": best_url,
                "play_count": play_count,
                "liked": liked,
                "last_played_at": now,
                "updated_at": now,
            },
        )
        return ckey

    async def set_liked(self, track: dict[str, Any], liked: bool) -> str:
        now = time.time()
        title = str(track.get("title") or "Unknown")
        artist = str(track.get("artist") or "Unknown")
        duration_s = float(track.get("duration_s") or track.get("duration") or 0.0)
        isrc = str(track.get("isrc") or "")
        ckey = canonical_track_key(artist, title, duration_s, isrc)
        existing = await self.db.fetch_one(
            "SELECT * FROM track_stats WHERE canonical_key = ?", (ckey,)
        )
        await self.db.upsert(
            "track_stats",
            "canonical_key",
            {
                "canonical_key": ckey,
                "isrc": isrc,
                "title": title,
                "artist": artist,
                "duration_s": duration_s,
                "best_provider": existing.get("best_provider", "") if existing else "",
                "best_quality": existing.get("best_quality", "") if existing else "",
                "best_url": existing.get("best_url", "") if existing else "",
                "play_count": int(existing.get("play_count", 0)) if existing else 0,
                "liked": 1 if liked else 0,
                "last_played_at": float(existing.get("last_played_at", 0)) if existing else 0.0,
                "updated_at": now,
            },
        )
        return ckey

    async def get_liked_and_frequent(self, limit: int = 50) -> dict[str, list[dict[str, Any]]]:
        liked = await self.db.fetch_all(
            "SELECT * FROM track_stats WHERE liked = 1 ORDER BY updated_at DESC LIMIT ?",
            (limit,),
        )
        frequent = await self.db.fetch_all(
            "SELECT * FROM track_stats WHERE play_count > 0 ORDER BY play_count DESC, last_played_at DESC LIMIT ?",
            (limit,),
        )
        return {"liked": liked, "frequent": frequent}

    async def cache_stream(
        self,
        canonical_key: str,
        provider: str,
        quality: str,
        stream_url: str,
        headers: dict[str, str] | None = None,
        local_path: str = "",
        size_bytes: int = 0,
    ) -> None:
        now = time.time()
        expires_at = now + (self.ttl_days * 86400)
        cache_key = hashlib.sha256(f"{canonical_key}:{provider}:{quality}".encode()).hexdigest()[:24]
        await self.db.upsert(
            "stream_cache",
            "cache_key",
            {
                "cache_key": cache_key,
                "canonical_key": canonical_key,
                "provider": provider,
                "quality": quality,
                "stream_url": stream_url,
                "headers_json": json.dumps(headers or {}),
                "local_path": local_path,
                "size_bytes": size_bytes,
                "expires_at": expires_at,
                "last_accessed_at": now,
            },
        )
        await self.db.prune_expired_cache(self.max_mb)

    async def get_cached_stream(self, canonical_key: str) -> dict[str, Any] | None:
        now = time.time()
        row = await self.db.fetch_one(
            "SELECT * FROM stream_cache WHERE canonical_key = ? AND expires_at > ? ORDER BY last_accessed_at DESC LIMIT 1",
            (canonical_key, now),
        )
        if not row:
            return None
        await self.db.execute(
            "UPDATE stream_cache SET last_accessed_at = ? WHERE cache_key = ?",
            (now, row["cache_key"]),
        )
        try:
            row["headers"] = json.loads(row.get("headers_json") or "{}")
        except json.JSONDecodeError:
            row["headers"] = {}
        return row

    def schedule_precache(
        self,
        tracks: list[dict[str, Any]],
        resolver: Callable[[dict[str, Any]], Awaitable[dict[str, Any] | None]],
        max_ahead: int = 3,
    ) -> None:
        """Pre-cache the next N tracks in the queue in the background."""
        for track in tracks[:max_ahead]:
            ckey = canonical_track_key(
                str(track.get("artist") or ""),
                str(track.get("title") or ""),
                float(track.get("duration_s") or track.get("duration") or 0.0),
                str(track.get("isrc") or ""),
            )
            if ckey in self._precache_tasks and not self._precache_tasks[ckey].done():
                continue

            async def _worker(t: dict[str, Any] = track, k: str = ckey) -> None:
                try:
                    existing = await self.get_cached_stream(k)
                    if existing:
                        return
                    resolved = await resolver(t)
                    if resolved and resolved.get("url"):
                        await self.cache_stream(
                            canonical_key=k,
                            provider=str(resolved.get("provider") or "extension"),
                            quality=str(resolved.get("quality") or "auto"),
                            stream_url=str(resolved["url"]),
                            headers=resolved.get("headers") or {},
                        )
                except Exception as exc:  # noqa: BLE001
                    logger.debug("Pre-cache skipped for %s: %s", k, exc)

            self._precache_tasks[ckey] = asyncio.create_task(_worker())
