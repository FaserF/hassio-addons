"""FastAPI routes for the 24/7 Scrum Dashboard, repo discovery, and hybrid ACP/SDK dispatch."""

from __future__ import annotations

import logging
from typing import Any

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from prompt_prefilter import check_omniroute_available, prefilter_prompt
from repo_discovery import discover_repos
from scrum_orchestrator import ScrumOrchestrator
from scrum_store import ScrumStore

logger = logging.getLogger("antigravity.routers.scrum")

router = APIRouter(tags=["scrum"])


@router.get("/api/repos")
async def list_repos(request: Request) -> dict[str, Any]:
    store: ScrumStore = request.app.state.scrum_store
    acp = request.app.state.acp_client
    settings = store.get_settings()
    roots = list(settings.get("workspace_roots") or [])
    if acp.cwd and acp.cwd not in roots:
        roots.insert(0, acp.cwd)
    repos = await discover_repos(roots, settings.get("custom_repos") or [])
    return {"ok": True, "repos": repos, "activeCwd": acp.cwd}


@router.get("/api/scrum/state")
async def scrum_state(request: Request) -> dict[str, Any]:
    store: ScrumStore = request.app.state.scrum_store
    acp = request.app.state.acp_client
    sdk = request.app.state.sdk_runner
    hc = request.app.state.http_client
    omni_ok = await check_omniroute_available(hc) if hc is not None else False
    return {
        "ok": True,
        "tasks": store.list_tasks(),
        "settings": store.get_settings(),
        "dbBackend": store.backend_info(),
        "omnirouteAvailable": omni_ok,
        "sdkAvailable": sdk.is_available(),
        "activeSessionId": acp.active_session_id,
        "isRunning": acp.is_running,
    }


@router.get("/api/scrum/tasks")
async def list_tasks(request: Request) -> dict[str, Any]:
    store: ScrumStore = request.app.state.scrum_store
    return {"ok": True, "tasks": store.list_tasks()}


@router.post("/api/scrum/tasks")
@router.put("/api/scrum/tasks/{task_id}")
async def upsert_task(request: Request, task_id: str | None = None) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    if not isinstance(body, dict):
        return JSONResponse({"ok": False, "error": "invalid_body"}, status_code=400)
    if task_id:
        body["task_id"] = task_id

    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator | None = request.app.state.scrum_orchestrator
    task = store.upsert_task(body)
    if orch is not None:
        await orch.broadcast_state()
        if task.get("status") in ("planned", "queued"):
            await orch.tick()
    return JSONResponse({"ok": True, "task": task})


@router.delete("/api/scrum/tasks/{task_id}")
async def delete_task(request: Request, task_id: str) -> JSONResponse:
    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator | None = request.app.state.scrum_orchestrator
    deleted = store.delete_task(task_id)
    if orch is not None:
        await orch.broadcast_state()
    return JSONResponse({"ok": deleted}, status_code=200 if deleted else 404)


@router.post("/api/scrum/tasks/{task_id}/subtasks")
async def add_subtask(request: Request, task_id: str) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    prompt = str((body or {}).get("prompt") or "").strip()
    if not prompt:
        return JSONResponse({"ok": False, "error": "empty_prompt"}, status_code=400)

    orch: ScrumOrchestrator = request.app.state.scrum_orchestrator
    try:
        sub = await orch.add_subtask_and_enqueue(task_id, prompt)
        return JSONResponse({"ok": True, "subtask": sub})
    except ValueError as exc:
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=404)


@router.post("/api/scrum/tasks/{task_id}/dispatch")
async def dispatch_task(request: Request, task_id: str) -> JSONResponse:
    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator = request.app.state.scrum_orchestrator
    sdk = request.app.state.sdk_runner
    task = store.get_task(task_id)
    if not task:
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)

    body = {}
    try:
        body = await request.json()
    except Exception:
        body = {}
    backend = str((body or {}).get("backend") or task.get("backend") or "auto").lower()

    if backend == "sdk" and sdk.is_available():
        store.upsert_task({"task_id": task_id, "status": "running", "error_summary": ""})
        await orch.broadcast_state()
        res = await sdk.run_prompt(
            str(task.get("prompt") or ""),
            cwd=str(task.get("repo_path") or "") or None,
            model=str(task.get("model") or "") or None,
        )
        store.upsert_task(
            {
                "task_id": task_id,
                "status": "done" if res.get("ok") else "failed",
                "error_summary": "" if res.get("ok") else str(res.get("error") or "")[:500],
            }
        )
        await orch.broadcast_state()
        return JSONResponse(res)

    res = await orch.dispatch_task(task)
    return JSONResponse(res)


@router.post("/api/scrum/settings")
async def update_scrum_settings(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator | None = request.app.state.scrum_orchestrator
    settings = store.update_settings(body if isinstance(body, dict) else {})
    if orch is not None:
        await orch.broadcast_state()
    return JSONResponse({"ok": True, "settings": settings})


@router.post("/api/scrum/prefilter")
async def scrum_prefilter(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    prompt = str((body or {}).get("prompt") or "").strip()
    if not prompt:
        return JSONResponse({"ok": False, "error": "empty_prompt"}, status_code=400)
    mode = str((body or {}).get("mode") or "new_chat")
    model = str((body or {}).get("model") or "auto/smart")
    repo_path = str((body or {}).get("repo_path") or "")
    res = await prefilter_prompt(request.app.state.http_client, prompt, mode=mode, model=model, repo_path=repo_path)
    return JSONResponse(res)
