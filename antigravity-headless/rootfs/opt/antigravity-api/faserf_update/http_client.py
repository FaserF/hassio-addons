# SPDX-License-Identifier: MIT
"""Unified resilient async HTTP client enforcing caching, headers, and ban protection."""

from __future__ import annotations

import asyncio
import logging
from typing import TYPE_CHECKING, Any
from urllib.parse import urlparse

from .http_cache import CachedResponse, ConditionalHttpCache
from .rate_limit import CircuitOpenError, RateLimitGuard

if TYPE_CHECKING:
    import aiohttp

logger = logging.getLogger(__name__)

DEFAULT_USER_AGENT = "FaserF-ApiClient/1.0 (+https://github.com/FaserF/repo-template)"


class ApiClientError(RuntimeError):
    """Raised when an external API request fails after exhausting retries."""

    def __init__(self, method: str, url: str, status: int, detail: str = "") -> None:
        self.method = method
        self.url = url
        self.status = status
        self.detail = detail
        super().__init__(f"{method} {url} failed with HTTP {status}: {detail}".strip())


class ResilientApiClient:
    """Async HTTP client with mandatory headers, ETag 304 caching, and rate-limit backoff."""

    def __init__(
        self,
        *,
        user_agent: str = DEFAULT_USER_AGENT,
        cache: ConditionalHttpCache | None = None,
        guard: RateLimitGuard | None = None,
        default_headers: dict[str, str] | None = None,
        max_retries: int = 3,
        timeout_s: float = 30.0,
        session: aiohttp.ClientSession | None = None,
    ) -> None:
        if not user_agent or not user_agent.strip():
            raise ValueError(
                "user_agent must be non-empty (mandatory for API compliance)"
            )
        self.user_agent = user_agent.strip()
        self.cache = cache or ConditionalHttpCache()
        self.guard = guard or RateLimitGuard()
        self.default_headers = dict(default_headers or {})
        self.max_retries = max_retries
        self.timeout_s = timeout_s
        self._session = session
        self._owns_session = session is None
        self._inflight: dict[str, asyncio.Future[CachedResponse]] = {}

    async def _get_session(self) -> aiohttp.ClientSession:
        if self._session is None or self._session.closed:
            import aiohttp

            self._session = aiohttp.ClientSession(
                timeout=aiohttp.ClientTimeout(total=self.timeout_s)
            )
            self._owns_session = True
        return self._session

    async def close(self) -> None:
        if (
            self._owns_session
            and self._session is not None
            and not self._session.closed
        ):
            await self._session.close()
        self.cache.close()

    def _build_headers(
        self, extra: dict[str, str] | None, cached: CachedResponse | None
    ) -> dict[str, str]:
        headers = {
            "User-Agent": self.user_agent,
            "Accept": "application/json",
            "Accept-Encoding": "gzip, deflate",
        }
        headers.update(self.default_headers)
        if extra:
            headers.update(extra)
        if cached is not None:
            if cached.etag:
                headers.setdefault("If-None-Match", cached.etag)
            elif cached.last_modified:
                headers.setdefault("If-Modified-Since", cached.last_modified)
        return headers

    async def request_cached(
        self,
        method: str,
        url: str,
        *,
        params: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
        body: Any = None,
        ttl_s: float | None = None,
        force_refresh: bool = False,
        cache_scope: str = "",
    ) -> CachedResponse:
        """Perform an HTTP call with conditional caching, request coalescing, and backoff."""
        upper = method.upper()
        is_cacheable = upper in ("GET", "HEAD")
        key = self.cache.build_key(upper, url, params, scope=cache_scope)
        cached = self.cache.get(key) if is_cacheable else None

        if (
            is_cacheable
            and cached is not None
            and cached.is_fresh
            and not force_refresh
        ):
            return cached

        if is_cacheable and key in self._inflight:
            return await self._inflight[key]

        loop = asyncio.get_running_loop()
        future: asyncio.Future[CachedResponse] | None = None
        if is_cacheable:
            future = loop.create_future()
            self._inflight[key] = future

        try:
            result = await self._execute_with_retry(
                upper,
                url,
                key,
                cached,
                params=params,
                headers=headers,
                body=body,
                ttl_s=ttl_s,
            )
            if future is not None and not future.done():
                future.set_result(result)
            return result
        except Exception as exc:
            if future is not None and not future.done():
                future.set_exception(exc)
            raise
        finally:
            if is_cacheable:
                self._inflight.pop(key, None)

    async def _execute_with_retry(
        self,
        method: str,
        url: str,
        cache_key: str,
        cached: CachedResponse | None,
        *,
        params: dict[str, Any] | None,
        headers: dict[str, str] | None,
        body: Any,
        ttl_s: float | None,
    ) -> CachedResponse:
        host = urlparse(url).netloc.lower()
        session = await self._get_session()
        req_headers = self._build_headers(headers, cached)

        for attempt in range(self.max_retries + 1):
            try:
                wait = self.guard.check_allowed(host)
            except CircuitOpenError:
                if cached is not None:
                    logger.warning(
                        "Serving stale cache for %s while circuit is open", host
                    )
                    return cached
                raise
            if wait > 0:
                await asyncio.sleep(wait)
            self.guard.mark_sent(host)

            async with session.request(
                method, url, params=params, headers=req_headers, json=body
            ) as resp:
                resp_headers = {k.lower(): v for k, v in resp.headers.items()}
                backoff = self.guard.record_response(host, resp.status, resp_headers)
                if resp.status == 304 and cached is not None:
                    self.cache.touch(cache_key, ttl_s=ttl_s)
                    return self.cache.get(cache_key) or cached
                text = await resp.text()
                if 200 <= resp.status < 300:
                    if method in ("GET", "HEAD"):
                        return self.cache.put(
                            cache_key, url, resp.status, text, resp_headers, ttl_s=ttl_s
                        )
                    return CachedResponse(
                        cache_key,
                        url,
                        resp.status,
                        text,
                        resp_headers,
                        None,
                        None,
                        0.0,
                        0.0,
                    )
                retryable = resp.status in (429, 502, 503, 504) or (
                    resp.status == 403 and backoff > 0
                )
                if retryable and attempt < self.max_retries:
                    delay = backoff if backoff > 0 else min(30.0, (2.0**attempt) * 0.75)
                    logger.debug(
                        "Retrying %s %s after HTTP %d (delay=%.2fs)",
                        method,
                        url,
                        resp.status,
                        delay,
                    )
                    await asyncio.sleep(delay)
                    continue
                raise ApiClientError(method, url, resp.status, text[:200])

        raise ApiClientError(method, url, 0, "max retries exceeded")
