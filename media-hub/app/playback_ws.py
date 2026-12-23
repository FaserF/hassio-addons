"""Real-time playback WebSocket hub (/api/ws/playback) reusing state.ws_bus."""

from __future__ import annotations

import asyncio
import logging
import os
import time
from typing import Any

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from .auth import SESSION_COOKIE_NAME, AuthPrincipal

_LOGGER = logging.getLogger("media_hub.playback_ws")


class PlaybackRealtimeHub:
    """Tracks active WebSocket clients, monotonic revision counter, and reported playback devices."""

    def __init__(self, state: Any) -> None:
        self.state = state
        self._clients: set[WebSocket] = set()
        self._devices: dict[str, dict[str, Any]] = {}
        self._rev: int = 0

    def next_rev(self) -> int:
        self._rev += 1
        return self._rev

    def snapshot(self) -> dict[str, Any]:
        base = dict(self.state.playback_state())
        now_ms = int(time.time() * 1000)
        # Drop devices silent for > 5 minutes
        stale = [k for k, v in self._devices.items() if now_ms - int(v.get("last_seen_ms") or 0) > 300_000]
        for k in stale:
            self._devices.pop(k, None)
        base["devices"] = list(self._devices.values())
        active = max(self._devices.values(), key=lambda d: int(d.get("last_seen_ms") or 0), default=None)
        base["active_device_id"] = active["device_id"] if active else None
        base["rev"] = self._rev
        return base

    def record_device_report(self, msg: dict[str, Any]) -> dict[str, Any] | None:
        device_id = str(msg.get("device_id") or "").strip()
        if not device_id:
            return None
        entry = {
            "device_id": device_id,
            "device_name": str(msg.get("device_name") or device_id),
            "position_ms": int(msg.get("position_ms") or 0),
            "is_playing": bool(msg.get("is_playing", False)),
            "track": msg.get("track") if isinstance(msg.get("track"), dict) else None,
            "last_seen_ms": int(time.time() * 1000),
        }
        self._devices[device_id] = entry
        return entry

    async def broadcast_state(self, state_override: dict[str, Any] | None = None) -> None:
        rev = self.next_rev()
        payload = {
            "type": "state",
            "rev": rev,
            "state": state_override if state_override is not None else self.snapshot(),
        }
        payload["state"]["rev"] = rev
        dead: list[WebSocket] = []
        for ws in list(self._clients):
            try:
                await ws.send_json(payload)
            except Exception:  # noqa: BLE001
                dead.append(ws)
        for ws in dead:
            self._clients.discard(ws)

    def resolve_ws_principal(self, websocket: WebSocket) -> AuthPrincipal | None:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        auth_hdr = websocket.headers.get("authorization", "")
        query_tok = websocket.query_params.get("token", "")
        cookie_tok = websocket.cookies.get(SESSION_COOKIE_NAME, "")
        client_host = websocket.client.host if websocket.client else ""

        if websocket.headers.get("x-ingress-path") and client_host in ("127.0.0.1", "::1", "172.30.32.2"):
            return AuthPrincipal(user_id="owner", role="owner", display_name="Home Assistant", via_ingress=True)
        if sup_tok and auth_hdr == f"Bearer {sup_tok}":
            return AuthPrincipal(user_id="owner", role="owner", display_name="Supervisor", via_ingress=True)

        token = ""
        if auth_hdr.startswith("Bearer "):
            token = auth_hdr[7:].strip()
        elif query_tok:
            token = query_tok.strip()
        elif cookie_tok:
            token = cookie_tok.strip()

        if token:
            data = self.state.auth.verify_token(token)
            if data:
                return AuthPrincipal(
                    user_id=str(data.get("user_id") or "user"),
                    role=str(data.get("role") or "user"),
                    provider=str(data.get("provider") or ""),
                    account_handle=str(data.get("account_handle") or ""),
                    display_name=str(data.get("display_name") or ""),
                )

        if (
            not websocket.headers.get("x-forwarded-host")
            and not websocket.headers.get("cf-ray")
            and client_host in ("127.0.0.1", "::1", "testclient")
        ):
            return AuthPrincipal(user_id="owner", role="owner", display_name="Local Owner", via_ingress=True)
        return None


def build_playback_ws_router(state: Any) -> APIRouter:
    router = APIRouter()
    if not hasattr(state, "playback_hub"):
        state.playback_hub = PlaybackRealtimeHub(state)
    hub: PlaybackRealtimeHub = state.playback_hub

    @router.websocket("/api/ws/playback")
    async def playback_ws(websocket: WebSocket) -> None:
        principal = hub.resolve_ws_principal(websocket)
        if principal is None:
            await websocket.close(code=4401)
            return
        await websocket.accept()
        hub._clients.add(websocket)
        snap = hub.snapshot()
        await websocket.send_json({"type": "snapshot", "rev": snap["rev"], "state": snap})

        async def _heartbeat() -> None:
            try:
                while True:
                    await asyncio.sleep(20)
                    await websocket.send_json({"type": "ping"})
            except Exception:  # noqa: BLE001
                return

        hb_task = asyncio.create_task(_heartbeat())
        try:
            while True:
                msg = await websocket.receive_json()
                if not isinstance(msg, dict):
                    continue
                mtype = str(msg.get("type") or "")
                if mtype == "pong":
                    continue
                if mtype == "report":
                    hub.record_device_report(msg)
                    await hub.broadcast_state()
                elif mtype == "command":
                    req_id = str(msg.get("request_id") or "")
                    cmd = {k: v for k, v in msg.items() if k not in ("type", "request_id")}
                    try:
                        if principal.role == "guest":
                            await websocket.send_json(
                                {
                                    "type": "ack",
                                    "request_id": req_id,
                                    "ok": False,
                                    "error": "Guest accounts cannot control shared playback",
                                }
                            )
                            continue
                        await state.dispatch_playback_command(cmd)
                        await websocket.send_json({"type": "ack", "request_id": req_id, "ok": True})
                    except Exception as exc:  # noqa: BLE001
                        _LOGGER.warning("WS playback command error: %s", exc)
                        await websocket.send_json({"type": "ack", "request_id": req_id, "ok": False, "error": str(exc)})
        except (WebSocketDisconnect, RuntimeError):
            pass
        finally:
            hb_task.cancel()
            hub._clients.discard(websocket)

    return router
