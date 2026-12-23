"""Hybrid ecosystem broker routes for Jellyfin, Jellyfin IPTV, Seerr, and launcher bootstrap."""

from __future__ import annotations

import logging
from typing import Any
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request

from .auth import AuthPrincipal
from .routes_ecosystem_ai import build_ecosystem_ai_router

_LOGGER = logging.getLogger("media_hub.ecosystem")


def _jf_cfg(state: Any) -> tuple[str, str]:
    url = str(state.options.get("jellyfin_url") or "").strip().rstrip("/")
    key = str(state.options.get("jellyfin_api_key") or "").strip()
    return url, key


def _seerr_cfg(state: Any) -> tuple[str, str]:
    url = str(state.options.get("seerr_url") or "").strip().rstrip("/")
    key = str(state.options.get("seerr_api_key") or "").strip()
    return url, key


def _read_audio_prefs(state: Any) -> dict[str, Any]:
    ui_prefs = getattr(state, "ui_prefs", None)
    src = ui_prefs if isinstance(ui_prefs, dict) else {}
    raw_cf = src.get("crossfade_s", 4)
    try:
        crossfade_s = max(0, min(int(raw_cf), 12))
    except (TypeError, ValueError):
        crossfade_s = 4
    return {
        "crossfade_s": crossfade_s,
        "dj_mix_enabled": bool(src.get("dj_mix_enabled", False)),
        "gapless_preload": bool(src.get("gapless_preload", True)),
        "normalize_volume": bool(src.get("normalize_volume", True)),
    }


def build_ecosystem_router(state: Any, get_user: Any) -> APIRouter:
    router = APIRouter(prefix="/api/v1/ecosystem", tags=["ecosystem"])
    user_auth = [Depends(get_user)]

    @router.get("/bootstrap", dependencies=user_auth)
    async def bootstrap(principal: AuthPrincipal = Depends(get_user)) -> dict[str, Any]:
        jf_url, jf_key = _jf_cfg(state)
        seerr_url, seerr_key = _seerr_cfg(state)
        return {
            "service": "media_hub",
            "user": {"user_id": principal.user_id, "role": principal.role},
            "mqtt": state.mqtt_companion.status() if hasattr(state, "mqtt_companion") else {"connected": False},
            "jellyfin": {
                "configured": bool(jf_url and jf_key),
                "base_url": jf_url,
                "iptv_enabled": bool(state.options.get("jellyfin_iptv_enabled", True)),
            },
            "seerr": {"configured": bool(seerr_url and seerr_key), "base_url": seerr_url},
            "backups": {"endpoint": "/api/v1/launcher/backups"},
        }

    @router.get("/jellyfin/libraries", dependencies=user_auth)
    async def jellyfin_libraries() -> dict[str, Any]:
        jf_url, jf_key = _jf_cfg(state)
        if not jf_url or not jf_key:
            return {"configured": False, "libraries": []}
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                resp = await client.get(f"{jf_url}/Library/VirtualFolders", headers={"X-Emby-Token": jf_key})
                resp.raise_for_status()
                raw = resp.json()
        except (httpx.HTTPError, ValueError) as exc:
            raise HTTPException(status_code=502, detail=f"Jellyfin libraries error: {exc}") from exc
        libs = [
            {
                "id": str(f.get("ItemId") or ""),
                "name": str(f.get("Name") or ""),
                "collection_type": str(f.get("CollectionType") or ""),
            }
            for f in (raw or [])
        ]
        return {"configured": True, "libraries": libs}

    @router.get("/jellyfin/continue-watching", dependencies=user_auth)
    async def jellyfin_continue_watching(limit: int = 20) -> dict[str, Any]:
        jf_url, jf_key = _jf_cfg(state)
        if not jf_url or not jf_key:
            return {"configured": False, "items": []}
        safe_limit = max(1, min(limit, 50))
        headers = {"X-Emby-Token": jf_key}
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                users_resp = await client.get(f"{jf_url}/Users", headers=headers)
                users_resp.raise_for_status()
                users = users_resp.json() or []
                if not users:
                    return {"configured": True, "items": []}
                uid = str((users[0] or {}).get("Id") or "").strip()
                if not uid:
                    return {"configured": True, "items": []}
                resp = await client.get(
                    f"{jf_url}/Users/{uid}/Items/Resume",
                    headers=headers,
                    params={"Limit": safe_limit, "Fields": "Overview,RunTimeTicks,BackdropImageTags,SeriesName"},
                )
                resp.raise_for_status()
                items = (resp.json() or {}).get("Items") or []
        except (httpx.HTTPError, ValueError, KeyError, TypeError) as exc:
            raise HTTPException(status_code=502, detail=f"Jellyfin resume error: {exc}") from exc
        out = []
        key_qs = urlencode({"api_key": jf_key})
        for it in items:
            iid = str(it.get("Id") or "")
            if not iid:
                continue
            qs = urlencode({"api_key": jf_key, "Static": "true"})
            out.append(
                {
                    "id": iid,
                    "title": str(it.get("Name") or ""),
                    "series_name": str(it.get("SeriesName") or ""),
                    "type": str(it.get("Type") or ""),
                    "overview": str(it.get("Overview") or "")[:240],
                    "image_url": f"{jf_url}/Items/{iid}/Images/Primary?maxWidth=640",
                    "backdrop_url": f"{jf_url}/Items/{iid}/Images/Backdrop?maxWidth=1280",
                    "stream_url": f"{jf_url}/Videos/{iid}/stream?{qs}",
                    "hls_url": f"{jf_url}/Videos/{iid}/master.m3u8?{key_qs}",
                    "position_ticks": int((it.get("UserData") or {}).get("PlaybackPositionTicks") or 0),
                    "runtime_ticks": int(it.get("RunTimeTicks") or 0),
                }
            )
        return {"configured": True, "items": out}

    @router.get("/iptv/channels", dependencies=user_auth)
    async def iptv_channels(limit: int = 100) -> dict[str, Any]:
        jf_url, jf_key = _jf_cfg(state)
        if not jf_url or not jf_key or not bool(state.options.get("jellyfin_iptv_enabled", True)):
            return {"configured": False, "channels": []}
        safe_limit = max(1, min(limit, 300))
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(
                    f"{jf_url}/LiveTv/Channels",
                    headers={"X-Emby-Token": jf_key},
                    params={"Limit": safe_limit, "AddCurrentProgram": "true"},
                )
                resp.raise_for_status()
                raw = (resp.json() or {}).get("Items") or []
        except (httpx.HTTPError, ValueError) as exc:
            raise HTTPException(status_code=502, detail=f"Jellyfin IPTV channels error: {exc}") from exc
        channels = []
        key_qs = urlencode({"api_key": jf_key})
        for ch in raw:
            cid = str(ch.get("Id") or "")
            if not cid:
                continue
            cur = ch.get("CurrentProgram") or {}
            channels.append(
                {
                    "id": cid,
                    "number": str(ch.get("Number") or ""),
                    "name": str(ch.get("Name") or ""),
                    "logo_url": f"{jf_url}/Items/{cid}/Images/Primary?maxWidth=256",
                    "stream_url": f"{jf_url}/Videos/{cid}/master.m3u8?{key_qs}",
                    "current_program": str(cur.get("Name") or ""),
                    "program_start": str(cur.get("StartDate") or ""),
                    "program_end": str(cur.get("EndDate") or ""),
                }
            )
        return {"configured": True, "channels": channels}

    @router.get("/iptv/epg", dependencies=user_auth)
    async def iptv_epg(channel_ids: str = "", limit: int = 80) -> dict[str, Any]:
        jf_url, jf_key = _jf_cfg(state)
        if not jf_url or not jf_key or not bool(state.options.get("jellyfin_iptv_enabled", True)):
            return {"configured": False, "programs": []}
        params: dict[str, Any] = {"Limit": max(1, min(limit, 200))}
        if channel_ids.strip():
            params["ChannelIds"] = channel_ids.strip()
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(
                    f"{jf_url}/LiveTv/Programs",
                    headers={"X-Emby-Token": jf_key},
                    params=params,
                )
                resp.raise_for_status()
                items = (resp.json() or {}).get("Items") or []
        except (httpx.HTTPError, ValueError) as exc:
            raise HTTPException(status_code=502, detail=f"Jellyfin IPTV EPG error: {exc}") from exc
        programs = [
            {
                "id": str(p.get("Id") or ""),
                "channel_id": str(p.get("ChannelId") or ""),
                "title": str(p.get("Name") or ""),
                "overview": str(p.get("Overview") or "")[:200],
                "start": str(p.get("StartDate") or ""),
                "end": str(p.get("EndDate") or ""),
            }
            for p in items
        ]
        return {"configured": True, "programs": programs}

    @router.get("/seerr/discover", dependencies=user_auth)
    async def seerr_discover(kind: str = "trending") -> dict[str, Any]:
        seerr_url, seerr_key = _seerr_cfg(state)
        if not seerr_url or not seerr_key:
            return {"configured": False, "results": []}
        norm_kind = kind.strip().lower()
        endpoint = (
            "/api/v1/discover/movies"
            if norm_kind == "movies"
            else ("/api/v1/discover/tv" if norm_kind == "tv" else "/api/v1/discover/trending")
        )
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(f"{seerr_url}{endpoint}", headers={"X-Api-Key": seerr_key})
                resp.raise_for_status()
                results = (resp.json() or {}).get("results") or []
        except (httpx.HTTPError, ValueError) as exc:
            raise HTTPException(status_code=502, detail=f"Seerr discover error: {exc}") from exc
        out = [
            {
                "id": int(r.get("id") or 0),
                "media_type": str(r.get("mediaType") or ("tv" if norm_kind == "tv" else "movie")),
                "title": str(r.get("title") or r.get("name") or ""),
                "overview": str(r.get("overview") or "")[:240],
                "poster_url": f"https://image.tmdb.org/t/p/w500{r['posterPath']}" if r.get("posterPath") else "",
                "backdrop_url": f"https://image.tmdb.org/t/p/w1280{r['backdropPath']}" if r.get("backdropPath") else "",
                "status": int(((r.get("mediaInfo") or {}).get("status")) or 1),
            }
            for r in results[:25]
        ]
        return {"configured": True, "results": out}

    @router.get("/seerr/requests", dependencies=user_auth)
    async def seerr_requests(take: int = 20) -> dict[str, Any]:
        seerr_url, seerr_key = _seerr_cfg(state)
        if not seerr_url or not seerr_key:
            return {"configured": False, "requests": []}
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(
                    f"{seerr_url}/api/v1/request",
                    headers={"X-Api-Key": seerr_key},
                    params={"take": max(1, min(take, 50)), "sort": "added"},
                )
                resp.raise_for_status()
                results = (resp.json() or {}).get("results") or []
        except (httpx.HTTPError, ValueError) as exc:
            raise HTTPException(status_code=502, detail=f"Seerr requests error: {exc}") from exc
        return {"configured": True, "requests": results}

    @router.post("/seerr/request", dependencies=user_auth)
    async def seerr_submit_request(request: Request) -> dict[str, Any]:
        seerr_url, seerr_key = _seerr_cfg(state)
        if not seerr_url or not seerr_key:
            raise HTTPException(status_code=503, detail="Seerr is not configured on Media Hub.")
        try:
            payload = await request.json()
            if not isinstance(payload, dict):
                raise ValueError("JSON object required")
            media_type = str(payload.get("media_type") or "").strip().lower()
            media_id = int(payload.get("media_id") or 0)
        except (ValueError, TypeError) as exc:
            raise HTTPException(status_code=400, detail=f"Invalid request payload: {exc}") from exc
        if media_type not in ("movie", "tv") or media_id <= 0:
            raise HTTPException(status_code=400, detail="Invalid media_type or media_id.")
        body: dict[str, Any] = {"mediaType": media_type, "mediaId": media_id}
        if media_type == "tv":
            body["seasons"] = payload.get("seasons", "all")
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(
                    f"{seerr_url}/api/v1/request",
                    headers={"X-Api-Key": seerr_key, "Content-Type": "application/json"},
                    json=body,
                )
                resp.raise_for_status()
                return {"ok": True, "result": resp.json()}
        except (httpx.HTTPError, ValueError) as exc:
            raise HTTPException(status_code=502, detail=f"Seerr request failed: {exc}") from exc

    @router.get("/audio-prefs", dependencies=user_auth)
    async def get_audio_prefs() -> dict[str, Any]:
        prefs = _read_audio_prefs(state)
        return {"ok": True, **prefs, "settings": dict(prefs)}

    @router.post("/audio-prefs", dependencies=user_auth)
    @router.put("/audio-prefs", dependencies=user_auth)
    async def update_audio_prefs(request: Request) -> dict[str, Any]:
        try:
            payload = await request.json()
            if not isinstance(payload, dict):
                raise ValueError("JSON object required")
        except (ValueError, TypeError) as exc:
            raise HTTPException(status_code=400, detail=f"Invalid audio prefs payload: {exc}") from exc
        updates: dict[str, Any] = {}
        if "crossfade_s" in payload:
            try:
                updates["crossfade_s"] = max(0, min(int(payload["crossfade_s"]), 12))
            except (TypeError, ValueError) as exc:
                raise HTTPException(status_code=400, detail="crossfade_s must be an integer") from exc
        for bool_key in ("dj_mix_enabled", "gapless_preload", "normalize_volume"):
            if bool_key in payload:
                updates[bool_key] = bool(payload[bool_key])
        if callable(getattr(state, "save_ui_prefs", None)):
            state.save_ui_prefs(updates)
        else:
            existing = getattr(state, "ui_prefs", None)
            if not isinstance(existing, dict):
                existing = {}
                state.ui_prefs = existing
            existing.update(updates)
        prefs = _read_audio_prefs(state)
        return {"ok": True, **prefs, "settings": dict(prefs)}

    router.include_router(build_ecosystem_ai_router(state, get_user))
    return router
