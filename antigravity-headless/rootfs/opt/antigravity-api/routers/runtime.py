"""FastAPI routes for runtime threads, routines, checkpoints, git ops, SDK, and /ws."""

from __future__ import annotations

import asyncio
import json
import logging
from pathlib import Path
from typing import Any

from artifacts import resolve_artifact_image
from fastapi import APIRouter, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, JSONResponse, Response
from git_ops import git_diff, git_discard, git_stage, git_status
from quota_service import probe_all_accounts_quota
from runtime_api import handle_runtime_delete, handle_runtime_get, handle_runtime_post

logger = logging.getLogger("antigravity.routers.runtime")

router = APIRouter(tags=["runtime"])


def _norm_runtime_path(path: str) -> str:
    return path if path.startswith("/api/") else f"/api{path}"


@router.get("/threads")
@router.get("/routines")
@router.get("/checkpoints")
@router.get("/api/threads")
@router.get("/api/routines")
@router.get("/api/checkpoints")
@router.get("/api/diagnostics/latest")
async def runtime_get(request: Request) -> JSONResponse:
    store = request.app.state.runtime_store
    status_code, payload = handle_runtime_get(store, _norm_runtime_path(request.url.path), dict(request.query_params))
    return JSONResponse(payload, status_code=status_code)


@router.post("/threads")
@router.post("/routines")
@router.post("/checkpoints")
@router.post("/api/threads")
@router.post("/api/routines")
@router.post("/api/checkpoints")
@router.post("/api/maintenance/cleanup")
async def runtime_post(request: Request) -> JSONResponse:
    store = request.app.state.runtime_store
    engine = request.app.state.proactive_engine
    acp = request.app.state.acp_client
    try:
        body = await request.json()
    except Exception:
        body = {}
    status_code, payload = await handle_runtime_post(
        store,
        _norm_runtime_path(request.url.path),
        body if isinstance(body, dict) else {},
        engine=engine,
        default_session_id=acp.active_session_id,
    )
    return JSONResponse(payload, status_code=status_code)


@router.delete("/api/routines/{routine_id}")
async def runtime_delete_routine(request: Request, routine_id: str) -> JSONResponse:
    store = request.app.state.runtime_store
    status_code, payload = handle_runtime_delete(store, f"/api/routines/{routine_id}")
    return JSONResponse(payload, status_code=status_code)


@router.get("/api/git/status")
async def api_git_status(request: Request) -> dict[str, Any]:
    cwd = Path(str(request.query_params.get("cwd") or request.app.state.acp_client.cwd))
    return await git_status(cwd)


@router.get("/api/git/diff")
async def api_git_diff(request: Request) -> dict[str, Any]:
    cwd = Path(str(request.query_params.get("cwd") or request.app.state.acp_client.cwd))
    path = request.query_params.get("path") or ""
    return await git_diff(cwd, path)


@router.post("/api/git/stage")
async def api_git_stage(request: Request) -> dict[str, Any]:
    body = await request.json()
    cwd = Path(str((body or {}).get("cwd") or request.app.state.acp_client.cwd))
    path = str((body or {}).get("path") or "")
    return await git_stage(cwd, path)


@router.post("/api/git/discard")
async def api_git_discard(request: Request) -> dict[str, Any]:
    body = await request.json()
    cwd = Path(str((body or {}).get("cwd") or request.app.state.acp_client.cwd))
    path = str((body or {}).get("path") or "")
    return await git_discard(cwd, path)


@router.get("/api/artifact-file", response_model=None)
async def api_artifact_file(path: str = "", session_id: str = "") -> Response:
    resolved = (
        resolve_artifact_image(session_id or "default", path)
        if session_id
        else (Path(path) if Path(path).is_file() else None)
    )
    if not resolved or not Path(resolved).is_file():
        return JSONResponse({"ok": False, "error": "not_found"}, status_code=404)
    return FileResponse(resolved)


@router.get("/api/sdk/status")
async def api_sdk_status(request: Request) -> dict[str, Any]:
    return request.app.state.sdk_runner.status()


@router.post("/api/sdk/run")
async def api_sdk_run(request: Request) -> JSONResponse:
    body = await request.json()
    prompt = str((body or {}).get("prompt") or "").strip()
    if not prompt:
        return JSONResponse({"ok": False, "error": "missing_prompt"}, status_code=400)
    res = await request.app.state.sdk_runner.run_prompt(
        prompt,
        cwd=(body or {}).get("cwd"),
        model=(body or {}).get("model"),
    )
    return JSONResponse(res, status_code=200 if res.get("ok") else 503)


@router.post("/api/omniroute/sync-models")
async def api_omniroute_sync_models(request: Request) -> JSONResponse:
    """Sync OmniRoute custom models into models.json and optionally restart ACP."""
    try:
        body = await request.json()
    except Exception:
        body = {}
    force = bool((body or {}).get("force", False))
    restart_acp = bool((body or {}).get("restart_acp", True))
    from sync_omniroute_models import sync_omniroute_models

    res = await asyncio.to_thread(sync_omniroute_models, force=force)
    if res.get("ok") and restart_acp:
        acp = request.app.state.acp_client
        try:
            await acp.restart()
            await acp.new_session()
            res["acpRestarted"] = True
        except Exception as exc:
            logger.warning("ACP restart after OmniRoute model sync failed: %s", exc)
            res["acpRestarted"] = False
    return JSONResponse(res, status_code=200 if res.get("ok") or res.get("skipped") else 500)


@router.websocket("/ws")
async def websocket_endpoint(ws: WebSocket) -> None:
    await ws.accept()
    clients: set[WebSocket] = ws.app.state.ws_clients
    clients.add(ws)
    acp = ws.app.state.acp_client
    scrum_store = ws.app.state.scrum_store
    sdk = ws.app.state.sdk_runner

    try:
        await ws.send_json(
            {
                "type": "init",
                "connected": bool(acp.connected),
                "isRunning": bool(acp.is_running),
                "activeSessionId": acp.active_session_id,
                "cwd": acp.cwd,
                "sdkAvailable": sdk.is_available(),
                "scrumTasks": scrum_store.list_tasks(),
            }
        )
        try:
            quotas = await asyncio.to_thread(probe_all_accounts_quota)
            await ws.send_json({"type": "accounts_quota", "data": quotas})
        except Exception as exc:
            logger.debug("Initial WS quota push failed: %s", exc)
        while True:
            raw = await ws.receive_text()
            try:
                msg = json.loads(raw)
            except ValueError:
                continue
            action = str(msg.get("type") or msg.get("action") or "")
            if action == "ping":
                await ws.send_json({"type": "pong"})
            elif action == "prompt":
                prompt = str(msg.get("prompt") or "").strip()
                backend = str(msg.get("backend") or "acp").lower()
                if not prompt:
                    continue
                if backend == "sdk" and sdk.is_available():

                    async def _stream_chunk(chunk: str) -> None:
                        await ws.send_json({"type": "sdk_chunk", "text": chunk})

                    res = await sdk.run_prompt(
                        prompt,
                        cwd=msg.get("cwd") or acp.cwd,
                        model=msg.get("model"),
                        stream_cb=_stream_chunk,
                    )
                    await ws.send_json({"type": "sdk_done", **res})
                else:
                    await acp.ensure_connected()
                    if not acp.active_session_id:
                        await acp.new_session()
                    await acp.send_prompt(prompt)
            elif action == "cancel":
                if acp.connected and acp.active_session_id:
                    await acp.cancel()
    except WebSocketDisconnect:
        pass
    except Exception as exc:
        logger.debug("WS client error: %s", exc)
    finally:
        clients.discard(ws)
