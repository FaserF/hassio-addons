"""Library, home shelves, filtered multi-plugin search, collection detail, history, and cache routes."""

from __future__ import annotations

import asyncio
from typing import Any

from fastapi import APIRouter, Depends

from .auth import AuthPrincipal
from .search_normalizer import normalize_search_entries

DEFAULT_NCS_TRACKS: list[dict[str, Any]] = [
    {
        "title": "On & On (feat. Daniel Levi)",
        "artist": "Cartoon",
        "subtitle": "NCS Release · Default Test Track",
        "album": "NoCopyrightSounds",
        "provider": "ncs_default",
        "type": "track",
        "duration_s": 208,
        "artwork": "https://i.ytimg.com/vi/K4DyBUG242c/hqdefault.jpg",
    },
    {
        "title": "Invincible",
        "artist": "DEAF KEV",
        "subtitle": "NCS Release · Default Test Track",
        "album": "NoCopyrightSounds",
        "provider": "ncs_default",
        "type": "track",
        "duration_s": 273,
        "artwork": "https://i.ytimg.com/vi/J2X5mJ3HDYE/hqdefault.jpg",
    },
]


def build_library_router(state: Any, get_user: Any, get_admin: Any) -> APIRouter:
    router = APIRouter()
    user_auth = [Depends(get_user)]
    admin_auth = [Depends(get_admin)]

    @router.get("/api/v1/search", dependencies=user_auth)
    async def search(
        q: str = "",
        limit: int = 20,
        item_type: str = "",
        source: str = "",
        principal: AuthPrincipal = Depends(get_user),
    ) -> dict[str, Any]:
        if not q.strip():
            return {"query": q, "items": [], "results": [], "bridge": None, "extensions": [], "sources": []}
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
        sources = sorted({str(it.get("provider") or "") for it in items if it.get("provider")})
        if source.strip():
            src_low = source.strip().lower()
            items = [it for it in items if str(it.get("provider") or "").lower() == src_low]
        if item_type.strip() and item_type.strip().lower() != "all":
            t_low = item_type.strip().lower()
            items = [it for it in items if str(it.get("type") or "track").lower() == t_low]
        return {
            "query": q,
            "items": items,
            "sources": sources,
            "bridge": bridge_val,
            "extensions": ext_list,
            "results": results,
        }

    @router.get("/api/v1/library", dependencies=user_auth)
    async def get_library(
        section: str = "overview",
        principal: AuthPrincipal = Depends(get_user),
    ) -> dict[str, Any]:
        home_ext = await asyncio.to_thread(state.extensions.call_additive, "home", {}) if section == "home" else []
        shelves = await asyncio.to_thread(state.home_shelves) if section == "home" else []
        bridge_lib = (
            None if principal.role == "guest" else await state.query_private_bridge("library", {"section": section})
        )
        return {"section": section, "bridge": bridge_lib, "extensions": home_ext, "shelves": shelves}

    @router.get("/api/v1/home", dependencies=user_auth)
    @router.get("/api/v1/library/home", dependencies=user_auth)
    async def get_home_shelves() -> dict[str, Any]:
        shelves = await asyncio.to_thread(state.home_shelves)
        if not shelves:
            await state.warm_extensions()
            shelves = await asyncio.to_thread(state.home_shelves)
        has_ncs_shelf = any(str(s.get("id") or "") == "default-ncs-test" for s in shelves)
        if not has_ncs_shelf and len(shelves) < 2:
            shelves = [
                {
                    "id": "default-ncs-test",
                    "title": "Quick Test · NCS Favorites",
                    "layout": "featured",
                    "items": [dict(t) for t in DEFAULT_NCS_TRACKS],
                },
                *shelves,
            ]
        return {
            "shelves": shelves,
            "ui_look": state.extensions.active_ui_look(),
        }

    @router.get("/api/v1/history/recent", dependencies=user_auth)
    async def get_recent_history() -> dict[str, Any]:
        stats = await state.cache.get_liked_and_frequent()
        items = stats.get("frequent") or stats.get("recent") or []
        return {"items": items, "liked": stats.get("liked") or []}

    @router.post("/api/v1/extensions/tap", dependencies=user_auth)
    @router.post("/api/v1/collection/detail", dependencies=user_auth)
    async def tap_extension_item(payload: dict[str, Any]) -> dict[str, Any]:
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

    @router.post("/api/v1/cache/clear", dependencies=admin_auth)
    async def clear_cache() -> dict[str, Any]:
        await state.db.prune_expired_cache(0)
        return {"ok": True}

    @router.post("/api/v1/user/like", dependencies=user_auth)
    async def toggle_user_like(track: dict[str, Any], liked: bool = True) -> dict[str, Any]:
        ckey = await state.cache.set_liked(track, liked)
        return {"ok": True, "canonical_key": ckey, "liked": liked}

    return router
