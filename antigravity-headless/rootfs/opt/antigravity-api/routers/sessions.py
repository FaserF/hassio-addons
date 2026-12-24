"""FastAPI router exposing CLI projects, conversations, FTS search, and history."""

from __future__ import annotations

import asyncio
import logging
import os
from typing import Any

from cli_history import (
    delete_cli_session,
    get_session_history,
    list_projects,
    list_sessions,
    update_cli_session_annotations,
)
from config import CLI_DATA_DIR
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from prompt_runner import run_compact_session
from session_cleanup import CleanupConfig, run_cleanup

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


@router.post("/sessions/{session_id}/compact")
async def api_compact_session(session_id: str) -> JSONResponse:
    code, payload = await asyncio.to_thread(run_compact_session, session_id)
    return JSONResponse(payload, status_code=code)


@router.patch("/sessions/{session_id}")
async def api_patch_session(request: Request, session_id: str) -> JSONResponse:
    acp = getattr(request.app.state, "acp_client", None)
    try:
        body = await request.json()
    except Exception:
        body = {}
    if not isinstance(body, dict):
        body = {}
    pinned = bool(body["pinned"]) if "pinned" in body else None
    title = str(body["title"]).strip() if "title" in body and str(body["title"]).strip() else None

    if acp is not None and getattr(acp, "connected", False):
        live = await _safe_live_sessions(acp)
        owns = any(str(s.get("id") or s.get("sessionId") or "") == session_id for s in live)
        if owns:
            try:
                sessions = None
                if pinned is not None and hasattr(acp, "pin_session"):
                    sessions = await acp.pin_session(session_id, pinned=pinned)
                if title is not None and hasattr(acp, "rename_session"):
                    sessions = await acp.rename_session(session_id, title=title)
                # Also mirror to sidecar overlay for consistent persistence across restarts
                await asyncio.to_thread(update_cli_session_annotations, session_id, pinned=pinned, title=title)
                return JSONResponse({"ok": True, "session_id": session_id, "backend": "acp", "sessions": sessions})
            except Exception as exc:
                logger.warning("ACP session patch failed for %s (falling back to overlay): %s", session_id, exc)

    res = await asyncio.to_thread(update_cli_session_annotations, session_id, pinned=pinned, title=title)
    return JSONResponse({**res, "backend": "cli_overlay"}, status_code=200 if res.get("ok") else 400)


@router.delete("/sessions/{session_id}")
async def api_delete_session(request: Request, session_id: str) -> JSONResponse:
    acp = getattr(request.app.state, "acp_client", None)
    if acp is not None and getattr(acp, "connected", False) and hasattr(acp, "delete_session"):
        live = await _safe_live_sessions(acp)
        owns = any(str(s.get("id") or s.get("sessionId") or "") == session_id for s in live)
        if owns:
            try:
                sessions = await acp.delete_session(session_id)
                return JSONResponse({"ok": True, "session_id": session_id, "backend": "acp", "sessions": sessions})
            except Exception as exc:
                logger.warning("ACP session delete failed for %s (falling back to CLI): %s", session_id, exc)

    res = await asyncio.to_thread(delete_cli_session, session_id)
    code = int(res.pop("status_code", 200 if res.get("ok") else 400))
    return JSONResponse({**res, "backend": "cli"}, status_code=code)


@router.post("/sessions/cleanup")
async def api_cleanup_sessions(request: Request) -> JSONResponse:
    """Preview or execute cleanup of expired, spam, and archived-repo conversations."""
    try:
        body = await request.json()
    except Exception:
        body = {}
    if not isinstance(body, dict):
        body = {}
    acp = getattr(request.app.state, "acp_client", None)
    live = await _safe_live_sessions(acp)
    live_ids = {str(s.get("id") or s.get("sessionId") or "") for s in live if s}
    cfg = CleanupConfig(
        dry_run=bool(body.get("dry_run", True)),
        older_than_days=max(0, int(body.get("older_than_days", 7))),
        delete_spam=bool(body.get("delete_spam", True)),
        delete_archived_repos=bool(body.get("delete_archived_repos", True)),
        archived_repos={str(r).strip() for r in (body.get("archived_repos") or []) if str(r).strip()},
        active_repos={str(r).strip() for r in (body.get("active_repos") or []) if str(r).strip()},
        include_desktop_store=bool(body.get("include_desktop_store", True)),
        ingest_to_pgvector=bool(body.get("ingest_to_pgvector", False)),
        require_ingest_success=bool(body.get("require_ingest_success", True)),
        pgvector_dsn=str(body.get("pgvector_dsn") or os.environ.get("PGVECTOR_DSN") or "").strip(),
        embed_url=str(body.get("embed_url") or os.environ.get("AGY_EMBED_URL") or "").strip(),
        pg_ingest_url=str(body.get("pg_ingest_url") or os.environ.get("AGY_PG_INGEST_URL") or "").strip(),
        node_name=str(body.get("node_name") or os.environ.get("AGY_NODE") or "").strip(),
    )
    report = await asyncio.to_thread(run_cleanup, CLI_DATA_DIR, cfg, live_session_ids=live_ids)
    return JSONResponse(report)
