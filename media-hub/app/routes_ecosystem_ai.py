"""Ecosystem OmniRoute AI config, music recommendations, and AI playlist routes."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request

from .ai_music_engine import (
    DEFAULT_OMNIROUTE_MODEL,
    fetch_omniroute_music_recommendations,
    generate_ai_playlist,
    normalize_omniroute_url,
    public_ai_config,
    resolve_ai_config,
)


def _persist_ai_secret(state: Any, api_key: str) -> None:
    vault = getattr(state, "vault", None)
    if vault is not None and callable(getattr(vault, "set_secret", None)):
        if api_key:
            vault.set_secret("omniroute", api_key, note="OmniRoute AI music key")
        elif callable(getattr(vault, "delete_secret", None)):
            vault.delete_secret("omniroute")
        return
    cache = getattr(state, "_ai_secret_cache", None)
    if not isinstance(cache, dict):
        cache = {}
        state._ai_secret_cache = cache
    if api_key:
        cache["omniroute_api_key"] = api_key
    else:
        cache.pop("omniroute_api_key", None)


def _persist_ai_prefs(state: Any, updates: dict[str, Any]) -> None:
    if callable(getattr(state, "save_ui_prefs", None)):
        state.save_ui_prefs(updates)
        return
    existing = getattr(state, "ui_prefs", None)
    if not isinstance(existing, dict):
        existing = {}
        state.ui_prefs = existing
    existing.update(updates)


def build_ecosystem_ai_router(state: Any, get_user: Any) -> APIRouter:
    router = APIRouter()
    user_auth = [Depends(get_user)]

    @router.get("/ai-config", dependencies=user_auth)
    async def get_ai_config() -> dict[str, Any]:
        return public_ai_config(resolve_ai_config(state))

    @router.post("/ai-config", dependencies=user_auth)
    async def update_ai_config(request: Request) -> dict[str, Any]:
        try:
            payload = await request.json()
            if not isinstance(payload, dict):
                raise ValueError("JSON object required")
        except (ValueError, TypeError) as exc:
            raise HTTPException(status_code=400, detail=f"Invalid AI config payload: {exc}") from exc

        updates: dict[str, Any] = {}
        if "omniroute_url" in payload:
            try:
                updates["omniroute_url"] = normalize_omniroute_url(str(payload.get("omniroute_url") or ""))
            except ValueError as exc:
                raise HTTPException(status_code=400, detail=str(exc)) from exc
        if "omniroute_model" in payload:
            model = str(payload.get("omniroute_model") or "").strip()
            updates["omniroute_model"] = model or DEFAULT_OMNIROUTE_MODEL
        if updates:
            _persist_ai_prefs(state, updates)

        if "omniroute_api_key" in payload and payload.get("omniroute_api_key") is not None:
            _persist_ai_secret(state, str(payload.get("omniroute_api_key") or "").strip())

        return public_ai_config(resolve_ai_config(state))

    @router.get("/music/recommendations", dependencies=user_auth)
    async def music_recommendations(mood: str = "", limit: int = 12) -> dict[str, Any]:
        cfg = resolve_ai_config(state)
        ctx = {"mood": mood}
        return await fetch_omniroute_music_recommendations(cfg, ctx, limit=limit)

    @router.post("/music/ai-playlist", dependencies=user_auth)
    async def music_ai_playlist(request: Request) -> dict[str, Any]:
        try:
            payload = await request.json()
            if not isinstance(payload, dict):
                raise ValueError("JSON object required")
        except (ValueError, TypeError) as exc:
            raise HTTPException(status_code=400, detail=f"Invalid AI playlist payload: {exc}") from exc
        mood = str(payload.get("mood") or "")
        prompt = str(payload.get("prompt") or "")
        raw_limit = payload.get("limit", 12)
        try:
            limit = int(raw_limit)
        except (TypeError, ValueError) as exc:
            raise HTTPException(status_code=400, detail="limit must be an integer") from exc
        cfg = resolve_ai_config(state)
        return await generate_ai_playlist(cfg, mood=mood, prompt=prompt, limit=limit)

    return router
