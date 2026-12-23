"""Sessions, handoff, Jellyfin, Seerr, TV pairing, launcher backup, and extension MCP tools."""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

import httpx


def _jf_cfg(state: Any) -> tuple[str, str]:
    return (
        str(state.options.get("jellyfin_url") or "").strip().rstrip("/"),
        str(state.options.get("jellyfin_api_key") or "").strip(),
    )


def _seerr_cfg(state: Any) -> tuple[str, str]:
    return (
        str(state.options.get("seerr_url") or "").strip().rstrip("/"),
        str(state.options.get("seerr_api_key") or "").strip(),
    )


def _list_device_backups(data_dir: Path, device_id: str) -> list[dict[str, Any]]:
    dev_dir = data_dir / "launcher_backups" / device_id
    if not dev_dir.is_dir():
        return []
    out: list[dict[str, Any]] = []
    for meta_path in sorted(dev_dir.glob("*.json"), reverse=True):
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            if (dev_dir / f"{meta['backup_id']}.zip").is_file():
                out.append(meta)
        except (OSError, ValueError, KeyError):
            continue
    return out


def register_launcher_and_ecosystem_tools(core: Any, state: Any) -> None:
    """Register group sessions, handoff, Jellyfin/Seerr, TV pairing, backups, and extension tools."""
    data_dir = Path(os.getenv("DATA_DIR", "/data"))

    @core.tool(
        "media_group_sessions",
        "List or create synchronized Together Rooms / group listening sessions (action: list|create).",
        {
            "type": "object",
            "properties": {
                "action": {"type": "string", "enum": ["list", "create"], "default": "list"},
                "name": {"type": "string"},
                "queue_mode": {"type": "string", "default": "open_guest"},
            },
        },
        read_only=False,
        category="sessions",
    )
    async def _group_sessions(args: dict[str, Any]) -> dict[str, Any]:
        action = str(args.get("action") or "list")
        if action == "create":
            room = state.together_rooms.create_room(
                "mcp",
                name=str(args.get("name") or "Listening Room"),
                queue_mode=str(args.get("queue_mode") or "open_guest"),
            )
            return {"ok": True, "room": room.to_dict()}
        return {
            "together_rooms": state.together_rooms.list_rooms(),
            "group_sessions": list(state.group_sessions.sessions.keys()),
        }

    @core.tool(
        "media_handoff_transfer",
        "Inspect last playback/device handoff or trigger handoff payload transfer.",
        {
            "type": "object",
            "properties": {
                "action": {"type": "string", "enum": ["status", "transfer"], "default": "status"},
                "target_device": {"type": "string"},
            },
        },
        read_only=False,
        category="sessions",
    )
    async def _handoff(args: dict[str, Any]) -> dict[str, Any]:
        action = str(args.get("action") or "status")
        if action == "transfer":
            payload = {"target_device": str(args.get("target_device") or ""), "playback": state.playback_state()}
            await state.ws_bus.broadcast("handoff_request", payload)
            return {"ok": True, "handoff": payload}
        return {"last_transfer": state.pass_receiver.last_transfer, "playback": state.playback_state()}

    @core.tool(
        "media_jellyfin_browse_search",
        "Browse Jellyfin libraries or search movies/series/episodes via Media Hub's Jellyfin connector.",
        {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Optional search query (empty lists libraries)"},
                "limit": {"type": "integer", "default": 15},
            },
        },
        read_only=True,
        category="ecosystem",
    )
    async def _jellyfin_search(args: dict[str, Any]) -> dict[str, Any]:
        jf_url, jf_key = _jf_cfg(state)
        if not jf_url or not jf_key:
            return {"configured": False, "items": []}
        query = str(args.get("query") or "").strip()
        limit = max(1, min(int(args.get("limit") or 15), 50))
        headers = {"X-Emby-Token": jf_key}
        async with httpx.AsyncClient(timeout=10.0) as client:
            if not query:
                r = await client.get(f"{jf_url}/Library/VirtualFolders", headers=headers)
                r.raise_for_status()
                return {
                    "configured": True,
                    "libraries": [
                        {"id": f.get("ItemId"), "name": f.get("Name"), "type": f.get("CollectionType")}
                        for f in (r.json() or [])
                    ],
                }
            r = await client.get(
                f"{jf_url}/Items",
                headers=headers,
                params={"SearchTerm": query, "Recursive": "true", "Limit": limit},
            )
            r.raise_for_status()
            items = (r.json() or {}).get("Items") or []
            return {
                "configured": True,
                "query": query,
                "items": [
                    {
                        "id": it.get("Id"),
                        "name": it.get("Name"),
                        "type": it.get("Type"),
                        "year": it.get("ProductionYear"),
                    }
                    for it in items
                ],
            }

    @core.tool(
        "media_seerr_request_status",
        "Check Overseerr/Jellyseerr recent requests or search media availability.",
        {
            "type": "object",
            "properties": {
                "query": {"type": "string"},
                "limit": {"type": "integer", "default": 15},
            },
        },
        read_only=True,
        category="ecosystem",
    )
    async def _seerr_status(args: dict[str, Any]) -> dict[str, Any]:
        s_url, s_key = _seerr_cfg(state)
        if not s_url or not s_key:
            return {"configured": False, "results": []}
        limit = max(1, min(int(args.get("limit") or 15), 50))
        headers = {"X-Api-Key": s_key}
        async with httpx.AsyncClient(timeout=10.0) as client:
            query = str(args.get("query") or "").strip()
            endpoint = f"{s_url}/api/v1/search" if query else f"{s_url}/api/v1/request"
            params: dict[str, Any] = {"query": query} if query else {"take": limit, "sort": "added"}
            r = await client.get(endpoint, headers=headers, params=params)
            r.raise_for_status()
            return {"configured": True, "data": r.json()}

    @core.tool(
        "media_tv_pair_status",
        "Return Media Hub TV pairing endpoint info and connected MQTT companion status.",
        read_only=True,
        category="launcher",
    )
    async def _tv_pair_status(_args: dict[str, Any]) -> dict[str, Any]:
        return {
            "pairing_endpoints": {
                "start": "/api/v1/auth/tv/pair/start",
                "poll": "/api/v1/auth/tv/pair/poll",
                "approve": "/api/v1/auth/tv/pair/approve",
            },
            "mqtt_companion": state.mqtt_companion.status() if hasattr(state, "mqtt_companion") else {},
        }

    @core.tool(
        "media_launcher_backups_list",
        "List stored Android TV Launcher configuration backup snapshots per device.",
        {"type": "object", "properties": {"device_id": {"type": "string", "default": "default"}}},
        read_only=True,
        category="launcher",
    )
    async def _backups_list(args: dict[str, Any]) -> dict[str, Any]:
        dev = str(args.get("device_id") or "default").strip() or "default"
        return {"device_id": dev, "backups": _list_device_backups(data_dir, dev)}

    @core.tool(
        "media_launcher_backup_restore",
        "Return verified restore download metadata for a specific or latest launcher backup snapshot.",
        {
            "type": "object",
            "properties": {
                "device_id": {"type": "string", "default": "default"},
                "backup_id": {"type": "string"},
            },
        },
        read_only=False,
        category="launcher",
    )
    async def _backup_restore(args: dict[str, Any]) -> dict[str, Any]:
        dev = str(args.get("device_id") or "default").strip() or "default"
        bid = str(args.get("backup_id") or "").strip()
        backups = _list_device_backups(data_dir, dev)
        if not backups:
            return {"ok": False, "error": "no_backups_found"}
        selected = next((b for b in backups if b.get("backup_id") == bid), None) if bid else backups[0]
        if selected is None:
            return {"ok": False, "error": "backup_not_found"}
        return {
            "ok": True,
            "device_id": dev,
            "backup": selected,
            "download_path": f"/api/v1/launcher/backups/{selected['backup_id']}?device_id={dev}",
        }

    @core.tool(
        "media_extensions_list",
        "List all installed QuickJS/private Media Hub extensions and capability status.",
        read_only=True,
        category="extensions",
    )
    async def _extensions_list(_args: dict[str, Any]) -> dict[str, Any]:
        return {
            "capabilities": state.extensions.private_capabilities_status(),
            "extensions": state.extensions.list_extensions_summary(),
        }
