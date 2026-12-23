"""Media playback, search, library, playlists, AI mix, lyrics, and cast MCP tools for Media Hub."""

from __future__ import annotations

import asyncio
import json
from typing import Any

from .search_normalizer import normalize_search_entries


def register_media_tools(core: Any, state: Any) -> None:
    """Register core media playback, search, library, AI, lyrics, and cast tools on ``core``."""

    @core.tool(
        "media_get_status",
        "Get current Media Hub status, playback state, active track, volume, mute, CDP, and loaded extensions.",
        read_only=True,
        category="media",
    )
    async def _get_status(_args: dict[str, Any]) -> dict[str, Any]:
        return {
            "service": state.status_payload(),
            "playback": state.playback_state(),
        }

    @core.tool(
        "media_search",
        "Search music, artists, albums, and media across installed Media Hub extensions (hybrid catalog).",
        {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Search query"},
                "limit": {"type": "integer", "default": 20},
            },
            "required": ["query"],
        },
        read_only=True,
        category="media",
    )
    async def _search(args: dict[str, Any]) -> dict[str, Any]:
        query = str(args.get("query") or "").strip()
        if not query:
            return {"query": "", "results": []}
        limit = max(1, min(int(args.get("limit") or 20), 100))
        raw = await asyncio.to_thread(state.extensions.call_additive, "search", {"query": query, "limit": limit})
        normalized = normalize_search_entries(raw) if isinstance(raw, list) else raw
        return {"query": query, "results": normalized}

    @core.tool(
        "media_play",
        "Play a track, URI, playlist, or query via the active Media Hub playback bridge.",
        {
            "type": "object",
            "properties": {
                "uri": {"type": "string"},
                "query": {"type": "string"},
                "track": {"type": "object"},
                "position_ms": {"type": "integer"},
            },
        },
        read_only=False,
        category="media",
    )
    async def _play(args: dict[str, Any]) -> dict[str, Any]:
        cmd: dict[str, Any] = {"action": "play"}
        for k in ("uri", "query", "track", "position_ms"):
            if args.get(k) is not None:
                cmd[k] = args[k]
        return await state.dispatch_playback_command(cmd)

    @core.tool(
        "media_control",
        "Control playback (action: play|pause|toggle|next|prev|stop|seek|volume|mute|unmute|shuffle|repeat).",
        {
            "type": "object",
            "properties": {
                "action": {
                    "type": "string",
                    "enum": [
                        "play",
                        "pause",
                        "toggle",
                        "next",
                        "prev",
                        "stop",
                        "seek",
                        "volume",
                        "mute",
                        "unmute",
                        "shuffle",
                        "repeat",
                    ],
                },
                "volume": {"type": "number", "description": "0.0 to 1.0"},
                "position_ms": {"type": "integer"},
                "enabled": {"type": "boolean"},
                "mode": {"type": "string"},
            },
            "required": ["action"],
        },
        read_only=False,
        category="media",
    )
    async def _control(args: dict[str, Any]) -> dict[str, Any]:
        return await state.dispatch_playback_command(dict(args))

    @core.tool(
        "media_queue_manage",
        "Inspect or manage the playback queue (action: list|add|remove|clear|reorder).",
        {
            "type": "object",
            "properties": {
                "action": {"type": "string", "enum": ["list", "add", "remove", "clear", "reorder"]},
                "item": {"type": "object"},
                "index": {"type": "integer"},
            },
            "required": ["action"],
        },
        read_only=False,
        category="media",
    )
    async def _queue_manage(args: dict[str, Any]) -> dict[str, Any]:
        res = await state.query_private_bridge("queue", dict(args))
        return {"ok": True, "action": args.get("action"), "result": res}

    @core.tool(
        "media_library_list",
        "List home shelves, liked items, playlists, and cached library metadata.",
        {"type": "object", "properties": {"section": {"type": "string", "default": "home"}}},
        read_only=True,
        category="library",
    )
    async def _library_list(args: dict[str, Any]) -> dict[str, Any]:
        section = str(args.get("section") or "home").strip().lower()
        if section == "home":
            return {"section": "home", "shelves": state.home_shelves()}
        res = await state.query_private_bridge("library", {"section": section})
        return {"section": section, "items": res}

    @core.tool(
        "media_playlist_manage",
        "Create, update, add/remove tracks, or inspect playlists via the extension bridge.",
        {
            "type": "object",
            "properties": {
                "action": {"type": "string", "enum": ["list", "create", "add_track", "remove_track", "delete"]},
                "playlist_id": {"type": "string"},
                "name": {"type": "string"},
                "track": {"type": "object"},
            },
            "required": ["action"],
        },
        read_only=False,
        category="library",
    )
    async def _playlist_manage(args: dict[str, Any]) -> dict[str, Any]:
        res = await state.query_private_bridge("playlist", dict(args))
        return {"ok": True, "action": args.get("action"), "result": res}

    @core.tool(
        "media_ai_vibe_mix",
        "Generate a mood/vibe mix playlist or smart shuffle recommendations.",
        {
            "type": "object",
            "properties": {
                "prompt": {"type": "string", "description": "Mood, genre, or vibe description"},
                "limit": {"type": "integer", "default": 20},
            },
            "required": ["prompt"],
        },
        read_only=False,
        category="ai",
    )
    async def _vibe_mix(args: dict[str, Any]) -> dict[str, Any]:
        from .ai_music_engine import generate_ai_playlist

        prompt = str(args.get("prompt") or "").strip()
        limit = max(1, min(int(args.get("limit") or 20), 50))
        res = await generate_ai_playlist(state, prompt=prompt, limit=limit)
        return {"ok": True, "prompt": prompt, "mix": res}

    @core.tool(
        "media_lyrics_get",
        "Fetch synced or plain lyrics for a track title and artist.",
        {
            "type": "object",
            "properties": {
                "title": {"type": "string"},
                "artist": {"type": "string"},
            },
            "required": ["title"],
        },
        read_only=True,
        category="media",
    )
    async def _lyrics_get(args: dict[str, Any]) -> dict[str, Any]:
        title = str(args.get("title") or "").strip()
        artist = str(args.get("artist") or "").strip()
        res = await state.query_private_bridge("lyrics", {"title": title, "artist": artist})
        return {"title": title, "artist": artist, "lyrics": res}

    @core.tool(
        "media_cast_list_targets",
        "List available Chromecast and hybrid cast output targets.",
        read_only=True,
        category="cast",
    )
    async def _cast_targets(_args: dict[str, Any]) -> dict[str, Any]:
        targets = await asyncio.to_thread(state.cast.list_devices) if hasattr(state.cast, "list_devices") else []
        return {"targets": json.loads(json.dumps(targets, default=str))}

    @core.tool(
        "media_cast_play",
        "Start casting current audio/track to a selected cast target.",
        {
            "type": "object",
            "properties": {
                "target": {"type": "string"},
                "url": {"type": "string"},
                "title": {"type": "string"},
            },
            "required": ["target"],
        },
        read_only=False,
        category="cast",
    )
    async def _cast_play(args: dict[str, Any]) -> dict[str, Any]:
        target = str(args.get("target") or "").strip()
        if hasattr(state.cast, "cast_stream"):
            res = await state.cast.cast_stream(
                target=target,
                url=str(args.get("url") or ""),
                title=str(args.get("title") or "Media Hub"),
            )
            return {"ok": True, "target": target, "result": res}
        return {"ok": False, "error": "cast_stream_unavailable"}
