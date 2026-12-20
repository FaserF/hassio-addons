"""Playback control, stream resolution, Range-aware stream proxy, lyrics, and queue routes."""

from __future__ import annotations

import asyncio
import ipaddress
import logging
from typing import Any
from urllib.parse import urlparse

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from .audio_pipeline import MIME_TYPES
from .auth import AuthPrincipal

_LOGGER = logging.getLogger("media_hub.routes_playback")


class PlaybackCommand(BaseModel):
    action: str
    uri: str | None = None
    position_ms: int | None = None
    volume: float | None = None
    shuffle: bool | None = None
    repeat: str | None = None
    device_id: str | None = None


class DownloadTrackRequest(BaseModel):
    title: str
    artist: str
    album: str = ""
    duration_s: float = 0.0
    isrc: str = ""
    quality: str = "flac"


def _is_safe_public_url(raw_url: str) -> bool:
    parsed = urlparse(raw_url.strip())
    host = (parsed.hostname or "").lower()
    if parsed.scheme not in ("http", "https") or not host:
        return False
    if host in ("localhost", "localhost.localdomain") or host.endswith((".local", ".internal")):
        return False
    try:
        ip = ipaddress.ip_address(host.strip("[]"))
        return not (ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast)
    except ValueError:
        return True


async def _resolve_async_cache(state: Any, track: dict[str, Any]) -> dict[str, Any] | None:
    ans = await asyncio.to_thread(state.extensions.call_ordered, "audio-source", track)
    if ans and isinstance(ans.get("result"), dict):
        return {
            "provider": ans.get("extension_id"),
            "quality": ans["result"].get("quality") or "auto",
            "url": ans["result"].get("url"),
            "headers": ans["result"].get("headers") or {},
        }
    return None


def build_playback_router(state: Any, get_user: Any) -> APIRouter:
    router = APIRouter()
    user_auth = [Depends(get_user)]

    @router.get("/api/v1/playback/state", dependencies=user_auth)
    async def get_playback_state(principal: AuthPrincipal = Depends(get_user)) -> dict[str, Any]:
        user_st = await state.users.get_state(principal.user_id, role=principal.role)
        if principal.role == "guest":
            return user_st.to_dict()
        base = state.playback_state()
        base["user_queue"] = user_st.queue
        base["active_cast_target"] = user_st.active_cast_target
        return base

    @router.post("/api/v1/playback/command", dependencies=user_auth)
    async def post_playback_command(
        cmd: PlaybackCommand,
        principal: AuthPrincipal = Depends(get_user),
    ) -> dict[str, Any]:
        user_st = await state.users.get_state(principal.user_id, role=principal.role)
        if principal.role == "guest":
            if cmd.action == "pause":
                user_st.is_playing = False
            elif cmd.action == "play":
                user_st.is_playing = True
            elif cmd.action == "volume" and cmd.volume is not None:
                user_st.volume = float(cmd.volume)
            await state.users.persist_state(user_st)
            return {"ok": True, "anonymous_only": True, "state": user_st.to_dict()}
        return await state.dispatch_playback_command(cmd.model_dump())

    @router.post("/api/v1/resolve/stream", dependencies=user_auth)
    @router.post("/api/v1/resolve/audio", dependencies=user_auth)
    async def resolve_audio(track: dict[str, Any]) -> dict[str, Any]:
        ans = await asyncio.to_thread(state.extensions.call_ordered, "audio-source", track)
        if ans and isinstance(ans.get("result"), dict):
            url = str(ans["result"].get("url") or "")
            quality = str(ans["result"].get("quality") or "auto")
            ckey = await state.cache.record_play(
                track,
                provider=str(ans.get("extension_id") or ""),
                quality=quality,
                stream_url=url,
            )
            if url:
                await state.cache.cache_stream(
                    canonical_key=ckey,
                    provider=str(ans.get("extension_id") or ""),
                    quality=quality,
                    stream_url=url,
                    headers=ans["result"].get("headers") or {},
                )
            await asyncio.to_thread(state.extensions.emit_event, "track", track)
        return {"resolved": ans is not None, "source": ans}

    @router.get("/api/v1/stream/proxy", dependencies=user_auth)
    async def proxy_audio_stream(url: str, request: Request) -> StreamingResponse:
        """Proxy upstream audio stream with HTTP Range pass-through for seeking."""
        if not _is_safe_public_url(url):
            raise HTTPException(status_code=400, detail="Forbidden or invalid stream URL")
        fwd_headers: dict[str, str] = {"User-Agent": "Revera-Media-Hub/1.0"}
        range_hdr = request.headers.get("range")
        if range_hdr:
            fwd_headers["Range"] = range_hdr
        client = httpx.AsyncClient(timeout=30.0, follow_redirects=True)
        try:
            req = client.build_request("GET", url, headers=fwd_headers)
            upstream = await client.send(req, stream=True)
        except httpx.HTTPError as exc:
            await client.aclose()
            raise HTTPException(status_code=502, detail=f"Upstream stream error: {exc}") from exc
        resp_headers: dict[str, str] = {}
        for h in ("content-type", "content-length", "content-range", "accept-ranges", "cache-control"):
            val = upstream.headers.get(h)
            if val:
                resp_headers[h] = val
        resp_headers.setdefault("accept-ranges", "bytes")

        async def _iter_bytes():
            try:
                async for chunk in upstream.aiter_bytes(chunk_size=65536):
                    yield chunk
            finally:
                await upstream.aclose()
                await client.aclose()

        return StreamingResponse(
            _iter_bytes(),
            status_code=upstream.status_code,
            headers=resp_headers,
            media_type=upstream.headers.get("content-type", "audio/mpeg"),
        )

    @router.post("/api/v1/resolve/download", dependencies=user_auth)
    async def resolve_download_for_client(req: DownloadTrackRequest) -> dict[str, Any]:
        payload = req.model_dump()
        ans = await asyncio.to_thread(state.extensions.call_ordered, "download-source", payload)
        if not ans:
            ans = await asyncio.to_thread(state.extensions.call_ordered, "audio-source", payload)
        if not ans or not isinstance(ans.get("result"), dict):
            raise HTTPException(status_code=404, detail="No download-source or audio-source plugin resolved track")
        return {
            "storage_mode": "client_opfs_only",
            "server_persisted": False,
            "source": ans,
        }

    @router.post("/api/v1/resolve/lyrics", dependencies=user_auth)
    async def resolve_lyrics(track: dict[str, Any]) -> dict[str, Any]:
        answers = await asyncio.to_thread(state.extensions.call_additive, "lyrics", track)
        romanization = await asyncio.to_thread(state.extensions.call_additive, "romanization", track)
        return {"lyrics": answers, "romanization": romanization}

    @router.post("/api/v1/resolve/trackinfo", dependencies=user_auth)
    async def resolve_trackinfo(track: dict[str, Any]) -> dict[str, Any]:
        answers = await asyncio.to_thread(state.extensions.call_additive, "trackinfo", track)
        return {"trackinfo": answers}

    @router.post("/api/v1/user/queue", dependencies=user_auth)
    async def update_user_queue(
        items: list[dict[str, Any]],
        principal: AuthPrincipal = Depends(get_user),
    ) -> dict[str, Any]:
        user_st = await state.users.get_state(principal.user_id, role=principal.role)
        user_st.queue = items
        await state.users.persist_state(user_st)
        state.cache.schedule_precache(
            items,
            lambda t: _resolve_async_cache(state, t),
            max_ahead=3,
        )
        return {"ok": True, "queue_length": len(user_st.queue)}

    @router.get("/api/v1/audio/stream", dependencies=user_auth)
    async def stream_audio(fmt: str | None = None) -> StreamingResponse:
        chosen = fmt if fmt in MIME_TYPES else state.audio.default_format
        return StreamingResponse(
            state.audio.stream_pulse_audio(chosen),
            media_type=MIME_TYPES[chosen],
        )

    return router
