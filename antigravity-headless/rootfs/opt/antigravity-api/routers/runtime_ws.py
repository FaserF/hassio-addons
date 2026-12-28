"""WebSocket runtime endpoint and state-sync payload builder."""

from __future__ import annotations

import asyncio
import json
import logging
import os
from typing import Any

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from quota_service import probe_all_accounts_quota

logger = logging.getLogger("antigravity.routers.runtime_ws")

router = APIRouter(tags=["runtime"])


def _build_state_sync_payload(ws: WebSocket) -> dict[str, Any]:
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


async def _handle_session_ws_action(ws: WebSocket, acp: Any, action: str, msg: dict[str, Any]) -> bool:
    if action == "list_sessions":
        sessions = await acp.list_sessions() if hasattr(acp, "list_sessions") else []
        await ws.send_json({"type": "sessions_list", "sessions": sessions})
        return True
    if action == "new_session":
        await acp.ensure_connected()
        await acp.new_session(mode_id=msg.get("modeId"))
        return True
    if action == "load_session":
        sid = str(msg.get("sessionId") or "").strip()
        if sid:
            await acp.load_session(sid, title=msg.get("title"))
        else:
            await ws.send_json({"type": "error", "error": "Missing sessionId"})
        return True
    if action == "delete_session":
        sid = str(msg.get("sessionId") or "").strip()
        if sid and hasattr(acp, "delete_session"):
            sessions = await acp.delete_session(sid)
            await ws.send_json({"type": "session_deleted", "sessionId": sid, "sessions": sessions})
        return True
    if action == "pin_session":
        sid = str(msg.get("sessionId") or "").strip()
        if sid and hasattr(acp, "pin_session"):
            pinned = bool(msg.get("pinned", True))
            sessions = await acp.pin_session(sid, pinned=pinned)
            await ws.send_json({"type": "session_pinned", "sessionId": sid, "pinned": pinned, "sessions": sessions})
        return True
    if action == "rename_session":
        sid = str(msg.get("sessionId") or "").strip()
        if sid and hasattr(acp, "rename_session"):
            new_title = str(msg.get("title") or "")
            sessions = await acp.rename_session(sid, title=new_title)
            await ws.send_json(
                {"type": "session_renamed", "sessionId": sid, "title": new_title.strip(), "sessions": sessions}
            )
        return True
    return False


async def _handle_settings_ws_action(ws: WebSocket, settings_mgr: Any, action: str, msg: dict[str, Any]) -> None:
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


@router.websocket("/ws")
async def websocket_endpoint(ws: WebSocket) -> None:
    """Handle bidirectional runtime WebSocket messages for ACP, login, and SDK prompts."""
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
            elif await _handle_session_ws_action(ws, acp, action, msg):
                continue
            elif action == "load_older_history" and hasattr(acp, "get_older_history"):
                before_offset = int(msg.get("beforeOffset") or 0)
                await ws.send_json({"type": "older_history", **acp.get_older_history(before_offset)})
            elif action == "run_local_command" and hasattr(acp, "run_cli_info"):
                sub = str(msg.get("command") or "").strip().lower()
                if sub:
                    await ws.send_json({"type": "local_command_result", **(await acp.run_cli_info(sub))})
            elif action in ("settings_get", "settings_update", "settings_action"):
                await _handle_settings_ws_action(ws, settings_mgr, action, msg)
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
        logger.debug("WS client disconnected")
    except Exception as exc:
        logger.debug("WS client error: %s", exc)
    finally:
        clients.discard(ws)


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
