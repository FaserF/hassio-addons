"""FastAPI routes for runtime threads, routines, checkpoints, git ops, SDK, and /ws."""

from __future__ import annotations

import asyncio
import logging
import os
from pathlib import Path
from typing import Any

from artifacts import resolve_artifact_image
from fastapi import APIRouter, Request
from fastapi.responses import FileResponse, JSONResponse, Response
from git_ops import git_diff, git_discard, git_stage, git_status
from prompt_runner import execute_node_prompt
from runtime_api import handle_runtime_delete, handle_runtime_get, handle_runtime_post

from routers.runtime_ws import _build_state_sync_payload, websocket_endpoint
from routers.runtime_ws import router as ws_router

__all__ = ["_build_state_sync_payload", "router", "websocket_endpoint"]
logger = logging.getLogger("antigravity.routers.runtime")
router = APIRouter(tags=["runtime"])
router.include_router(ws_router)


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
    status_code, payload = handle_runtime_delete(request.app.state.runtime_store, f"/api/routines/{routine_id}")
    return JSONResponse(payload, status_code=status_code)


@router.get("/api/git/status")
async def api_git_status(request: Request) -> dict[str, Any]:
    return await git_status(Path(str(request.query_params.get("cwd") or request.app.state.acp_client.cwd)))


def _safe_workspace_cwd(raw_cwd: str, default_cwd: str) -> Path:
    """Resolve a user-supplied workspace cwd and keep it inside allowed roots."""
    roots = [str(Path.home()), "/tmp", "/var/tmp"]
    if agy_ws := os.environ.get("AGY_WORKSPACE_ROOT", "").strip():
        roots.append(agy_ws)
    candidate = Path(raw_cwd or default_cwd).expanduser()
    if not candidate.is_absolute():
        candidate = Path(default_cwd) / candidate
    candidate_real = os.path.realpath(candidate)
    for root_raw in roots:
        root_real = os.path.realpath(root_raw)
        if candidate_real == root_real or candidate_real.startswith(root_real + os.sep):
            return Path(candidate_real)
    raise ValueError("Path outside workspace")


@router.get("/api/git/diff")
async def api_git_diff(request: Request) -> dict[str, Any]:
    cwd = _safe_workspace_cwd(str(request.query_params.get("cwd") or ""), str(request.app.state.acp_client.cwd))
    return await git_diff(cwd, request.query_params.get("path") or "")


@router.post("/api/git/stage")
async def api_git_stage(request: Request) -> dict[str, Any]:
    body = await request.json()
    cwd = _safe_workspace_cwd(str((body or {}).get("cwd") or ""), str(request.app.state.acp_client.cwd))
    return await git_stage(cwd, str((body or {}).get("path") or ""))


@router.post("/api/git/discard")
async def api_git_discard(request: Request) -> dict[str, Any]:
    body = await request.json()
    cwd = _safe_workspace_cwd(str((body or {}).get("cwd") or ""), str(request.app.state.acp_client.cwd))
    return await git_discard(cwd, str((body or {}).get("path") or ""))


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
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    code, payload = await execute_node_prompt(request.app.state, body if isinstance(body, dict) else {})
    return JSONResponse(payload, status_code=code)


@router.get("/api/providers/status")
async def api_providers_status(refresh: bool = False) -> JSONResponse:
    """Return cached or freshly probed AGX, OmniRoute, and Local Qwen provider health."""
    import json
    import socket

    from sync_omniroute_models import probe_providers, resolve_persistent_dir

    target_dir = resolve_persistent_dir()
    status_file = target_dir / "provider-status.json"
    models_file = target_dir / "models.json"
    report: dict[str, Any]
    if refresh or not status_file.is_file():
        report = await asyncio.to_thread(probe_providers)
    else:
        try:
            report = json.loads(status_file.read_text(encoding="utf-8"))
        except Exception:
            report = await asyncio.to_thread(probe_providers)

    proxy_port = int(os.environ.get("FREE_ANTIGRAVITY_PORT", "50998"))
    proxy_up = False
    try:
        with socket.create_connection(("127.0.0.1", proxy_port), timeout=0.3):
            proxy_up = True
    except OSError:
        proxy_up = False

    models_summary: list[dict[str, Any]] = []
    if models_file.is_file():
        try:
            data = json.loads(models_file.read_text(encoding="utf-8"))
            for m in data.get("models") or []:
                if isinstance(m, dict):
                    models_summary.append(
                        {
                            "name": m.get("name"),
                            "displayName": m.get("displayName"),
                            "tier": m.get("tier", "other"),
                            "wakeOnDemand": bool(m.get("wakeOnDemand", False)),
                        }
                    )
        except Exception:
            models_summary = []

    return JSONResponse(
        {
            "ok": True,
            "proxyUp": proxy_up,
            "proxyPort": proxy_port,
            "checkedAt": report.get("checkedAt"),
            "providers": report.get("providers", {}),
            "models": models_summary,
        }
    )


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
    return JSONResponse(res, status_code=200 if res.get("ok") else 500)


@router.get("/api/config/sync-template")
async def api_repo_template_sync_status() -> JSONResponse:
    """Return opt-in FaserF/repo-template rules/skills sync status."""
    from repo_template_sync import get_sync_status

    return JSONResponse(await asyncio.to_thread(get_sync_status))


@router.post("/api/config/sync-template")
async def api_repo_template_sync_trigger(request: Request) -> JSONResponse:
    """Trigger immediate sync (or cleanup when disabled) of repo-template rules/skills."""
    try:
        body = await request.json()
    except Exception:
        body = {}
    payload = body if isinstance(body, dict) else {}
    from repo_template_sync import sync_repo_template_agy

    res = await asyncio.to_thread(
        sync_repo_template_agy,
        enabled=payload.get("enabled") if isinstance(payload.get("enabled"), bool) else None,
        force=bool(payload.get("force", True)),
    )
    return JSONResponse(res, status_code=200 if res.get("ok") else 500)


@router.get("/api/settings")
async def api_get_settings(request: Request) -> JSONResponse:
    mgr = getattr(request.app.state, "settings_manager", None)
    acp = request.app.state.acp_client
    if mgr is None:
        return JSONResponse({"ok": False, "error": "settings_unavailable"}, status_code=503)
    try:
        data = await mgr.snapshot()
    except Exception as exc:
        logger.warning("Settings snapshot failed: %s", exc)
        data = {}
    try:
        from ha_addon_base.node_naming import resolve_remote_name

        remote_name = resolve_remote_name()
    except ImportError:
        remote_name = os.environ.get("AGY_REMOTE_NAME") or os.environ.get("AGY_NODE") or ""
    return JSONResponse(
        {
            "ok": True,
            "remote_name": remote_name,
            "settings": data if isinstance(data, dict) else {},
            "acp": acp.snapshot() if hasattr(acp, "snapshot") else {},
        }
    )


@router.post("/api/settings")
async def api_update_settings(request: Request) -> JSONResponse:
    mgr = getattr(request.app.state, "settings_manager", None)
    if mgr is None:
        return JSONResponse({"ok": False, "error": "settings_unavailable"}, status_code=503)
    try:
        body = await request.json()
    except Exception:
        body = {}
    payload = body if isinstance(body, dict) else {}
    updates = payload.get("updates") if isinstance(payload.get("updates"), dict) else payload
    result: dict[str, Any] = {}
    try:
        if payload.get("action"):
            action_out = await mgr.run_action(
                str(payload["action"]),
                payload.get("args") if isinstance(payload.get("args"), dict) else {},
            )
            result["action_output"] = action_out
        if isinstance(updates, dict) and updates.get("remote_name"):
            new_name = " ".join(str(updates["remote_name"]).strip().split())
            try:
                from config import CLI_DATA_DIR
                from ha_addon_base.node_naming import persist_remote_name

                persist_remote_name(new_name, CLI_DATA_DIR / "remote_name")
            except ImportError as exc:
                logger.debug("ha_addon_base.node_naming unavailable; skipping persist_remote_name: %s", exc)
            os.environ["AGY_REMOTE_NAME"] = new_name
            result["remote_name"] = new_name
        agy_patch = updates.get("agy_settings") if isinstance(updates.get("agy_settings"), dict) else None
        if agy_patch is not None:
            result["agy_settings"] = await asyncio.to_thread(mgr.update_agy_settings, agy_patch)
        elif isinstance(updates, dict) and any(
            k not in ("remote_name", "addon_options", "action", "args") for k in updates
        ):
            filtered = {k: v for k, v in updates.items() if k not in ("remote_name", "addon_options", "action", "args")}
            if filtered:
                result["agy_settings"] = await asyncio.to_thread(mgr.update_agy_settings, filtered)
        addon_patch = updates.get("addon_options") if isinstance(updates.get("addon_options"), dict) else None
        if addon_patch is not None:
            result["addon_options"] = await mgr.update_addon_options(addon_patch)
        return JSONResponse({"ok": True, "settings": result})
    except Exception as exc:
        logger.warning("Settings update failed: %s", exc)
        return JSONResponse({"ok": False, "error": "settings_update_failed"}, status_code=400)


@router.get("/api/models")
async def api_get_models(request: Request) -> JSONResponse:
    acp = request.app.state.acp_client
    snap = acp.snapshot() if hasattr(acp, "snapshot") else {}
    return JSONResponse(
        {
            "ok": True,
            "connected": bool(getattr(acp, "connected", False)),
            "models": snap.get("models") or snap.get("availableModels") or [],
            "currentModel": snap.get("currentModel") or snap.get("model"),
            "modes": snap.get("modes") or snap.get("availableModes") or [],
            "currentMode": snap.get("currentMode") or snap.get("mode"),
            "thoughtLevels": snap.get("thoughtLevels") or snap.get("effortLevels") or [],
            "contextWindow": snap.get("contextWindow") or snap.get("context_window"),
            "configOptions": snap.get("configOptions") or [],
        }
    )


@router.post("/api/sessions/ha-chat/rotate")
async def api_rotate_ha_chat(request: Request) -> JSONResponse:
    """Create a fresh chat session for Home Assistant Chats and prune older ones in that project only."""
    acp = request.app.state.acp_client
    try:
        body = await request.json()
    except Exception:
        body = {}
    project_name = str((body or {}).get("project") or "Home Assistant Chats").strip()
    keep = max(1, int((body or {}).get("keep") or 2))
    reason = str((body or {}).get("reason") or "").strip().lower()
    pruned: list[str] = []
    try:
        new_sid: str | None = None
        if reason != "integration_reload":
            await acp.ensure_connected()
            raw = await acp.new_session()
            new_sid = (
                (str(raw.get("sessionId") or raw.get("session_id") or raw.get("id") or "").strip() or None)
                if isinstance(raw, dict)
                else (str(raw or "").strip() or None)
            )
        sessions = await acp.list_sessions() if hasattr(acp, "list_sessions") else []
        scoped = [
            s
            for s in (sessions or [])
            if str(s.get("project") or "").strip().lower() == project_name.lower()
            or str(s.get("title") or "").startswith(f"[{project_name}]")
        ]
        scoped.sort(key=lambda s: str(s.get("updatedAt") or s.get("lastModified") or ""), reverse=True)
        for old in scoped[keep:]:
            oid = str(old.get("id") or old.get("sessionId") or "").strip()
            if oid and oid != str(new_sid or "") and hasattr(acp, "delete_session"):
                await acp.delete_session(oid)
                pruned.append(oid)
        return JSONResponse({"ok": True, "project": project_name, "session_id": new_sid, "pruned": pruned})
    except Exception as exc:
        logger.warning("HA chat rotation failed: %s", exc)
        return JSONResponse({"ok": False, "error": "rotation_failed"}, status_code=500)


@router.delete("/api/sessions/project/{project_name}/prune")
async def api_prune_project_sessions(request: Request, project_name: str, keep: int = 2) -> JSONResponse:
    """Delete oldest chats strictly inside the given project, keeping at most `keep`."""
    acp = request.app.state.acp_client
    keep_n = max(0, int(keep))
    pruned: list[str] = []
    try:
        sessions = await acp.list_sessions() if hasattr(acp, "list_sessions") else []
        scoped = [
            s
            for s in (sessions or [])
            if str(s.get("project") or "").strip().lower() == project_name.strip().lower()
            or str(s.get("title") or "").startswith(f"[{project_name.strip()}]")
        ]
        scoped.sort(key=lambda s: str(s.get("updatedAt") or s.get("lastModified") or ""), reverse=True)
        for old in scoped[keep_n:]:
            oid = str(old.get("id") or old.get("sessionId") or "").strip()
            if oid and hasattr(acp, "delete_session"):
                await acp.delete_session(oid)
                pruned.append(oid)
        return JSONResponse({"ok": True, "project": project_name, "kept": min(len(scoped), keep_n), "pruned": pruned})
    except Exception as exc:
        logger.warning("Project session prune failed for %s: %s", project_name, exc)
        return JSONResponse({"ok": False, "error": "prune_failed"}, status_code=500)


_DESTRUCTIVE_KEYWORDS = (
    "rm -rf",
    "git push --force",
    "git reset --hard",
    "drop table",
    "mkfs",
    "dd if=",
    "docker system prune",
    "shutdown",
    "reboot",
    "fabian-pc",
    "gaming-pc",
)


def _is_destructive_text(text: str) -> bool:
    lower = (text or "").lower()
    return any(kw in lower for kw in _DESTRUCTIVE_KEYWORDS)


def _collect_pending_permissions(acp: Any) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    if hasattr(acp, "list_pending_permissions"):
        for raw in acp.list_pending_permissions():
            summary = str(raw.get("title") or raw.get("summary") or raw.get("toolCall") or raw.get("params") or "")
            items.append({**raw, "summary": summary[:800], "destructive": _is_destructive_text(summary)})
    awaiting = getattr(acp, "_awaiting_input_sessions", set()) or set()
    seen_sids = {str(x.get("session_id") or "") for x in items}
    for sid in sorted(awaiting):
        if str(sid) not in seen_sids:
            items.append(
                {
                    "request_id": f"ask_{str(sid)[:12]}",
                    "session_id": str(sid),
                    "tool_name": "ask_question",
                    "summary": "Session awaiting user reply",
                    "options": [],
                    "kind": "question",
                    "destructive": False,
                }
            )
    return items


@router.get("/api/permissions")
@router.get("/permissions")
async def api_list_permissions(request: Request) -> JSONResponse:
    """List pending ACP permission requests and awaiting-input question sessions."""
    acp = request.app.state.acp_client
    items = _collect_pending_permissions(acp)
    return JSONResponse({"ok": True, "count": len(items), "permissions": items})


@router.post("/api/permissions/{request_id}/respond")
async def api_respond_permission(request: Request, request_id: str) -> JSONResponse:
    """Resolve a pending ACP permission request or reply to an awaiting-input session."""
    acp = request.app.state.acp_client
    try:
        body = await request.json()
    except Exception:
        body = {}
    data = body if isinstance(body, dict) else {}
    option_id = data.get("option_id") or data.get("optionId")
    cancelled = bool(data.get("cancelled", False))
    reply_text = str(data.get("reply_text") or "").strip()
    resolved_by = str(data.get("resolved_by") or "api").strip()

    if hasattr(acp, "respond_permission"):
        ok = await acp.respond_permission(
            request_id,
            option_id=str(option_id) if option_id else None,
            cancelled=cancelled,
            resolved_by=resolved_by,
        )
        if ok:
            return JSONResponse(
                {"ok": True, "request_id": request_id, "kind": "permission", "resolved_by": resolved_by}
            )

    if request_id.startswith("ask_") and reply_text:
        target_sid = request_id.removeprefix("ask_")
        awaiting = getattr(acp, "_awaiting_input_sessions", set()) or set()
        full_sid = next((str(s) for s in awaiting if str(s).startswith(target_sid)), target_sid)
        code, res = await execute_node_prompt(request.app.state, {"prompt": reply_text, "session_id": full_sid})
        if hasattr(acp, "_awaiting_input_sessions"):
            acp._awaiting_input_sessions.discard(full_sid)
        return JSONResponse(
            {"ok": code < 400, "request_id": request_id, "kind": "question", "result": res}, status_code=code
        )

    return JSONResponse({"ok": False, "error": "permission_not_found", "request_id": request_id}, status_code=404)
