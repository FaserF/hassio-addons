"""Async HTTP and WebSocket reverse proxy for Antigravity CLI 1.6.0 native --hub Web UI (:4400)."""

from __future__ import annotations

import asyncio
import logging
import os

import aiohttp
from fastapi import APIRouter, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import Response

logger = logging.getLogger("antigravity.routers.hub")

AGY_HUB_URL = os.environ.get("AGY_HUB_URL", "http://127.0.0.1:4400").rstrip("/")

router = APIRouter(tags=["hub"])


def _rewrite_hub_html(raw: bytes, content_type: str) -> bytes:
    """Inject <base href="./"> into hub HTML so relative/root assets resolve under /hub/ and HA Ingress."""
    if "text/html" not in content_type.lower():
        return raw
    text = raw.decode("utf-8", errors="replace")
    if "<base " not in text.lower() and "<head>" in text.lower():
        idx = text.lower().index("<head>") + len("<head>")
        text = f'{text[:idx]}<base href="./">{text[idx:]}'
    text = text.replace('src="/', 'src="./').replace('href="/', 'href="./')
    return text.encode("utf-8")


async def _proxy_http(request: Request, tail: str = "") -> Response:
    hc: aiohttp.ClientSession = request.app.state.http_client
    target = f"{AGY_HUB_URL}/{tail.lstrip('/')}" if tail else f"{AGY_HUB_URL}/"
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
            ct = resp.headers.get("Content-Type", "")
            raw = _rewrite_hub_html(raw, ct)
            resp_headers = {
                k: v
                for k, v in resp.headers.items()
                if k.lower() not in ("content-encoding", "transfer-encoding", "content-length", "connection")
            }
            return Response(content=raw, status_code=resp.status, headers=resp_headers)
    except Exception as exc:
        logger.debug("agy --hub HTTP proxy error: %s", exc)
        return Response(content=b"Antigravity Hub (--hub :4400) starting or unavailable", status_code=502)


async def _proxy_ws(ws: WebSocket, tail: str = "") -> None:
    await ws.accept()
    hc: aiohttp.ClientSession = ws.app.state.http_client
    ws_base = AGY_HUB_URL.replace("http://", "ws://", 1).replace("https://", "wss://", 1)
    target = f"{ws_base}/{tail.lstrip('/')}" if tail else f"{ws_base}/"
    if ws.url.query:
        target = f"{target}?{ws.url.query}"

    try:
        async with hc.ws_connect(target) as upstream:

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
            _done, pending = await asyncio.wait({t1, t2}, return_when=asyncio.FIRST_COMPLETED)
            for p in pending:
                p.cancel()
    except Exception as exc:
        logger.debug("agy --hub WS proxy closed: %s", exc)
        try:
            await ws.close()
        except Exception:
            pass


@router.api_route("/hub", methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"], include_in_schema=False)
@router.api_route(
    "/hub/{tail:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"], include_in_schema=False
)
async def hub_http_proxy(request: Request, tail: str = "") -> Response:
    return await _proxy_http(request, tail)


@router.websocket("/hub")
@router.websocket("/hub/{tail:path}")
async def hub_ws_proxy(ws: WebSocket, tail: str = "") -> None:
    await _proxy_ws(ws, tail)
