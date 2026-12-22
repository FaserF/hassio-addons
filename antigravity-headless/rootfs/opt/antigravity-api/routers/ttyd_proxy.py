"""Async HTTP and WebSocket reverse proxy for internal ttyd terminal."""

from __future__ import annotations

import asyncio
import logging

import aiohttp
from config import TTYD_URL
from fastapi import APIRouter, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import Response

logger = logging.getLogger("antigravity.routers.ttyd")

router = APIRouter(tags=["terminal"])


async def _proxy_http(request: Request, tail: str = "") -> Response:
    hc: aiohttp.ClientSession = request.app.state.http_client
    target = f"{TTYD_URL}/{tail.lstrip('/')}" if tail else f"{TTYD_URL}/"
    if request.url.query:
        target = f"{target}?{request.url.query}"
    headers = {k: v for k, v in request.headers.items() if k.lower() not in ("host", "content-length", "connection")}
    body = await request.body()
    try:
        async with hc.request(
            request.method,
            target,
            headers=headers,
            data=body or None,
            timeout=aiohttp.ClientTimeout(total=30),
        ) as resp:
            raw = await resp.read()
            resp_headers = {
                k: v
                for k, v in resp.headers.items()
                if k.lower() not in ("content-encoding", "transfer-encoding", "content-length", "connection")
            }
            return Response(content=raw, status_code=resp.status, headers=resp_headers)
    except Exception as exc:
        logger.debug("ttyd HTTP proxy error: %s", exc)
        return Response(content=b"Terminal unavailable", status_code=502)


async def _proxy_ws(ws: WebSocket, tail: str = "") -> None:
    await ws.accept()
    hc: aiohttp.ClientSession = ws.app.state.http_client
    ws_base = TTYD_URL.replace("http://", "ws://", 1).replace("https://", "wss://", 1)
    target = f"{ws_base}/{tail.lstrip('/')}" if tail else f"{ws_base}/"
    if ws.url.query:
        target = f"{target}?{ws.url.query}"

    try:
        async with hc.ws_connect(target, protocols=("tty",)) as upstream:

            async def client_to_upstream() -> None:
                try:
                    while True:
                        msg = await ws.receive()
                        if "bytes" in msg and msg["bytes"] is not None:
                            await upstream.send_bytes(msg["bytes"])
                        elif "text" in msg and msg["text"] is not None:
                            await upstream.send_str(msg["text"])
                        elif msg.get("type") == "websocket.disconnect":
                            break
                except WebSocketDisconnect:
                    pass

            async def upstream_to_client() -> None:
                async for msg in upstream:
                    if msg.type == aiohttp.WSMsgType.BINARY:
                        await ws.send_bytes(msg.data)
                    elif msg.type == aiohttp.WSMsgType.TEXT:
                        await ws.send_text(msg.data)
                    elif msg.type in (aiohttp.WSMsgType.CLOSE, aiohttp.WSMsgType.ERROR):
                        break

            t1 = asyncio.create_task(client_to_upstream())
            t2 = asyncio.create_task(upstream_to_client())
            done, pending = await asyncio.wait({t1, t2}, return_when=asyncio.FIRST_COMPLETED)
            for p in pending:
                p.cancel()
            for d in done:
                _ = d.exception() if not d.cancelled() else None
    except Exception as exc:
        logger.debug("ttyd WS proxy closed: %s", exc)
    finally:
        try:
            await ws.close()
        except Exception:
            pass


@router.api_route("/terminal", methods=["GET", "POST", "HEAD", "OPTIONS"], include_in_schema=False)
@router.api_route("/terminal/{tail:path}", methods=["GET", "POST", "HEAD", "OPTIONS"], include_in_schema=False)
@router.api_route("/ttyd", methods=["GET", "POST", "HEAD", "OPTIONS"], include_in_schema=False)
@router.api_route("/ttyd/{tail:path}", methods=["GET", "POST", "HEAD", "OPTIONS"], include_in_schema=False)
async def terminal_http(request: Request, tail: str = "") -> Response:
    return await _proxy_http(request, tail)


@router.websocket("/terminal/ws")
@router.websocket("/ttyd/ws")
async def terminal_ws(ws: WebSocket) -> None:
    await _proxy_ws(ws, "ws")
