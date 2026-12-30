import asyncio
import contextlib
import json
import logging
import time
from typing import Any

import aiohttp
import websockets

from .constants import CDP_PORT

_LOGGER = logging.getLogger(__name__)


class CDPClient:
    """Client to communicate with Headless Chromium via persistent Chrome DevTools Protocol."""

    def __init__(self, port: int = CDP_PORT) -> None:
        self.port = port
        self._session: aiohttp.ClientSession | None = None
        self._ws: Any | None = None
        self._ws_url: str | None = None
        self._ws_lock = asyncio.Lock()
        self._msg_id: int = 0
        self._init_commands: list[tuple[str, dict[str, Any]]] = []

    def set_init_commands(self, commands: list[tuple[str, dict[str, Any]]]) -> None:
        """Register CDP commands to replay whenever a persistent WebSocket reconnects."""
        self._init_commands = list(commands)

    def _is_ws_open(self) -> bool:
        """Return True if the cached CDP WebSocket is still open."""
        return (
            self._ws is not None
            and not getattr(self._ws, "closed", False)
            and getattr(self._ws, "close_code", None) is None
        )

    async def _close_ws(self) -> None:
        """Safely close the cached CDP WebSocket and clear session state."""
        ws = self._ws
        self._ws = None
        self._ws_url = None
        if ws is not None:
            with contextlib.suppress(Exception):
                await ws.close()

    async def _get_session(self) -> aiohttp.ClientSession:
        if self._session is None or self._session.closed:
            self._session = aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=5))
        return self._session

    async def close(self) -> None:
        await self._close_ws()
        if self._session and not self._session.closed:
            await self._session.close()
            self._session = None

    async def _resolve_page_ws_url(self) -> str | None:
        """Fetch the active page target's WebSocket debugger URL from /json."""
        session = await self._get_session()
        async with session.get(f"http://127.0.0.1:{self.port}/json") as resp:
            pages = await resp.json()
            if not pages:
                return None
            page_tab = next(
                (
                    p
                    for p in pages
                    if p.get("type") == "page"
                    and "chrome-extension://" not in p.get("url", "")
                    and p.get("webSocketDebuggerUrl")
                ),
                None,
            )
            if not page_tab:
                page_tab = next((p for p in pages if p.get("webSocketDebuggerUrl")), None)
            if not page_tab:
                return None
            ws_url = page_tab.get("webSocketDebuggerUrl")
            return str(ws_url) if ws_url else None

    async def _send_raw(
        self, ws: Any, method: str, params: dict[str, Any] | None, timeout: float
    ) -> Any:
        """Send one JSON-RPC command over an already-open CDP WebSocket."""
        self._msg_id += 1
        msg_id = self._msg_id
        req = {"id": msg_id, "method": method, "params": params or {}}
        async with asyncio.timeout(timeout):
            await ws.send(json.dumps(req))
            while True:
                raw = await ws.recv()
                data = json.loads(raw)
                if data.get("id") == msg_id:
                    return data.get("result")

    async def send_cmd(
        self, method: str, params: dict[str, Any] | None = None, *, timeout: float = 15.0
    ) -> Any:
        """Send command via a persistent Chrome DevTools Protocol WebSocket session."""
        async with self._ws_lock:
            for _attempt in range(2):
                reused = self._is_ws_open()
                try:
                    if not reused:
                        ws_url = await self._resolve_page_ws_url()
                        if not ws_url:
                            return None
                        self._ws = await websockets.connect(
                            ws_url,
                            open_timeout=min(5.0, timeout),
                            close_timeout=3,
                            max_size=None,
                        )
                        self._ws_url = ws_url
                        for init_method, init_params in self._init_commands:
                            await self._send_raw(
                                self._ws, init_method, init_params, min(5.0, timeout)
                            )
                    return await self._send_raw(self._ws, method, params, timeout)
                except Exception as e:
                    await self._close_ws()
                    if reused:
                        _LOGGER.debug("CDP socket dropped during %s (%s); reconnecting...", method, e)
                        continue
                    _LOGGER.debug("CDP command %s failed: %s", method, e)
                    return None
        return None

    async def is_renderer_alive(self, timeout: float = 3.0) -> bool:
        """Verify Chromium's active page renderer responds to JS evaluation."""
        res = await self.send_cmd(
            "Runtime.evaluate",
            {"expression": "1 + 1", "returnByValue": True},
            timeout=timeout,
        )
        val = res.get("result", {}).get("value") if isinstance(res, dict) else None
        return val == 2

    async def recreate_page_target(self) -> bool:
        """Open a fresh about:blank page target and close stale page tabs."""
        await self._close_ws()
        try:
            session = await self._get_session()
            stale_ids: list[str] = []
            async with session.get(
                f"http://127.0.0.1:{self.port}/json",
                timeout=aiohttp.ClientTimeout(total=3),
            ) as resp:
                pages = await resp.json()
                if isinstance(pages, list):
                    stale_ids = [
                        str(p["id"])
                        for p in pages
                        if isinstance(p, dict)
                        and p.get("type") == "page"
                        and "chrome-extension://" not in str(p.get("url") or "")
                        and p.get("id")
                    ]
            new_url = f"http://127.0.0.1:{self.port}/json/new?about:blank"
            async with session.put(new_url, timeout=aiohttp.ClientTimeout(total=4)) as resp:
                if resp.status >= 400:
                    async with session.get(new_url, timeout=aiohttp.ClientTimeout(total=4)) as get_resp:
                        if get_resp.status >= 400:
                            return False
            for tid in stale_ids:
                try:
                    async with session.get(
                        f"http://127.0.0.1:{self.port}/json/close/{tid}",
                        timeout=aiohttp.ClientTimeout(total=2),
                    ):
                        pass
                except Exception as close_err:  # noqa: BLE001
                    _LOGGER.debug("Failed closing stale CDP tab %s: %s", tid, close_err)
            _LOGGER.info("Recreated Chromium page target (closed %d stale tab(s))", len(stale_ids))
            return True
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Could not recreate CDP page target: %s", err)
            return False

    async def click_at(self, x: float, y: float) -> None:
        """Dispatch a trusted mouse click at (x, y) via CDP."""
        await self.send_cmd(
            "Input.dispatchMouseEvent",
            {"type": "mousePressed", "x": float(x), "y": float(y), "button": "left", "clickCount": 1},
        )
        await self.send_cmd(
            "Input.dispatchMouseEvent",
            {"type": "mouseReleased", "x": float(x), "y": float(y), "button": "left", "clickCount": 1},
        )

    async def insert_text(self, text: str) -> None:
        """Insert text into the currently focused element via CDP Input.insertText."""
        await self.send_cmd("Input.insertText", {"text": str(text)})

    async def wait_for_ready(self, timeout: float = 20.0, interval: float = 0.5) -> bool:
        """Poll CDP HTTP endpoint until Chromium is ready, up to timeout seconds."""
        deadline = time.monotonic() + timeout
        attempt = 0
        while time.monotonic() < deadline:
            try:
                session = await self._get_session()
                async with session.get(
                    f"http://127.0.0.1:{self.port}/json",
                    timeout=aiohttp.ClientTimeout(total=2),
                ) as resp:
                    pages = await resp.json()
                    if pages and pages[0].get("webSocketDebuggerUrl"):
                        _LOGGER.info("CDP ready after %d probe(s)", attempt + 1)
                        return True
            except Exception as exc:  # noqa: BLE001
                _LOGGER.debug("CDP readiness probe %d failed: %s", attempt + 1, exc)
            attempt += 1
            await asyncio.sleep(interval)
        _LOGGER.warning("CDP did not become ready within %.0fs", timeout)
        return False
