"""Unit tests for media-hub repo_resolver ETag caching and HeartbeatMutex."""

from __future__ import annotations

import asyncio
import json
import sys
from pathlib import Path

import httpx

MEDIA_HUB_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(MEDIA_HUB_ROOT))

from app.ha_addon_base.release_cache import ETagReleaseCache  # noqa: E402
from app.repo_resolver import _resolve_github_repo, get_repo_sync_mutex  # noqa: E402


def test_repo_resolver_github_etag_304_cache(tmp_path: Path) -> None:
    cache = ETagReleaseCache(tmp_path / "repo_etag_cache.json", ttl_seconds=1800, force_cooldown_seconds=0)
    calls: list[str] = []

    async def handler(request: httpx.Request) -> httpx.Response:
        calls.append(f"{request.url}::{request.headers.get('if-none-match', '')}")
        if request.url.path.endswith("/index.json"):
            if request.headers.get("if-none-match") == '"idx-1"':
                return httpx.Response(status_code=304)
            return httpx.Response(
                status_code=200,
                headers={"ETag": '"idx-1"'},
                content=json.dumps({"name": "Test Feed", "extensions": [{"id": "ext.one"}]}).encode("utf-8"),
            )
        return httpx.Response(status_code=404)

    async def _run() -> None:
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
            first = await _resolve_github_repo(
                client,
                "https://github.com/org/repo",
                "org",
                "repo",
                {"User-Agent": "test"},
                cache=cache,
                force=True,
            )
            assert first is not None
            assert first["name"] == "Test Feed"
            assert first["extensions"] == [{"id": "ext.one"}]

            second = await _resolve_github_repo(
                client,
                "https://github.com/org/repo",
                "org",
                "repo",
                {"User-Agent": "test"},
                cache=cache,
                force=True,
            )
            assert second is not None
            assert second["extensions"] == [{"id": "ext.one"}]

    asyncio.run(_run())
    assert len(calls) == 2
    assert calls[1].endswith('::"idx-1"')


def test_repo_sync_mutex_stale_reclaim(tmp_path: Path) -> None:
    mutex = get_repo_sync_mutex(tmp_path)
    ok, _ = mutex.acquire(source="auto_update", run_id="sync-1", now=100.0)
    assert ok is True
    blocked, active = mutex.acquire(source="manual", run_id="sync-2", now=200.0)
    assert blocked is False
    assert active is not None and active["run_id"] == "sync-1"
    reclaimed, info = mutex.acquire(source="manual", run_id="sync-3", now=500.0)
    assert reclaimed is True
    assert info is not None and info["run_id"] == "sync-3"
    assert mutex.release() is True
