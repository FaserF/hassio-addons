"""Unit tests for shared ha_addon_base Python package and s6 shared script sync."""

from __future__ import annotations

import sys
from pathlib import Path
from unittest.mock import patch

import pytest
from fastapi import Depends
from fastapi.testclient import TestClient

REPO_ROOT = Path(__file__).resolve().parent.parent
SHARED_PARENT = REPO_ROOT / ".shared"
SCRIPTS_DIR = REPO_ROOT / ".scripts"
for p in (str(SHARED_PARENT), str(SCRIPTS_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

from ha_addon_base import (  # noqa: E402
    SupervisorClient,
    WebSocketBus,
    configure_logging,
    create_addon_app,
    load_addon_options,
    require_internal_or_token_auth,
)
from sync_shared_base import sync_all  # noqa: E402


def test_ingress_prefix_middleware_prefers_x_forwarded_prefix() -> None:
    app = create_addon_app(title="Shared Test", version="1.0.0")

    @app.get("/api/v1/ping", dependencies=[Depends(require_internal_or_token_auth)])
    async def _ping() -> dict[str, bool]:
        return {"pong": True}

    client = TestClient(app)
    resp = client.get(
        "/api/hassio_ingress/abc123/api/v1/ping",
        headers={"X-Forwarded-Prefix": "/api/hassio_ingress/abc123"},
    )
    assert resp.status_code == 200
    assert resp.json() == {"pong": True}

    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"


def test_load_addon_options_and_logging(tmp_path: Path) -> None:
    opts = tmp_path / "options.json"
    opts.write_text('{"log_level": "debug", "audio_format": "flac"}', encoding="utf-8")
    loaded = load_addon_options(tmp_path)
    assert loaded["audio_format"] == "flac"
    logger = configure_logging("test_shared", loaded["log_level"])
    assert logger.name == "test_shared"


@pytest.mark.asyncio
async def test_supervisor_client_discovery_posts_payload() -> None:
    captured: dict = {}

    class _FakeResp:
        status = 200

        async def json(self):
            return {"data": {"hostname": "test-host", "slug": "test-slug", "version": "1.0.0"}}

        async def text(self):
            return "ok"

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return False

    class _FakeSession:
        def get(self, url, headers=None):
            return _FakeResp()

        def post(self, url, json=None, headers=None):
            captured["url"] = url
            captured["json"] = json
            return _FakeResp()

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return False

    with (
        patch.dict("os.environ", {"SUPERVISOR_TOKEN": "sup_tok_123"}),
        patch("ha_addon_base.supervisor.aiohttp.ClientSession", return_value=_FakeSession()),
    ):
        sup = SupervisorClient()
        ok = await sup.register_discovery("media_hub", {"host": "test-host", "port": 8098}, attempts=1)
        assert ok is True
        assert captured["url"] == "http://supervisor/discovery"
        assert captured["json"]["service"] == "media_hub"


def test_websocket_bus_and_sync_check() -> None:
    bus = WebSocketBus()
    assert bus.client_count == 0
    drifts = sync_all(check_only=True)
    assert drifts == [], f"Run python .scripts/sync_shared_base.py; drifted: {drifts}"
