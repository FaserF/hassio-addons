"""Hybrid LAN (Chromecast/HA) and On-the-Go (HMAC-signed Cast Web SDK / AirPlay) controller."""

from __future__ import annotations

import logging
from typing import Any

from app.auth import AuthManager

logger = logging.getLogger("media_hub.cast")


class HybridCastManager:
    """Discovers LAN targets and mints short-lived HMAC-signed stream URLs for remote casting."""

    def __init__(self, auth: AuthManager, public_url: str = "") -> None:
        self.auth = auth
        self.public_url = public_url.rstrip("/")

    def create_signed_stream_url(
        self,
        *,
        user_id: str,
        track_url: str,
        base_url: str = "",
        ttl_seconds: int = 14400,
    ) -> dict[str, Any]:
        """Create a short-lived, single-session HMAC-signed audio stream URL."""
        token = self.auth.sign_payload(
            {
                "kind": "cast_stream",
                "user_id": user_id,
                "url": track_url,
            },
            ttl_seconds=ttl_seconds,
        )
        root = self.public_url or base_url.rstrip("/")
        stream_url = f"{root}/api/v1/cast/stream/{token}" if root else f"/api/v1/cast/stream/{token}"
        return {
            "token": token,
            "stream_url": stream_url,
            "expires_in_seconds": ttl_seconds,
            "airplay_compatible": True,
            "cast_web_sdk_compatible": True,
        }

    def verify_stream_token(self, token: str) -> dict[str, Any] | None:
        data = self.auth.verify_token(token)
        if not data or data.get("kind") != "cast_stream":
            return None
        return data
