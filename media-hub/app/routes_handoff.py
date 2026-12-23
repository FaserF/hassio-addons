"""Phone <-> TV playback session handoff routes backed by PlaybackRealtimeHub and PassReceiver."""

from __future__ import annotations

import logging
from typing import Any
from urllib.parse import urlparse

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

from .auth import AuthPrincipal
from .playback_ws import PlaybackRealtimeHub
from .routes_auth_helpers import request_base_url

_LOGGER = logging.getLogger("media_hub.handoff")


class HandoffRequest(BaseModel):
    target_device: str = Field(default="tv", min_length=1, max_length=64)
    source_device: str = Field(default="", max_length=64)
    track: dict[str, Any] | None = None
    track_id: str = Field(default="", max_length=256)
    title: str = Field(default="", max_length=256)
    artist: str = Field(default="", max_length=256)
    artwork_url: str = Field(default="", max_length=1024)
    duration_ms: int | None = None
    position_ms: int | None = None
    is_playing: bool | None = None
    room_id: str = Field(default="", max_length=32)
    create_pass_qr: bool = False


def _resolve_track(req: HandoffRequest, snap: dict[str, Any]) -> dict[str, Any] | None:
    if req.track is not None:
        return req.track
    if req.track_id or req.title or req.artist or req.artwork_url or req.duration_ms is not None:
        return {
            "id": req.track_id.strip(),
            "title": req.title.strip(),
            "artist": req.artist.strip(),
            "artwork_url": req.artwork_url.strip(),
            "duration_ms": max(0, int(req.duration_ms or 0)),
        }
    snap_track = snap.get("track")
    return snap_track if isinstance(snap_track, dict) else None


def _ensure_hub(state: Any) -> PlaybackRealtimeHub:
    hub = getattr(state, "playback_hub", None)
    if hub is None:
        hub = PlaybackRealtimeHub(state)
        state.playback_hub = hub
    return hub


def _resolve_pass_host(state: Any, request: Request) -> str | None:
    base = request_base_url(state, request)
    host = (urlparse(base).hostname or "").strip()
    if not host or host.startswith(("127.", "172.30.")) or host == "localhost":
        return None
    return host


def build_handoff_router(state: Any, get_user: Any) -> APIRouter:
    """Create `/api/v1/handoff` routes for seamless Phone <-> TV playback transfer."""
    router = APIRouter(prefix="/api/v1/handoff", tags=["handoff"])
    user_auth = [Depends(get_user)]

    @router.post("", dependencies=user_auth)
    async def create_handoff(
        req: HandoffRequest,
        request: Request,
        principal: AuthPrincipal = Depends(get_user),
    ) -> dict[str, Any]:
        hub = _ensure_hub(state)
        target = req.target_device.strip().lower()
        if not target:
            raise HTTPException(status_code=400, detail="target_device must not be empty")

        snap = hub.snapshot()
        track = _resolve_track(req, snap)
        raw_pos = req.position_ms if req.position_ms is not None else int(snap.get("position_ms") or 0)
        position_ms = max(0, int(raw_pos))
        is_playing = bool(req.is_playing) if req.is_playing is not None else (snap.get("state") == "playing")

        pass_invite_uri = ""
        qr_png_base64 = ""
        pass_receiver = getattr(state, "pass_receiver", None)
        if req.create_pass_qr and pass_receiver is not None:
            try:
                sess = pass_receiver.create_session(host_override=_resolve_pass_host(state, request))
                pass_invite_uri = sess.invite_uri()
                qr_png_base64 = sess.qr_png_base64()
            except Exception as exc:  # noqa: BLE001
                _LOGGER.warning("Could not create Pass QR for handoff: %s", exc)

        entry = hub.record_handoff(
            target_device=target,
            source_device=req.source_device.strip() or str(snap.get("active_device_id") or ""),
            user_id=principal.user_id,
            track=track if isinstance(track, dict) else None,
            position_ms=position_ms,
            is_playing=is_playing,
            room_id=req.room_id.strip().upper(),
            pass_invite_uri=pass_invite_uri,
        )
        sent = await hub.broadcast_handoff(entry)
        resp: dict[str, Any] = {
            "ok": True,
            **entry,
            "ws_broadcast_clients": sent,
        }
        if qr_png_base64:
            resp["qr_png_base64"] = qr_png_base64
        return resp

    @router.get("", dependencies=user_auth)
    async def list_handoffs(target_device: str = "") -> dict[str, Any]:
        hub = _ensure_hub(state)
        pass_receiver = getattr(state, "pass_receiver", None)
        snap = hub.snapshot()
        return {
            "handoffs": hub.list_handoffs(target_device=target_device),
            "active_device_id": snap.get("active_device_id"),
            "last_pass_transfer": getattr(pass_receiver, "last_transfer", None),
        }

    @router.post("/{handoff_id}/claim", dependencies=user_auth)
    async def claim_handoff(handoff_id: str) -> dict[str, Any]:
        hub = _ensure_hub(state)
        entry = hub.claim_handoff(handoff_id)
        if entry is None:
            raise HTTPException(status_code=404, detail="Handoff session not found or expired")
        return {"ok": True, "handoff": entry}

    return router
