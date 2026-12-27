"""Pluggable async HTTP transport protocol (aiohttp & httpx adapters)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol


@dataclass(slots=True)
class HttpResponse:
    """Minimal normalized HTTP response."""

    status: int
    headers: dict[str, str]
    text: str


class HttpTransport(Protocol):
    """Minimal async HTTP GET transport used by UpdateChecker."""

    async def get(
        self,
        url: str,
        headers: dict[str, str],
        timeout_seconds: float,
    ) -> HttpResponse: ...


class AiohttpTransport:
    """Adapter wrapping an aiohttp.ClientSession."""

    def __init__(self, session: object) -> None:
        self._session = session

    async def get(
        self,
        url: str,
        headers: dict[str, str],
        timeout_seconds: float,
    ) -> HttpResponse:
        import aiohttp

        assert isinstance(self._session, aiohttp.ClientSession)
        async with self._session.get(
            url,
            headers=headers,
            timeout=aiohttp.ClientTimeout(total=timeout_seconds),
        ) as resp:
            hdrs = {k.lower(): str(v) for k, v in resp.headers.items()}
            text = (
                ""
                if resp.status == 304
                else await resp.text(encoding="utf-8", errors="replace")
            )
            return HttpResponse(status=resp.status, headers=hdrs, text=text)


class HttpxTransport:
    """Adapter wrapping an httpx.AsyncClient."""

    def __init__(self, client: object) -> None:
        self._client = client

    async def get(
        self,
        url: str,
        headers: dict[str, str],
        timeout_seconds: float,
    ) -> HttpResponse:
        import httpx

        assert isinstance(self._client, httpx.AsyncClient)
        resp = await self._client.get(
            url,
            headers=headers,
            timeout=timeout_seconds,
        )
        hdrs = {k.lower(): str(v) for k, v in resp.headers.items()}
        text = "" if resp.status_code == 304 else resp.text
        return HttpResponse(status=resp.status_code, headers=hdrs, text=text)
