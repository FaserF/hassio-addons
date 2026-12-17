"""REST, WebSocket, Audio Stream, Pass QR, and noVNC Ingress proxy routes for Revera Media Hub."""

from __future__ import annotations

import logging
import os
from typing import Any

import httpx
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.responses import Response, StreamingResponse
from pydantic import BaseModel

from .audio_pipeline import MIME_TYPES
from .auth import AuthPrincipal, require_principal
from .search_normalizer import normalize_search_entries
from .store_models import build_custom_extension_ai_guide

_LOGGER = logging.getLogger("media_hub.routes")


class PlaybackCommand(BaseModel):
    action: str
    uri: str | None = None
    position_ms: int | None = None
    volume: float | None = None
    shuffle: bool | None = None
    repeat: str | None = None
    device_id: str | None = None


class ExtensionInstallRequest(BaseModel):
    id: str | None = None
    url: str | None = None
    approve_escalations: bool = True


class RepoAddRequest(BaseModel):
    url: str


class CastPlayRequest(BaseModel):
    device_id: str
    title: str = "Revera Media Hub"


class PriorityOrderRequest(BaseModel):
    area: str
    ordered_ids: list[str]


class ExtensionSettingsRequest(BaseModel):
    settings: dict[str, Any]


class DownloadTrackRequest(BaseModel):
    title: str
    artist: str
    album: str = ""
    duration_s: float = 0.0
    isrc: str = ""
    quality: str = "flac"


class RemoteCastUrlRequest(BaseModel):
    track_url: str
    ttl_seconds: int = 14400


def build_router(state: Any) -> APIRouter:
    """Create the Media Hub API router bound to shared application services."""
    router = APIRouter()

    def _get_user(request: Request) -> AuthPrincipal:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        return require_principal(state.auth.resolve_request(request, supervisor_token=sup_tok))

    def _get_admin(request: Request) -> AuthPrincipal:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        return require_principal(state.auth.resolve_request(request, supervisor_token=sup_tok), admin_only=True)

    user_auth = [Depends(_get_user)]
    admin_auth = [Depends(_get_admin)]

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

    @router.get("/api/v1/playback/state", dependencies=user_auth)
    async def get_playback_state(principal: AuthPrincipal = Depends(_get_user)) -> dict[str, Any]:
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
        principal: AuthPrincipal = Depends(_get_user),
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

    @router.get("/api/v1/search", dependencies=user_auth)
    async def search(
        q: str = "",
        limit: int = 20,
        principal: AuthPrincipal = Depends(_get_user),
    ) -> dict[str, Any]:
        import asyncio

        if not q.strip():
            return {"query": q, "items": [], "results": [], "bridge": None, "extensions": []}

        ext_task = asyncio.to_thread(state.extensions.call_additive, "search", {"query": q, "limit": limit})
        bridge_task = (
            asyncio.sleep(0, result=None)
            if principal.role == "guest"
            else state.query_private_bridge("search", {"query": q, "limit": limit})
        )
        ext_hits, bridge_hits = await asyncio.gather(ext_task, bridge_task, return_exceptions=True)
        ext_list = ext_hits if isinstance(ext_hits, list) else []
        bridge_val = None if isinstance(bridge_hits, Exception) else bridge_hits
        results = list(ext_list)
        if bridge_val:
            results.insert(0, {"extension_id": "private.spotify.cdp.bridge", "result": bridge_val})
        items = normalize_search_entries(results)
        return {"query": q, "items": items, "bridge": bridge_val, "extensions": ext_list, "results": results}

    @router.get("/api/v1/library", dependencies=user_auth)
    async def get_library(
        section: str = "overview",
        principal: AuthPrincipal = Depends(_get_user),
    ) -> dict[str, Any]:
        home_ext = state.extensions.call_additive("home", {}) if section == "home" else []
        shelves = state.home_shelves() if section == "home" else []
        bridge_lib = (
            None if principal.role == "guest" else await state.query_private_bridge("library", {"section": section})
        )
        return {"section": section, "bridge": bridge_lib, "extensions": home_ext, "shelves": shelves}

    @router.get("/api/v1/home", dependencies=user_auth)
    @router.get("/api/v1/library/home", dependencies=user_auth)
    async def get_home_shelves() -> dict[str, Any]:
        import asyncio

        shelves = await asyncio.to_thread(state.home_shelves)
        if not shelves:
            await state.warm_extensions()
            shelves = await asyncio.to_thread(state.home_shelves)
        return {
            "shelves": shelves,
            "ui_look": state.extensions.active_ui_look(),
        }

    @router.get("/api/v1/history/recent", dependencies=user_auth)
    async def get_recent_history() -> dict[str, Any]:
        stats = await state.cache.get_liked_and_frequent()
        items = stats.get("frequent") or stats.get("recent") or []
        return {"items": items, "liked": stats.get("liked") or []}

    @router.post("/api/v1/resolve/stream", dependencies=user_auth)
    @router.post("/api/v1/resolve/audio", dependencies=user_auth)
    async def resolve_audio(track: dict[str, Any]) -> dict[str, Any]:
        import asyncio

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

    @router.post("/api/v1/resolve/download", dependencies=user_auth)
    async def resolve_download_for_client(req: DownloadTrackRequest) -> dict[str, Any]:
        """Resolve download-source URL for persistent client-side OPFS/IndexedDB storage (never saved on server)."""
        payload = req.model_dump()
        ans = state.extensions.call_ordered("download-source", payload)
        if not ans:
            ans = state.extensions.call_ordered("audio-source", payload)
        if not ans or not isinstance(ans.get("result"), dict):
            raise HTTPException(status_code=404, detail="No download-source or audio-source plugin resolved track")
        return {
            "storage_mode": "client_opfs_only",
            "server_persisted": False,
            "source": ans,
        }

    @router.post("/api/v1/resolve/lyrics", dependencies=user_auth)
    async def resolve_lyrics(track: dict[str, Any]) -> dict[str, Any]:
        answers = state.extensions.call_additive("lyrics", track)
        romanization = state.extensions.call_additive("romanization", track)
        return {"lyrics": answers, "romanization": romanization}

    @router.post("/api/v1/resolve/trackinfo", dependencies=user_auth)
    async def resolve_trackinfo(track: dict[str, Any]) -> dict[str, Any]:
        import asyncio

        answers = await asyncio.to_thread(state.extensions.call_additive, "trackinfo", track)
        return {"trackinfo": answers}

    @router.post("/api/v1/extensions/tap", dependencies=user_auth)
    async def tap_extension_item(payload: dict[str, Any]) -> dict[str, Any]:
        import asyncio

        ans = await asyncio.to_thread(state.extensions.call_ordered, "tap", payload)
        return {"handled": ans is not None, "result": ans}

    @router.get("/api/v1/cache/stats", dependencies=user_auth)
    async def get_cache_stats() -> dict[str, Any]:
        stats = await state.cache.get_liked_and_frequent()
        return {
            "backend": state.db.backend,
            "max_mb": state.cache.max_mb,
            "ttl_days": state.cache.ttl_days,
            **stats,
        }

    @router.post("/api/v1/user/like", dependencies=user_auth)
    async def toggle_user_like(track: dict[str, Any], liked: bool = True) -> dict[str, Any]:
        ckey = await state.cache.set_liked(track, liked)
        return {"ok": True, "canonical_key": ckey, "liked": liked}

    @router.post("/api/v1/user/queue", dependencies=user_auth)
    async def update_user_queue(
        items: list[dict[str, Any]],
        principal: AuthPrincipal = Depends(_get_user),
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

    @router.get("/api/v1/extensions", dependencies=admin_auth)
    async def list_extensions() -> dict[str, Any]:
        installed_ids = set(state.extensions.extensions.keys())
        available: list[dict[str, Any]] = []
        seen_avail: set[str] = set()
        for repo_url, repo in state.extensions.repos.items():
            for item in repo.get("extensions") or []:
                eid = str(item.get("id") or "").strip()
                if not eid or eid in installed_ids or eid in seen_avail:
                    continue
                seen_avail.add(eid)
                available.append(
                    {
                        "id": eid,
                        "name": str(item.get("name") or eid),
                        "version": str(item.get("version") or "1.0.0"),
                        "author": str(item.get("author") or "Community"),
                        "repo_url": repo_url,
                        "description": str(item.get("description") or ""),
                    }
                )
        return {
            "extensions": state.extensions.list_extensions_summary(),
            "available_extensions": available,
            "repos": list(state.extensions.repos.values()),
            "area_priorities": state.extensions.area_priorities,
            "ui_look": state.extensions.active_ui_look(),
            "capabilities": state.extensions.private_capabilities_status(),
        }

    @router.post("/api/v1/extensions/repos", dependencies=admin_auth)
    async def add_repo(req: RepoAddRequest) -> dict[str, Any]:
        repo = await state.extensions.refresh_repo(req.url.strip(), github_token=state.github_token)
        return {"repo": repo}

    @router.delete("/api/v1/extensions/repos", dependencies=admin_auth)
    async def remove_repo(url: str) -> dict[str, Any]:
        return {"removed": state.extensions.remove_repo(url.strip())}

    @router.post("/api/v1/extensions/preview", dependencies=admin_auth)
    async def preview_extension_zip(file: UploadFile = File(...)) -> dict[str, Any]:
        raw = await file.read()
        return state.extensions.preview_zip_bytes(raw)

    @router.post("/api/v1/extensions/upload", dependencies=admin_auth)
    async def upload_extension_zip(
        file: UploadFile = File(...),
        approve_escalations: bool = True,
    ) -> dict[str, Any]:
        raw = await file.read()
        installed = state.extensions.install_zip_bytes(raw, approve_escalations=approve_escalations)
        await state.ws_bus.broadcast("extensions_updated", state.status_payload())
        return {"installed": installed.manifest.id, "version": installed.manifest.version}

    @router.post("/api/v1/extensions/priority", dependencies=admin_auth)
    async def set_extension_priority(req: PriorityOrderRequest) -> dict[str, Any]:
        ordered = state.extensions.set_area_priority(req.area, req.ordered_ids)
        return {"area": req.area, "ordered_ids": ordered}

    @router.get("/api/v1/extensions/{ext_id}/settings", dependencies=admin_auth)
    async def get_extension_settings(ext_id: str) -> dict[str, Any]:
        ext = state.extensions.extensions.get(ext_id)
        if not ext:
            raise HTTPException(status_code=404, detail="Extension not found")
        schema: list[dict[str, Any]] = []
        manifest_path = ext.directory / "manifest.json"
        if manifest_path.is_file():
            try:
                import json

                raw = json.loads(manifest_path.read_text(encoding="utf-8"))
                if isinstance(raw.get("settings"), list):
                    schema = [x for x in raw["settings"] if isinstance(x, dict)]
            except (OSError, ValueError):
                pass
        return {"id": ext_id, "name": ext.manifest.name, "settings": ext.settings, "schema": schema}

    @router.post("/api/v1/extensions/{ext_id}/settings", dependencies=admin_auth)
    async def update_extension_settings(ext_id: str, req: ExtensionSettingsRequest) -> dict[str, Any]:
        ext = state.extensions.update_settings(ext_id, req.settings)
        if not ext:
            raise HTTPException(status_code=404, detail="Extension not found")
        return {"id": ext_id, "settings": ext.settings}

    @router.post("/api/v1/extensions/{ext_id}/approve-update", dependencies=admin_auth)
    async def approve_extension_update(ext_id: str) -> dict[str, Any]:
        ext = await state.extensions.approve_pending_update(ext_id, github_token=state.github_token)
        if not ext:
            raise HTTPException(status_code=404, detail="No pending update for extension")
        await state.ws_bus.broadcast("extensions_updated", state.status_payload())
        return {"id": ext_id, "version": ext.manifest.version}

    @router.post("/api/v1/extensions/install", dependencies=admin_auth)
    async def install_extension(req: ExtensionInstallRequest) -> dict[str, Any]:
        if req.id:
            installed = await state.extensions.install_from_repos(
                req.id, github_token=state.github_token, approve_escalations=req.approve_escalations
            )
            if installed is None:
                raise HTTPException(status_code=404, detail=f"Extension {req.id!r} not found in repos")
            await state.ws_bus.broadcast("extensions_updated", state.status_payload())
            return {"installed": installed.manifest.id, "version": installed.manifest.version}
        if req.url:
            import ipaddress
            from urllib.parse import urlparse

            parsed_url = urlparse(req.url.strip())
            host = (parsed_url.hostname or "").lower()
            if parsed_url.scheme not in ("http", "https") or not host:
                raise HTTPException(status_code=400, detail="Invalid extension URL")
            try:
                ip_obj = ipaddress.ip_address(host)
                if ip_obj.is_private or ip_obj.is_loopback or ip_obj.is_link_local or ip_obj.is_reserved:
                    raise HTTPException(status_code=400, detail="Forbidden extension host")
            except ValueError:
                if host in ("localhost", "localhost.localdomain") or host.endswith(".local"):
                    raise HTTPException(status_code=400, detail="Forbidden extension host")
            safe_ext_url = parsed_url.geturl()
            async with httpx.AsyncClient(timeout=20.0, follow_redirects=False) as client:
                resp = await client.get(safe_ext_url)
                resp.raise_for_status()
            installed = state.extensions.install_zip_bytes(resp.content, approve_escalations=req.approve_escalations)
            await state.ws_bus.broadcast("extensions_updated", state.status_payload())
            return {"installed": installed.manifest.id, "version": installed.manifest.version}
        raise HTTPException(status_code=400, detail="Provide extension id or zip url")

    @router.post("/api/v1/extensions/{ext_id}/toggle", dependencies=admin_auth)
    async def toggle_extension(ext_id: str, enabled: bool = True) -> dict[str, Any]:
        ext = state.extensions.set_enabled(ext_id, enabled)
        if not ext:
            raise HTTPException(status_code=404, detail="Extension not found")
        await state.ws_bus.broadcast("extensions_updated", state.status_payload())
        return {"id": ext_id, "enabled": ext.enabled}

    @router.get("/api/v1/pass/qr", dependencies=admin_auth)
    async def create_pass_qr(request: Request) -> dict[str, Any]:
        from urllib.parse import urlparse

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
        """LAN endpoint for Revera PassSender (encrypted with one-time QR key & token)."""
        raw = await request.body()
        try:
            payload = state.pass_receiver.open_binary_frame(raw)
            await state.apply_pass_payload(payload)
            return Response(content="ok", status_code=200, media_type="text/plain")
        except Exception as exc:  # noqa: BLE001
            _LOGGER.warning("Rejected invalid /pass payload (%s)", type(exc).__name__)
            return Response(content="Invalid encrypted pass payload", status_code=400, media_type="text/plain")

    @router.get("/api/v1/audio/stream", dependencies=user_auth)
    async def stream_audio(fmt: str | None = None) -> StreamingResponse:
        chosen = fmt if fmt in MIME_TYPES else state.audio.default_format
        return StreamingResponse(
            state.audio.stream_pulse_audio(chosen),
            media_type=MIME_TYPES[chosen],
        )

    @router.get("/api/v1/settings", dependencies=user_auth)
    async def get_settings() -> dict[str, Any]:
        return {
            "prefs": dict(state.ui_prefs),
            "public_guest_mode_enabled": state.public_guest_mode_enabled,
            "novnc_enabled": state.novnc_enabled,
            "public_url": state.public_url,
            "db_backend": state.db.backend,
        }

    @router.post("/api/v1/settings", dependencies=user_auth)
    async def update_settings(payload: dict[str, Any]) -> dict[str, Any]:
        updated = state.save_ui_prefs(payload)
        return {"ok": True, "prefs": updated}

    @router.post("/api/v1/cache/clear", dependencies=admin_auth)
    async def clear_cache() -> dict[str, Any]:
        await state.db.prune_expired_cache(0)
        return {"ok": True}

    @router.get("/api/v1/cast/devices", dependencies=user_auth)
    async def list_cast_devices() -> dict[str, Any]:
        devices: list[dict[str, Any]] = []
        for cc in state.audio.discover_chromecasts():
            devices.append({**cc, "kind": "chromecast"})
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
                            if eid.startswith("media_player.") and st.get("state") != "unavailable":
                                attrs = st.get("attributes") or {}
                                devices.append(
                                    {
                                        "id": eid,
                                        "name": str(attrs.get("friendly_name") or eid),
                                        "model": str(st.get("state") or "ready"),
                                        "kind": "home_assistant",
                                    }
                                )
            except Exception as exc:  # noqa: BLE001
                _LOGGER.debug("HA media_player discovery skipped: %s", exc)
        return {"devices": devices}

    @router.post("/api/v1/cast/ha-play", dependencies=user_auth)
    async def cast_to_ha_player(
        payload: dict[str, Any],
        request: Request,
        principal: AuthPrincipal = Depends(_get_user),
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

    @router.get("/api/v1/debug/diagnostics", dependencies=admin_auth)
    async def debug_diagnostics() -> dict[str, Any]:
        """Structured diagnostics snapshot for autonomous debugging & E2E verification."""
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
        principal: AuthPrincipal = Depends(_get_user),
    ) -> dict[str, Any]:
        base = f"{request.url.scheme}://{request.headers.get('host', '')}"
        return state.cast.create_signed_stream_url(
            user_id=principal.user_id,
            track_url=req.track_url,
            base_url=base,
            ttl_seconds=req.ttl_seconds,
        )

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
            import ipaddress

            client_host = websocket.client.host if websocket.client else ""
            is_local_ingress = False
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
        import asyncio

        import websockets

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


async def _resolve_async_cache(state: Any, track: dict[str, Any]) -> dict[str, Any] | None:
    ans = state.extensions.call_ordered("audio-source", track)
    if ans and isinstance(ans.get("result"), dict):
        return {
            "provider": ans.get("extension_id"),
            "quality": ans["result"].get("quality") or "auto",
            "url": ans["result"].get("url"),
            "headers": ans["result"].get("headers") or {},
        }
    return None
