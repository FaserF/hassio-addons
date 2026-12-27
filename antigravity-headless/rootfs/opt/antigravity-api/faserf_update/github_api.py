"""Unified GitHub REST API client with Local Token -> HA Sentinel -> Anonymous precedence."""

from __future__ import annotations

import logging
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from urllib.parse import urlsplit

from .transport import HttpResponse, HttpTransport

_LOGGER = logging.getLogger(__name__)

GITHUB_API_BASE = "https://api.github.com"
GITHUB_API_VERSION = "2022-11-28"
DEFAULT_USER_AGENT = "faserf-update/8.4.0"

_SENTINEL_FALLBACK_STATUSES = frozenset({401, 403, 404, 503})
_SENTINEL_SKIP_HEADERS = frozenset({"none", "disabled", "denied"})


@dataclass(slots=True)
class GitHubResponse:
    """Normalized GitHub API response with source attribution."""

    status: int
    text: str
    headers: dict[str, str]
    auth_source: str = "anonymous"

    @classmethod
    def from_http(
        cls, resp: HttpResponse, *, auth_source: str = "anonymous"
    ) -> GitHubResponse:
        return cls(
            status=resp.status,
            text=resp.text,
            headers={k.lower(): v for k, v in resp.headers.items()},
            auth_source=auth_source,
        )


SentinelProxyFn = Callable[[str, dict[str, str]], Awaitable[GitHubResponse | None]]


def normalize_github_api_path(path_or_url: str) -> str:
    """Normalize a GitHub API URL or relative path to '/...'."""
    raw = (path_or_url or "").strip()
    if raw.startswith(("https://api.github.com", "http://api.github.com")):
        parts = urlsplit(raw)
        return parts.path + (f"?{parts.query}" if parts.query else "")
    if not raw.startswith("/"):
        return f"/{raw}"
    return raw


def _should_fallback_from_sentinel(resp: GitHubResponse | None) -> bool:
    if resp is None:
        return True
    sentinel_hdr = str(resp.headers.get("x-sentinel-auth") or "").lower()
    if sentinel_hdr in _SENTINEL_SKIP_HEADERS:
        return True
    return resp.status in _SENTINEL_FALLBACK_STATUSES and not sentinel_hdr


class GitHubApiClient:
    """Central read-only GitHub API client supporting local token & HA Sentinel proxy."""

    def __init__(
        self,
        transport: HttpTransport,
        *,
        github_token: str | None = None,
        sentinel_proxy: SentinelProxyFn | None = None,
        user_agent: str = DEFAULT_USER_AGENT,
        timeout_seconds: float = 15.0,
    ) -> None:
        self._transport = transport
        cleaned = (github_token or "").strip()
        self._github_token: str | None = cleaned or None
        self._sentinel_proxy = sentinel_proxy
        self._user_agent = user_agent
        self._timeout = timeout_seconds

    @property
    def has_local_token(self) -> bool:
        return self._github_token is not None

    def _base_headers(
        self, etag: str = "", extra_headers: dict[str, str] | None = None
    ) -> dict[str, str]:
        headers: dict[str, str] = {
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": GITHUB_API_VERSION,
            "User-Agent": self._user_agent,
        }
        if extra_headers:
            headers.update(extra_headers)
        if etag:
            headers["If-None-Match"] = etag
        return headers

    async def get(
        self,
        path_or_url: str,
        *,
        etag: str = "",
        extra_headers: dict[str, str] | None = None,
        timeout_seconds: float | None = None,
    ) -> GitHubResponse | None:
        """Execute GET with precedence: local token -> HA Sentinel -> anonymous."""
        path = normalize_github_api_path(path_or_url)
        url = f"{GITHUB_API_BASE}{path}"
        headers = self._base_headers(etag=etag, extra_headers=extra_headers)
        timeout = self._timeout if timeout_seconds is None else timeout_seconds

        if self._github_token:
            auth_headers = {
                **headers,
                "Authorization": f"Bearer {self._github_token}",
            }
            resp = await self._transport.get(url, auth_headers, timeout)
            if resp is None:
                return None
            return GitHubResponse.from_http(resp, auth_source="local_token")

        if self._sentinel_proxy is not None:
            try:
                proxy_resp = await self._sentinel_proxy(path, headers)
            except Exception as exc:  # noqa: BLE001 — gracefully fall back to anonymous
                _LOGGER.debug("HA Sentinel proxy failed for %s: %s", path, exc)
                proxy_resp = None
            if proxy_resp is not None and not _should_fallback_from_sentinel(
                proxy_resp
            ):
                proxy_resp.auth_source = "ha_sentinel"
                return proxy_resp

        resp = await self._transport.get(url, headers, timeout)
        if resp is None:
            return None
        return GitHubResponse.from_http(resp, auth_source="anonymous")
