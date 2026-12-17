"""Mobile-first Home Assistant Ingress web server & ACP WebSocket bridge."""

from __future__ import annotations

import asyncio
import hashlib
import json
import logging
import os
import re
from pathlib import Path
from typing import Any

import aiohttp
from accounts_quota import (
    fetch_accounts_quota,
    logout_account,
    switch_account,
    sync_current_oauth_to_accounts,
)
from acp_client import ACPClient
from aiohttp import WSMsgType, web
from cli_capabilities import build_capabilities_snapshot
from git_ops import git_diff, git_discard, git_stage, git_status
from login_manager import LoginManager
from proactive_engine import ProactiveEngine
from runtime_api import handle_runtime_delete, handle_runtime_get, handle_runtime_post
from runtime_store import get_runtime_store
from scrum_api import register_scrum_routes
from scrum_orchestrator import ScrumOrchestrator
from scrum_store import get_scrum_store
from settings_manager import SettingsError, SettingsManager

logging.basicConfig(
    level=os.environ.get("LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("antigravity.server")

APP_DIR = Path(__file__).resolve().parent
STATIC_DIR = APP_DIR / "static"

ACP_KEY: web.AppKey[ACPClient] = web.AppKey("acp", ACPClient)
LOGIN_MGR_KEY: web.AppKey[LoginManager] = web.AppKey("login_mgr", LoginManager)
SETTINGS_MGR_KEY: web.AppKey[SettingsManager] = web.AppKey("settings_mgr", SettingsManager)
TTYD_URL_KEY: web.AppKey[str] = web.AppKey("ttyd_url", str)
WEBSOCKETS_KEY: web.AppKey[Any] = web.AppKey("websockets", object)
HTTP_CLIENT_KEY: web.AppKey[Any] = web.AppKey("http_client", object)
RUNTIME_STORE_KEY: web.AppKey[Any] = web.AppKey("runtime_store", object)
PROACTIVE_ENGINE_KEY: web.AppKey[ProactiveEngine] = web.AppKey("proactive_engine", ProactiveEngine)
BOOT_TASK_KEY: web.AppKey[asyncio.Task[None]] = web.AppKey("boot_task", asyncio.Task)
QUOTA_TASK_KEY: web.AppKey[asyncio.Task[None]] = web.AppKey("quota_task", asyncio.Task)
CLUSTER_BOOT_TASK_KEY: web.AppKey[asyncio.Task[Any]] = web.AppKey("cluster_boot_task", asyncio.Task)


_STATIC_ASSET_ATTR_RE = re.compile(r'((?:href|src)="\./static/[^"?]+\.(?:css|js))(")')


def _compute_asset_version() -> str:
    h = hashlib.sha256()
    paths = sorted(p for p in STATIC_DIR.rglob("*") if p.is_file() and p.suffix in (".js", ".css"))
    for p in paths:
        h.update(str(p.relative_to(STATIC_DIR)).encode("utf-8"))
        h.update(p.read_bytes())
    return h.hexdigest()[:10]


_HA_INGRESS_IP = ".".join(("172", "30", "32", "2"))
_HA_CORE_IP = ".".join(("172", "30", "32", "1"))
_INGRESS_ALLOWED_PEERS = frozenset(
    {
        _HA_INGRESS_IP,
        f"::ffff:{_HA_INGRESS_IP}",
        _HA_CORE_IP,
        f"::ffff:{_HA_CORE_IP}",
        "127.0.0.1",
        "::1",
        "::ffff:127.0.0.1",
    }
)

_INDEX_CSP = (
    "default-src 'self'; "
    "script-src 'self'; "
    "style-src 'self' 'unsafe-inline'; "
    "img-src 'self' data: blob:; "
    "connect-src 'self' ws: wss:; "
    "frame-src 'self'; "
    "object-src 'none'; "
    "base-uri 'self'"
)


@web.middleware
async def _security_and_cache_middleware(
    request: web.Request,
    handler: Any,
) -> web.StreamResponse:
    if (
        os.environ.get("SUPERVISOR_TOKEN", "").strip()
        and os.environ.get("AGY_ALLOW_NON_INGRESS", "").strip().lower() != "true"
    ):
        remote = (request.remote or "").strip()
        if request.path != "/api/health" and remote and remote not in _INGRESS_ALLOWED_PEERS:
            logger.warning("Blocked non-Ingress request from %s to %s", remote, request.path)
            raise web.HTTPForbidden(text="Forbidden: Home Assistant Ingress only")

    resp = await handler(request)
    resp.headers.setdefault("X-Content-Type-Options", "nosniff")
    if request.path.startswith("/static/"):
        resp.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    return resp


def create_app(
    acp: ACPClient | None = None,
    ttyd_url: str | None = None,
    settings: SettingsManager | None = None,
) -> web.Application:
    work_dir = os.environ.get("AGY_WORK_DIR", "/homeassistant")
    default_mode = os.environ.get("AGY_DEFAULT_MODE", "auto")
    allow_turbo = os.environ.get("AGY_ALLOW_TURBO", "false").strip().lower() == "true"
    client = acp or ACPClient(cwd=work_dir, default_mode=default_mode, allow_turbo=allow_turbo)
    login_mgr = LoginManager()
    settings_mgr = settings or SettingsManager(agy_command=[client._agy_binary()], env=client.env)
    if ttyd_url is None:
        ttyd_url = os.environ.get("TTYD_UPSTREAM", "http://127.0.0.1:7682")
    terminal_upstream = ttyd_url.rstrip("/")

    app = web.Application(
        client_max_size=20 * 1024 * 1024,
        middlewares=[_security_and_cache_middleware],
    )
    asset_version = _compute_asset_version()
    app[ACP_KEY] = client
    app[LOGIN_MGR_KEY] = login_mgr
    app[SETTINGS_MGR_KEY] = settings_mgr
    app[TTYD_URL_KEY] = terminal_upstream
    ws_clients: set[web.WebSocketResponse] = set()
    app[WEBSOCKETS_KEY] = ws_clients
    app[HTTP_CLIENT_KEY] = None
    runtime_store = get_runtime_store()

    async def _run_scoped_thread(thread_id: str, prompt: str, _parent_session_id: str | None) -> str:
        if not client.connected:
            await client.start()
        if not client.active_session_id:
            await client.new_session()
        res = await client.send_prompt(text=f"[Scoped Thread {thread_id}]\n{prompt}")
        if res.get("queued"):
            return f"Queued in session {client.active_session_id or 'default'}"
        return f"Dispatched in session {client.active_session_id or 'default'}"

    scrum_store = get_scrum_store()
    scrum_orch_holder: dict[str, ScrumOrchestrator | None] = {"orch": None}

    async def _scrum_tick() -> None:
        orch = scrum_orch_holder["orch"]
        if orch is not None:
            await orch.tick()

    proactive_engine = ProactiveEngine(runtime_store, runner=_run_scoped_thread, scrum_tick_cb=_scrum_tick)
    app[RUNTIME_STORE_KEY] = runtime_store
    app[PROACTIVE_ENGINE_KEY] = proactive_engine

    async def broadcast_all(payload: dict[str, Any]) -> None:
        for ws_conn in list(app[WEBSOCKETS_KEY]):
            if not ws_conn.closed:
                try:
                    await ws_conn.send_json(payload)
                except Exception:
                    pass

    async def on_startup(app_inst: web.Application) -> None:
        sync_current_oauth_to_accounts()
        app_inst[HTTP_CLIENT_KEY] = aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=None, sock_connect=10))
        scrum_orch_holder["orch"] = ScrumOrchestrator(
            scrum_store,
            client,
            app_inst[HTTP_CLIENT_KEY],
            broadcast_all,
        )

        # Try initial ACP connection in background so UI loads instantly even if agy is updating
        async def _boot_acp() -> None:
            try:
                await client.start()
                if not client.active_session_id:
                    await client.new_session()
            except Exception as exc:
                logger.warning("Initial ACP boot deferred: %s", exc)

        app_inst[BOOT_TASK_KEY] = asyncio.create_task(_boot_acp(), name="acp-boot")
        app_inst[CLUSTER_BOOT_TASK_KEY] = asyncio.create_task(_refresh_servers(), name="cluster-auto-discover")

        async def _quota_broadcast_loop() -> None:
            while True:
                await asyncio.sleep(60)
                if not server_registry:
                    try:
                        await _refresh_servers()
                    except Exception as exc:
                        logger.debug("Deferred cluster discovery skipped: %s", exc)
                if not app_inst[WEBSOCKETS_KEY]:
                    continue
                try:
                    hc = app_inst.get(HTTP_CLIENT_KEY)
                    if hc is not None:
                        quotas = await fetch_accounts_quota(hc, force=False)
                        await broadcast_all({"type": "accounts_quota", "data": quotas})
                except asyncio.CancelledError:
                    raise
                except Exception as exc:
                    logger.debug("Periodic quota broadcast skipped: %s", exc)

        app_inst[QUOTA_TASK_KEY] = asyncio.create_task(_quota_broadcast_loop(), name="quota-broadcast")
        proactive_engine.start()

    async def on_cleanup(app_inst: web.Application) -> None:
        await proactive_engine.stop()
        for task_key in (BOOT_TASK_KEY, QUOTA_TASK_KEY):
            task = app_inst.get(task_key)
            if task and not task.done():
                task.cancel()
        for ws in list(app_inst[WEBSOCKETS_KEY]):
            await ws.close(code=1001, message=b"Server shutting down")
        await login_mgr.cancel()
        await client.stop()
        http_client: aiohttp.ClientSession | None = app_inst.get(HTTP_CLIENT_KEY)
        if http_client and not http_client.closed:
            await http_client.close()

    app.on_startup.append(on_startup)
    app.on_cleanup.append(on_cleanup)

    # ------------------------------------------------------------------
    # Static UI & Health API
    # ------------------------------------------------------------------

    async def handle_index(_request: web.Request) -> web.StreamResponse:
        html = (STATIC_DIR / "index.html").read_text(encoding="utf-8")
        html = _STATIC_ASSET_ATTR_RE.sub(rf"\1?v={asset_version}\2", html)
        return web.Response(
            text=html,
            content_type="text/html",
            headers={
                "Cache-Control": "no-cache, no-store, must-revalidate",
                "Content-Security-Policy": _INDEX_CSP,
            },
        )

    async def handle_artifact_file(request: web.Request) -> web.StreamResponse:
        sid = (request.query.get("session") or client.active_session_id or "").strip()
        name = (request.query.get("name") or "").strip()
        if not sid or not name:
            raise web.HTTPBadRequest(text="Missing session or name")
        try:
            file_path, mime = client.resolve_artifact_image(sid, name)
        except ValueError as exc:
            raise web.HTTPBadRequest(text="Invalid artifact request") from exc
        except FileNotFoundError as exc:
            raise web.HTTPNotFound(text="Artifact not found") from exc
        safe_path = os.path.normpath(str(file_path))
        return web.FileResponse(
            path=safe_path,
            headers={
                "Content-Type": mime,
                "Cache-Control": "no-store",
                "X-Content-Type-Options": "nosniff",
            },
        )

    async def handle_health(_request: web.Request) -> web.Response:
        return web.json_response(
            {
                "ok": True,
                "connected": client.connected,
                "agentInfo": client.agent_info,
                "workingDir": client.cwd,
                "sessionId": client.active_session_id,
                "terminalEnabled": bool(terminal_upstream),
                **proactive_engine.status_snapshot(),
            }
        )

    async def handle_list_threads(request: web.Request) -> web.Response:
        status_code, payload = handle_runtime_get(runtime_store, request.path, dict(request.query))
        return web.json_response(payload, status=status_code)

    async def handle_create_thread(request: web.Request) -> web.Response:
        try:
            body = await request.json()
        except Exception:
            body = {}
        status_code, payload = await handle_runtime_post(
            runtime_store,
            request.path,
            body if isinstance(body, dict) else {},
            engine=proactive_engine,
            default_session_id=client.active_session_id,
        )
        return web.json_response(payload, status=status_code)

    async def handle_delete_routine(request: web.Request) -> web.Response:
        status_code, payload = handle_runtime_delete(runtime_store, request.match_info.get("routine_id", ""))
        return web.json_response(payload, status=status_code)

    async def handle_accounts_quotas(request: web.Request) -> web.Response:
        force = request.query.get("force", "").strip().lower() in ("1", "true", "yes")
        http_client: aiohttp.ClientSession = app[HTTP_CLIENT_KEY]
        data = await fetch_accounts_quota(http_client, force=force)
        return web.json_response(data)

    async def handle_accounts_switch(request: web.Request) -> web.Response:
        try:
            body = await request.json()
        except Exception:
            body = {}
        account = str((body or {}).get("account") or "").strip()
        http_client: aiohttp.ClientSession = app[HTTP_CLIENT_KEY]
        res = await switch_account(http_client, account, acp_client=client)
        if res.get("ok"):
            snap = client.snapshot()
            snap["login"] = login_mgr.snapshot()
            await broadcast_all({"type": "state_sync", "state": snap})
        return web.json_response(res, status=200 if res.get("ok") else 400)

    async def handle_accounts_logout(request: web.Request) -> web.Response:
        try:
            body = await request.json()
        except Exception:
            body = {}
        account = str((body or {}).get("account") or "").strip()
        http_client: aiohttp.ClientSession = app[HTTP_CLIENT_KEY]
        res = await logout_account(http_client, account, acp_client=client)
        if res.get("ok"):
            snap = client.snapshot()
            snap["login"] = login_mgr.snapshot()
            await broadcast_all({"type": "state_sync", "state": snap})
        return web.json_response(res, status=200 if res.get("ok") else 400)

    # ------------------------------------------------------------------
    # Chat WebSocket Endpoint (./ws)
    # ------------------------------------------------------------------

    async def handle_ws(request: web.Request) -> web.WebSocketResponse:
        ws = web.WebSocketResponse(heartbeat=25.0, max_msg_size=20 * 1024 * 1024)
        await ws.prepare(request)
        app[WEBSOCKETS_KEY].add(ws)

        async def send_json(payload: dict[str, Any]) -> None:
            if not ws.closed:
                try:
                    await ws.send_json(payload)
                except (ConnectionResetError, ConnectionError, RuntimeError):
                    pass

        unsubscribe = client.subscribe(send_json)

        try:
            # Wait briefly for background boot task to avoid concurrent start() race
            boot_task = app.get(BOOT_TASK_KEY)
            if boot_task and not boot_task.done():
                try:
                    await asyncio.wait_for(asyncio.shield(boot_task), timeout=8.0)
                except (TimeoutError, asyncio.CancelledError, Exception):
                    pass
            # Ensure ACP is connected and has an active session on first connect
            if not client.connected:
                try:
                    await client.start()
                except Exception as exc:
                    if not client.auth_required:
                        logger.warning("ACP start on WS connect deferred: %s", exc)
            if client.connected and not client.active_session_id and not client.auth_required:
                try:
                    await client.new_session()
                except Exception as exc:
                    if not client.auth_required:
                        logger.warning("ACP new_session on WS connect deferred: %s", exc)

            snap = client.snapshot()
            snap["login"] = login_mgr.snapshot()
            await send_json({"type": "state_sync", "state": snap})
            if app.get(HTTP_CLIENT_KEY) is not None:
                try:
                    quotas = await fetch_accounts_quota(app[HTTP_CLIENT_KEY], force=False)
                    await send_json({"type": "accounts_quota", "data": quotas})
                except Exception as exc:
                    logger.debug("Initial quota push skipped: %s", exc)

            async for msg in ws:
                if msg.type == WSMsgType.TEXT:
                    try:
                        data = json.loads(msg.data)
                    except json.JSONDecodeError:
                        await send_json({"type": "error", "error": "Invalid JSON message"})
                        continue
                    if not isinstance(data, dict):
                        await send_json({"type": "error", "error": "WebSocket payload must be a JSON object"})
                        continue
                    await _dispatch_ws_command(
                        client, login_mgr, broadcast_all, send_json, data, settings_mgr, app[HTTP_CLIENT_KEY]
                    )
                elif msg.type == WSMsgType.ERROR:
                    logger.warning("WebSocket closed with error: %s", ws.exception())
        finally:
            unsubscribe()
            app[WEBSOCKETS_KEY].discard(ws)

        return ws

    # ------------------------------------------------------------------
    # Reverse Proxy for Optional Terminal Tab (./terminal -> 127.0.0.1:7682)
    # ------------------------------------------------------------------

    async def handle_terminal_proxy(request: web.Request) -> web.StreamResponse:
        if not terminal_upstream:
            return web.Response(
                status=404,
                content_type="text/html",
                text=(
                    "<html><body style='font-family:system-ui;background:#0f1419;color:#e6edf3;padding:24px'>"
                    "<h3>Terminal tab is disabled</h3>"
                    "<p>Enable <code>enable_terminal_tab</code> in the add-on configuration to use it.</p></body></html>"
                ),
            )
        http_client: aiohttp.ClientSession = app[HTTP_CLIENT_KEY]
        tail = request.match_info.get("tail", "")
        target_path = f"/{tail}" if tail else "/"
        if request.query_string:
            target_path = f"{target_path}?{request.query_string}"
        target_url = f"{terminal_upstream}{target_path}"

        # WebSocket upgrade (ttyd uses subprotocol "tty")
        if request.headers.get("Upgrade", "").lower() == "websocket":
            requested_protos = [
                p.strip() for p in request.headers.get("Sec-WebSocket-Protocol", "").split(",") if p.strip()
            ]
            protocols = tuple(requested_protos) if requested_protos else ("tty",)
            client_ws = web.WebSocketResponse(protocols=protocols, heartbeat=25.0)
            await client_ws.prepare(request)

            ws_url = target_url.replace("http://", "ws://", 1).replace("https://", "wss://", 1)
            try:
                async with http_client.ws_connect(ws_url, protocols=protocols) as upstream_ws:

                    async def _client_to_upstream() -> None:
                        async for m in client_ws:
                            if m.type == WSMsgType.BINARY:
                                await upstream_ws.send_bytes(m.data)
                            elif m.type == WSMsgType.TEXT:
                                await upstream_ws.send_str(m.data)
                            elif m.type == WSMsgType.CLOSE:
                                await upstream_ws.close()
                                break

                    async def _upstream_to_client() -> None:
                        async for m in upstream_ws:
                            if m.type == WSMsgType.BINARY:
                                await client_ws.send_bytes(m.data)
                            elif m.type == WSMsgType.TEXT:
                                await client_ws.send_str(m.data)
                            elif m.type == WSMsgType.CLOSE:
                                await client_ws.close()
                                break

                    t1 = asyncio.create_task(_client_to_upstream())
                    t2 = asyncio.create_task(_upstream_to_client())
                    _, pending = await asyncio.wait({t1, t2}, return_when=asyncio.FIRST_COMPLETED)
                    for task in pending:
                        task.cancel()
            except Exception as exc:
                logger.warning("Terminal WebSocket proxy failed: %s", exc)
                if not client_ws.closed:
                    await client_ws.close(code=1011, message=b"Terminal unavailable")
            return client_ws

        # Standard HTTP request to ttyd
        try:
            body = await request.read()
            fwd_headers = {
                k: v
                for k, v in request.headers.items()
                if k.lower() not in ("host", "connection", "accept-encoding", "content-length")
            }
            async with http_client.request(
                request.method,
                target_url,
                headers=fwd_headers,
                data=body or None,
                allow_redirects=False,
            ) as resp:
                raw = await resp.read()
                resp_headers = {
                    k: v
                    for k, v in resp.headers.items()
                    if k.lower() not in ("content-encoding", "transfer-encoding", "content-length", "connection")
                }
                return web.Response(status=resp.status, body=raw, headers=resp_headers)
        except Exception as exc:
            logger.warning("Terminal HTTP proxy error: %s", exc)
            return web.Response(
                status=503,
                content_type="text/html",
                text=(
                    "<html><body style='font-family:system-ui;background:#0f1419;color:#e6edf3;padding:24px'>"
                    "<h3>Terminal is starting up…</h3>"
                    "<p>Wait a moment and tap Reload Terminal.</p></body></html>"
                ),
            )

    server_registry: dict[str, dict[str, Any]] = {}

    async def _refresh_servers() -> list[dict[str, Any]]:
        sup_token = os.environ.get("SUPERVISOR_TOKEN", "").strip()
        servers_out: list[dict[str, Any]] = [
            {
                "id": "local",
                "name": os.environ.get("AGY_NODE_NAME") or ("Local Add-on" if sup_token else "Local"),
                "is_local": True,
                "is_online": True,
                "visit_url": os.environ.get("AGY_VISIT_REMOTE_URL", "https://antigravity.google"),
            }
        ]
        http_client: aiohttp.ClientSession = app[HTTP_CLIENT_KEY]
        if sup_token:
            url = "http://supervisor/core/api/services/agy_headless/list_servers?return_response"
            try:
                async with http_client.post(
                    url,
                    headers={"Authorization": f"Bearer {sup_token}"},
                    json={},
                    timeout=aiohttp.ClientTimeout(total=8),
                ) as resp:
                    if resp.status == 200:
                        payload = await resp.json()
                        raw_servers = (
                            (payload.get("service_response") or {}).get("servers") or payload.get("servers") or []
                        )
                        for srv in raw_servers:
                            sid = str(srv.get("id") or "").strip()
                            base_url = str(srv.get("base_url") or srv.get("status_url") or "").strip().rstrip("/")
                            if not sid:
                                continue
                            is_local_entry = (
                                srv.get("instance_type") == "addon"
                                or "antigravity-headless" in base_url
                                or "local-antigravity" in base_url
                                or "127.0.0.1" in base_url
                                or "localhost" in base_url
                            )
                            visit_url = str(srv.get("visit_url") or "https://antigravity.google").strip()
                            if is_local_entry:
                                servers_out[0]["visit_url"] = visit_url
                                servers_out[0]["name"] = str(srv.get("name") or servers_out[0]["name"])
                                continue
                            if not base_url:
                                continue
                            web_url = str(srv.get("web_url") or "").strip().rstrip("/")
                            if not web_url:
                                web_url = base_url.replace(":8091", ":7681") if ":8091" in base_url else base_url
                            server_registry[sid] = {
                                "id": sid,
                                "name": str(srv.get("name") or sid),
                                "base_url": base_url,
                                "web_url": web_url,
                                "visit_url": visit_url,
                                "api_token": str(srv.get("api_token") or ""),
                                "is_online": bool(srv.get("is_online", True)),
                            }
                            servers_out.append(
                                {
                                    "id": sid,
                                    "name": server_registry[sid]["name"],
                                    "is_local": False,
                                    "is_online": server_registry[sid]["is_online"],
                                    "visit_url": visit_url,
                                }
                            )
                        # Push discovered remote nodes into local status-server cluster_peers.json & sync accounts
                        peers_payload = []
                        for srv_item in server_registry.values():
                            b_url = srv_item["base_url"]
                            if b_url.endswith("/status"):
                                b_url = b_url[:-7]
                            peers_payload.append(
                                {
                                    "id": srv_item["id"],
                                    "name": srv_item["name"],
                                    "url": b_url,
                                    "api_token": srv_item.get("api_token") or "",
                                }
                            )
                        if peers_payload:
                            st_base = os.environ.get("AGY_STATUS_URL", "http://127.0.0.1:8091").rstrip("/")
                            c_hdrs = {"Content-Type": "application/json"}
                            c_tok = (os.environ.get("CLUSTER_API_KEY") or os.environ.get("AGY_API_TOKEN") or "").strip()
                            if c_tok:
                                c_hdrs["Authorization"] = f"Bearer {c_tok}"
                            try:
                                async with http_client.post(
                                    f"{st_base}/cluster/peers",
                                    headers=c_hdrs,
                                    json={"peers": peers_payload},
                                    timeout=aiohttp.ClientTimeout(total=5),
                                ):
                                    pass
                                async with http_client.post(
                                    f"{st_base}/cluster/sync",
                                    headers=c_hdrs,
                                    json={"trigger_peers": True},
                                    timeout=aiohttp.ClientTimeout(total=10),
                                ):
                                    pass
                            except Exception as exc:
                                logger.debug("Auto cluster peer sync skipped: %s", exc)
            except Exception as exc:
                logger.debug("HA agy_headless server discovery skipped: %s", exc)
        return servers_out

    async def handle_servers(_request: web.Request) -> web.Response:
        servers = await _refresh_servers()
        return web.json_response({"ok": True, "servers": servers})

    async def handle_capabilities(_request: web.Request) -> web.Response:
        http_client: aiohttp.ClientSession = app[HTTP_CLIENT_KEY]
        caps = await build_capabilities_snapshot(http_client=http_client)
        caps["work_dir"] = work_dir
        caps["visit_remote_url"] = os.environ.get("AGY_VISIT_REMOTE_URL", "https://antigravity.google")
        return web.json_response({"ok": True, **caps})

    async def handle_cluster_state(_request: web.Request) -> web.Response:
        http_client: aiohttp.ClientSession = app[HTTP_CLIENT_KEY]
        base = os.environ.get("AGY_STATUS_URL", "http://127.0.0.1:8091").rstrip("/")
        headers = {}
        tok = (os.environ.get("CLUSTER_API_KEY") or os.environ.get("AGY_API_TOKEN") or "").strip()
        if tok:
            headers["Authorization"] = f"Bearer {tok}"
        try:
            async with http_client.get(
                f"{base}/cluster/state", headers=headers, timeout=aiohttp.ClientTimeout(total=8)
            ) as resp:
                return web.json_response(await resp.json(), status=resp.status)
        except Exception as exc:
            return web.json_response({"ok": False, "error": str(exc)}, status=502)

    async def handle_cluster_sync(_request: web.Request) -> web.Response:
        http_client: aiohttp.ClientSession = app[HTTP_CLIENT_KEY]
        base = os.environ.get("AGY_STATUS_URL", "http://127.0.0.1:8091").rstrip("/")
        headers = {"Content-Type": "application/json"}
        tok = (os.environ.get("CLUSTER_API_KEY") or os.environ.get("AGY_API_TOKEN") or "").strip()
        if tok:
            headers["Authorization"] = f"Bearer {tok}"
        try:
            async with http_client.post(
                f"{base}/cluster/sync",
                headers=headers,
                json={"trigger_peers": True},
                timeout=aiohttp.ClientTimeout(total=12),
            ) as resp:
                return web.json_response(await resp.json(), status=resp.status)
        except Exception as exc:
            return web.json_response({"ok": False, "error": str(exc)}, status=502)

    async def handle_git_status(_request: web.Request) -> web.Response:
        return web.json_response(await git_status(Path(work_dir)))

    async def handle_git_diff(request: web.Request) -> web.Response:
        path = request.query.get("path", "")
        staged = request.query.get("staged", "").lower() in ("1", "true")
        try:
            return web.json_response(await git_diff(Path(work_dir), rel_path=path, staged=staged))
        except ValueError as exc:
            return web.json_response({"ok": False, "error": str(exc)}, status=400)

    async def handle_git_stage(request: web.Request) -> web.Response:
        body = await request.json()
        path = str((body or {}).get("path") or "")
        unstage = bool((body or {}).get("unstage", False))
        try:
            return web.json_response(await git_stage(Path(work_dir), rel_path=path, unstage=unstage))
        except ValueError as exc:
            return web.json_response({"ok": False, "error": str(exc)}, status=400)

    async def handle_git_discard(request: web.Request) -> web.Response:
        body = await request.json()
        path = str((body or {}).get("path") or "")
        try:
            return web.json_response(await git_discard(Path(work_dir), rel_path=path))
        except ValueError as exc:
            return web.json_response({"ok": False, "error": str(exc)}, status=400)

    async def handle_remote_proxy(request: web.Request) -> web.StreamResponse:
        sid = request.match_info.get("server_id", "").strip()
        tail = request.match_info.get("tail", "").lstrip("/")
        if sid not in server_registry:
            await _refresh_servers()
        srv = server_registry.get(sid)
        if not srv:
            raise web.HTTPNotFound(text="Unknown server")
        target_base = srv.get("web_url") or srv["base_url"]
        target_url = f"{target_base}/{tail}" if tail else f"{target_base}/"
        if request.query_string:
            target_url = f"{target_url}?{request.query_string}"
        headers = {
            k: v
            for k, v in request.headers.items()
            if k.lower()
            not in {
                "host",
                "connection",
                "upgrade",
                "sec-websocket-key",
                "sec-websocket-version",
                "sec-websocket-extensions",
            }
        }
        if srv.get("api_token"):
            headers["Authorization"] = f"Bearer {srv['api_token']}"
        http_client: aiohttp.ClientSession = app[HTTP_CLIENT_KEY]

        if request.headers.get("Upgrade", "").lower() == "websocket":
            ws_client = web.WebSocketResponse()
            await ws_client.prepare(request)
            ws_url = target_url.replace("http://", "ws://", 1).replace("https://", "wss://", 1)
            try:
                async with http_client.ws_connect(ws_url, headers=headers) as ws_up:

                    async def _c2u() -> None:
                        async for msg in ws_client:
                            if msg.type == aiohttp.WSMsgType.TEXT:
                                await ws_up.send_str(msg.data)
                            elif msg.type == aiohttp.WSMsgType.BINARY:
                                await ws_up.send_bytes(msg.data)
                            elif msg.type == aiohttp.WSMsgType.CLOSE:
                                await ws_up.close()

                    async def _u2c() -> None:
                        async for msg in ws_up:
                            if msg.type == aiohttp.WSMsgType.TEXT:
                                await ws_client.send_str(msg.data)
                            elif msg.type == aiohttp.WSMsgType.BINARY:
                                await ws_client.send_bytes(msg.data)
                            elif msg.type == aiohttp.WSMsgType.CLOSE:
                                await ws_client.close()

                    await asyncio.gather(_c2u(), _u2c(), return_exceptions=True)
            except Exception as exc:
                logger.warning("Remote WS proxy error (%s): %s", sid, exc)
            return ws_client

        body = await request.read() if request.can_read_body else None
        async with http_client.request(
            request.method,
            target_url,
            headers=headers,
            data=body,
            timeout=aiohttp.ClientTimeout(total=60),
        ) as resp:
            resp_headers = {
                k: v
                for k, v in resp.headers.items()
                if k.lower() not in {"transfer-encoding", "content-encoding", "content-length"}
            }
            return web.Response(status=resp.status, body=await resp.read(), headers=resp_headers)

    app.router.add_get("/", handle_index)
    app.router.add_get("/api/health", handle_health)
    app.router.add_get("/api/threads", handle_list_threads)
    app.router.add_post("/api/threads", handle_create_thread)
    app.router.add_get("/api/routines", handle_list_threads)
    app.router.add_post("/api/routines", handle_create_thread)
    app.router.add_delete("/api/routines/{routine_id}", handle_delete_routine)
    app.router.add_get("/api/checkpoints", handle_list_threads)
    app.router.add_post("/api/checkpoints", handle_create_thread)
    app.router.add_get("/api/diagnostics/latest", handle_list_threads)
    app.router.add_post("/api/maintenance/cleanup", handle_create_thread)
    app.router.add_get("/api/servers", handle_servers)
    app.router.add_get("/api/capabilities", handle_capabilities)
    app.router.add_get("/api/cluster/state", handle_cluster_state)
    app.router.add_post("/api/cluster/sync", handle_cluster_sync)
    app.router.add_get("/api/git/status", handle_git_status)
    app.router.add_get("/api/git/diff", handle_git_diff)
    app.router.add_post("/api/git/stage", handle_git_stage)
    app.router.add_post("/api/git/discard", handle_git_discard)
    app.router.add_route("*", "/proxy/{server_id}", handle_remote_proxy)
    app.router.add_route("*", "/proxy/{server_id}/{tail:.*}", handle_remote_proxy)
    app.router.add_get("/api/accounts/quotas", handle_accounts_quotas)
    app.router.add_post("/api/accounts/switch", handle_accounts_switch)
    app.router.add_post("/api/accounts/logout", handle_accounts_logout)
    register_scrum_routes(
        app,
        scrum_store=scrum_store,
        get_orchestrator=lambda: scrum_orch_holder["orch"],
        get_http_client=lambda: app.get(HTTP_CLIENT_KEY),
        acp_client=client,
    )

    async def handle_quotanap_status(_request: web.Request) -> web.Response:
        from quotanap_engine import QuotaNapEngine

        eng = app.get("quotanap_engine")
        if eng is None:
            eng = QuotaNapEngine(work_dir)
            app["quotanap_engine"] = eng
        return web.json_response({"ok": True, **eng.to_status_dict()})

    async def handle_quotanap_checkpoint(request: web.Request) -> web.Response:
        from quotanap_engine import QuotaNapEngine

        eng = app.get("quotanap_engine") or QuotaNapEngine(work_dir)
        app["quotanap_engine"] = eng
        body = await request.json() if request.can_read_body else {}
        res = eng.trigger_checkpoint(
            goal=body.get("goal") if isinstance(body, dict) else None,
            reason=str(body.get("reason") or "manual") if isinstance(body, dict) else "manual",
        )
        return web.json_response({"ok": True, **res, "status": eng.to_status_dict()})

    async def handle_quotanap_poll(_request: web.Request) -> web.Response:
        from quotanap_engine import QuotaNapEngine

        eng = app.get("quotanap_engine") or QuotaNapEngine(work_dir)
        app["quotanap_engine"] = eng
        return web.json_response({"ok": True, "status": eng.to_status_dict()})

    app.router.add_get("/api/quotanap/status", handle_quotanap_status)
    app.router.add_post("/api/quotanap/checkpoint", handle_quotanap_checkpoint)
    app.router.add_post("/api/quotanap/poll", handle_quotanap_poll)
    app.router.add_get("/api/artifact-file", handle_artifact_file)
    app.router.add_get("/ws", handle_ws)
    app.router.add_static("/static", STATIC_DIR, show_index=False)
    app.router.add_route("*", "/terminal", handle_terminal_proxy)
    app.router.add_route("*", "/terminal/{tail:.*}", handle_terminal_proxy)

    from oidc_auth import install_oidc_auth

    install_oidc_auth(app)

    return app


async def _dispatch_ws_command(
    client: ACPClient,
    login_mgr: LoginManager,
    broadcast_all: Any,
    send_json: Any,
    data: dict[str, Any],
    settings_mgr: SettingsManager | None = None,
    http_client: aiohttp.ClientSession | None = None,
) -> None:
    cmd = data.get("type")
    try:
        if cmd in ("settings_get", "settings_update", "settings_action"):
            if settings_mgr is None:
                await send_json({"type": "error", "error": "Settings are not available"})
                return
            await _handle_settings_command(settings_mgr, send_json, cmd, data)
            return
        if cmd == "sync":
            snap = client.snapshot()
            snap["login"] = login_mgr.snapshot()
            await send_json({"type": "state_sync", "state": snap})
        elif cmd == "start_login":
            asyncio.create_task(login_mgr.start(broadcast_all), name="ws-start-login")
        elif cmd == "submit_login_code":

            async def _on_login_success() -> None:
                sync_current_oauth_to_accounts()
                client.auth_required = False
                await client.restart()
                await client.new_session()
                if http_client is not None:
                    quotas = await fetch_accounts_quota(http_client, force=True)
                    await broadcast_all({"type": "accounts_quota", "data": quotas})

            asyncio.create_task(
                login_mgr.submit_code(
                    str(data.get("code") or ""),
                    broadcast_all,
                    on_success=_on_login_success,
                ),
                name="ws-submit-login-code",
            )
        elif cmd == "cancel_login":
            await login_mgr.cancel(broadcast_all)
        elif cmd == "list_sessions":
            sessions = await client.list_sessions()
            await send_json({"type": "sessions_list", "sessions": sessions})
        elif cmd == "new_session":
            await client.new_session(mode_id=data.get("modeId"))
        elif cmd == "load_session":
            sid = data.get("sessionId")
            if not sid:
                await send_json({"type": "error", "error": "Missing sessionId"})
                return
            await client.load_session(sid, title=data.get("title"))
        elif cmd == "delete_session":
            sid = str(data.get("sessionId") or "").strip()
            if not sid:
                await send_json({"type": "error", "error": "Missing sessionId"})
                return
            sessions = await client.delete_session(sid)
            await send_json({"type": "session_deleted", "sessionId": sid, "sessions": sessions})
        elif cmd == "pin_session":
            sid = str(data.get("sessionId") or "").strip()
            if not sid:
                await send_json({"type": "error", "error": "Missing sessionId"})
                return
            pinned = bool(data.get("pinned", True))
            sessions = await client.pin_session(sid, pinned=pinned)
            await send_json({"type": "session_pinned", "sessionId": sid, "pinned": pinned, "sessions": sessions})
        elif cmd == "rename_session":
            sid = str(data.get("sessionId") or "").strip()
            if not sid:
                await send_json({"type": "error", "error": "Missing sessionId"})
                return
            new_title = str(data.get("title") or "")
            sessions = await client.rename_session(sid, title=new_title)
            await send_json(
                {"type": "session_renamed", "sessionId": sid, "title": new_title.strip(), "sessions": sessions}
            )
        elif cmd == "load_older_history":
            before_offset = int(data.get("beforeOffset") or 0)
            page = client.get_older_history(before_offset)
            await send_json({"type": "older_history", **page})
        elif cmd == "run_local_command":
            sub = str(data.get("command") or "").strip().lower()
            if not sub:
                await send_json({"type": "error", "error": "Missing command"})
                return
            result = await client.run_cli_info(sub)
            await send_json({"type": "local_command_result", **result})
        elif cmd == "list_artifacts":
            sid = str(data.get("sessionId") or "").strip() or None
            result = client.list_artifacts(session_id=sid)
            await send_json({"type": "artifacts_list", **result})
        elif cmd == "get_artifact":
            name = str(data.get("name") or "").strip()
            if not name:
                await send_json({"type": "error", "error": "Missing artifact name"})
                return
            sid = str(data.get("sessionId") or "").strip() or None
            result = client.read_artifact(name=name, session_id=sid)
            await send_json({"type": "artifact_content", "artifact": result})
        elif cmd == "prompt":
            res = await client.send_prompt(
                text=str(data.get("text") or ""),
                images=data.get("images") or [],
            )
            if res.get("queued"):
                await send_json({"type": "prompt_queued", "id": res.get("id")})
        elif cmd == "remove_queued_prompt":
            await client.remove_queued_prompt(item_id=data.get("id"))
        elif cmd == "cancel":
            await client.cancel_turn()
        elif cmd == "permission_response":
            ok = await client.respond_permission(
                request_id=str(data.get("requestId") or ""),
                option_id=data.get("optionId"),
                cancelled=bool(data.get("cancelled", False)),
            )
            if not ok:
                await send_json({"type": "error", "error": "Permission request already resolved or expired"})
        elif cmd == "set_mode":
            await client.set_mode(str(data.get("modeId") or "auto"))
        elif cmd == "set_config":
            await client.set_config_option(
                config_id=str(data.get("configId") or ""),
                value=str(data.get("value") or ""),
            )
        elif cmd == "restart_acp":
            await client.restart()
            await client.new_session()
        elif cmd == "get_accounts_quota":
            if http_client is None:
                await send_json({"type": "error", "error": "HTTP client unavailable"})
                return
            force = bool(data.get("force", False))
            quotas = await fetch_accounts_quota(http_client, force=force)
            await send_json({"type": "accounts_quota", "data": quotas})
        elif cmd == "switch_account":
            if http_client is None:
                await send_json({"type": "error", "error": "HTTP client unavailable"})
                return
            account = str(data.get("account") or "").strip()
            res = await switch_account(http_client, account, acp_client=client)
            if not res.get("ok"):
                await send_json({"type": "error", "error": res.get("error", "Account switch failed")})
                return
            snap = client.snapshot()
            snap["login"] = login_mgr.snapshot()
            await broadcast_all({"type": "state_sync", "state": snap})
            quotas = await fetch_accounts_quota(http_client, force=False)
            await broadcast_all({"type": "accounts_quota", "data": quotas})
        elif cmd == "logout_account":
            if http_client is None:
                await send_json({"type": "error", "error": "HTTP client unavailable"})
                return
            account = str(data.get("account") or "").strip()
            res = await logout_account(http_client, account, acp_client=client)
            if not res.get("ok"):
                await send_json({"type": "error", "error": res.get("error", "Logout failed")})
                return
            snap = client.snapshot()
            snap["login"] = login_mgr.snapshot()
            await broadcast_all({"type": "state_sync", "state": snap})
            quotas = await fetch_accounts_quota(http_client, force=False)
            await broadcast_all({"type": "accounts_quota", "data": quotas})
        else:
            await send_json({"type": "error", "error": f"Unknown command: {cmd}"})
    except Exception as exc:
        logger.warning("WS command %s error: %s", cmd, exc)
        await send_json({"type": "error", "error": str(exc)})


async def _handle_settings_command(
    mgr: SettingsManager,
    send_json: Any,
    cmd: str,
    data: dict[str, Any],
) -> None:
    """Settings screen commands. Results always end with a fresh `settings_state`."""
    message = ""
    ok = True
    try:
        if cmd == "settings_update":
            scope = data.get("scope")
            patch = data.get("patch") or {}
            if scope == "agy":
                mgr.update_agy_settings(patch)
                if list(patch.keys()) == ["model"]:
                    message = "Saved default model. New chats will use it automatically."
                else:
                    message = "Saved to settings.json. Restart agy to apply."
            elif scope == "addon":
                await mgr.update_addon_options(patch)
                message = "Saved. Restart the add-on to apply."
            else:
                raise SettingsError(f"Unknown settings scope: {scope}")
        elif cmd == "settings_action":
            message = await mgr.run_action(str(data.get("action") or ""), data.get("args") or {})
    except SettingsError as exc:
        ok = False
        message = str(exc)
    if cmd != "settings_get":
        await send_json(
            {
                "type": "settings_result",
                "ok": ok,
                "message": message,
                "requestId": data.get("requestId"),
                "action": data.get("action") or data.get("scope"),
            }
        )
    await send_json({"type": "settings_state", "settings": await mgr.snapshot()})


def main() -> None:
    port = int(os.environ.get("PORT", "7681"))
    host = os.environ.get("HOST", "0.0.0.0")
    logger.info("Starting Antigravity Mobile web server on %s:%s", host, port)
    web.run_app(create_app(), host=host, port=port, access_log=None)


if __name__ == "__main__":
    main()
