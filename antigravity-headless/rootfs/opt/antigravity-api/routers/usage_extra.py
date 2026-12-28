"""Extra usage endpoints extracted from routers/usage.py."""

from __future__ import annotations

import asyncio
import logging
from typing import Any

import aiohttp
from cli_history import list_sessions
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

logger = logging.getLogger("antigravity.routers.usage_extra")
extra_router = APIRouter()


@extra_router.get("/sessions")
async def usage_sessions(request: Request) -> dict[str, Any]:
    from routers.usage import _fetch_um_json

    data = await _fetch_um_json(request.app.state.http_client, "/api/sessions/list")
    if data is not None:
        return {"ok": True, "sessions": data.get("sessions", data.get("items", []))}
    cli_data = await asyncio.to_thread(list_sessions, include_empty=False, limit=100)
    return {"ok": True, "sessions": cli_data.get("sessions", []), "source": "cli_db"}


@extra_router.post("/sessions/migrate")
async def usage_sessions_migrate(request: Request) -> JSONResponse:
    from routers.usage import UM_URL

    hc: aiohttp.ClientSession = request.app.state.http_client
    body = await request.json()
    try:
        async with hc.post(
            f"{UM_URL}/api/session-migration/migrate",
            json=body,
            timeout=aiohttp.ClientTimeout(total=15),
        ) as resp:
            data = await resp.json(content_type=None)
            return JSONResponse(data if isinstance(data, dict) else {"ok": resp.status < 400}, status_code=resp.status)
    except Exception as exc:
        logger.warning("Usage session migration failed: %s", exc)
        return JSONResponse({"ok": False, "error": "migration_failed"}, status_code=502)


@extra_router.get("/heatmap")
async def usage_heatmap(request: Request) -> dict[str, Any]:
    from routers.usage import _fetch_um_json

    data = await _fetch_um_json(request.app.state.http_client, "/api/telemetry")
    consumption = (data or {}).get("consumption") or {}
    return {
        "ok": data is not None,
        "trendSeries": consumption.get("trendSeries", []),
        "monthlySeries": consumption.get("monthlySeries", []),
    }


@extra_router.get("/export")
async def usage_export(request: Request, format: str = "json") -> JSONResponse:
    from routers.usage import collect_usage_summary

    summary = await collect_usage_summary(request.app.state.http_client)
    return JSONResponse({"ok": True, "format": format, "data": summary})


@extra_router.get("/accounts/overview")
async def usage_accounts_overview(
    provider: str = "all",
    status: str = "all",
    node: str = "",
    q: str = "",
    sort: str = "priority",
    events_limit: int = 30,
) -> JSONResponse:
    """Return filterable central account health/quota overview with switch & re-auth events (0 API calls)."""
    from account_events import build_accounts_overview
    from quota_service import get_cached_accounts_snapshot

    snap = await asyncio.to_thread(get_cached_accounts_snapshot)
    items = list((snap.get("account_quotas") or {}).values())
    overview = await asyncio.to_thread(
        build_accounts_overview,
        items,
        provider=provider,
        status_filter=status,
        node_filter=node,
        search=q,
        sort_by=sort,
        events_limit=events_limit,
    )
    overview["active_account"] = snap.get("active_account")
    overview["last_probe"] = snap.get("last_probe")
    return JSONResponse(overview)
