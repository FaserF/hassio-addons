"""Subprocess lifecycle, JSON-RPC framing, broadcast, and permission RPC handlers."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import uuid
from collections.abc import Callable
from typing import Any

from acp_models import EventCallback, PendingPermission, SessionState

logger = logging.getLogger("antigravity.acp")


class ACPTransportMixin:
    """Mixin managing the `agy acp` subprocess and JSON-RPC 2.0 transport."""

    def subscribe(self: Any, callback: EventCallback) -> Callable[[], None]:
        self._subscribers.add(callback)

        def unsubscribe() -> None:
            self._subscribers.discard(callback)

        return unsubscribe

    async def _broadcast(self: Any, event: dict[str, Any]) -> None:
        if not self._subscribers:
            return
        dead: list[EventCallback] = []
        for cb in list(self._subscribers):
            try:
                await cb(event)
            except Exception:
                logger.exception("Subscriber callback failed")
                dead.append(cb)
        for cb in dead:
            self._subscribers.discard(cb)

    async def _broadcast_session_statuses(self: Any) -> None:
        await self._broadcast({"type": "running_sessions", **self._session_status_payload()})

    async def start(self: Any) -> dict[str, Any]:
        """Spawn `agy acp` and perform the ACP initialize handshake."""
        async with self._start_lock:
            if self.connected and self._proc and self._proc.returncode is None:
                return {"agentInfo": self.agent_info, "connected": True}

            await self._cleanup_process()
            self.last_error = None

            proc_env = os.environ.copy()
            if self.env:
                proc_env.update(self.env)

            work_dir = self.cwd if os.path.isdir(self.cwd) else "/"
            logger.info("Starting ACP subprocess: %s (cwd=%s)", self.command, work_dir)
            try:
                self._proc = await asyncio.create_subprocess_exec(
                    *self.command,
                    stdin=asyncio.subprocess.PIPE,
                    stdout=asyncio.subprocess.PIPE,
                    stderr=asyncio.subprocess.PIPE,
                    cwd=work_dir,
                    env=proc_env,
                    limit=16 * 1024 * 1024,
                )
            except FileNotFoundError as exc:
                self.last_error = (
                    f"Antigravity CLI not found ({self.command[0]}). Open the Terminal tab to install or sign in."
                )
                await self._broadcast({"type": "status", "connected": False, "error": self.last_error})
                raise RuntimeError(self.last_error) from exc

            self._reader_task = asyncio.create_task(self._read_stdout(), name="acp-stdout")
            self._stderr_task = asyncio.create_task(self._read_stderr(), name="acp-stderr")

            try:
                init_res = await self._request(
                    "initialize",
                    {
                        "protocolVersion": 1,
                        "clientCapabilities": {
                            "fs": {"readTextFile": False, "writeTextFile": False},
                            "terminal": False,
                        },
                        "clientInfo": {
                            "name": "Antigravity Mobile HA",
                            "version": "1.0.0",
                        },
                    },
                    timeout=20.0,
                )
            except Exception as exc:
                self.last_error = f"ACP initialize failed: {exc}"
                await self._cleanup_process()
                raise

            self.agent_info = init_res.get("agentInfo") or {}
            self.agent_capabilities = init_res.get("agentCapabilities") or {}
            self.auth_methods = init_res.get("authMethods") or []
            self.connected = True
            self.auth_required = False
            logger.info("Connected to %s %s", self.agent_info.get("name"), self.agent_info.get("version"))
            await self._broadcast(
                {
                    "type": "status",
                    "connected": True,
                    "agentInfo": self.agent_info,
                }
            )
            return init_res

    async def stop(self: Any) -> None:
        await self._cleanup_process()

    async def restart(self: Any) -> dict[str, Any]:
        await self._cleanup_process()
        self.active_session_id = None
        self._session_states.clear()
        self._default_state = SessionState(session_id="")
        self._pending_permissions.clear()
        return await self.start()

    async def _cleanup_process(self: Any) -> None:
        self.connected = False
        self._loading_session_id = None
        for task in list(self._running_tasks.values()):
            if not task.done():
                task.cancel()
        self._running_tasks.clear()
        self._unread_sessions.clear()
        self._awaiting_input_sessions.clear()
        self._session_states.clear()

        for fut in self._pending_requests.values():
            if not fut.done():
                fut.set_exception(ConnectionError("ACP process closed"))
        self._pending_requests.clear()

        for bg_task in (self._reader_task, self._stderr_task):
            if bg_task and not bg_task.done():
                bg_task.cancel()
        self._reader_task = None
        self._stderr_task = None

        if self._proc:
            proc = self._proc
            self._proc = None
            if proc.returncode is None:
                try:
                    proc.terminate()
                    await asyncio.wait_for(proc.wait(), timeout=3.0)
                except Exception as exc:
                    logger.debug("ACP terminate failed; falling back to kill: %s", exc)
                    try:
                        proc.kill()
                    except Exception as kill_exc:
                        logger.debug("ACP kill failed: %s", kill_exc)

    async def _write_json(self: Any, payload: dict[str, Any]) -> None:
        if not self._proc or not self._proc.stdin or self._proc.returncode is not None:
            raise ConnectionError("ACP subprocess is not running")
        data = (json.dumps(payload, separators=(",", ":")) + "\n").encode("utf-8")
        async with self._write_lock:
            self._proc.stdin.write(data)
            await self._proc.stdin.drain()

    async def _request(
        self: Any,
        method: str,
        params: dict[str, Any] | None = None,
        timeout: float | None = 60.0,
    ) -> dict[str, Any]:
        req_id = self._next_id
        self._next_id += 1
        fut: asyncio.Future[dict[str, Any]] = asyncio.get_running_loop().create_future()
        self._pending_requests[req_id] = fut

        msg: dict[str, Any] = {"jsonrpc": "2.0", "id": req_id, "method": method}
        if params is not None:
            msg["params"] = params

        try:
            await self._write_json(msg)
            if timeout is not None:
                return await asyncio.wait_for(fut, timeout=timeout)
            return await fut
        except Exception:
            self._pending_requests.pop(req_id, None)
            raise

    async def _notify(self: Any, method: str, params: dict[str, Any] | None = None) -> None:
        msg: dict[str, Any] = {"jsonrpc": "2.0", "method": method}
        if params is not None:
            msg["params"] = params
        await self._write_json(msg)

    async def _read_stderr(self: Any) -> None:
        assert self._proc and self._proc.stderr
        try:
            while True:
                line = await self._proc.stderr.readline()
                if not line:
                    break
                text = line.decode("utf-8", errors="replace").rstrip()
                if text:
                    logger.debug("[agy acp stderr] %s", text)
                    low = text.lower()
                    if "authentication required" in low or "not authenticated" in low or "sign in" in low:
                        self.auth_required = True
                        await self._broadcast({"type": "auth_required", "message": text})
        except asyncio.CancelledError:
            return
        except Exception:
            logger.exception("Error reading ACP stderr")

    async def _read_stdout(self: Any) -> None:
        assert self._proc and self._proc.stdout
        try:
            while True:
                raw = await self._proc.stdout.readline()
                if not raw:
                    break
                text = raw.decode("utf-8", errors="replace").strip()
                if not text:
                    continue
                try:
                    msg = json.loads(text)
                except json.JSONDecodeError:
                    logger.warning("Non-JSON line from ACP stdout: %s", text[:200])
                    continue
                await self._handle_incoming(msg)
        except asyncio.CancelledError:
            return
        except Exception:
            logger.exception("Error reading ACP stdout")
        finally:
            was_connected = self.connected
            self.connected = False
            self._running_tasks.clear()
            for fut in self._pending_requests.values():
                if not fut.done():
                    fut.set_exception(ConnectionError("ACP subprocess exited"))
            self._pending_requests.clear()
            if was_connected:
                proc = getattr(self, "_proc", None)
                if proc is not None and proc.returncode is None:
                    try:
                        await asyncio.wait_for(proc.wait(), timeout=2.0)
                    except (TimeoutError, ProcessLookupError, OSError) as exc:
                        logger.debug("Timed out or failed reaping ACP subprocess: %s", exc)
                rc = proc.returncode if proc is not None else None
                if rc in (0, -15, -2):
                    logger.info("ACP subprocess stopped cleanly (rc=%s)", rc)
                else:
                    logger.warning("ACP subprocess exited unexpectedly (rc=%s)", rc)
                await self._broadcast(
                    {
                        "type": "status",
                        "connected": False,
                        "error": "Antigravity ACP process exited. Tap Reconnect to restart.",
                    }
                )

    async def _handle_incoming(self: Any, msg: dict[str, Any]) -> None:
        if "id" in msg and "method" in msg:
            method = msg["method"]
            rpc_id = msg["id"]
            params = msg.get("params") or {}
            if method == "session/request_permission":
                await self._handle_permission_request(rpc_id, params)
            else:
                logger.warning("Unsupported server RPC request: %s", method)
                await self._write_json(
                    {
                        "jsonrpc": "2.0",
                        "id": rpc_id,
                        "error": {"code": -32601, "message": f"Method not supported: {method}"},
                    }
                )
            return

        if "id" in msg:
            req_id = msg["id"]
            fut = self._pending_requests.pop(req_id, None)
            if fut and not fut.done():
                if "error" in msg and msg["error"] is not None:
                    err = msg["error"]
                    err_msg = err.get("message", str(err)) if isinstance(err, dict) else str(err)
                    err_code = err.get("code") if isinstance(err, dict) else None
                    if err_code == -32000 or "auth" in err_msg.lower() or "login" in err_msg.lower():
                        self.auth_required = True
                    fut.set_exception(RuntimeError(err_msg))
                else:
                    fut.set_result(msg.get("result") or {})
            return

        method = msg.get("method")
        params = msg.get("params") or {}
        if method == "session/update":
            await self._handle_session_update(params)

    async def _handle_permission_request(self: Any, rpc_id: Any, params: dict[str, Any]) -> None:
        req_id = str(uuid.uuid4())
        session_id = params.get("sessionId") or self.active_session_id or ""
        perm = PendingPermission(request_id=req_id, rpc_id=rpc_id, session_id=session_id, params=params)
        self._pending_permissions[req_id] = perm
        if not session_id or session_id == self.active_session_id:
            await self._broadcast({"type": "permission_request", "permission": perm.to_dict()})
        try:
            from webhook_dispatcher import emit_webhook_event

            emit_webhook_event(
                "permission_request",
                {
                    **perm.to_dict(),
                    "request_id": req_id,
                    "session_id": session_id,
                    "kind": "permission",
                },
            )
        except Exception as exc:
            logger.debug("Webhook emit skipped for permission_request: %s", exc)
        await self._broadcast_session_statuses()

    def list_pending_permissions(self: Any) -> list[dict[str, Any]]:
        """Return all pending ACP permission requests as serializable dicts."""
        return [
            {**perm.to_dict(), "request_id": req_id, "session_id": perm.session_id, "kind": "permission"}
            for req_id, perm in list(self._pending_permissions.items())
        ]

    async def respond_permission(
        self: Any,
        request_id: str,
        option_id: str | None = None,
        cancelled: bool = False,
        resolved_by: str = "acp",
    ) -> bool:
        """Send a permission decision back to the ACP server."""
        perm = self._pending_permissions.pop(request_id, None)
        if not perm:
            return False

        if cancelled or not option_id:
            result = {"outcome": {"outcome": "cancelled"}}
        else:
            result = {"outcome": {"outcome": "selected", "optionId": option_id}}

        await self._write_json({"jsonrpc": "2.0", "id": perm.rpc_id, "result": result})
        await self._broadcast(
            {
                "type": "permission_resolved",
                "requestId": request_id,
                "optionId": option_id,
                "cancelled": cancelled,
                "resolvedBy": resolved_by,
            }
        )
        try:
            from webhook_dispatcher import emit_webhook_event

            emit_webhook_event(
                "permission_resolved",
                {
                    "request_id": request_id,
                    "session_id": perm.session_id,
                    "option_id": option_id,
                    "cancelled": cancelled,
                    "resolved_by": resolved_by,
                },
            )
        except Exception as exc:
            logger.debug("Webhook emit skipped for permission_resolved: %s", exc)
        await self._broadcast_session_statuses()
        return True
