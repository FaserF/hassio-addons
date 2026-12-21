"""Chromecast, Home Assistant media_player, and signed AirPlay/Web Sender casting routes."""

from __future__ import annotations

import asyncio
import logging
import os
import re
from typing import Any

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from .auth import AuthPrincipal

_LOGGER = logging.getLogger("media_hub.routes_cast")


class CastPlayRequest(BaseModel):
    device_id: str
    title: str = "Revera Media Hub"


class RemoteCastUrlRequest(BaseModel):
    track_url: str
    ttl_seconds: int = 14400


def _norm_name(raw: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", raw.lower())


def _is_virtual_ha_player(entity_id: str, attrs: dict[str, Any]) -> bool:
    eid = entity_id.lower()
    friendly = str(attrs.get("friendly_name") or "").lower()
    virtual_markers = ("jellyha_jellyfin_", "browser_mod_", "library_browser", "_browser")
    return any(m in eid for m in virtual_markers) or "library browser" in friendly


def build_cast_router(state: Any, get_user: Any) -> APIRouter:
    router = APIRouter()
    user_auth = [Depends(get_user)]

    @router.get("/api/v1/cast/devices", dependencies=user_auth)
    async def list_cast_devices(refresh: bool = False, include_virtual: bool = False) -> dict[str, Any]:
        devices: list[dict[str, Any]] = []
        seen_names: set[str] = set()
        seen_hosts: set[str] = set()
        local_casts = await asyncio.to_thread(
            state.audio.discover_chromecasts, 3.5, force_refresh=refresh
        )
        for cc in local_casts:
            name_norm = _norm_name(str(cc.get("name") or ""))
            if name_norm:
                seen_names.add(name_norm)
            host = str(cc.get("host") or "").strip()
            if host:
                seen_hosts.add(host)
            devices.append({**cc, "kind": "chromecast"})

        virtual_hidden_count = 0
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        if sup_tok:
            try:
                async with httpx.AsyncClient(timeout=3.0) as client:
                    resp = await client.get(
                        "http://supervisor/core/api/states",
                        headers={"Authorization": f"Bearer {sup_tok}"},
                    )
                    if resp.status_code == 200:
                        for st in resp.json():
                            eid = str(st.get("entity_id") or "")
                            if not eid.startswith("media_player.") or st.get("state") == "unavailable":
                                continue
                            attrs = st.get("attributes") or {}
                            friendly = str(attrs.get("friendly_name") or eid)
                            ha_name_norm = _norm_name(friendly)
                            ha_slug_norm = _norm_name(eid.removeprefix("media_player."))
                            ha_host = str(attrs.get("host") or attrs.get("ip_address") or "").strip()
                            # Local Cast always wins on matching name/slug/host.
                            if (
                                (ha_name_norm and ha_name_norm in seen_names)
                                or (ha_slug_norm and ha_slug_norm in seen_names)
                                or (ha_host and ha_host in seen_hosts)
                            ):
                                continue
                            is_virt = _is_virtual_ha_player(eid, attrs)
                            if is_virt and not include_virtual:
                                virtual_hidden_count += 1
                                continue
                            devices.append(
                                {
                                    "id": eid,
                                    "name": friendly,
                                    "model": str(st.get("state") or "ready"),
                                    "kind": "home_assistant",
                                    "virtual": is_virt,
                                }
                            )
            except Exception as exc:  # noqa: BLE001
                _LOGGER.debug("HA media_player discovery skipped: %s", exc)
        return {"devices": devices, "virtual_hidden_count": virtual_hidden_count}

    @router.post("/api/v1/cast/ha-play", dependencies=user_auth)
    async def cast_to_ha_player(
        payload: dict[str, Any],
        request: Request,
        principal: AuthPrincipal = Depends(get_user),
    ) -> dict[str, Any]:
        entity_id = str(payload.get("entity_id") or "")
        track_url = str(payload.get("track_url") or "")
        title = str(payload.get("title") or "Revera Media Hub")
        if not entity_id.startswith("media_player."):
            raise HTTPException(status_code=400, detail="Invalid media_player entity_id")
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        if not sup_tok:
            raise HTTPException(status_code=503, detail="Home Assistant Supervisor API unavailable")
        proto = request.headers.get("X-Forwarded-Proto") or request.url.scheme or "http"
        host = request.headers.get("X-Forwarded-Host") or request.headers.get("Host") or f"127.0.0.1:{state.port}"
        media_url = track_url
        if track_url:
            signed = state.cast.create_signed_stream_url(
                user_id=principal.user_id,
                track_url=track_url,
                base_url=f"{proto}://{host}",
            )
            media_url = signed["stream_url"]
        async with httpx.AsyncClient(timeout=6.0) as client:
            resp = await client.post(
                "http://supervisor/core/api/services/media_player/play_media",
                headers={"Authorization": f"Bearer {sup_tok}", "Content-Type": "application/json"},
                json={
                    "entity_id": entity_id,
                    "media_content_id": media_url,
                    "media_content_type": "music",
                    "extra": {"title": title},
                },
            )
            if resp.status_code >= 400:
                raise HTTPException(status_code=502, detail=f"HA cast failed ({resp.status_code})")
        return {"ok": True, "entity_id": entity_id, "stream_url": media_url}

    @router.post("/api/v1/cast/play", dependencies=user_auth)
    async def cast_to_device(req: CastPlayRequest, request: Request) -> dict[str, Any]:
        host = request.headers.get("host") or f"127.0.0.1:{state.port}"
        stream_url = f"http://{host}/api/v1/audio/stream"
        ok = state.audio.cast_url(req.device_id, stream_url, title=req.title)
        if not ok:
            raise HTTPException(status_code=404, detail="Cast target unreachable")
        return {"ok": True, "device_id": req.device_id}

    @router.post("/api/v1/cast/remote-url", dependencies=user_auth)
    async def create_remote_cast_url(
        req: RemoteCastUrlRequest,
        request: Request,
        principal: AuthPrincipal = Depends(get_user),
    ) -> dict[str, Any]:
        base = f"{request.url.scheme}://{request.headers.get('host', '')}"
        return state.cast.create_signed_stream_url(
            user_id=principal.user_id,
            track_url=req.track_url,
            base_url=base,
            ttl_seconds=req.ttl_seconds,
        )

    return router
