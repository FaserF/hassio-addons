"""Core REST, WebSocket, Pass QR, diagnostics, and noVNC Ingress proxy router for Revera Media Hub."""

from __future__ import annotations

import asyncio
import ipaddress
import logging
import os
from typing import Any
from urllib.parse import urlparse

import httpx
import websockets
from fastapi import APIRouter, Depends, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import Response

from .auth import AuthPrincipal, require_principal
from .playback_ws import build_playback_ws_router
from .routes_backups import build_backups_router
from .routes_cast import build_cast_router
from .routes_ecosystem import build_ecosystem_router
from .routes_extensions import build_extensions_router
from .routes_handoff import build_handoff_router
from .routes_library import build_library_router
from .routes_playback import build_playback_router
from .routes_settings import build_settings_router
from .routes_sync_outbox import build_sync_outbox_router
from .routes_synthesis import build_synthesis_router
from .store_models import build_custom_extension_ai_guide

_LOGGER = logging.getLogger("media_hub.routes")


def build_router(state: Any) -> APIRouter:
    """Create the aggregated Media Hub API router bound to shared application services."""
    router = APIRouter()

    def _get_user(request: Request) -> AuthPrincipal:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        return require_principal(state.auth.resolve_request(request, supervisor_token=sup_tok))

    def _get_admin(request: Request) -> AuthPrincipal:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        return require_principal(state.auth.resolve_request(request, supervisor_token=sup_tok), admin_only=True)

    user_auth = [Depends(_get_user)]
    admin_auth = [Depends(_get_admin)]

    router.include_router(build_playback_router(state, _get_user))
    router.include_router(build_playback_ws_router(state))
    router.include_router(build_library_router(state, _get_user, _get_admin))
    router.include_router(build_extensions_router(state, _get_admin))
    router.include_router(build_settings_router(state, _get_user, _get_admin))
    router.include_router(build_cast_router(state, _get_user))
    router.include_router(build_handoff_router(state, _get_user))
    router.include_router(build_ecosystem_router(state, _get_user))
    import os as _os
    from pathlib import Path

    router.include_router(build_backups_router(state, _get_user, Path(_os.getenv("DATA_DIR", "/data"))))
    router.include_router(build_synthesis_router(state, _get_user, _get_admin))
    router.include_router(build_sync_outbox_router(state, _get_user))

    @router.get("/api/v1/status", dependencies=user_auth)
    async def get_status(principal: AuthPrincipal = Depends(_get_user)) -> dict[str, Any]:
        payload = state.status_payload()
        payload["user"] = {
            "user_id": principal.user_id,
            "role": principal.role,
            "anonymous_only": principal.role == "guest",
        }
        return payload

    @router.get("/api/v1/guides/custom-extension", dependencies=admin_auth)
    async def get_custom_extension_guide() -> dict[str, Any]:
        return build_custom_extension_ai_guide()

    @router.get("/api/v1/pass/qr", dependencies=admin_auth)
    async def create_pass_qr(request: Request) -> dict[str, Any]:
        fwd_host = (request.headers.get("x-forwarded-host") or request.headers.get("host") or "").split(":")[0].strip()
        pub_host = urlparse(state.public_url).hostname or "" if state.public_url else ""
        host_override = pub_host or (
            fwd_host if fwd_host and not fwd_host.startswith(("127.", "172.30.", "localhost")) else None
        )
        sess = state.pass_receiver.create_session(host_override=host_override)
        return {
            "invite_uri": sess.invite_uri(),
            "qr_png_base64": sess.qr_png_base64(),
            "last_transfer": state.pass_receiver.last_transfer,
        }

    @router.post("/pass")
    async def receive_pass_payload(request: Request) -> Response:
        raw = await request.body()
        try:
            payload = state.pass_receiver.open_binary_frame(raw)
            await state.apply_pass_payload(payload)
            return Response(content="ok", status_code=200, media_type="text/plain")
        except Exception as exc:  # noqa: BLE001
            _LOGGER.warning("Rejected invalid /pass payload (%s)", type(exc).__name__)
            return Response(content="Invalid encrypted pass payload", status_code=400, media_type="text/plain")

    @router.get("/api/v1/debug/diagnostics", dependencies=admin_auth)
    async def debug_diagnostics() -> dict[str, Any]:
        exts = [
            {
                "id": e.manifest.id,
                "version": e.manifest.version,
                "enabled": e.enabled,
                "error_count": e.error_count,
                "last_error": e.last_error,
            }
            for e in state.extensions.extensions.values()
        ]
        return {
            "cdp_connected": state.cdp.connected,
            "novnc_enabled": state.novnc_enabled,
            "public_url": state.public_url,
            "db_backend": state.db.backend,
            "capabilities": state.extensions.private_capabilities_status(),
            "extensions": exts,
            "repos": list(state.extensions.repos),
            "active_group_sessions": len(state.group_sessions.sessions),
        }

    def _has_novnc_access(request: Request) -> bool:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        if principal and principal.is_admin:
            return True
        ticket = request.cookies.get("revera_login_ticket", "")
        data = state.auth.verify_token(ticket)
        return bool(data and data.get("purpose") == "provider_login")

    _novnc_client = httpx.AsyncClient(
        timeout=10.0,
        limits=httpx.Limits(max_connections=64, max_keepalive_connections=32),
    )

    @router.api_route("/novnc/{subpath:path}", methods=["GET", "HEAD"])
    async def proxy_novnc_http(subpath: str, request: Request) -> Response:
        if not _has_novnc_access(request):
            raise HTTPException(status_code=403, detail="Admin or active login session required")
        if not state.novnc_enabled:
            raise HTTPException(status_code=404, detail="noVNC disabled")
        target = f"http://127.0.0.1:6080/{subpath}"
        if request.url.query:
            target = f"{target}?{request.url.query}"
        resp = await _novnc_client.get(target)
        return Response(
            content=resp.content,
            status_code=resp.status_code,
            media_type=resp.headers.get("content-type", "application/octet-stream"),
        )

    @router.websocket("/novnc/websockify")
    async def proxy_novnc_ws(websocket: WebSocket) -> None:
        if not state.novnc_enabled:
            await websocket.close(code=1008)
            return
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        ticket = websocket.cookies.get("revera_login_ticket", "")
        ticket_data = state.auth.verify_token(ticket)
        allowed = bool(ticket_data and ticket_data.get("purpose") == "provider_login")
        if not allowed:
            client_host = websocket.client.host if websocket.client else ""
            try:
                is_local_ingress = ipaddress.ip_address(client_host).is_private
            except ValueError:
                is_local_ingress = False
            if websocket.headers.get("X-Ingress-Path") and is_local_ingress:
                allowed = True
            elif sup_tok and websocket.headers.get("Authorization") == f"Bearer {sup_tok}":
                allowed = True
            else:
                sess = websocket.cookies.get("revera_session", "")
                sess_data = state.auth.verify_token(sess)
                allowed = bool(sess_data and sess_data.get("role") == "owner")
        if not allowed:
            await websocket.close(code=1008)
            return

        await websocket.accept(subprotocol="binary")
        try:
            async with websockets.connect("ws://127.0.0.1:6080/websockify", subprotocols=["binary"]) as upstream:

                async def _c2u() -> None:
                    while True:
                        msg = await websocket.receive()
                        if msg["type"] == "websocket.disconnect":
                            break
                        if msg.get("bytes") is not None:
                            await upstream.send(msg["bytes"])
                        elif msg.get("text") is not None:
                            await upstream.send(msg["text"])

                async def _u2c() -> None:
                    async for data in upstream:
                        if isinstance(data, bytes):
                            await websocket.send_bytes(data)
                        else:
                            await websocket.send_text(data)

                await asyncio.gather(_c2u(), _u2c())
        except WebSocketDisconnect:
            return
        except Exception as exc:  # noqa: BLE001
            _LOGGER.debug("noVNC websockify proxy ended: %s", exc)

    return router
