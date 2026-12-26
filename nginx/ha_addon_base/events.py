"""Async WebSocket event bus for FastAPI add-on backends."""

from __future__ import annotations

import asyncio
import logging
from typing import Any

from fastapi import WebSocket

_LOGGER = logging.getLogger("ha_addon_base.events")


class WebSocketBus:
    """Manages connected WebSocket clients and broadcasts structured JSON events."""

    def __init__(self) -> None:
        self._connections: set[WebSocket] = set()
        self._lock = asyncio.Lock()

    @property
    def client_count(self) -> int:
        return len(self._connections)

    async def connect(self, websocket: WebSocket) -> None:
        await websocket.accept()
        async with self._lock:
            self._connections.add(websocket)
        _LOGGER.debug("WebSocket client connected (total=%d)", len(self._connections))

    async def disconnect(self, websocket: WebSocket) -> None:
        async with self._lock:
            self._connections.discard(websocket)
        _LOGGER.debug("WebSocket client disconnected (total=%d)", len(self._connections))

    async def broadcast(self, event_type: str, data: dict[str, Any] | None = None) -> None:
        """Broadcast an event frame to all active WebSocket listeners."""
        async with self._lock:
            targets = list(self._connections)
        if not targets:
            return
        frame = {"type": event_type, "data": data or {}}
        stale: list[WebSocket] = []
        for ws in targets:
            try:
                await ws.send_json(frame)
            except Exception as exc:  # noqa: BLE001
                _LOGGER.debug("Removing closed WebSocket client: %s", exc)
                stale.append(ws)
        if stale:
            async with self._lock:
                for ws in stale:
                    self._connections.discard(ws)
