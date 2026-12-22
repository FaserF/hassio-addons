"""FastAPI router exposing CLI projects, conversations, FTS search, and history."""

from __future__ import annotations

import asyncio
import logging
from typing import Any

from cli_history import get_session_history, list_projects, list_sessions
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

logger = logging.getLogger("antigravity.routers.sessions")

router = APIRouter(prefix="/api", tags=["sessions"])


async def _safe_live_sessions(acp: Any) -> list[dict[str, Any]]:
    if not acp or not hasattr(acp, "list_sessions"):
        return []
    try:
        res = await acp.list_sessions()
        return list(res) if isinstance(res, list) else []
    except Exception as exc:
        logger.debug("ACP list_sessions unavailable: %s", exc)
        return []


@router.get("/projects")
async def api_list_projects(include_empty: bool = False) -> dict[str, Any]:
    projects = await asyncio.to_thread(list_projects, include_empty=include_empty)
    return {"ok": True, "projects": projects}


@router.get("/sessions")
async def api_list_sessions(
    request: Request,
    q: str = "",
    project: str = "",
    include_empty: bool = False,
    limit: int = 120,
    offset: int = 0,
) -> dict[str, Any]:
    acp = getattr(request.app.state, "acp_client", None)
    live = await _safe_live_sessions(acp)
    data = await asyncio.to_thread(
        list_sessions,
        query=q,
        project=project,
        include_empty=include_empty,
        limit=limit,
        offset=offset,
        live_sessions=live,
    )
    return {"ok": True, **data}


@router.get("/sessions/{session_id}")
async def api_get_session(request: Request, session_id: str, limit: int = 200) -> JSONResponse:
    acp = getattr(request.app.state, "acp_client", None)
    live = await _safe_live_sessions(acp)
    is_live = any(str(s.get("id") or s.get("sessionId") or "") == session_id for s in live)
    data = await asyncio.to_thread(get_session_history, session_id, limit=limit, is_live=is_live)
    return JSONResponse(data, status_code=200 if data.get("ok") else 404)


@router.patch("/sessions/{session_id}")
async def api_patch_session(request: Request, session_id: str) -> JSONResponse:
    acp = getattr(request.app.state, "acp_client", None)
    if acp is None:
        return JSONResponse({"ok": False, "error": "acp_unavailable"}, status_code=503)
    try:
        body = await request.json()
    except Exception:
        body = {}
    if not isinstance(body, dict):
        body = {}
    try:
        sessions = None
        if "pinned" in body and hasattr(acp, "pin_session"):
            sessions = await acp.pin_session(session_id, pinned=bool(body["pinned"]))
        if "title" in body and str(body["title"]).strip() and hasattr(acp, "rename_session"):
            sessions = await acp.rename_session(session_id, title=str(body["title"]).strip())
        return JSONResponse({"ok": True, "session_id": session_id, "sessions": sessions})
    except Exception as exc:
        logger.warning("Session patch failed for %s: %s", session_id, exc)
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=500)


@router.delete("/sessions/{session_id}")
async def api_delete_session(request: Request, session_id: str) -> JSONResponse:
    acp = getattr(request.app.state, "acp_client", None)
    if acp is None or not hasattr(acp, "delete_session"):
        return JSONResponse({"ok": False, "error": "delete_unavailable"}, status_code=503)
    try:
        sessions = await acp.delete_session(session_id)
        return JSONResponse({"ok": True, "session_id": session_id, "sessions": sessions})
    except Exception as exc:
        logger.warning("Session delete failed for %s: %s", session_id, exc)
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=500)
