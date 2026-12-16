"""Cross-platform collaborative Group Sessions engine with ISRC matching & priority boost."""

from __future__ import annotations

import json
import logging
import time
import uuid
from dataclasses import dataclass, field
from typing import Any

from app.auth import AuthManager
from app.cache import canonical_track_key
from app.db import DatabaseManager

logger = logging.getLogger("media_hub.group_sessions")


@dataclass
class SessionTrack:
    item_id: str
    canonical_key: str
    title: str
    artist: str
    duration_s: float
    isrc: str = ""
    artwork: str = ""
    provider: str = ""
    uri: str = ""
    pinned: bool = False
    requesters: list[str] = field(default_factory=list)
    requester_names: list[str] = field(default_factory=list)
    added_at: float = field(default_factory=time.time)

    def priority_score(self, active_participants: int) -> float:
        if self.pinned:
            return 1000.0
        denom = max(1, active_participants)
        return (len(set(self.requesters)) / denom) * 100.0

    def to_dict(self, active_participants: int = 1) -> dict[str, Any]:
        return {
            "item_id": self.item_id,
            "canonical_key": self.canonical_key,
            "title": self.title,
            "artist": self.artist,
            "duration_s": self.duration_s,
            "isrc": self.isrc,
            "artwork": self.artwork,
            "provider": self.provider,
            "uri": self.uri,
            "pinned": self.pinned,
            "requesters": list(self.requesters),
            "requester_names": list(self.requester_names),
            "priority_score": round(self.priority_score(active_participants), 2),
            "added_at": self.added_at,
        }


@dataclass
class GroupSession:
    token: str
    host_user_id: str
    host_display_name: str
    host_avatar_url: str
    title: str
    configured_providers: list[str]
    deduplication_enabled: bool = True
    participants: dict[str, str] = field(default_factory=dict)  # participant_id -> display_name
    provider_playlists: dict[str, dict[str, str]] = field(default_factory=dict)  # provider -> {id, invite_url}
    last_synced_order: dict[str, list[str]] = field(default_factory=dict)
    queue: list[SessionTrack] = field(default_factory=list)
    now_playing_item_id: str | None = None
    created_at: float = field(default_factory=time.time)
    last_activity_at: float = field(default_factory=time.time)

    def active_participant_count(self) -> int:
        return max(1, len(self.participants))

    def to_dict(self) -> dict[str, Any]:
        ap = self.active_participant_count()
        return {
            "token": self.token,
            "host_user_id": self.host_user_id,
            "host_display_name": self.host_display_name,
            "host_avatar_url": self.host_avatar_url,
            "title": self.title,
            "configured_providers": self.configured_providers,
            "deduplication_enabled": self.deduplication_enabled,
            "active_participants": ap,
            "participants": self.participants,
            "provider_playlists": self.provider_playlists,
            "now_playing_item_id": self.now_playing_item_id,
            "queue": [t.to_dict(ap) for t in self.queue],
            "created_at": self.created_at,
            "last_activity_at": self.last_activity_at,
        }


class GroupSessionManager:
    """Manages collaborative playlists, deduplication, reorder sync, and adaptive cadence."""

    def __init__(
        self,
        db: DatabaseManager,
        auth: AuthManager,
        *,
        default_dedup: bool = True,
        inactivity_cleanup_days: int = 7,
    ) -> None:
        self.db = db
        self.auth = auth
        self.default_dedup = default_dedup
        self.inactivity_cleanup_days = inactivity_cleanup_days
        self.sessions: dict[str, GroupSession] = {}

    async def load_from_db(self) -> None:
        rows = await self.db.fetch_all("SELECT * FROM group_sessions")
        for row in rows:
            try:
                raw = json.loads(row.get("state_json") or "{}")
                queue = [
                    SessionTrack(
                        item_id=str(t["item_id"]),
                        canonical_key=str(t["canonical_key"]),
                        title=str(t["title"]),
                        artist=str(t["artist"]),
                        duration_s=float(t.get("duration_s") or 0),
                        isrc=str(t.get("isrc") or ""),
                        artwork=str(t.get("artwork") or ""),
                        provider=str(t.get("provider") or ""),
                        uri=str(t.get("uri") or ""),
                        pinned=bool(t.get("pinned", False)),
                        requesters=list(t.get("requesters") or []),
                        requester_names=list(t.get("requester_names") or []),
                        added_at=float(t.get("added_at") or time.time()),
                    )
                    for t in raw.get("queue") or []
                ]
                sess = GroupSession(
                    token=str(row["token"]),
                    host_user_id=str(row["host_user_id"]),
                    host_display_name=str(raw.get("host_display_name") or "Host"),
                    host_avatar_url=str(raw.get("host_avatar_url") or ""),
                    title=str(row.get("title") or "Group Session"),
                    configured_providers=list(raw.get("configured_providers") or []),
                    deduplication_enabled=bool(row.get("deduplication_enabled", 1)),
                    participants=dict(raw.get("participants") or {}),
                    provider_playlists=dict(raw.get("provider_playlists") or {}),
                    last_synced_order=dict(raw.get("last_synced_order") or {}),
                    queue=queue,
                    now_playing_item_id=raw.get("now_playing_item_id"),
                    created_at=float(row.get("created_at") or time.time()),
                    last_activity_at=float(row.get("last_activity_at") or time.time()),
                )
                self.sessions[sess.token] = sess
            except (KeyError, ValueError, TypeError) as exc:
                logger.warning("Skipping corrupt group session row: %s", exc)

    async def _persist(self, sess: GroupSession) -> None:
        await self.db.upsert(
            "group_sessions",
            "token",
            {
                "token": sess.token,
                "host_user_id": sess.host_user_id,
                "title": sess.title,
                "deduplication_enabled": 1 if sess.deduplication_enabled else 0,
                "state_json": json.dumps(
                    {
                        "host_display_name": sess.host_display_name,
                        "host_avatar_url": sess.host_avatar_url,
                        "configured_providers": sess.configured_providers,
                        "participants": sess.participants,
                        "provider_playlists": sess.provider_playlists,
                        "last_synced_order": sess.last_synced_order,
                        "now_playing_item_id": sess.now_playing_item_id,
                        "queue": [t.to_dict(sess.active_participant_count()) for t in sess.queue],
                    }
                ),
                "last_activity_at": sess.last_activity_at,
                "created_at": sess.created_at,
            },
        )

    async def create_session(
        self,
        *,
        host_user_id: str,
        host_display_name: str,
        host_avatar_url: str,
        configured_providers: list[str],
        title: str = "Collaborative Music Session",
    ) -> GroupSession:
        raw_id = uuid.uuid4().hex[:12]
        token = self.auth.sign_payload(
            {"kind": "group_session", "sid": raw_id, "host": host_user_id},
            ttl_seconds=self.inactivity_cleanup_days * 86400,
        )
        now = time.time()
        sess = GroupSession(
            token=token,
            host_user_id=host_user_id,
            host_display_name=host_display_name or "Host",
            host_avatar_url=host_avatar_url,
            title=title,
            configured_providers=configured_providers,
            deduplication_enabled=self.default_dedup,
            participants={host_user_id: host_display_name or "Host"},
            created_at=now,
            last_activity_at=now,
        )
        self.sessions[token] = sess
        await self._persist(sess)
        return sess

    def get_session(self, token: str) -> GroupSession | None:
        return self.sessions.get(token)

    def _resort_queue(self, sess: GroupSession) -> None:
        """Sort queued tracks by participant-scaled priority boost without disturbing now_playing."""
        playing = [t for t in sess.queue if t.item_id == sess.now_playing_item_id]
        rest = [t for t in sess.queue if t.item_id != sess.now_playing_item_id]
        ap = sess.active_participant_count()
        rest.sort(key=lambda t: (-t.priority_score(ap), t.added_at))
        sess.queue = playing + rest

    async def add_track(
        self,
        token: str,
        track: dict[str, Any],
        *,
        participant_id: str,
        participant_name: str = "Guest",
        provider: str = "universal",
        pinned: bool = False,
    ) -> tuple[GroupSession, SessionTrack, bool]:
        """Add or deduplicate+boost a track in the collaborative session queue."""
        sess = self.sessions[token]
        sess.last_activity_at = time.time()
        if participant_id:
            sess.participants[participant_id] = participant_name or participant_id

        title = str(track.get("title") or "Untitled")
        artist = str(track.get("artist") or "Unknown")
        duration_s = float(track.get("duration_s") or track.get("duration") or 0.0)
        isrc = str(track.get("isrc") or "")
        ckey = canonical_track_key(artist, title, duration_s, isrc)

        deduplicated = False
        chosen: SessionTrack | None = None
        if sess.deduplication_enabled:
            for existing in sess.queue:
                if existing.canonical_key == ckey:
                    if participant_id and participant_id not in existing.requesters:
                        existing.requesters.append(participant_id)
                        if participant_name and participant_name not in existing.requester_names:
                            existing.requester_names.append(participant_name)
                    if pinned:
                        existing.pinned = True
                    chosen = existing
                    deduplicated = True
                    break

        if chosen is None:
            chosen = SessionTrack(
                item_id=uuid.uuid4().hex[:10],
                canonical_key=ckey,
                title=title,
                artist=artist,
                duration_s=duration_s,
                isrc=isrc,
                artwork=str(track.get("artwork") or ""),
                provider=provider,
                uri=str(track.get("uri") or track.get("url") or ""),
                pinned=pinned,
                requesters=[participant_id] if participant_id else [],
                requester_names=[participant_name] if participant_name else [],
            )
            sess.queue.append(chosen)

        self._resort_queue(sess)
        await self._persist(sess)
        return sess, chosen, deduplicated

    async def set_deduplication(self, token: str, enabled: bool) -> GroupSession:
        sess = self.sessions[token]
        sess.deduplication_enabled = enabled
        sess.last_activity_at = time.time()
        await self._persist(sess)
        return sess

    async def apply_manual_reorder(
        self,
        token: str,
        provider: str,
        external_item_ids: list[str],
    ) -> bool:
        """Apply manual playlist reorder only when it differs from last_synced_order."""
        sess = self.sessions[token]
        last = sess.last_synced_order.get(provider)
        if last == external_item_ids:
            return False
        by_id = {t.item_id: t for t in sess.queue}
        reordered = [by_id[eid] for eid in external_item_ids if eid in by_id]
        for t in sess.queue:
            if t.item_id not in external_item_ids:
                reordered.append(t)
        sess.queue = reordered
        sess.last_synced_order[provider] = [t.item_id for t in sess.queue]
        sess.last_activity_at = time.time()
        await self._persist(sess)
        return True

    async def mark_track_finished(self, token: str, item_id: str) -> GroupSession | None:
        sess = self.sessions.get(token)
        if not sess:
            return None
        sess.queue = [t for t in sess.queue if t.item_id != item_id]
        if sess.now_playing_item_id == item_id:
            sess.now_playing_item_id = sess.queue[0].item_id if sess.queue else None
        for prov in list(sess.last_synced_order.keys()):
            sess.last_synced_order[prov] = [t.item_id for t in sess.queue]
        sess.last_activity_at = time.time()
        await self._persist(sess)
        return sess

    async def unlink_provider_playlist(self, token: str, provider: str) -> bool:
        """Clean up provider playlist or whole session if deleted/unlinked externally."""
        sess = self.sessions.get(token)
        if not sess:
            return False
        sess.provider_playlists.pop(provider, None)
        sess.last_synced_order.pop(provider, None)
        if not sess.provider_playlists:
            await self.delete_session(token)
            return True
        await self._persist(sess)
        return False

    async def delete_session(self, token: str) -> None:
        self.sessions.pop(token, None)
        await self.db.execute("DELETE FROM group_sessions WHERE token = ?", (token,))

    async def cleanup_inactive_sessions(self) -> int:
        cutoff = time.time() - (self.inactivity_cleanup_days * 86400)
        stale = [tok for tok, s in self.sessions.items() if s.last_activity_at < cutoff]
        for tok in stale:
            await self.delete_session(tok)
        return len(stale)

    def sync_interval_seconds(self) -> float:
        """Adaptive cadence: 7s when sessions are active, 720s (12m) when idle."""
        return 7.0 if self.sessions else 720.0
