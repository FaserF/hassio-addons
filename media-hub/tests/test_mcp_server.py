"""Unit tests for the opt-in Media Hub MCP server (/api/mcp)."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock

from fastapi import FastAPI
from fastapi.testclient import TestClient

MEDIA_HUB_ROOT = Path(__file__).resolve().parents[1]
if str(MEDIA_HUB_ROOT) not in sys.path:
    sys.path.insert(0, str(MEDIA_HUB_ROOT))

from app.routes_mcp import build_mcp_router  # noqa: E402


def _fake_state(*, enabled: bool, token: str, read_only: bool = False) -> SimpleNamespace:
    return SimpleNamespace(
        options={
            "mcp_enabled": enabled,
            "mcp_api_token": token,
            "mcp_read_only": read_only,
        },
        status_payload=lambda: {"service": "media-hub", "version": "1.5.0"},
        playback_state=lambda: {"state": "paused", "track": None, "volume": 0.8},
        home_shelves=lambda: [{"title": "Top"}],
        dispatch_playback_command=AsyncMock(return_value={"ok": True}),
        query_private_bridge=AsyncMock(return_value=[]),
        cast=SimpleNamespace(list_devices=lambda: [{"name": "Living Room TV"}]),
        together_rooms=SimpleNamespace(
            list_rooms=lambda: [], create_room=lambda *_a, **_k: SimpleNamespace(to_dict=lambda: {"id": "r1"})
        ),
        group_sessions=SimpleNamespace(sessions={}),
        pass_receiver=SimpleNamespace(last_transfer=None),
        mqtt_companion=SimpleNamespace(status=lambda: {"connected": True}),
        ws_bus=SimpleNamespace(broadcast=AsyncMock()),
        extensions=SimpleNamespace(
            call_additive=lambda *_a, **_k: [],
            private_capabilities_status=lambda: {"spotify_cdp": "available"},
            list_extensions_summary=lambda: [{"id": "demo"}],
        ),
    )


def test_media_hub_mcp_opt_in_and_tools(monkeypatch: object) -> None:
    monkeypatch.delenv("MCP_ENABLED", raising=False)  # type: ignore[attr-defined]
    monkeypatch.delenv("MCP_API_TOKEN", raising=False)  # type: ignore[attr-defined]
    monkeypatch.delenv("MCP_READ_ONLY", raising=False)  # type: ignore[attr-defined]

    app_off = FastAPI()
    app_off.include_router(build_mcp_router(_fake_state(enabled=False, token="tok")))
    assert TestClient(app_off).post("/api/mcp", json={"jsonrpc": "2.0", "id": 1, "method": "ping"}).status_code == 404

    app_on = FastAPI()
    app_on.include_router(build_mcp_router(_fake_state(enabled=True, token="media-tok")))
    c = TestClient(app_on)
    assert c.post("/api/mcp", json={"jsonrpc": "2.0", "id": 1, "method": "ping"}).status_code == 401

    r_list = c.post(
        "/api/mcp",
        headers={"Authorization": "Bearer media-tok"},
        json={"jsonrpc": "2.0", "id": 1, "method": "tools/list"},
    )
    assert r_list.status_code == 200
    names = {t["name"] for t in r_list.json()["result"]["tools"]}
    assert {
        "media_get_status",
        "media_search",
        "media_play",
        "media_control",
        "media_jellyfin_browse_search",
        "media_launcher_backups_list",
        "media_extensions_list",
    } <= names

    r_status = c.post(
        "/api/mcp?token=media-tok",
        json={"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "media_get_status"}},
    )
    data = json.loads(r_status.json()["result"]["content"][0]["text"])
    assert data["service"]["service"] == "media-hub"
    assert data["playback"]["volume"] == 0.8
