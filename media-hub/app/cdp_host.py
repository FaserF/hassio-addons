"""Chrome DevTools Protocol (CDP) bridge and mDNS advertisement for Revera Media Hub."""

from __future__ import annotations

import asyncio
import json
import logging
import socket
import threading
import time
from concurrent.futures import Future
from typing import Any

import httpx

_LOGGER = logging.getLogger("media_hub.cdp")


class CdpBridge:
    """Thread-safe synchronous & async CDP controller for the container Chromium/Chrome instance."""

    def __init__(self, cdp_http_url: str = "http://127.0.0.1:9222") -> None:
        self.cdp_http_url = cdp_http_url.rstrip("/")
        self._loop: asyncio.AbstractEventLoop | None = None
        self._ws: Any = None
        self._ws_url: str = ""
        self._msg_id = 0
        self._pending: dict[int, asyncio.Future[dict[str, Any]]] = {}
        self._event_listeners: dict[str, list[Any]] = {}
        self._inbound_messages: list[str] = []
        self._msg_lock = threading.Lock()
        self._reader_task: asyncio.Task[None] | None = None
        self._connected = False

    def bind_loop(self, loop: asyncio.AbstractEventLoop) -> None:
        self._loop = loop

    @property
    def connected(self) -> bool:
        return self._connected and self._ws is not None

    async def _discover_page_ws(self) -> str:
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.get(f"{self.cdp_http_url}/json/list")
            resp.raise_for_status()
            targets = resp.json()
            for tgt in targets:
                from urllib.parse import urlparse

                tgt_host = (urlparse(str(tgt.get("url") or "")).hostname or "").lower()
                if tgt.get("type") == "page" and (tgt_host == "open.spotify.com" or tgt_host.endswith(".spotify.com")):
                    return str(tgt["webSocketDebuggerUrl"])
            for tgt in targets:
                if tgt.get("type") == "page" and tgt.get("webSocketDebuggerUrl"):
                    return str(tgt["webSocketDebuggerUrl"])
            created = await client.put(f"{self.cdp_http_url}/json/new?about:blank")
            created.raise_for_status()
            return str(created.json()["webSocketDebuggerUrl"])

    async def ensure_connected(self) -> bool:
        if self.connected:
            return True
        try:
            import websockets

            self._ws_url = await self._discover_page_ws()
            self._ws = await websockets.connect(self._ws_url, max_size=8 * 1024 * 1024)
            self._connected = True
            self._reader_task = asyncio.create_task(self._read_loop())
            await self.send("Runtime.enable", {})
            await self.send("Page.enable", {})
            await self.send("Network.enable", {})
            await self.send("Runtime.addBinding", {"name": "__mspHostPost"})
            _LOGGER.info("Connected to CDP target %s", self._ws_url)
            return True
        except Exception as exc:  # noqa: BLE001
            self._connected = False
            self._ws = None
            _LOGGER.debug("CDP not ready yet: %s", exc)
            return False

    def add_event_listener(self, method: str, callback: Any) -> None:
        self._event_listeners.setdefault(method, []).append(callback)

    def remove_event_listener(self, method: str, callback: Any) -> None:
        listeners = self._event_listeners.get(method)
        if listeners and callback in listeners:
            listeners.remove(callback)

    async def _read_loop(self) -> None:
        try:
            async for raw in self._ws:
                msg = json.loads(raw)
                if "id" in msg:
                    fut = self._pending.pop(int(msg["id"]), None)
                    if fut and not fut.done():
                        if "error" in msg:
                            fut.set_exception(RuntimeError(str(msg["error"])))
                        else:
                            fut.set_result(msg.get("result") or {})
                elif msg.get("method") == "Runtime.bindingCalled":
                    params = msg.get("params") or {}
                    if params.get("name") == "__mspHostPost":
                        with self._msg_lock:
                            self._inbound_messages.append(str(params.get("payload") or ""))
                            self._inbound_messages = self._inbound_messages[-256:]
                elif msg.get("method"):
                    m = str(msg["method"])
                    for cb in list(self._event_listeners.get(m) or []):
                        try:
                            res = cb(msg.get("params") or {})
                            if asyncio.iscoroutine(res):
                                asyncio.create_task(res)
                        except Exception:  # noqa: BLE001
                            pass
        except Exception as exc:  # noqa: BLE001
            _LOGGER.debug("CDP read loop closed: %s", exc)
        finally:
            self._connected = False
            self._ws = None
            for fut in self._pending.values():
                if not fut.done():
                    fut.set_exception(ConnectionError("CDP socket closed"))
            self._pending.clear()

    async def send(self, method: str, params: dict[str, Any] | None = None, timeout_s: float = 15.0) -> dict[str, Any]:
        if not await self.ensure_connected():
            raise ConnectionError("Chromium CDP endpoint unavailable")
        self._msg_id += 1
        req_id = self._msg_id
        loop = asyncio.get_running_loop()
        fut: asyncio.Future[dict[str, Any]] = loop.create_future()
        self._pending[req_id] = fut
        await self._ws.send(json.dumps({"id": req_id, "method": method, "params": params or {}}))
        return await asyncio.wait_for(fut, timeout=timeout_s)

    async def close(self) -> None:
        if self._reader_task:
            self._reader_task.cancel()
        if self._ws is not None:
            try:
                await self._ws.close()
            except Exception as exc:  # noqa: BLE001
                _LOGGER.debug("mDNS stop skipped: %s", exc)
        self._connected = False
        self._ws = None

    def sync_call(self, op: str, args: dict[str, Any]) -> Any:
        """Execute a synchronous CDP operation from a QuickJS worker thread."""
        if op == "pollMessages":
            with self._msg_lock:
                items = list(self._inbound_messages)
                self._inbound_messages.clear()
            return items
        if op == "getState":
            return {"connected": self.connected, "ws_url": self._ws_url}
        if self._loop is None:
            raise RuntimeError("CDP event loop not initialized")

        async def _run() -> Any:
            if op == "navigate":
                return await self.send("Page.navigate", {"url": str(args.get("url") or "about:blank")})
            if op == "reload":
                return await self.send("Page.reload", {})
            if op == "eval":
                res = await self.send(
                    "Runtime.evaluate",
                    {
                        "expression": str(args.get("expression") or ""),
                        "awaitPromise": True,
                        "returnByValue": True,
                    },
                    timeout_s=float(args.get("timeout_s") or 4.0),
                )
                return (res.get("result") or {}).get("value")
            if op == "setCookies":
                cookies = args.get("cookies") or []
                domain = str(args.get("domain") or ".spotify.com")
                expires = time.time() + 365 * 24 * 3600
                for item in cookies:
                    if isinstance(item, dict) and item.get("name"):
                        await self.send(
                            "Network.setCookie",
                            {
                                "name": str(item["name"]),
                                "value": str(item.get("value") or ""),
                                "domain": domain,
                                "path": "/",
                                "secure": True,
                                "expires": expires,
                            },
                        )
                return True
            raise ValueError(f"Unsupported CDP op: {op}")

        fut: Future[Any] = asyncio.run_coroutine_threadsafe(_run(), self._loop)
        return fut.result(timeout=6.0)


class MdnsAdvertiser:
    """Advertise Revera Media Hub on LAN via Zeroconf (_revera-hub._tcp.local. and _faserf-media._tcp.local.)."""

    def __init__(self, port: int = 8098, version: str = "1.0.0") -> None:
        self.port = port
        self.version = version
        self._zc: Any = None
        self._infos: list[Any] = []

    @staticmethod
    def build_txt_properties(ip: str, port: int, version: str, instance_id: str | None = None) -> dict[str, str]:
        inst = instance_id or socket.gethostname()
        return {
            "service": "media_hub",
            "instance_id": inst,
            "version": version,
            "slug": "media-hub",
            "base_url": f"http://{ip}:{port}",
            "capabilities": "media_hub,audio,ws,backups",
            "auth_modes": "tv_qr,bearer",
            "bootstrap_api": "/api/v1/ecosystem/bootstrap",
            "backup_api": "/api/v1/launcher/backups",
        }

    def start(self, host_ip: str | None = None) -> None:
        try:
            from zeroconf import ServiceInfo, Zeroconf

            ip = host_ip or self._local_ip()
            if not ip:
                return
            self._zc = Zeroconf(interfaces=[ip])
            host_label = socket.gethostname()
            props = self.build_txt_properties(ip, self.port, self.version, host_label)
            self._infos = [
                ServiceInfo(
                    "_revera-hub._tcp.local.",
                    f"Revera Media Hub ({host_label})._revera-hub._tcp.local.",
                    addresses=[socket.inet_aton(ip)],
                    port=self.port,
                    properties=props,
                ),
                ServiceInfo(
                    "_faserf-media._tcp.local.",
                    f"FaserF Media Hub ({host_label})._faserf-media._tcp.local.",
                    addresses=[socket.inet_aton(ip)],
                    port=self.port,
                    properties=props,
                ),
            ]
            for info in self._infos:
                self._zc.register_service(info)
            _LOGGER.info("Registered mDNS _revera-hub & _faserf-media._tcp.local. at %s:%d", ip, self.port)
        except Exception as exc:  # noqa: BLE001
            _LOGGER.debug("mDNS advertisement skipped: %s", exc)

    def stop(self) -> None:
        if self._zc and self._infos:
            try:
                for info in self._infos:
                    self._zc.unregister_service(info)
                self._zc.close()
            except Exception as exc:  # noqa: BLE001
                _LOGGER.debug("mDNS stop skipped: %s", exc)
            self._infos.clear()

    @staticmethod
    def _local_ip() -> str | None:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            sock.connect(("192.168.1.1", 80))
            return str(sock.getsockname()[0])
        except OSError:
            return None
        finally:
            sock.close()
