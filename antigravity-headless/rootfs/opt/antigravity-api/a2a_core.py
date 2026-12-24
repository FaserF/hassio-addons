"""Minimal A2A AgentCard builder and JSON-RPC 2.0 dispatcher for Antigravity nodes."""

from __future__ import annotations

import inspect
import logging
import time
import uuid
from collections.abc import Awaitable, Callable
from typing import Any

logger = logging.getLogger("antigravity.a2a_core")

JSONRPC_VERSION = "2.0"

AsyncOrSync = Callable[..., Any | Awaitable[Any]]


def _rpc_ok(req_id: Any, result: Any) -> dict[str, Any]:
    return {"jsonrpc": JSONRPC_VERSION, "id": req_id, "result": result}


def _rpc_err(req_id: Any, code: int, message: str, data: Any = None) -> dict[str, Any]:
    err: dict[str, Any] = {"code": code, "message": message}
    if data is not None:
        err["data"] = data
    return {"jsonrpc": JSONRPC_VERSION, "id": req_id, "error": err}


async def _call_maybe_async(fn: AsyncOrSync | None, *args: Any, **kwargs: Any) -> Any:
    if fn is None:
        return None
    res = fn(*args, **kwargs)
    if inspect.isawaitable(res):
        return await res
    return res


def build_agent_card(
    *,
    name: str,
    description: str,
    url: str,
    version: str = "1.0.0",
    capabilities: list[str] | None = None,
    skills: list[dict[str, Any]] | None = None,
    metadata: dict[str, Any] | None = None,
    streaming: bool = False,
) -> dict[str, Any]:
    """Build a public-safe A2A AgentCard document without secrets or emails."""
    card_skills = skills or [
        {
            "id": "prompt_execute",
            "name": "Execute Prompt",
            "description": "Dispatch a coding, HA, or analysis prompt to this node.",
            "tags": ["coding", "automation", "a2a"],
        },
        {
            "id": "sessions_list",
            "name": "List Sessions",
            "description": "List recent local conversations with running/idle state.",
            "tags": ["sessions", "status"],
        },
        {
            "id": "node_status",
            "name": "Node Status",
            "description": "Report hardware headroom, runtime state, and quota availability.",
            "tags": ["hardware", "health"],
        },
    ]
    return {
        "name": name,
        "description": description,
        "url": url.rstrip("/"),
        "version": version,
        "protocolVersion": "0.2.5",
        "capabilities": {
            "streaming": streaming,
            "pushNotifications": False,
            "stateTransitionHistory": True,
            "tags": list(capabilities or []),
        },
        "defaultInputModes": ["text/plain", "application/json"],
        "defaultOutputModes": ["text/plain", "application/json"],
        "skills": card_skills,
        "metadata": dict(metadata or {}),
    }


def _extract_prompt_from_params(params: dict[str, Any]) -> tuple[str, dict[str, Any]]:
    """Extract plain text prompt and execution hints from A2A message/send or tasks/send params."""
    hints: dict[str, Any] = {}
    for key in ("cwd", "model", "session_id", "conversation_id", "system_prompt", "timeout", "ephemeral"):
        if params.get(key) is not None:
            hints[key] = params[key]
    if "auto_compact_threshold_pct" in params:
        hints["auto_compact_threshold_pct"] = params["auto_compact_threshold_pct"]
    if "allow_busy_fork" in params:
        hints["allow_busy_fork"] = bool(params["allow_busy_fork"])
    meta = params.get("metadata") if isinstance(params.get("metadata"), dict) else {}
    for key in (
        "cwd",
        "model",
        "session_id",
        "conversation_id",
        "system_prompt",
        "timeout",
        "ephemeral",
        "auto_compact_threshold_pct",
        "allow_busy_fork",
    ):
        if key not in hints and meta.get(key) is not None:
            hints[key] = meta[key]

    direct = params.get("prompt") or params.get("text")
    if isinstance(direct, str) and direct.strip():
        return direct.strip(), hints

    msg = params.get("message")
    parts: list[str] = []
    if isinstance(msg, dict):
        if isinstance(msg.get("text"), str):
            parts.append(msg["text"])
        raw_parts = msg.get("parts")
        if isinstance(raw_parts, list):
            for p in raw_parts:
                if isinstance(p, dict) and isinstance(p.get("text"), str):
                    parts.append(p["text"])
                elif isinstance(p, str):
                    parts.append(p)
        if not hints.get("session_id") and msg.get("contextId"):
            hints["session_id"] = msg["contextId"]
    elif isinstance(msg, str):
        parts.append(msg)
    return "\n".join(p.strip() for p in parts if p.strip()).strip(), hints


class A2ADispatcher:
    """In-memory task-aware JSON-RPC 2.0 dispatcher for A2A endpoints."""

    def __init__(
        self,
        *,
        card_provider: AsyncOrSync,
        status_provider: AsyncOrSync | None = None,
        discover_provider: AsyncOrSync | None = None,
        sessions_provider: AsyncOrSync | None = None,
        prompt_executor: AsyncOrSync | None = None,
        max_tasks: int = 200,
    ) -> None:
        self._card_provider = card_provider
        self._status_provider = status_provider
        self._discover_provider = discover_provider
        self._sessions_provider = sessions_provider
        self._prompt_executor = prompt_executor
        self._max_tasks = max(20, max_tasks)
        self._tasks: dict[str, dict[str, Any]] = {}

    def _store_task(self, task_id: str, record: dict[str, Any]) -> dict[str, Any]:
        self._tasks[task_id] = record
        if len(self._tasks) > self._max_tasks:
            oldest = sorted(self._tasks.items(), key=lambda kv: float(kv[1].get("updated_ts") or 0.0))[
                : len(self._tasks) - self._max_tasks
            ]
            for old_id, _ in oldest:
                self._tasks.pop(old_id, None)
        return record

    async def handle(self, payload: Any) -> dict[str, Any] | list[dict[str, Any]]:
        """Handle single or batch JSON-RPC 2.0 payloads."""
        if isinstance(payload, list):
            if not payload:
                return _rpc_err(None, -32600, "Invalid Request: empty batch")
            return [await self._handle_one(item) for item in payload]
        return await self._handle_one(payload)

    async def _handle_one(self, req: Any) -> dict[str, Any]:
        if not isinstance(req, dict):
            return _rpc_err(None, -32600, "Invalid Request: expected JSON object")
        req_id = req.get("id")
        method = str(req.get("method") or "").strip()
        params = req.get("params") if isinstance(req.get("params"), dict) else {}
        if not method:
            return _rpc_err(req_id, -32600, "Invalid Request: missing method")

        try:
            if method == "agent/authenticatedExtendedCard":
                return _rpc_ok(req_id, await _call_maybe_async(self._card_provider))
            if method == "agents/status":
                status = await _call_maybe_async(self._status_provider) if self._status_provider else {"ok": True}
                return _rpc_ok(req_id, status)
            if method in ("agents/discover", "a2a_list"):
                if self._discover_provider is not None:
                    agents = await _call_maybe_async(self._discover_provider)
                else:
                    card = await _call_maybe_async(self._card_provider)
                    agents = [card] if card else []
                return _rpc_ok(req_id, {"agents": agents})
            if method == "sessions/list":
                sessions = (
                    await _call_maybe_async(self._sessions_provider, params)
                    if self._sessions_provider
                    else {"sessions": []}
                )
                return _rpc_ok(req_id, sessions)
            if method in ("message/send", "tasks/send"):
                return await self._handle_send(req_id, params)
            if method == "tasks/get":
                task_id = str(params.get("id") or params.get("taskId") or "").strip()
                task = self._tasks.get(task_id)
                if task is None:
                    return _rpc_err(req_id, -32001, f"Task not found: {task_id}")
                return _rpc_ok(req_id, task)
            if method == "tasks/cancel":
                task_id = str(params.get("id") or params.get("taskId") or "").strip()
                task = self._tasks.get(task_id)
                if task is None:
                    return _rpc_err(req_id, -32001, f"Task not found: {task_id}")
                task["status"] = {"state": "canceled", "timestamp": time.time()}
                task["updated_ts"] = time.time()
                return _rpc_ok(req_id, task)
            return _rpc_err(req_id, -32601, f"Method not found: {method}")
        except Exception as exc:
            logger.warning("A2A method %s failed: %s", method, exc)
            return _rpc_err(req_id, -32603, f"Internal error: {exc}")

    async def _handle_send(self, req_id: Any, params: dict[str, Any]) -> dict[str, Any]:
        if self._prompt_executor is None:
            return _rpc_err(req_id, -32002, "Prompt executor not configured")
        prompt, hints = _extract_prompt_from_params(params)
        if not prompt:
            return _rpc_err(req_id, -32602, "Missing prompt text in message/send or tasks/send")
        task_id = str(params.get("id") or params.get("taskId") or uuid.uuid4().hex).strip()
        exec_body = {"prompt": prompt, **hints}
        raw = await _call_maybe_async(self._prompt_executor, exec_body)
        if isinstance(raw, tuple) and len(raw) == 2 and isinstance(raw[1], dict):
            code, body = int(raw[0]), raw[1]
        elif isinstance(raw, dict):
            code, body = (200 if raw.get("ok") else 500), raw
        else:
            code, body = 500, {"ok": False, "error": "invalid_executor_response"}

        ok = bool(body.get("ok")) and code < 400
        state = "completed" if ok else ("rejected" if code == 409 else "failed")
        text = str(body.get("text") or body.get("response") or body.get("output") or body.get("error") or "")
        now = time.time()
        record = self._store_task(
            task_id,
            {
                "id": task_id,
                "status": {"state": state, "http_status": code, "timestamp": now},
                "artifacts": [{"parts": [{"type": "text", "text": text}]}],
                "output": text,
                "session_id": body.get("session_id") or body.get("conversation_id"),
                "backend": body.get("backend"),
                "ok": ok,
                "result": body,
                "updated_ts": now,
            },
        )
        return _rpc_ok(req_id, record)
