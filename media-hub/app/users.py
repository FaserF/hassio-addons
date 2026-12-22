"""Per-user isolated playback, queue, and cast device state manager."""

from __future__ import annotations

import asyncio
import json
import time
from dataclasses import dataclass, field
from typing import Any

from app.db import DatabaseManager


@dataclass
class UserPlaybackState:
    user_id: str
    role: str = "user"  # owner | user | guest
    provider: str = ""
    account_handle: str = ""
    display_name: str = ""
    avatar_url: str = ""
    is_playing: bool = False
    position_s: float = 0.0
    volume: float = 0.8
    current_track: dict[str, Any] | None = None
    queue: list[dict[str, Any]] = field(default_factory=list)
    active_cast_target: str = "browser"
    cast_devices: list[dict[str, Any]] = field(default_factory=list)
    linked_providers: dict[str, dict[str, Any]] = field(default_factory=dict)
    updated_at: float = field(default_factory=time.time)

    def public_linked_providers(self) -> dict[str, dict[str, Any]]:
        """Return non-secret linked provider metadata (never exposes raw cookies)."""
        out: dict[str, dict[str, Any]] = {}
        for prov, entry in self.linked_providers.items():
            if not isinstance(entry, dict):
                continue
            out[prov] = {
                "connected": bool(entry.get("connected", True)),
                "id": str(entry.get("id") or ""),
                "display_name": str(entry.get("display_name") or ""),
                "account_handle": str(entry.get("account_handle") or ""),
                "avatar_url": str(entry.get("avatar_url") or ""),
                "linked_at": float(entry.get("linked_at") or 0.0),
            }
        return out

    def to_dict(self) -> dict[str, Any]:
        return {
            "user_id": self.user_id,
            "role": self.role,
            "provider": self.provider,
            "account_handle": self.account_handle,
            "display_name": self.display_name,
            "avatar_url": self.avatar_url,
            "is_playing": self.is_playing,
            "position_s": self.position_s,
            "volume": self.volume,
            "current_track": self.current_track,
            "queue": self.queue,
            "active_cast_target": self.active_cast_target,
            "cast_devices": self.cast_devices,
            "linked_providers": self.public_linked_providers(),
            "anonymous_only": self.role == "guest",
            "updated_at": self.updated_at,
        }


class UserStateManager:
    """Maintains strictly isolated per-user sessions, queues, and cast targets."""

    def __init__(self, db: DatabaseManager) -> None:
        self.db = db
        self._states: dict[str, UserPlaybackState] = {}
        self._lock = asyncio.Lock()

    async def get_state(
        self,
        user_id: str,
        *,
        role: str = "user",
        provider: str = "",
        account_handle: str = "",
        display_name: str = "",
        avatar_url: str = "",
    ) -> UserPlaybackState:
        async with self._lock:
            if user_id in self._states:
                st = self._states[user_id]
                if display_name:
                    st.display_name = display_name
                if avatar_url:
                    st.avatar_url = avatar_url
                return st

            row = await self.db.fetch_one("SELECT * FROM user_profiles WHERE user_id = ?", (user_id,))
            if row:
                try:
                    saved = json.loads(row.get("state_json") or "{}")
                except json.JSONDecodeError:
                    saved = {}
                st = UserPlaybackState(
                    user_id=user_id,
                    role=role,
                    provider=row.get("provider") or provider,
                    account_handle=row.get("account_handle") or account_handle,
                    display_name=row.get("display_name") or display_name or account_handle or user_id,
                    avatar_url=row.get("avatar_url") or avatar_url,
                    is_playing=bool(saved.get("is_playing", False)),
                    position_s=float(saved.get("position_s", 0.0)),
                    volume=float(saved.get("volume", 0.8)),
                    current_track=saved.get("current_track"),
                    queue=list(saved.get("queue") or []),
                    active_cast_target=str(saved.get("active_cast_target") or "browser"),
                    cast_devices=list(saved.get("cast_devices") or []),
                    linked_providers=dict(saved.get("linked_providers") or {}),
                )
            else:
                st = UserPlaybackState(
                    user_id=user_id,
                    role=role,
                    provider=provider,
                    account_handle=account_handle,
                    display_name=display_name or account_handle or user_id,
                    avatar_url=avatar_url,
                )
            self._states[user_id] = st
            return st

    async def persist_state(self, st: UserPlaybackState) -> None:
        st.updated_at = time.time()
        if st.role == "guest":
            return
        await self.db.upsert(
            "user_profiles",
            "user_id",
            {
                "user_id": st.user_id,
                "provider": st.provider or "local",
                "account_handle": st.account_handle or st.user_id,
                "display_name": st.display_name,
                "avatar_url": st.avatar_url,
                "state_json": json.dumps(
                    {
                        "is_playing": st.is_playing,
                        "position_s": st.position_s,
                        "volume": st.volume,
                        "current_track": st.current_track,
                        "queue": st.queue,
                        "active_cast_target": st.active_cast_target,
                        "cast_devices": st.cast_devices,
                        "linked_providers": st.linked_providers,
                    }
                ),
                "updated_at": st.updated_at,
            },
        )

    async def link_provider_account(
        self,
        user_id: str,
        provider: str,
        info: dict[str, Any],
        *,
        cookie_value: str = "",
        role: str = "owner",
    ) -> dict[str, Any]:
        """Persist a linked Spotify/YouTube Music account (and optional cookie) bound to SSO user_id."""
        st = await self.get_state(user_id, role=role)
        prev = st.linked_providers.get(provider) or {}
        entry: dict[str, Any] = {
            "connected": True,
            "id": str(info.get("id") or prev.get("id") or ""),
            "display_name": str(info.get("display_name") or prev.get("display_name") or provider),
            "account_handle": str(
                info.get("profile_url") or info.get("account_handle") or prev.get("account_handle") or ""
            ),
            "avatar_url": str(info.get("avatar_url") or prev.get("avatar_url") or ""),
            "linked_at": time.time(),
        }
        clean_cookie = cookie_value.strip() or str(prev.get("cookie_value") or "")
        if clean_cookie:
            entry["cookie_value"] = clean_cookie
        st.linked_providers[provider] = entry
        await self.persist_state(st)
        return st.public_linked_providers().get(provider, {})

    async def get_linked_provider_cookies(self, user_id: str) -> dict[str, str]:
        """Return stored provider cookies for internal CDP session restoration only."""
        st = await self.get_state(user_id, role="owner")
        out: dict[str, str] = {}
        for prov, entry in st.linked_providers.items():
            if isinstance(entry, dict) and entry.get("cookie_value"):
                out[prov] = str(entry["cookie_value"])
        return out
