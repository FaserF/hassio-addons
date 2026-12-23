"""Incremental offline outbox sync & extension bundle manifest routes for Revera Media Hub."""

from __future__ import annotations

import hashlib
import logging
from collections import deque
from typing import Any

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from .auth import AuthPrincipal

_LOGGER = logging.getLogger("media_hub.sync_outbox")
_MAX_SEEN_IDS = 2000


class OutboxMutation(BaseModel):
    client_mutation_id: str = Field(..., min_length=1, max_length=128)
    kind: str = Field(..., min_length=1, max_length=64)
    payload: dict[str, Any] = Field(default_factory=dict)
    timestamp_ms: int = 0


class OutboxBatchRequest(BaseModel):
    mutations: list[OutboxMutation] = Field(default_factory=list, max_length=500)


def _ensure_seen_ring(state: Any, user_id: str) -> tuple[deque[str], set[str]]:
    rings = getattr(state, "_outbox_seen_rings", None)
    if rings is None:
        rings = {}
        state._outbox_seen_rings = rings
    entry = rings.get(user_id)
    if entry is None:
        entry = (deque(), set())
        rings[user_id] = entry
    return entry


def _apply_mutation(state: Any, user_id: str, mut: OutboxMutation) -> bool:
    kind = mut.kind.upper()
    store = getattr(state, "store", None)
    if kind == "QUEUE_SAVE" and store is not None and hasattr(store, "set_user_queue"):
        ids = mut.payload.get("ids")
        if isinstance(ids, list):
            store.set_user_queue([{"id": str(x)} for x in ids if x])
            return True
    if kind in {"LIKE", "UNLIKE", "PLAYLIST_ADD", "PLAYLIST_REMOVE", "HISTORY_SCROBBLE", "EQ_PRESET"}:
        _LOGGER.debug("Accepted outbox mutation kind=%s user=%s id=%s", kind, user_id, mut.client_mutation_id)
        return True
    return False


def build_sync_outbox_router(state: Any, get_user: Any) -> APIRouter:
    """Create `/api/v1/sync/outbox` and `/api/v1/extensions/bundle-manifest` routes."""
    router = APIRouter()
    user_auth = [Depends(get_user)]

    @router.post("/api/v1/sync/outbox", dependencies=user_auth)
    async def sync_outbox(
        req: OutboxBatchRequest,
        principal: AuthPrincipal = Depends(get_user),
    ) -> dict[str, Any]:
        ring, seen = _ensure_seen_ring(state, principal.user_id)
        applied: list[str] = []
        skipped_duplicates: list[str] = []
        queue_changed = False

        for mut in req.mutations:
            if mut.client_mutation_id in seen:
                skipped_duplicates.append(mut.client_mutation_id)
                continue
            ok = _apply_mutation(state, principal.user_id, mut)
            if ok:
                applied.append(mut.client_mutation_id)
                seen.add(mut.client_mutation_id)
                ring.append(mut.client_mutation_id)
                if mut.kind.upper() == "QUEUE_SAVE":
                    queue_changed = True
                while len(ring) > _MAX_SEEN_IDS:
                    seen.discard(ring.popleft())

        if queue_changed and hasattr(state, "ws_bus") and state.ws_bus is not None:
            await state.ws_bus.broadcast("state_updated", {"user_id": principal.user_id})

        server_rev = int(getattr(getattr(state, "store", None), "rev", 0) or 0)
        return {
            "applied": applied,
            "skipped_duplicates": skipped_duplicates,
            "server_rev": server_rev,
        }

    @router.get("/api/v1/extensions/bundle-manifest", dependencies=user_auth)
    async def get_extensions_bundle_manifest() -> dict[str, Any]:
        ext_mgr = getattr(state, "extensions", None)
        ext_map = getattr(ext_mgr, "extensions", {}) or {}
        items: list[dict[str, Any]] = []
        for ext_id, ext in ext_map.items():
            entry_js = ""
            ext_dir = getattr(ext, "directory", None)
            if ext_dir is not None:
                for candidate in ("index.js", "main.js", "entry.js"):
                    path = ext_dir / candidate
                    if path.is_file():
                        try:
                            entry_js = path.read_text(encoding="utf-8")
                            break
                        except OSError as exc:
                            _LOGGER.warning("Could not read extension script %s: %s", path, exc)
            digest = str(getattr(ext, "sha256", "") or "")
            if not digest and entry_js:
                digest = hashlib.sha256(entry_js.encode("utf-8")).hexdigest()
            manifest = getattr(ext, "manifest", None)
            actions_raw = getattr(manifest, "actions", {}) or {}
            items.append(
                {
                    "id": str(getattr(manifest, "id", ext_id) or ext_id),
                    "name": str(getattr(manifest, "name", ext_id) or ext_id),
                    "version": str(getattr(manifest, "version", "0.0.0") or "0.0.0"),
                    "enabled": bool(getattr(ext, "enabled", False)),
                    "sha256": digest,
                    "actions": sorted(str(k) for k in actions_raw),
                    "entry_js": entry_js,
                }
            )
        return {
            "extensions": items,
            "area_priorities": dict(getattr(ext_mgr, "area_priorities", {}) or {}),
        }

    return router
