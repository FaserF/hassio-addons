"""Lightweight CDP screencast + screenshot fallback WebSocket handler for provider login."""

from __future__ import annotations

import asyncio
import contextlib
import json
import time
from typing import Any

from fastapi import WebSocket, WebSocketDisconnect


async def _send_screenshot_frame(state: Any, websocket: WebSocket) -> bool:
    """Capture and push one JPEG frame via Page.captureScreenshot."""
    try:
        res = await state.cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 75}, timeout_s=5.0)
        data = res.get("data")
        if data:
            await websocket.send_json({"type": "frame", "data": data, "width": 980, "height": 720})
            return True
    except Exception:  # noqa: BLE001
        return False
    return False


async def handle_provider_login_stream(state: Any, websocket: WebSocket) -> None:
    """Stream Chromium login page to the client and forward mouse/text/key events via CDP."""
    ticket = websocket.cookies.get("revera_login_ticket", "")
    ticket_data = state.auth.verify_token(ticket)
    allowed = bool(ticket_data and ticket_data.get("purpose") == "provider_login")
    if not allowed:
        sess = websocket.cookies.get("revera_session", "")
        allowed = bool(state.auth.verify_token(sess))
    if not allowed and websocket.headers.get("X-Ingress-Path"):
        allowed = True
    if not allowed:
        await websocket.close(code=1008)
        return

    if not await state.cdp.ensure_connected():
        await websocket.close(code=1013)
        return

    await websocket.accept()
    with contextlib.suppress(Exception):
        await state.cdp.send("Page.bringToFront", {}, timeout_s=3.0)
    with contextlib.suppress(Exception):
        await state.cdp.send(
            "Emulation.setDeviceMetricsOverride",
            {"width": 980, "height": 720, "deviceScaleFactor": 1, "mobile": False},
            timeout_s=3.0,
        )

    last_frame_ts = 0.0
    closed = False

    async def _on_frame(params: dict[str, Any]) -> None:
        nonlocal last_frame_ts
        data = params.get("data")
        sid = params.get("sessionId")
        meta = params.get("metadata") or {}
        if data and not closed:
            try:
                await websocket.send_json(
                    {
                        "type": "frame",
                        "data": data,
                        "width": meta.get("deviceWidth", 980),
                        "height": meta.get("deviceHeight", 720),
                    }
                )
                last_frame_ts = time.monotonic()
            except Exception:  # noqa: BLE001
                return
        if sid is not None:
            with contextlib.suppress(Exception):
                await state.cdp.send("Page.screencastFrameAck", {"sessionId": sid}, timeout_s=2.0)

    state.cdp.add_event_listener("Page.screencastFrame", _on_frame)

    if await _send_screenshot_frame(state, websocket):
        last_frame_ts = time.monotonic()

    async def _fallback_loop() -> None:
        nonlocal last_frame_ts
        while not closed:
            await asyncio.sleep(0.9)
            if closed:
                break
            if time.monotonic() - last_frame_ts > 1.0:
                if await _send_screenshot_frame(state, websocket):
                    last_frame_ts = time.monotonic()

    fallback_task = asyncio.create_task(_fallback_loop())
    try:
        with contextlib.suppress(Exception):
            await state.cdp.send(
                "Page.startScreencast",
                {"format": "jpeg", "quality": 75, "maxWidth": 980, "maxHeight": 720, "everyNthFrame": 1},
                timeout_s=3.0,
            )
        while True:
            raw = await websocket.receive_text()
            ev = json.loads(raw)
            kind = ev.get("type")
            if kind == "mouse":
                await state.cdp.send(
                    "Input.dispatchMouseEvent",
                    {
                        "type": str(ev.get("action") or "mouseMoved"),
                        "x": float(ev.get("x") or 0),
                        "y": float(ev.get("y") or 0),
                        "button": str(ev.get("button") or "left"),
                        "clickCount": int(ev.get("clickCount") or 1),
                        "deltaX": float(ev.get("deltaX") or 0),
                        "deltaY": float(ev.get("deltaY") or 0),
                    },
                    timeout_s=2.0,
                )
            elif kind == "text":
                await state.cdp.send("Input.insertText", {"text": str(ev.get("text") or "")}, timeout_s=2.0)
            elif kind == "key":
                await state.cdp.send(
                    "Input.dispatchKeyEvent",
                    {
                        "type": str(ev.get("action") or "keyDown"),
                        "key": str(ev.get("key") or ""),
                        "code": str(ev.get("code") or ""),
                        "windowsVirtualKeyCode": int(ev.get("keyCode") or 0),
                    },
                    timeout_s=2.0,
                )
    except WebSocketDisconnect:
        pass
    except Exception:  # noqa: BLE001
        pass
    finally:
        closed = True
        fallback_task.cancel()
        with contextlib.suppress(asyncio.CancelledError):
            await fallback_task
        state.cdp.remove_event_listener("Page.screencastFrame", _on_frame)
        with contextlib.suppress(Exception):
            await state.cdp.send("Page.stopScreencast", {}, timeout_s=2.0)
