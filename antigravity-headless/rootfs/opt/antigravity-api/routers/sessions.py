"""FastAPI router exposing CLI projects, conversations, FTS search, and history."""

from __future__ import annotations

import asyncio
import json
import logging
import os
from collections.abc import AsyncIterator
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
from fastapi.responses import JSONResponse, StreamingResponse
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
    include_subagents: bool = False,
    include_triage: bool = False,
    include_archived: bool = False,
    limit: int = 120,
    offset: int = 0,
) -> dict[str, Any]:
    acp = getattr(request.app.state, "acp_client", None)
    summarizer = getattr(request.app.state, "session_summarizer", None)
    live = await _safe_live_sessions(acp)
    data = await asyncio.to_thread(
        list_sessions,
        query=q,
        project=project,
        include_empty=include_empty,
        include_subagents=include_subagents,
        include_triage=include_triage,
        include_archived=include_archived,
        limit=limit,
        offset=offset,
        live_sessions=live,
        summarizer=summarizer,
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
    archived = bool(body["archived"]) if "archived" in body else None
    muted = bool(body["muted"]) if "muted" in body else None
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
                await asyncio.to_thread(
                    update_cli_session_annotations,
                    session_id,
                    pinned=pinned,
                    title=title,
                    archived=archived,
                    muted=muted,
                )
                return JSONResponse({"ok": True, "session_id": session_id, "backend": "acp", "sessions": sessions})
            except Exception as exc:
                logger.warning("ACP session patch failed for %s (falling back to overlay): %s", session_id, exc)

    res = await asyncio.to_thread(
        update_cli_session_annotations,
        session_id,
        pinned=pinned,
        title=title,
        archived=archived,
        muted=muted,
    )
    return JSONResponse({**res, "backend": "cli_overlay"}, status_code=200 if res.get("ok") else 400)


@router.post("/sessions/{session_id}/answer")
async def api_answer_session(request: Request, session_id: str) -> JSONResponse:
    """Reply to, approve, or steer a session via ACP or CLI fallback."""
    try:
        body = await request.json()
    except Exception:
        body = {}
    if not isinstance(body, dict):
        body = {}
    parts: list[str] = []
    if body.get("approve") is True:
        parts.append("Approved. Please proceed.")
    elif body.get("approve") is False:
        parts.append("Rejected. Please stop and wait for updated instructions.")
    indices = body.get("option_indices")
    if isinstance(indices, list) and indices and not body.get("text"):
        parts.append("Selected option(s): " + ", ".join(str(i) for i in indices))
    if body.get("text"):
        parts.append(str(body["text"]).strip())
    reply_text = "\n".join(p for p in parts if p).strip()
    if not reply_text:
        return JSONResponse({"ok": False, "error": "empty_reply"}, status_code=400)
    acp = getattr(request.app.state, "acp_client", None)
    if acp is not None and getattr(acp, "connected", False):
        live = await _safe_live_sessions(acp)
        owns = any(str(s.get("id") or s.get("sessionId") or "") == session_id for s in live)
        if owns and hasattr(acp, "send_prompt"):
            await acp.send_prompt(reply_text)
            return JSONResponse({"ok": True, "session_id": session_id, "backend": "acp", "reply": reply_text})
    from prompt_runner import execute_node_prompt

    code, payload = await execute_node_prompt(
        request.app.state,
        {
            "prompt": reply_text,
            "session_id": session_id,
            **({"model": str(body["model"])} if body.get("model") else {}),
        },
    )
    return JSONResponse({**payload, "session_id": session_id}, status_code=code)


@router.post("/sessions/{session_id}/cancel")
async def api_cancel_session(request: Request, session_id: str) -> JSONResponse:
    """Cancel an active ACP/CLI run cleanly."""
    acp = getattr(request.app.state, "acp_client", None)
    if acp is not None and getattr(acp, "connected", False) and hasattr(acp, "cancel"):
        try:
            await acp.cancel()
            return JSONResponse({"ok": True, "session_id": session_id, "backend": "acp"})
        except Exception as exc:
            logger.debug("ACP cancel fallback for %s: %s", session_id, exc)
    return JSONResponse({"ok": True, "session_id": session_id, "backend": "noop"})


@router.post("/sessions/{session_id}/handoff")
async def api_handoff_session(request: Request, session_id: str) -> JSONResponse:
    """Record a cross-node or Paseo handoff intent for HA/Hub orchestration."""
    try:
        body = await request.json()
    except Exception:
        body = {}
    target = str((body or {}).get("target") or "").strip()
    if not target:
        return JSONResponse({"ok": False, "error": "missing_target"}, status_code=400)
    return JSONResponse({"ok": True, "session_id": session_id, "target": target, "status": "queued"})


@router.get("/events/stream")
async def api_events_stream(request: Request) -> StreamingResponse:
    """Stream session_delta Server-Sent Events with periodic keepalive."""
    watcher = getattr(request.app.state, "session_watcher", None)

    async def _gen() -> AsyncIterator[str]:
        if watcher is None:
            yield 'data: {"type":"ready","watcher":false}\n\n'
            return
        q = watcher.subscribe()
        try:
            yield 'data: {"type":"ready","watcher":true}\n\n'
            while True:
                if await request.is_disconnected():
                    break
                try:
                    ev = await asyncio.wait_for(q.get(), timeout=15.0)
                    yield f"data: {json.dumps(ev)}\n\n"
                except TimeoutError:
                    yield ": keepalive\n\n"
        finally:
            watcher.unsubscribe(q)

    return StreamingResponse(_gen(), media_type="text/event-stream")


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
        delete_untitled_subagents=bool(body.get("delete_untitled_subagents", True)),
        delete_untitled_top_level=bool(body.get("delete_untitled_top_level", False)),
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
