"""FastAPI routes for runtime threads, routines, checkpoints, git ops, SDK, and /ws."""

from __future__ import annotations

import asyncio
import json
import logging
import os
from pathlib import Path
from typing import Any

from artifacts import resolve_artifact_image
from fastapi import APIRouter, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, JSONResponse, Response
from git_ops import git_diff, git_discard, git_stage, git_status
from prompt_runner import execute_node_prompt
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
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    code, payload = await execute_node_prompt(request.app.state, body if isinstance(body, dict) else {})
    return JSONResponse(payload, status_code=code)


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
            except ImportError:
                pass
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
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=400)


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
    pruned: list[str] = []
    try:
        await acp.ensure_connected()
        new_sid = await acp.new_session()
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
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=500)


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
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=500)


def _build_state_sync_payload(ws: WebSocket) -> dict[str, Any]:
    import os

    from cli_updater import get_cli_version

    acp = ws.app.state.acp_client
    login_mgr = ws.app.state.login_manager
    snap = acp.snapshot() if hasattr(acp, "snapshot") else {}
    snap.setdefault("connected", bool(getattr(acp, "connected", False)))
    snap.setdefault("isRunning", bool(getattr(acp, "is_running", False)))
    snap.setdefault("activeSessionId", getattr(acp, "active_session_id", None))
    snap.setdefault("cwd", getattr(acp, "cwd", "/homeassistant"))
    agent_info = dict(snap.get("agentInfo") or {})
    if not agent_info.get("version"):
        agent_info["version"] = get_cli_version() or os.environ.get("APP_VERSION", "")
    agent_info.setdefault("name", "Antigravity CLI")
    snap["agentInfo"] = agent_info
    snap["appVersion"] = os.environ.get("APP_VERSION", "")
    snap["allowTurboMode"] = os.environ.get("ALLOW_TURBO_MODE", "false").lower() == "true"
    snap["login"] = login_mgr.snapshot() if hasattr(login_mgr, "snapshot") else {}
    return snap


@router.websocket("/ws")
async def websocket_endpoint(ws: WebSocket) -> None:
    await ws.accept()
    clients: set[WebSocket] = ws.app.state.ws_clients
    clients.add(ws)
    acp = ws.app.state.acp_client
    login_mgr = ws.app.state.login_manager
    settings_mgr = getattr(ws.app.state, "settings_manager", None)
    broadcast = ws.app.state.broadcast
    scrum_store = ws.app.state.scrum_store
    sdk = ws.app.state.sdk_runner

    try:
        state_snap = await asyncio.to_thread(_build_state_sync_payload, ws)
        await ws.send_json({"type": "state_sync", "state": state_snap})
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
            elif action == "sync":
                state_snap = await asyncio.to_thread(_build_state_sync_payload, ws)
                await ws.send_json({"type": "state_sync", "state": state_snap})
            elif action == "start_login":
                asyncio.create_task(login_mgr.start(broadcast), name="ws-start-login")
            elif action == "submit_login_code":

                async def _on_login_success() -> None:
                    from quota_service import sync_current_oauth_to_accounts

                    await asyncio.to_thread(sync_current_oauth_to_accounts)
                    if getattr(acp, "connected", False):
                        await acp.restart()
                        await acp.new_session()
                    quotas = await asyncio.to_thread(probe_all_accounts_quota, force=True)
                    await broadcast({"type": "accounts_quota", "data": quotas})

                asyncio.create_task(
                    login_mgr.submit_code(str(msg.get("code") or ""), broadcast, on_success=_on_login_success),
                    name="ws-submit-login-code",
                )
            elif action == "cancel_login":
                await login_mgr.cancel(broadcast)
            elif action == "list_sessions":
                sessions = await acp.list_sessions() if hasattr(acp, "list_sessions") else []
                await ws.send_json({"type": "sessions_list", "sessions": sessions})
            elif action == "new_session":
                await acp.ensure_connected()
                await acp.new_session(mode_id=msg.get("modeId"))
            elif action == "load_session":
                sid = str(msg.get("sessionId") or "").strip()
                if sid:
                    await acp.load_session(sid, title=msg.get("title"))
                else:
                    await ws.send_json({"type": "error", "error": "Missing sessionId"})
            elif action == "delete_session":
                sid = str(msg.get("sessionId") or "").strip()
                if sid and hasattr(acp, "delete_session"):
                    sessions = await acp.delete_session(sid)
                    await ws.send_json({"type": "session_deleted", "sessionId": sid, "sessions": sessions})
            elif action == "pin_session":
                sid = str(msg.get("sessionId") or "").strip()
                if sid and hasattr(acp, "pin_session"):
                    pinned = bool(msg.get("pinned", True))
                    sessions = await acp.pin_session(sid, pinned=pinned)
                    await ws.send_json(
                        {"type": "session_pinned", "sessionId": sid, "pinned": pinned, "sessions": sessions}
                    )
            elif action == "rename_session":
                sid = str(msg.get("sessionId") or "").strip()
                if sid and hasattr(acp, "rename_session"):
                    new_title = str(msg.get("title") or "")
                    sessions = await acp.rename_session(sid, title=new_title)
                    await ws.send_json(
                        {"type": "session_renamed", "sessionId": sid, "title": new_title.strip(), "sessions": sessions}
                    )
            elif action == "load_older_history" and hasattr(acp, "get_older_history"):
                before_offset = int(msg.get("beforeOffset") or 0)
                await ws.send_json({"type": "older_history", **acp.get_older_history(before_offset)})
            elif action == "run_local_command" and hasattr(acp, "run_cli_info"):
                sub = str(msg.get("command") or "").strip().lower()
                if sub:
                    await ws.send_json({"type": "local_command_result", **(await acp.run_cli_info(sub))})
            elif action in ("settings_get", "settings_update", "settings_action"):
                if settings_mgr is None:
                    await ws.send_json({"type": "error", "error": "Settings are not available"})
                elif action == "settings_get":
                    data = await asyncio.to_thread(settings_mgr.snapshot)
                    await ws.send_json({"type": "settings_data", "settings": data})
                elif action == "settings_update":
                    data = await asyncio.to_thread(settings_mgr.update, msg.get("updates") or {})
                    await ws.send_json({"type": "settings_data", "settings": data})
                elif action == "settings_action":
                    act_name = str(msg.get("name") or "")
                    if act_name == "force_update_agy":
                        from cli_updater import install_latest_cli

                        res = await asyncio.to_thread(install_latest_cli)
                        await ws.send_json({"type": "settings_action_result", "name": act_name, "result": res})
            elif action == "set_mode" and hasattr(acp, "set_mode"):
                await acp.set_mode(str(msg.get("modeId") or "auto"))
            elif action == "set_config" and hasattr(acp, "set_config_option"):
                await acp.set_config_option(config_id=str(msg.get("configId") or ""), value=str(msg.get("value") or ""))
            elif action == "restart_acp":
                await acp.restart()
                await acp.new_session()
            elif action == "get_accounts_quota":
                quotas = await asyncio.to_thread(probe_all_accounts_quota, force=bool(msg.get("force", False)))
                await ws.send_json({"type": "accounts_quota", "data": quotas})
            elif action == "permission_response" and hasattr(acp, "respond_permission"):
                await acp.respond_permission(
                    request_id=str(msg.get("requestId") or ""),
                    option_id=msg.get("optionId"),
                    cancelled=bool(msg.get("cancelled", False)),
                )
            elif action == "prompt":
                prompt = str(msg.get("prompt") or msg.get("text") or "").strip()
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
                    await acp.send_prompt(text=prompt, images=msg.get("images") or [])
            elif action == "cancel" and acp.connected and acp.active_session_id:
                await (acp.cancel_turn() if hasattr(acp, "cancel_turn") else acp.cancel())
    except WebSocketDisconnect:
        pass
    except Exception as exc:
        logger.debug("WS client error: %s", exc)
    finally:
        clients.discard(ws)
