"""Async Home Assistant Supervisor API client for discovery, metadata, and notifications."""

from __future__ import annotations

import asyncio
import logging
import os
import socket
from typing import Any

import aiohttp

from .config import get_supervisor_token

_LOGGER = logging.getLogger("ha_addon_base.supervisor")


class SupervisorClient:
    """Async wrapper around the Home Assistant Supervisor HTTP API."""

    def __init__(self, base_url: str = "http://supervisor") -> None:
        self.base_url = base_url.rstrip("/")
        self.cached_info: dict[str, Any] = {}

    def _headers(self) -> dict[str, str]:
        token = get_supervisor_token()
        return {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        }

    async def fetch_self_info(self) -> dict[str, Any]:
        """Fetch /addons/self/info asynchronously from Supervisor."""
        if not get_supervisor_token():
            return {}
        try:
            async with (
                aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=4)) as session,
                session.get(f"{self.base_url}/addons/self/info", headers=self._headers()) as resp,
            ):
                if resp.status == 200:
                    payload = await resp.json()
                    data = payload.get("data")
                    if isinstance(data, dict):
                        self.cached_info = data
                        return data
        except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
            _LOGGER.debug("Could not fetch Supervisor self info: %s", exc)
        return {}

    def resolved_hostname(self, fallback: str = "") -> str:
        """Return Supervisor hostname or local container hostname."""
        host = str(self.cached_info.get("hostname") or "").strip()
        return host or socket.gethostname() or fallback

    def resolved_slug(self, fallback: str = "") -> str:
        """Return Supervisor add-on slug."""
        slug = str(self.cached_info.get("slug") or "").strip()
        return slug or os.getenv("APP_SLUG", fallback)

    def resolved_version(self, fallback: str = "0.1.0") -> str:
        """Return Supervisor add-on version."""
        ver = str(self.cached_info.get("version") or "").strip()
        return ver or os.getenv("APP_VERSION", fallback)

    async def register_discovery(
        self,
        service: str,
        config: dict[str, Any],
        *,
        attempts: int = 10,
        delay_seconds: float = 3.0,
    ) -> bool:
        """Register an add-on discovery service payload with Supervisor."""
        if not get_supervisor_token():
            _LOGGER.debug("No SUPERVISOR_TOKEN found; skipping Supervisor discovery for %s", service)
            return False

        if not self.cached_info:
            await self.fetch_self_info()

        payload = {"service": service, "config": config}
        for attempt in range(1, attempts + 1):
            try:
                async with (
                    aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=5)) as session,
                    session.post(
                        f"{self.base_url}/discovery",
                        json=payload,
                        headers=self._headers(),
                    ) as resp,
                ):
                    if resp.status in (200, 201):
                        _LOGGER.info(
                            "Registered Supervisor discovery service=%s (attempt %d)",
                            service,
                            attempt,
                        )
                        return True
                    body = await resp.text()
                    _LOGGER.warning(
                        "Supervisor discovery %s returned HTTP %d: %s",
                        service,
                        resp.status,
                        body[:200],
                    )
            except (aiohttp.ClientError, TimeoutError) as exc:
                _LOGGER.debug("Supervisor discovery attempt %d failed: %s", attempt, exc)
            if attempt < attempts:
                await asyncio.sleep(delay_seconds)
        return False

    async def send_notification(
        self,
        title: str,
        message: str,
        notification_id: str | None = None,
    ) -> bool:
        """Publish a persistent notification in Home Assistant Core via Supervisor."""
        if not get_supervisor_token():
            return False
        payload: dict[str, Any] = {"title": title, "message": message}
        if notification_id:
            payload["notification_id"] = notification_id
        try:
            async with (
                aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=5)) as session,
                session.post(
                    f"{self.base_url}/core/api/services/persistent_notification/create",
                    json=payload,
                    headers=self._headers(),
                ) as resp,
            ):
                return resp.status in (200, 201)
        except (aiohttp.ClientError, TimeoutError) as exc:
            _LOGGER.debug("Failed to send Supervisor notification: %s", exc)
            return False
