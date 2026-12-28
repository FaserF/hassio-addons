"""FastAPI routes for Idea Inbox, Triage, live Agent activity, permissions, and follow-ups."""

from __future__ import annotations

import logging
from typing import Any

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from scrum_orchestrator import ScrumOrchestrator
from scrum_paseo import (
    get_paseo_activity,
    list_paseo_permissions,
    resolve_paseo_credentials,
    respond_paseo_permission,
    send_paseo_prompt,
)
from scrum_store import ScrumStore

logger = logging.getLogger("antigravity.routers.scrum_inbox")
router = APIRouter(tags=["scrum_inbox"])


@router.post("/api/scrum/ideas")
async def create_idea(request: Request) -> JSONResponse:
    """Quick-capture a brainstorming idea from dashboard or Telegram/AegisBot."""
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    if not isinstance(body, dict):
        return JSONResponse({"ok": False, "error": "invalid_body"}, status_code=400)
    text = str(body.get("text") or body.get("body") or body.get("prompt") or "").strip()
    title = str(body.get("title") or text[:80] or "").strip()
    if not title:
        return JSONResponse({"ok": False, "error": "empty_idea"}, status_code=400)
    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator | None = getattr(request.app.state, "scrum_orchestrator", None)
    tags = [str(t).strip().lower() for t in (body.get("tags") or []) if str(t).strip()][:12]
    src = str(body.get("source") or "idea_inbox").strip()[:32]
    task = store.upsert_task(
        {
            "title": title[:200],
            "prompt": text or title,
            "raw_prompt": text or title,
            "status": "idea",
            "priority": str(body.get("priority") or "P3").upper(),
            "source": src,
            "repo_full_name": str(body.get("repo_full_name") or body.get("repo") or "").strip(),
            "repo_path": str(body.get("repo_path") or "").strip(),
            "dedup_key": str(body.get("dedup_key") or "").strip(),
        }
    )
    if tags:
        store.add_comment(task["task_id"], f"Tags: {', '.join(tags)}", author=src, visibility="internal", kind="tags")
    if orch is not None:
        await orch.broadcast_state()
    return JSONResponse({"ok": True, "idea": store.get_task(task["task_id"]) or task})


@router.post("/api/scrum/tasks/{task_id}/promote")
async def promote_task(request: Request, task_id: str) -> JSONResponse:
    """1-click promote an idea or triage card to planned/queued (optional auto_dispatch)."""
    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator | None = getattr(request.app.state, "scrum_orchestrator", None)
    task = store.get_task(task_id)
    if not task:
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
        body = {}
    target = str((body or {}).get("target_status") or "planned").lower()
    if target not in ("triage", "backlog", "planned", "queued"):
        target = "planned"
    patch: dict[str, Any] = {"task_id": task_id, "status": target}
    if body and body.get("priority"):
        patch["priority"] = str(body["priority"]).upper()
    if body and body.get("executor"):
        patch["executor"] = str(body["executor"]).lower()
    if body and body.get("repo_full_name") is not None:
        patch["repo_full_name"] = str(body["repo_full_name"]).strip()
    if body and body.get("repo_path") is not None:
        patch["repo_path"] = str(body["repo_path"]).strip()
    updated = store.upsert_task(patch)
    store.add_comment(
        task_id,
        f"Promoted from `{task.get('status')}` to `{target}`.",
        author="user",
        visibility="internal",
        kind="promotion",
    )
    dispatched: dict[str, Any] | None = None
    if bool((body or {}).get("auto_dispatch")) and orch is not None:
        dispatched = await orch.dispatch_task(updated)
    elif orch is not None:
        await orch.broadcast_state()
    return JSONResponse({"ok": True, "task": store.get_task(task_id) or updated, "dispatched": dispatched})


@router.post("/api/scrum/tasks/{task_id}/triage")
async def triage_task(request: Request, task_id: str) -> JSONResponse:
    """Apply Plane-style triage decision: accept, duplicate, snooze, or decline."""
    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator | None = getattr(request.app.state, "scrum_orchestrator", None)
    task = store.get_task(task_id)
    if not task:
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    action = str((body or {}).get("action") or "").strip().lower()
    note = str((body or {}).get("note") or "").strip()
    if action == "accept":
        updated = store.upsert_task({"task_id": task_id, "status": "planned"})
    elif action in ("duplicate", "decline"):
        updated = store.upsert_task({"task_id": task_id, "status": "done", "progress_summary": f"Triaged: {action}"})
    elif action == "snooze":
        updated = store.upsert_task(
            {"task_id": task_id, "status": "backlog", "progress_summary": "Snoozed from triage"}
        )
    else:
        return JSONResponse({"ok": False, "error": f"invalid_action:{action}"}, status_code=400)
    store.add_comment(
        task_id, f"Triaged as `{action}`. {note}".strip(), author="triage", visibility="internal", kind="triage"
    )
    if orch is not None:
        await orch.broadcast_state()
    return JSONResponse({"ok": True, "task": store.get_task(task_id) or updated})


@router.get("/api/scrum/permissions")
async def list_permissions(request: Request) -> JSONResponse:
    """List pending Paseo permissions across active Scrum agents."""
    store: ScrumStore = request.app.state.scrum_store
    paseo_url, paseo_key = resolve_paseo_credentials(store.get_settings())
    if not paseo_url:
        return JSONResponse({"ok": True, "permissions": []})
    raw_perms = await list_paseo_permissions(request.app.state.http_client, paseo_url, paseo_key)
    by_sid = {
        str(t.get("paseo_session_id") or ""): t for t in store.list_tasks(status="running") if t.get("paseo_session_id")
    }
    enriched = []
    for p in raw_perms:
        aid = str(p.get("agentId") or p.get("agent_id") or "")
        t = by_sid.get(aid)
        enriched.append({**p, "task_id": t["task_id"] if t else "", "task_title": t["title"] if t else ""})
    return JSONResponse({"ok": True, "permissions": enriched})


@router.get("/api/scrum/tasks/{task_id}/activity")
async def task_activity(request: Request, task_id: str) -> JSONResponse:
    """Return live Paseo activity log tail & permissions, or AGY comments fallback."""
    store: ScrumStore = request.app.state.scrum_store
    task = store.get_task(task_id)
    if not task:
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)
    paseo_url, paseo_key = resolve_paseo_credentials(store.get_settings())
    sid = str(task.get("paseo_session_id") or "").strip()
    if task.get("resolved_executor") == "paseo" and sid and paseo_url:
        hc = request.app.state.http_client
        act = await get_paseo_activity(hc, paseo_url, paseo_key, sid, limit=40)
        perms = await list_paseo_permissions(hc, paseo_url, paseo_key, agent_id=sid)
        return JSONResponse(
            {
                "ok": True,
                "executor": "paseo",
                "session_id": sid,
                "activity": act.get("data"),
                "permissions": perms,
                "error": act.get("error", ""),
            }
        )
    return JSONResponse(
        {
            "ok": True,
            "executor": task.get("resolved_executor") or "agy",
            "session_id": task.get("session_id") or "",
            "activity": task.get("comments") or [],
            "permissions": [],
        }
    )


@router.post("/api/scrum/tasks/{task_id}/permission")
async def respond_task_permission(request: Request, task_id: str) -> JSONResponse:
    """Approve or deny a pending Paseo agent permission request inline from the board."""
    store: ScrumStore = request.app.state.scrum_store
    task = store.get_task(task_id)
    if not task:
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    req_id = str((body or {}).get("request_id") or (body or {}).get("requestId") or "").strip()
    allow = bool((body or {}).get("allow", False))
    message = str((body or {}).get("message") or "").strip()
    sid = str((body or {}).get("agent_id") or task.get("paseo_session_id") or "").strip()
    paseo_url, paseo_key = resolve_paseo_credentials(store.get_settings())
    if not (paseo_url and sid and req_id):
        return JSONResponse({"ok": False, "error": "missing_permission_target"}, status_code=400)
    res = await respond_paseo_permission(
        request.app.state.http_client, paseo_url, paseo_key, sid, req_id, allow=allow, message=message
    )
    store.add_comment(
        task_id,
        f"Permission `{req_id}` {'approved' if allow else 'denied'} by user.",
        author="user",
        visibility="internal",
        kind="permission",
    )
    return JSONResponse(res)


@router.post("/api/scrum/tasks/{task_id}/prompt")
async def send_task_followup(request: Request, task_id: str) -> JSONResponse:
    """Send a live follow-up prompt to a running Paseo agent or AGY ACP session."""
    store: ScrumStore = request.app.state.scrum_store
    task = store.get_task(task_id)
    if not task:
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    prompt = str((body or {}).get("prompt") or "").strip()
    if not prompt:
        return JSONResponse({"ok": False, "error": "empty_prompt"}, status_code=400)
    sid = str(task.get("paseo_session_id") or "").strip()
    paseo_url, paseo_key = resolve_paseo_credentials(store.get_settings())
    if task.get("resolved_executor") == "paseo" and sid and paseo_url:
        res = await send_paseo_prompt(request.app.state.http_client, paseo_url, paseo_key, sid, prompt)
        if res.get("ok"):
            store.add_comment(
                task_id,
                f"Follow-up sent to Paseo: {prompt[:400]}",
                author="user",
                visibility="internal",
                kind="followup",
            )
        return JSONResponse(res)
    acp = request.app.state.acp_client
    if acp.active_session_id and acp.active_session_id == task.get("session_id"):
        res = await acp.send_prompt(prompt)
        store.add_comment(
            task_id, f"Follow-up sent to AGY: {prompt[:400]}", author="user", visibility="internal", kind="followup"
        )
        return JSONResponse({"ok": True, "queued": res})
    return JSONResponse({"ok": False, "error": "no_active_agent_session"}, status_code=409)


@router.post("/api/scrum/tasks/{task_id}/sandbox")
async def run_task_sandbox(request: Request, task_id: str) -> JSONResponse:
    """Trigger zero-approval isolated sandbox verification and persist evidence on card."""
    import json

    from scrum_sandbox import run_sandbox_verification

    store: ScrumStore = request.app.state.scrum_store
    orch: ScrumOrchestrator | None = getattr(request.app.state, "scrum_orchestrator", None)
    task = store.get_task(task_id)
    if not task:
        return JSONResponse({"ok": False, "error": "task_not_found"}, status_code=404)
    repo_path = str(task.get("worktree_path") or task.get("repo_path") or "").strip()
    if not repo_path:
        return JSONResponse({"ok": False, "error": "missing_repo_path"}, status_code=400)
    ev = await run_sandbox_verification(repo_path, task_id)
    store.upsert_task(
        {
            "task_id": task_id,
            "sandbox_status": str(ev.get("status") or "skipped"),
            "sandbox_url": str(ev.get("url") or ""),
            "sandbox_evidence_json": json.dumps(ev, ensure_ascii=False),
        }
    )
    store.add_comment(
        task_id,
        f"Sandbox `{ev.get('target')}` -> `{ev.get('status')}` ({ev.get('duration_s', 0)}s)\n{str(ev.get('log_tail') or '')[:400]}",
        author="sandbox",
        visibility="internal",
        kind="sandbox",
    )
    if orch is not None:
        await orch.broadcast_state()
    return JSONResponse({"ok": True, "evidence": ev})
