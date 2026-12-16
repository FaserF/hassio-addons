"""REST API handlers for the 24/7 Scrum Dashboard, live repos, subtasks, and OmniRoute pre-filter."""

from __future__ import annotations

import logging
from typing import Any

import aiohttp
from aiohttp import web
from prompt_prefilter import check_omniroute_available, prefilter_prompt
from repo_discovery import discover_repos
from scrum_orchestrator import ScrumOrchestrator
from scrum_store import ScrumStore

logger = logging.getLogger("antigravity.scrum_api")


def register_scrum_routes(
    app: web.Application,
    *,
    scrum_store: ScrumStore,
    get_orchestrator: Any,
    get_http_client: Any,
    acp_client: Any,
) -> None:
    """Register /api/repos and /api/scrum/* routes on the aiohttp application."""

    async def handle_repos(_request: web.Request) -> web.Response:
        settings = scrum_store.get_settings()
        roots = list(settings.get("workspace_roots") or [])
        if acp_client.cwd and acp_client.cwd not in roots:
            roots.insert(0, acp_client.cwd)
        repos = await discover_repos(roots, settings.get("custom_repos") or [])
        return web.json_response({"ok": True, "repos": repos, "activeCwd": acp_client.cwd})

    async def handle_scrum_state(_request: web.Request) -> web.Response:
        hc: aiohttp.ClientSession | None = get_http_client()
        omni_ok = await check_omniroute_available(hc) if hc is not None else False
        return web.json_response(
            {
                "ok": True,
                "tasks": scrum_store.list_tasks(),
                "settings": scrum_store.get_settings(),
                "dbBackend": scrum_store.backend_info(),
                "omnirouteAvailable": omni_ok,
                "activeSessionId": acp_client.active_session_id,
                "isRunning": acp_client.is_running,
            }
        )

    async def handle_upsert_task(request: web.Request) -> web.Response:
        try:
            body = await request.json()
        except Exception:
            return web.json_response({"ok": False, "error": "invalid_json"}, status=400)
        if not isinstance(body, dict):
            return web.json_response({"ok": False, "error": "invalid_body"}, status=400)

        task_id = request.match_info.get("task_id")
        if task_id:
            body["task_id"] = task_id
        task = scrum_store.upsert_task(body)
        orch: ScrumOrchestrator | None = get_orchestrator()
        if orch is not None:
            await orch.broadcast_state()
            if task.get("status") in ("planned", "queued"):
                await orch.tick()
        return web.json_response({"ok": True, "task": task})

    async def handle_delete_task(request: web.Request) -> web.Response:
        task_id = str(request.match_info.get("task_id") or "").strip()
        deleted = scrum_store.delete_task(task_id)
        orch: ScrumOrchestrator | None = get_orchestrator()
        if deleted and orch is not None:
            await orch.broadcast_state()
        return web.json_response({"ok": deleted}, status=200 if deleted else 404)

    async def handle_add_subtask(request: web.Request) -> web.Response:
        task_id = str(request.match_info.get("task_id") or "").strip()
        try:
            body = await request.json()
        except Exception:
            return web.json_response({"ok": False, "error": "invalid_json"}, status=400)
        prompt = str((body or {}).get("prompt") or "").strip()
        if not prompt:
            return web.json_response({"ok": False, "error": "missing_prompt"}, status=400)
        orch: ScrumOrchestrator | None = get_orchestrator()
        if orch is None:
            sub = scrum_store.add_subtask(task_id, prompt)
            return web.json_response({"ok": True, "subtask": sub})
        try:
            sub = await orch.add_subtask_and_enqueue(task_id, prompt)
            return web.json_response({"ok": True, "subtask": sub})
        except ValueError as err:
            return web.json_response({"ok": False, "error": str(err)}, status=404)

    async def handle_dispatch_now(request: web.Request) -> web.Response:
        task_id = str(request.match_info.get("task_id") or "").strip()
        task = scrum_store.get_task(task_id)
        if not task:
            return web.json_response({"ok": False, "error": "task_not_found"}, status=404)
        orch: ScrumOrchestrator | None = get_orchestrator()
        if orch is None:
            return web.json_response({"ok": False, "error": "orchestrator_not_ready"}, status=503)
        if acp_client.is_running:
            updated = scrum_store.upsert_task({"task_id": task_id, "status": "queued"})
            await orch.broadcast_state()
            return web.json_response({"ok": True, "queued": True, "task": updated})
        res = await orch.dispatch_task(task)
        return web.json_response(res)

    async def handle_prefilter(request: web.Request) -> web.Response:
        try:
            body = await request.json()
        except Exception:
            return web.json_response({"ok": False, "error": "invalid_json"}, status=400)
        hc: aiohttp.ClientSession | None = get_http_client()
        if hc is None:
            return web.json_response({"ok": False, "error": "http_client_not_ready"}, status=503)
        settings = scrum_store.get_settings()
        prompt = str((body or {}).get("prompt") or "")
        mode = str((body or {}).get("mode") or "new_chat")
        model = str((body or {}).get("model") or settings.get("omnifilter_model") or "auto/smart")
        repo_path = str((body or {}).get("repo_path") or "")
        res = await prefilter_prompt(hc, prompt, mode=mode, model=model, repo_path=repo_path)
        return web.json_response(res)

    async def handle_settings(request: web.Request) -> web.Response:
        if request.method == "GET":
            return web.json_response(
                {
                    "ok": True,
                    "settings": scrum_store.get_settings(),
                    "dbBackend": scrum_store.backend_info(),
                }
            )
        try:
            body = await request.json()
        except Exception:
            return web.json_response({"ok": False, "error": "invalid_json"}, status=400)
        if not isinstance(body, dict):
            return web.json_response({"ok": False, "error": "invalid_body"}, status=400)
        updated = scrum_store.update_settings(body)
        orch: ScrumOrchestrator | None = get_orchestrator()
        if orch is not None:
            await orch.broadcast_state()
        return web.json_response({"ok": True, "settings": updated})

    app.router.add_get("/api/repos", handle_repos)
    app.router.add_get("/api/scrum/tasks", handle_scrum_state)
    app.router.add_post("/api/scrum/tasks", handle_upsert_task)
    app.router.add_patch("/api/scrum/tasks/{task_id}", handle_upsert_task)
    app.router.add_delete("/api/scrum/tasks/{task_id}", handle_delete_task)
    app.router.add_post("/api/scrum/tasks/{task_id}/subtasks", handle_add_subtask)
    app.router.add_post("/api/scrum/tasks/{task_id}/dispatch", handle_dispatch_now)
    app.router.add_post("/api/scrum/prefilter", handle_prefilter)
    app.router.add_get("/api/scrum/settings", handle_settings)
    app.router.add_post("/api/scrum/settings", handle_settings)
