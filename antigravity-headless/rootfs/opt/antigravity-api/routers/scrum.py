"""FastAPI routes for the 24/7 Scrum Dashboard, comments, Sentinel intake, and GitHub sync."""

from __future__ import annotations

import logging
import time
from typing import Any

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from prompt_prefilter import check_omniroute_available, prefilter_prompt
from repo_discovery import discover_repos
from scrum_orchestrator import ScrumOrchestrator
from scrum_router import format_swarm_handoff, resolve_paseo_credentials
from scrum_store import ScrumStore

logger = logging.getLogger("antigravity.routers.scrum")
router = APIRouter(tags=["scrum"])

_SEVERITY_TO_PRIO = {"critical": "P0", "fatal": "P0", "error": "P1", "warning": "P2", "info": "P3"}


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
    orch: ScrumOrchestrator | None = getattr(request.app.state, "scrum_orchestrator", None)
    gh_sync = getattr(request.app.state, "scrum_github_sync", None)
    settings = store.get_settings()
    paseo_url, _ = resolve_paseo_credentials(settings)
    omni_ok = await check_omniroute_available(hc) if hc is not None else False
    gh_status = await gh_sync.check_status() if gh_sync is not None else {"enabled": False, "scope_ok": False}
    return {
        "ok": True,
        "tasks": store.list_tasks(),
        "settings": settings,
        "dbBackend": store.backend_info(),
        "omnirouteAvailable": omni_ok,
        "sdkAvailable": sdk.is_available(),
        "activeSessionId": acp.active_session_id,
        "isRunning": acp.is_running,
        "quotanapLight": orch.quotanap_light() if orch is not None else "green",
        "localNode": orch.local_node() if orch is not None else "standalone",
        "paseoAvailable": bool(paseo_url),
        "githubSync": gh_status,
    }


@router.get("/api/scrum/github/status")
async def github_status(request: Request) -> dict[str, Any]:
    gh_sync = getattr(request.app.state, "scrum_github_sync", None)
    if gh_sync is None:
        return {"ok": False, "enabled": False, "error": "github_sync_unavailable"}
    return {"ok": True, **(await gh_sync.check_status())}


@router.post("/api/scrum/github/sync")
async def github_sync_now(request: Request) -> JSONResponse:
    gh_sync = getattr(request.app.state, "scrum_github_sync", None)
    orch: ScrumOrchestrator | None = getattr(request.app.state, "scrum_orchestrator", None)
    if gh_sync is None:
        return JSONResponse({"ok": False, "error": "github_sync_unavailable"}, status_code=503)
    res = await gh_sync.sync_now()
    if orch is not None:
        await orch.broadcast_state()
    return JSONResponse(res)


@router.post("/api/scrum/intake/sentinel")
async def intake_sentinel(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    if not isinstance(body, dict):
        return JSONResponse({"ok": False, "error": "invalid_body"}, status_code=400)
    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator | None = getattr(request.app.state, "scrum_orchestrator", None)
    title = str(body.get("title") or "").strip()
    if not title:
        return JSONResponse({"ok": False, "error": "empty_title"}, status_code=400)
    severity = str(body.get("severity") or "error").lower()
    prio = str(body.get("priority") or _SEVERITY_TO_PRIO.get(severity, "P2")).upper()
    repo_full = str(body.get("repo_full_name") or "").strip()
    issue_num = body.get("issue_number")
    pr_num = body.get("pr_number")
    dedup_key = str(body.get("dedup_key") or "").strip()
    if not dedup_key and repo_full and issue_num:
        dedup_key = f"gh:{repo_full}#{int(issue_num)}"
    elif not dedup_key and body.get("issue_url"):
        dedup_key = f"url:{body['issue_url']}"
    elif not dedup_key:
        dedup_key = f"sentinel:{repo_full}:{title[:80].lower()}"
    settings = store.get_settings()
    auto_plan = bool(body.get("auto_plan", settings.get("auto_intake_auto_run", False)))
    src = str(body.get("source") or "sentinel")
    is_sec_alert = src in {
        "github_dependabot_alert",
        "github_code_scanning_alert",
        "github_secret_scanning_alert",
        "gitguardian_secret_alert",
    } or dedup_key.startswith(("gh-alert:", "gg-alert:"))
    status = str(body.get("status") or ("planned" if auto_plan or prio in ("P0", "P1") else "backlog")).lower()
    task = store.upsert_task(
        {
            "title": title[:200],
            "repo_full_name": repo_full,
            "repo_path": str(body.get("repo_path") or ""),
            "prompt": str(body.get("body") or title),
            "priority": prio,
            "status": status,
            "source": src,
            "dedup_key": dedup_key,
            "executor": str(body.get("executor") or "auto"),
            "autonomy_mode": str(body.get("autonomy_mode") or ("branch_pr" if is_sec_alert else "branch_pr")),
            "skill_preset": str(body.get("skill_preset") or ""),
            "branch_name": str(body.get("branch_name") or ""),
            "issue_number": None if is_sec_alert else (int(issue_num) if issue_num is not None else None),
            "issue_url": str(body.get("issue_url") or ""),
            "pr_number": int(pr_num) if pr_num is not None else None,
            "pr_url": str(body.get("pr_url") or ""),
        }
    )
    cmt_body = str(body.get("comment_body") or "").strip()
    if cmt_body:
        vis = str(body.get("comment_visibility") or "internal").lower()
        store.add_comment(
            str(task["task_id"]),
            cmt_body,
            author=str(body.get("source") or "sentinel"),
            visibility=vis,
            kind="review" if pr_num else "note",
        )
    if orch is not None:
        await orch.broadcast_state()
        if task.get("status") in ("planned", "queued"):
            await orch.tick()
    return JSONResponse({"ok": True, "task": store.get_task(str(task["task_id"])) or task})


@router.get("/api/scrum/tasks")
async def list_tasks(request: Request) -> dict[str, Any]:
    store: ScrumStore = request.app.state.scrum_store
    return {"ok": True, "tasks": store.list_tasks()}


@router.post("/api/scrum/tasks")
@router.put("/api/scrum/tasks/{task_id}")
async def upsert_task(request: Request, task_id: str | None = None) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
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


@router.get("/api/scrum/tasks/{task_id}/comments")
async def get_comments(request: Request, task_id: str) -> JSONResponse:
    store: ScrumStore = request.app.state.scrum_store
    if not store.get_task(task_id):
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)
    vis = request.query_params.get("visibility")
    return JSONResponse({"ok": True, "comments": store.list_comments(task_id, visibility=vis)})


@router.post("/api/scrum/tasks/{task_id}/comments")
async def post_comment(request: Request, task_id: str) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator | None = getattr(request.app.state, "scrum_orchestrator", None)
    gh_sync = getattr(request.app.state, "scrum_github_sync", None)
    task = store.get_task(task_id)
    if not task:
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)
    try:
        cmt = store.add_comment(
            task_id,
            str((body or {}).get("body") or ""),
            author=str((body or {}).get("author") or "agent"),
            visibility=str((body or {}).get("visibility") or "internal"),
            kind=str((body or {}).get("kind") or "note"),
        )
    except ValueError as exc:
        logger.warning("Scrum comment rejected for task %s: %s", task_id, exc)
        return JSONResponse({"ok": False, "error": "invalid_comment"}, status_code=400)
    if cmt.get("visibility") == "external" and gh_sync is not None:
        await gh_sync.sync_single_task(task)
    if orch is not None:
        await orch.broadcast_state()
    return JSONResponse({"ok": True, "comment": cmt})


@router.post("/api/scrum/tasks/{task_id}/claim")
async def claim_task(request: Request, task_id: str) -> JSONResponse:
    body = await request.json() if (await request.body()) else {}
    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator | None = getattr(request.app.state, "scrum_orchestrator", None)
    if not store.get_task(task_id):
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)
    agent = str((body or {}).get("agent_id") or "agent")
    patch: dict[str, Any] = {
        "task_id": task_id,
        "status": "running",
        "claimed_by": agent,
        "last_heartbeat_at": time.time(),
    }
    if (body or {}).get("branch_name"):
        patch["branch_name"] = str(body["branch_name"])
    task = store.upsert_task(patch)
    store.add_comment(
        task_id,
        format_swarm_handoff(task, stage="claimed", agent=agent, summary="Claimed task."),
        author=agent,
        visibility="external",
        kind="handoff",
    )
    if orch is not None:
        await orch.broadcast_state()
    return JSONResponse({"ok": True, "task": store.get_task(task_id)})


@router.post("/api/scrum/tasks/{task_id}/progress")
async def progress_task(request: Request, task_id: str) -> JSONResponse:
    body = await request.json() if (await request.body()) else {}
    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator | None = getattr(request.app.state, "scrum_orchestrator", None)
    if not store.get_task(task_id):
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)
    summary = str((body or {}).get("summary") or "").strip()[:500]
    patch: dict[str, Any] = {"task_id": task_id, "progress_summary": summary, "last_heartbeat_at": time.time()}
    if (body or {}).get("branch_name"):
        patch["branch_name"] = str(body["branch_name"])
    task = store.upsert_task(patch)
    if summary:
        vis = str((body or {}).get("visibility") or "internal").lower()
        store.add_comment(
            task_id, summary, author=str(task.get("claimed_by") or "agent"), visibility=vis, kind="progress"
        )
    if orch is not None:
        await orch.broadcast_state()
    return JSONResponse({"ok": True, "task": store.get_task(task_id)})


@router.post("/api/scrum/tasks/{task_id}/complete")
async def complete_task(request: Request, task_id: str) -> JSONResponse:
    body = await request.json() if (await request.body()) else {}
    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator | None = getattr(request.app.state, "scrum_orchestrator", None)
    gh_sync = getattr(request.app.state, "scrum_github_sync", None)
    if not store.get_task(task_id):
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)
    status = str((body or {}).get("status") or "done").lower()
    if status not in ("in_review", "done", "failed"):
        status = "done"
    patch: dict[str, Any] = {"task_id": task_id, "status": status, "last_heartbeat_at": time.time()}
    for k in ("branch_name", "pr_url", "pr_number"):
        if (body or {}).get(k) not in (None, ""):
            patch[k] = body[k]
    summary = str((body or {}).get("summary") or f"Transitioned to `{status}`.")[:500]
    patch["progress_summary"] = summary
    task = store.upsert_task(patch)
    handoff = format_swarm_handoff(
        task,
        stage=status,
        agent=str(task.get("claimed_by") or "agent"),
        summary=summary,
        next_action=str((body or {}).get("next_action") or ""),
    )
    store.add_comment(task_id, handoff, author="agent", visibility="external", kind="handoff")
    if gh_sync is not None:
        await gh_sync.sync_single_task(task)
    if orch is not None:
        await orch.broadcast_state()
    return JSONResponse({"ok": True, "task": store.get_task(task_id)})


@router.post("/api/scrum/tasks/{task_id}/subtasks")
async def add_subtask(request: Request, task_id: str) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    prompt = str((body or {}).get("prompt") or "").strip()
    if not prompt:
        return JSONResponse({"ok": False, "error": "empty_prompt"}, status_code=400)
    orch: ScrumOrchestrator = request.app.state.scrum_orchestrator
    try:
        sub = await orch.add_subtask_and_enqueue(task_id, prompt)
        return JSONResponse({"ok": True, "subtask": sub})
    except ValueError as exc:
        logger.warning("Scrum subtask error for task %s: %s", task_id, exc)
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)


@router.post("/api/scrum/tasks/{task_id}/dispatch")
async def dispatch_task(request: Request, task_id: str) -> JSONResponse:
    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator = request.app.state.scrum_orchestrator
    sdk = request.app.state.sdk_runner
    task = store.get_task(task_id)
    if not task:
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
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
        new_status = "done" if res.get("ok") else "failed"
        err_text = "" if res.get("ok") else str(res.get("error") or "")[:500]
        updated = store.upsert_task({"task_id": task_id, "status": new_status, "error_summary": err_text})
        store.add_comment(
            task_id,
            format_swarm_handoff(
                updated,
                stage=new_status,
                agent="sdk",
                summary="SDK execution completed." if res.get("ok") else f"SDK error: {err_text[:300]}",
                blockers=err_text[:200] if err_text else "",
            ),
            author="sdk",
            visibility="external",
            kind="handoff",
        )
        gh_sync = getattr(request.app.state, "scrum_github_sync", None)
        if gh_sync is not None:
            await gh_sync.sync_single_task(updated)
        await orch.broadcast_state()
        return JSONResponse(res)
    return JSONResponse(await orch.dispatch_task(task))


@router.post("/api/scrum/settings")
async def update_scrum_settings(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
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
    except Exception:  # noqa: BLE001
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    prompt = str((body or {}).get("prompt") or "").strip()
    if not prompt:
        return JSONResponse({"ok": False, "error": "empty_prompt"}, status_code=400)
    res = await prefilter_prompt(
        request.app.state.http_client,
        prompt,
        mode=str((body or {}).get("mode") or "new_chat"),
        model=str((body or {}).get("model") or "auto/smart"),
        repo_path=str((body or {}).get("repo_path") or ""),
    )
    return JSONResponse(res)
