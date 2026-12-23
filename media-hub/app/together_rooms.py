"""Self-hosted Together Mode synchronized listening rooms manager (WS4)."""

from __future__ import annotations

import secrets
import time
from dataclasses import dataclass, field
from typing import Any


@dataclass(slots=True)
class TogetherRoom:
    room_id: str
    host_user_id: str
    name: str
    queue_mode: str = "host_only"  # host_only | open_guest
    track_id: str = ""
    position_sec: float = 0.0
    playing: bool = False
    server_ts_ms: int = field(default_factory=lambda: int(time.time() * 1000))
    participants: set[str] = field(default_factory=set)
    reactions: list[dict[str, Any]] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "room_id": self.room_id,
            "host_user_id": self.host_user_id,
            "name": self.name,
            "queue_mode": self.queue_mode,
            "track_id": self.track_id,
            "position_sec": self.position_sec,
            "playing": self.playing,
            "server_ts_ms": self.server_ts_ms,
            "participants": sorted(self.participants),
            "participant_count": len(self.participants),
            "invite_code": self.room_id,
        }


class TogetherRoomManager:
    """Manages active Together Mode rooms, RTT clock sync payloads, and reactions."""

    def __init__(self) -> None:
        self._rooms: dict[str, TogetherRoom] = {}

    def create_room(
        self, host_user_id: str, name: str = "Listening Room", queue_mode: str = "open_guest"
    ) -> TogetherRoom:
        room_id = secrets.token_urlsafe(6).replace("-", "").replace("_", "")[:8].upper()
        while room_id in self._rooms:
            room_id = secrets.token_urlsafe(6).replace("-", "").replace("_", "")[:8].upper()
        room = TogetherRoom(
            room_id=room_id,
            host_user_id=host_user_id,
            name=name.strip() or "Listening Room",
            queue_mode=queue_mode if queue_mode in ("host_only", "open_guest") else "open_guest",
            participants={host_user_id},
        )
        self._rooms[room_id] = room
        return room

    def join_room(self, room_id: str, user_id: str) -> TogetherRoom | None:
        room = self._rooms.get(room_id.strip().upper())
        if not room:
            return None
        room.participants.add(user_id)
        return room

    def leave_room(self, room_id: str, user_id: str) -> None:
        room = self._rooms.get(room_id.strip().upper())
        if not room:
            return
        room.participants.discard(user_id)
        if not room.participants:
            self._rooms.pop(room.room_id, None)

    def sync_state(self, room_id: str, *, track_id: str, position_sec: float, playing: bool) -> dict[str, Any] | None:
        room = self._rooms.get(room_id.strip().upper())
        if not room:
            return None
        room.track_id = track_id
        room.position_sec = max(0.0, float(position_sec))
        room.playing = bool(playing)
        room.server_ts_ms = int(time.time() * 1000)
        return room.to_dict()

    def add_reaction(self, room_id: str, user_id: str, emoji: str) -> dict[str, Any] | None:
        room = self._rooms.get(room_id.strip().upper())
        if not room:
            return None
        event = {"user_id": user_id, "emoji": emoji[:8], "ts_ms": int(time.time() * 1000)}
        room.reactions.append(event)
        room.reactions = room.reactions[-30:]
        return event

    def list_rooms(self) -> list[dict[str, Any]]:
        return [r.to_dict() for r in self._rooms.values()]
