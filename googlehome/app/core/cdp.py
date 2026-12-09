"""Chrome DevTools Protocol client with persistent WebSocket connection and live-view primitives."""

import asyncio
import json
import logging
import time
from typing import Any

import aiohttp
import websockets

from .constants import CDP_PORT

_LOGGER = logging.getLogger(__name__)

_KEY_DEFINITIONS: dict[str, dict[str, Any]] = {
    "Enter": {"key": "Enter", "code": "Enter", "windowsVirtualKeyCode": 13, "nativeVirtualKeyCode": 13, "text": "\r"},
    "Backspace": {"key": "Backspace", "code": "Backspace", "windowsVirtualKeyCode": 8, "nativeVirtualKeyCode": 8},
    "Tab": {"key": "Tab", "code": "Tab", "windowsVirtualKeyCode": 9, "nativeVirtualKeyCode": 9},
    "Escape": {"key": "Escape", "code": "Escape", "windowsVirtualKeyCode": 27, "nativeVirtualKeyCode": 27},
    "ArrowUp": {"key": "ArrowUp", "code": "ArrowUp", "windowsVirtualKeyCode": 38, "nativeVirtualKeyCode": 38},
    "ArrowDown": {"key": "ArrowDown", "code": "ArrowDown", "windowsVirtualKeyCode": 40, "nativeVirtualKeyCode": 40},
    "ArrowLeft": {"key": "ArrowLeft", "code": "ArrowLeft", "windowsVirtualKeyCode": 37, "nativeVirtualKeyCode": 37},
    "ArrowRight": {"key": "ArrowRight", "code": "ArrowRight", "windowsVirtualKeyCode": 39, "nativeVirtualKeyCode": 39},
}


class CDPClient:
    """Client to communicate with Headless Chromium via Chrome DevTools Protocol."""

    def __init__(self, port: int = CDP_PORT) -> None:
        self.port = port
        self._ws: Any = None
        self._ws_url: str | None = None
        self._msg_id: int = 1
        self._pending: dict[int, asyncio.Future[Any]] = {}
        self._recv_task: asyncio.Task[None] | None = None
        self._lock = asyncio.Lock()

    async def _get_page_ws_url(self) -> str | None:
        """Fetch the WebSocket debugger URL for the first page tab."""
        try:
            async with (
                aiohttp.ClientSession() as session,
                session.get(
                    f"http://127.0.0.1:{self.port}/json",
                    timeout=aiohttp.ClientTimeout(total=3),
                ) as resp,
            ):
                pages = await resp.json()
                for page in pages:
                    if page.get("type") == "page":
                        url = page.get("webSocketDebuggerUrl")
                        if url:
                            return str(url)
                if pages:
                    fallback = pages[0].get("webSocketDebuggerUrl")
                    return str(fallback) if fallback else None
        except Exception as err:
            _LOGGER.debug("CDP /json fetch failed: %s", err)
        return None

    async def _recv_loop(self) -> None:
        """Continuously receive messages and dispatch to waiting futures."""
        try:
            assert self._ws is not None
            async for raw in self._ws:
                try:
                    data = json.loads(raw)
                    msg_id = data.get("id")
                    if msg_id and msg_id in self._pending:
                        fut = self._pending.pop(msg_id)
                        if not fut.done():
                            res = data.get("result")
                            if (
                                isinstance(res, dict)
                                and "result" in res
                                and isinstance(res["result"], dict)
                                and "type" in res["result"]
                            ):
                                fut.set_result(res["result"])
                            else:
                                fut.set_result(res)
                except Exception as err:
                    _LOGGER.debug("CDP message decode ignored: %s", err)
        except Exception as err:
            _LOGGER.debug("CDP recv loop ended: %s", err)
        finally:
            for fut in self._pending.values():
                if not fut.done():
                    fut.cancel()
            self._pending.clear()

    def _is_ws_open(self) -> bool:
        """Check whether the active WebSocket connection is open."""
        if self._ws is None:
            return False
        if hasattr(self._ws, "state"):
            return str(self._ws.state).endswith("OPEN") or getattr(self._ws.state, "name", "") == "OPEN"
        if hasattr(self._ws, "closed"):
            return not self._ws.closed
        if hasattr(self._ws, "open"):
            return bool(self._ws.open)
        return True

    async def _ensure_connected(self) -> bool:
        """Ensure we have an active WebSocket connection to Chromium."""
        if self._is_ws_open():
            return True

        ws_url = await self._get_page_ws_url()
        if not ws_url:
            return False

        try:
            self._ws = await websockets.connect(
                ws_url,
                ping_interval=None,
                open_timeout=5,
                close_timeout=5,
            )
            self._ws_url = ws_url
            if self._recv_task and not self._recv_task.done():
                self._recv_task.cancel()
            loop = asyncio.get_running_loop()
            self._recv_task = loop.create_task(self._recv_loop())
            _LOGGER.debug("CDP WebSocket connected: %s", ws_url)
            return True
        except Exception as err:
            _LOGGER.debug("CDP WebSocket connect failed: %s", err)
            self._ws = None
            return False

    async def send_cmd(self, method: str, params: dict[str, Any] | None = None, timeout: float = 15.0) -> Any:
        """Send a CDP command and wait for its result."""
        async with self._lock:
            if not await self._ensure_connected():
                _LOGGER.warning("CDP: not connected, cannot send %s", method)
                return None

        try:
            msg_id = self._msg_id
            self._msg_id += 1
            loop = asyncio.get_running_loop()
            fut: asyncio.Future[Any] = loop.create_future()
            self._pending[msg_id] = fut

            req = {"id": msg_id, "method": method, "params": params or {}}
            assert self._ws is not None
            await self._ws.send(json.dumps(req))

            try:
                return await asyncio.wait_for(fut, timeout=timeout)
            except TimeoutError:
                self._pending.pop(msg_id, None)
                _LOGGER.debug("CDP command %s timed out after %ss", method, timeout)
                return None
        except Exception as err:
            _LOGGER.debug("CDP command %s failed: %s", method, err)
            self._ws = None
            return None

    async def reconnect_to_active_page(self) -> bool:
        """Force reconnect to the current active page after navigation."""
        if self._is_ws_open():
            try:
                await self._ws.close()
            except Exception as err:
                _LOGGER.debug("Ignoring WS close error during reconnect: %s", err)
        self._ws = None
        if self._recv_task and not self._recv_task.done():
            self._recv_task.cancel()
        self._pending.clear()

        await asyncio.sleep(1.0)
        return await self._ensure_connected()

    async def wait_for_ready(self, timeout: float = 20.0, interval: float = 0.5) -> bool:
        """Poll CDP HTTP endpoint until Chromium is ready."""
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            ws_url = await self._get_page_ws_url()
            if ws_url:
                _LOGGER.info("CDP ready")
                return True
            await asyncio.sleep(interval)
        return False

    async def capture_screenshot_jpeg(self, quality: int = 70) -> dict[str, Any] | None:
        """Capture current viewport as JPEG base64 along with dimensions, URL, and title."""
        shot = await self.send_cmd("Page.captureScreenshot", {"format": "jpeg", "quality": quality}, timeout=10.0)
        if not shot or not isinstance(shot, dict) or not shot.get("data"):
            return None

        meta_res = await self.send_cmd(
            "Runtime.evaluate",
            {
                "expression": (
                    "JSON.stringify({width: window.innerWidth || 420, "
                    "height: window.innerHeight || 760, "
                    "url: window.location.href || '', "
                    "title: document.title || ''})"
                ),
                "returnByValue": True,
            },
            timeout=5.0,
        )
        meta: dict[str, Any] = {"width": 420, "height": 760, "url": "", "title": ""}
        if isinstance(meta_res, dict) and isinstance(meta_res.get("value"), str):
            try:
                parsed = json.loads(meta_res["value"])
                if isinstance(parsed, dict):
                    meta.update(parsed)
            except ValueError as err:
                _LOGGER.debug("Could not parse viewport metadata: %s", err)

        return {
            "image_b64": shot["data"],
            "width": int(meta.get("width") or 420),
            "height": int(meta.get("height") or 760),
            "url": str(meta.get("url") or ""),
            "title": str(meta.get("title") or ""),
        }

    async def dispatch_click(self, x: float, y: float) -> bool:
        """Dispatch a mouse click at viewport coordinates (x, y)."""
        cx = max(0.0, float(x))
        cy = max(0.0, float(y))
        await self.send_cmd("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": cx, "y": cy})
        pressed = await self.send_cmd(
            "Input.dispatchMouseEvent",
            {"type": "mousePressed", "x": cx, "y": cy, "button": "left", "clickCount": 1},
        )
        released = await self.send_cmd(
            "Input.dispatchMouseEvent",
            {"type": "mouseReleased", "x": cx, "y": cy, "button": "left", "clickCount": 1},
        )
        return pressed is not None and released is not None

    async def dispatch_text(self, text: str) -> bool:
        """Insert text into the currently focused browser element."""
        if not text:
            return False
        res = await self.send_cmd("Input.insertText", {"text": text})
        return res is not None

    async def dispatch_key(self, key: str) -> bool:
        """Dispatch a special keyboard key (Enter, Backspace, Tab, Escape, Arrows)."""
        spec = _KEY_DEFINITIONS.get(key)
        if not spec:
            return False
        down_params = {
            "type": "keyDown",
            "key": spec["key"],
            "code": spec["code"],
            "windowsVirtualKeyCode": spec["windowsVirtualKeyCode"],
            "nativeVirtualKeyCode": spec["nativeVirtualKeyCode"],
        }
        if "text" in spec:
            down_params["text"] = spec["text"]
        up_params = {
            "type": "keyUp",
            "key": spec["key"],
            "code": spec["code"],
            "windowsVirtualKeyCode": spec["windowsVirtualKeyCode"],
            "nativeVirtualKeyCode": spec["nativeVirtualKeyCode"],
        }
        down_res = await self.send_cmd("Input.dispatchKeyEvent", down_params)
        up_res = await self.send_cmd("Input.dispatchKeyEvent", up_params)
        return down_res is not None and up_res is not None

    async def dispatch_scroll(self, x: float, y: float, delta_y: float) -> bool:
        """Dispatch a mouse wheel scroll event."""
        res = await self.send_cmd(
            "Input.dispatchMouseEvent",
            {
                "type": "mouseWheel",
                "x": max(0.0, float(x)),
                "y": max(0.0, float(y)),
                "deltaX": 0.0,
                "deltaY": float(delta_y),
            },
        )
        return res is not None
