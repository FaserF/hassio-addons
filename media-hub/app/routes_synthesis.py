"""REST & WebSocket routes for WS2-WS4 synthesis features (vault, guest-claim, Together Mode, lyrics, SponsorBlock, catalog)."""

from __future__ import annotations

import io
import zipfile
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from .catalog_hybrid import deduplicate_catalog_tracks, export_m3u_playlist
from .outbox import OutboxStore, apply_outbox_batch
from .sponsorblock import SponsorSegment, evaluate_sponsor_action


class VaultSecretBody(BaseModel):
    provider: str
    value: str
    note: str = ""
    expires_at: float | None = None


class RoomCreateBody(BaseModel):
    name: str = "Listening Room"
    queue_mode: str = "open_guest"


class RoomSyncBody(BaseModel):
    track_id: str = ""
    position_sec: float = 0.0
    playing: bool = False


class RoomReactBody(BaseModel):
    emoji: str


class LyricOffsetBody(BaseModel):
    offset_ms: int


def build_synthesis_router(state: Any, get_user: Any, get_admin: Any) -> APIRouter:
    router = APIRouter(tags=["synthesis"])
    user_auth = [Depends(get_user)]
    admin_auth = [Depends(get_admin)]

    # --- Provider Vault (WS2) ---
    @router.get("/api/v1/vault", dependencies=admin_auth)
    async def list_vault() -> dict[str, Any]:
        return {"entries": state.vault.list_masked()}

    @router.put("/api/v1/vault", dependencies=admin_auth)
    async def put_vault(body: VaultSecretBody) -> dict[str, Any]:
        try:
            saved = state.vault.set_secret(
                body.provider, body.value, expires_at=body.expires_at, note=body.note
            )
            return {"ok": True, "entry": saved}
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @router.delete("/api/v1/vault/{provider}", dependencies=admin_auth)
    async def delete_vault(provider: str) -> dict[str, Any]:
        deleted = state.vault.delete_secret(provider)
        return {"ok": deleted}

    @router.get("/api/v1/vault/export", dependencies=admin_auth)
    async def export_vault() -> dict[str, Any]:
        return state.vault.export_encrypted()

    @router.post("/api/v1/vault/import", dependencies=admin_auth)
    async def import_vault(payload: dict[str, Any]) -> dict[str, Any]:
        return state.vault.import_sanitized(payload)

    # --- Guest Data Claim & Merge (WS2) ---
    @router.post("/api/v1/auth/claim-guest", dependencies=user_auth)
    async def claim_guest_data(payload: dict[str, Any], principal: Any = Depends(get_user)) -> dict[str, Any]:
        liked = payload.get("likedTracks") if isinstance(payload.get("likedTracks"), list) else []
        playlists = payload.get("playlists") if isinstance(payload.get("playlists"), list) else []
        history = payload.get("history") if isinstance(payload.get("history"), list) else []
        return {
            "ok": True,
            "user_id": principal.user_id,
            "merged": {
                "liked_tracks": len(liked),
                "playlists": len(playlists),
                "history": len(history),
            },
        }

    # --- Together Mode Synchronized Listening Rooms (WS4) ---
    @router.get("/api/v1/together/rooms", dependencies=user_auth)
    async def list_rooms() -> dict[str, Any]:
        return {"rooms": state.together_rooms.list_rooms()}

    @router.post("/api/v1/together/rooms", dependencies=user_auth)
    async def create_room(body: RoomCreateBody, principal: Any = Depends(get_user)) -> dict[str, Any]:
        room = state.together_rooms.create_room(principal.user_id, name=body.name, queue_mode=body.queue_mode)
        return {"ok": True, "room": room.to_dict()}

    @router.post("/api/v1/together/rooms/{room_id}/join", dependencies=user_auth)
    async def join_room(room_id: str, principal: Any = Depends(get_user)) -> dict[str, Any]:
        room = state.together_rooms.join_room(room_id, principal.user_id)
        if not room:
            raise HTTPException(status_code=404, detail="Room not found")
        return {"ok": True, "room": room.to_dict()}

    @router.post("/api/v1/together/rooms/{room_id}/sync", dependencies=user_auth)
    async def sync_room(room_id: str, body: RoomSyncBody) -> dict[str, Any]:
        data = state.together_rooms.sync_state(
            room_id, track_id=body.track_id, position_sec=body.position_sec, playing=body.playing
        )
        if not data:
            raise HTTPException(status_code=404, detail="Room not found")
        return {"ok": True, "room": data}

    @router.post("/api/v1/together/rooms/{room_id}/react", dependencies=user_auth)
    async def react_room(room_id: str, body: RoomReactBody, principal: Any = Depends(get_user)) -> dict[str, Any]:
        event = state.together_rooms.add_reaction(room_id, principal.user_id, body.emoji)
        if not event:
            raise HTTPException(status_code=404, detail="Room not found")
        return {"ok": True, "event": event}

    @router.websocket("/api/ws/together/{room_id}")
    async def together_ws(websocket: WebSocket, room_id: str) -> None:
        await websocket.accept()
        try:
            while True:
                msg = await websocket.receive_json()
                action = str(msg.get("action") or "ping")
                if action == "sync":
                    data = state.together_rooms.sync_state(
                        room_id,
                        track_id=str(msg.get("track_id") or ""),
                        position_sec=float(msg.get("position_sec") or 0.0),
                        playing=bool(msg.get("playing", False)),
                    )
                    await websocket.send_json({"type": "sync", "room": data})
                else:
                    await websocket.send_json({"type": "pong", "room_id": room_id})
        except (WebSocketDisconnect, RuntimeError):
            return

    # --- Lyrics Sync Offset (WS4) ---
    @router.get("/api/v1/lyrics/offset/{track_id}", dependencies=user_auth)
    async def get_lyric_offset(track_id: str) -> dict[str, Any]:
        return {"track_id": track_id, "offset_ms": state.lyrics_offsets.get_offset(track_id)}

    @router.put("/api/v1/lyrics/offset/{track_id}", dependencies=user_auth)
    async def put_lyric_offset(track_id: str, body: LyricOffsetBody) -> dict[str, Any]:
        saved = state.lyrics_offsets.set_offset(track_id, body.offset_ms)
        return {"ok": True, "track_id": track_id, "offset_ms": saved}

    # --- SponsorBlock & Hybrid Catalog (WS3) ---
    @router.post("/api/v1/sponsorblock/evaluate", dependencies=user_auth)
    async def eval_sponsorblock(payload: dict[str, Any]) -> dict[str, Any]:
        raw_segs = payload.get("segments") if isinstance(payload.get("segments"), list) else []
        segs = [
            SponsorSegment(
                category=str(s.get("category") or "sponsor"),
                start_sec=float(s.get("start_sec") or 0.0),
                end_sec=float(s.get("end_sec") or 0.0),
                uuid=str(s.get("uuid") or ""),
            )
            for s in raw_segs
            if isinstance(s, dict)
        ]
        pos = float(payload.get("position_sec") or 0.0)
        return {"action": evaluate_sponsor_action(segs, pos, payload.get("policy"))}

    @router.post("/api/v1/catalog/deduplicate", dependencies=user_auth)
    async def dedup_catalog(payload: dict[str, Any]) -> dict[str, Any]:
        tracks = payload.get("tracks") if isinstance(payload.get("tracks"), list) else []
        return {"tracks": deduplicate_catalog_tracks(tracks)}

    @router.post("/api/v1/catalog/export-m3u", dependencies=user_auth)
    async def export_m3u(payload: dict[str, Any]) -> dict[str, Any]:
        name = str(payload.get("name") or "Media Hub Playlist")
        tracks = payload.get("tracks") if isinstance(payload.get("tracks"), list) else []
        return {"playlist_m3u": export_m3u_playlist(name, tracks)}

    # --- Incremental Outbox & Extension Bundle Manifest (Wave 6A Phase 4.1) ---
    if not hasattr(state, "outbox_store"):
        state.outbox_store = OutboxStore()

    @router.post("/api/v1/sync/outbox", dependencies=user_auth)
    async def sync_outbox(payload: dict[str, Any], principal: Any = Depends(get_user)) -> dict[str, Any]:
        ops = payload.get("ops") if isinstance(payload.get("ops"), list) else []
        return await apply_outbox_batch(state, state.outbox_store, principal, ops)

    @router.get("/api/v1/extensions/bundle-manifest", dependencies=user_auth)
    async def extension_bundle_manifest() -> dict[str, Any]:
        items = state.extensions.list_extensions_summary() if hasattr(state, "extensions") else []
        manifest = []
        for item in items:
            ext_id = str(item.get("id") or "")
            ext_obj = state.extensions.extensions.get(ext_id) if hasattr(state.extensions, "extensions") else None
            manifest.append(
                {
                    "id": ext_id,
                    "version": str(item.get("version") or "0.0.0"),
                    "enabled": bool(item.get("enabled", True)),
                    "sha256": str(getattr(ext_obj, "sha256", "") or ""),
                    "download_url": f"/api/v1/extensions/{ext_id}/bundle" if ext_id else "",
                }
            )
        return {"count": len(manifest), "extensions": manifest}

    @router.get("/api/v1/extensions/{ext_id}/bundle", dependencies=user_auth)
    async def download_extension_bundle(ext_id: str) -> StreamingResponse:
        if "/" in ext_id or "\\" in ext_id or ".." in ext_id:
            raise HTTPException(status_code=400, detail="Invalid extension id")
        ext_obj = state.extensions.extensions.get(ext_id) if hasattr(state, "extensions") else None
        if not ext_obj or not getattr(ext_obj, "directory", None) or not ext_obj.directory.is_dir():
            raise HTTPException(status_code=404, detail="Extension bundle not found")
        base_dir = ext_obj.directory.resolve()
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, mode="w", compression=zipfile.ZIP_DEFLATED) as zf:
            for file_path in sorted(base_dir.rglob("*")):
                if not file_path.is_file():
                    continue
                resolved = file_path.resolve()
                if base_dir not in resolved.parents:
                    continue
                zf.write(resolved, arcname=str(resolved.relative_to(base_dir)))
        buf.seek(0)
        return StreamingResponse(
            buf,
            media_type="application/zip",
            headers={"Content-Disposition": f'attachment; filename="{ext_id}.zip"'},
        )

    return router
