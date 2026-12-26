"""Centralized GitHub API client for Home Assistant add-ons.

Precedence: local github_token -> HA Sentinel HTTP proxy (SUPERVISOR_TOKEN) -> anonymous.
"""

from __future__ import annotations

import json
import logging
import os
import time
from pathlib import Path
from typing import Any
from urllib.parse import quote, urlsplit

_LOGGER = logging.getLogger(__name__)

GITHUB_API_BASE = "https://api.github.com"
GITHUB_API_VERSION = "2022-11-28"
SENTINEL_PROXY_URL = "http://supervisor/core/api/ha_sentinel/github_proxy"
DEFAULT_OPTIONS_PATH = Path("/data/options.json")
_UNAVAILABLE_TTL_SECONDS = 300.0
_sentinel_unavailable_until = 0.0


def reset_sentinel_backoff() -> None:
    """Clear negative cache for HA Sentinel proxy availability (for tests)."""
    global _sentinel_unavailable_until
    _sentinel_unavailable_until = 0.0


def normalize_github_path(path_or_url: str) -> str:
    """Normalize a full api.github.com URL or relative path to '/...'."""
    raw = (path_or_url or "").strip()
    if raw.startswith(("https://api.github.com", "http://api.github.com")):
        parts = urlsplit(raw)
        return parts.path + (f"?{parts.query}" if parts.query else "")
    if not raw.startswith("/"):
        return f"/{raw}"
    return raw


def resolve_addon_github_token(
    explicit_token: str | None = None,
    options_path: Path = DEFAULT_OPTIONS_PATH,
) -> str | None:
    """Resolve optional local GitHub token from arg, options.json, or env."""
    if explicit_token and explicit_token.strip():
        return explicit_token.strip()
    if options_path.is_file():
        try:
            data = json.loads(options_path.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                raw = str(data.get("github_token") or "").strip()
                if raw:
                    return raw
        except (OSError, ValueError) as exc:
            _LOGGER.debug("Could not read github_token from %s: %s", options_path, exc)
    env_tok = str(os.environ.get("GITHUB_TOKEN") or "").strip()
    return env_tok or None


def _base_headers(
    etag: str = "",
    extra_headers: dict[str, str] | None = None,
    user_agent: str = "FaserF-Addon-SDK/8.4",
) -> dict[str, str]:
    hdrs: dict[str, str] = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": GITHUB_API_VERSION,
        "User-Agent": user_agent,
    }
    if extra_headers:
        hdrs.update(extra_headers)
    if etag:
        hdrs["If-None-Match"] = etag
    return hdrs


def _is_sentinel_usable(status: int, headers: dict[str, str]) -> bool:
    sentinel_hdr = str(headers.get("x-sentinel-auth") or "").lower()
    if sentinel_hdr in ("none", "disabled", "denied"):
        return False
    return status not in (401, 403, 404, 503)


async def async_addon_github_get(
    session: Any,
    path_or_url: str,
    *,
    github_token: str | None = None,
    etag: str = "",
    headers: dict[str, str] | None = None,
    timeout: float = 15.0,
    user_agent: str = "FaserF-Addon-SDK/8.4",
    options_path: Path = DEFAULT_OPTIONS_PATH,
) -> tuple[int, bytes, dict[str, str], str]:
    """Async GET via local token -> HA Sentinel Supervisor proxy -> anonymous."""
    global _sentinel_unavailable_until
    path = normalize_github_path(path_or_url)
    base_hdrs = _base_headers(etag=etag, extra_headers=headers, user_agent=user_agent)
    token = resolve_addon_github_token(github_token, options_path=options_path)

    if token:
        auth_hdrs = {**base_hdrs, "Authorization": f"Bearer {token}"}
        async with session.get(
            f"{GITHUB_API_BASE}{path}", headers=auth_hdrs, timeout=timeout
        ) as resp:
            body = b"" if resp.status == 304 else await resp.read()
            hdrs = {k.lower(): v for k, v in resp.headers.items()}
            return resp.status, body, hdrs, "local_token"

    sup_token = str(os.environ.get("SUPERVISOR_TOKEN") or "").strip()
    now = time.monotonic()
    if sup_token and now >= _sentinel_unavailable_until:
        proxy_url = f"{SENTINEL_PROXY_URL}?path={quote(path, safe='')}"
        proxy_hdrs = {
            "Authorization": f"Bearer {sup_token}",
            "Accept": base_hdrs["Accept"],
        }
        if etag:
            proxy_hdrs["If-None-Match"] = etag
        try:
            async with session.get(
                proxy_url, headers=proxy_hdrs, timeout=timeout
            ) as resp:
                hdrs = {k.lower(): v for k, v in resp.headers.items()}
                if _is_sentinel_usable(resp.status, hdrs):
                    body = b"" if resp.status == 304 else await resp.read()
                    return resp.status, body, hdrs, "ha_sentinel"
                _sentinel_unavailable_until = now + _UNAVAILABLE_TTL_SECONDS
        except Exception as exc:  # noqa: BLE001 — fall back to direct anonymous API
            _LOGGER.debug("HA Sentinel proxy unreachable: %s", exc)
            _sentinel_unavailable_until = now + _UNAVAILABLE_TTL_SECONDS

    async with session.get(
        f"{GITHUB_API_BASE}{path}", headers=base_hdrs, timeout=timeout
    ) as resp:
        body = b"" if resp.status == 304 else await resp.read()
        hdrs = {k.lower(): v for k, v in resp.headers.items()}
        return resp.status, body, hdrs, "anonymous"


def sync_addon_github_get(
    client: Any,
    path_or_url: str,
    *,
    github_token: str | None = None,
    etag: str = "",
    headers: dict[str, str] | None = None,
    timeout: float = 15.0,
    user_agent: str = "FaserF-Addon-SDK/8.4",
    options_path: Path = DEFAULT_OPTIONS_PATH,
) -> tuple[int, bytes, dict[str, str], str]:
    """Sync httpx GET via local token -> HA Sentinel Supervisor proxy -> anonymous."""
    global _sentinel_unavailable_until
    path = normalize_github_path(path_or_url)
    base_hdrs = _base_headers(etag=etag, extra_headers=headers, user_agent=user_agent)
    token = resolve_addon_github_token(github_token, options_path=options_path)

    if token:
        auth_hdrs = {**base_hdrs, "Authorization": f"Bearer {token}"}
        resp = client.get(
            f"{GITHUB_API_BASE}{path}", headers=auth_hdrs, timeout=timeout
        )
        hdrs = {k.lower(): v for k, v in resp.headers.items()}
        return resp.status_code, resp.content, hdrs, "local_token"

    sup_token = str(os.environ.get("SUPERVISOR_TOKEN") or "").strip()
    now = time.monotonic()
    if sup_token and now >= _sentinel_unavailable_until:
        proxy_url = f"{SENTINEL_PROXY_URL}?path={quote(path, safe='')}"
        proxy_hdrs = {
            "Authorization": f"Bearer {sup_token}",
            "Accept": base_hdrs["Accept"],
        }
        if etag:
            proxy_hdrs["If-None-Match"] = etag
        try:
            resp = client.get(proxy_url, headers=proxy_hdrs, timeout=timeout)
            hdrs = {k.lower(): v for k, v in resp.headers.items()}
            if _is_sentinel_usable(resp.status_code, hdrs):
                return resp.status_code, resp.content, hdrs, "ha_sentinel"
            _sentinel_unavailable_until = now + _UNAVAILABLE_TTL_SECONDS
        except Exception as exc:  # noqa: BLE001 — fall back to direct anonymous API
            _LOGGER.debug("HA Sentinel proxy unreachable: %s", exc)
            _sentinel_unavailable_until = now + _UNAVAILABLE_TTL_SECONDS

    resp = client.get(f"{GITHUB_API_BASE}{path}", headers=base_hdrs, timeout=timeout)
    hdrs = {k.lower(): v for k, v in resp.headers.items()}
    return resp.status_code, resp.content, hdrs, "anonymous"


async def async_httpx_addon_github_get(
    client: Any,
    path_or_url: str,
    *,
    github_token: str | None = None,
    etag: str = "",
    headers: dict[str, str] | None = None,
    timeout: float = 15.0,
    user_agent: str = "FaserF-Addon-SDK/8.4",
    options_path: Path = DEFAULT_OPTIONS_PATH,
) -> tuple[int, bytes, dict[str, str], str]:
    """Async httpx GET via local token -> HA Sentinel Supervisor proxy -> anonymous."""
    global _sentinel_unavailable_until
    path = normalize_github_path(path_or_url)
    base_hdrs = _base_headers(etag=etag, extra_headers=headers, user_agent=user_agent)
    token = resolve_addon_github_token(github_token, options_path=options_path)

    if token:
        auth_hdrs = {**base_hdrs, "Authorization": f"Bearer {token}"}
        resp = await client.get(
            f"{GITHUB_API_BASE}{path}", headers=auth_hdrs, timeout=timeout
        )
        hdrs = {k.lower(): v for k, v in resp.headers.items()}
        return resp.status_code, resp.content, hdrs, "local_token"

    sup_token = str(os.environ.get("SUPERVISOR_TOKEN") or "").strip()
    now = time.monotonic()
    if sup_token and now >= _sentinel_unavailable_until:
        proxy_url = f"{SENTINEL_PROXY_URL}?path={quote(path, safe='')}"
        proxy_hdrs = {
            "Authorization": f"Bearer {sup_token}",
            "Accept": base_hdrs["Accept"],
        }
        if etag:
            proxy_hdrs["If-None-Match"] = etag
        try:
            resp = await client.get(proxy_url, headers=proxy_hdrs, timeout=timeout)
            hdrs = {k.lower(): v for k, v in resp.headers.items()}
            if _is_sentinel_usable(resp.status_code, hdrs):
                return resp.status_code, resp.content, hdrs, "ha_sentinel"
            _sentinel_unavailable_until = now + _UNAVAILABLE_TTL_SECONDS
        except Exception as exc:  # noqa: BLE001 — fall back to direct anonymous API
            _LOGGER.debug("HA Sentinel proxy unreachable: %s", exc)
            _sentinel_unavailable_until = now + _UNAVAILABLE_TTL_SECONDS

    resp = await client.get(
        f"{GITHUB_API_BASE}{path}", headers=base_hdrs, timeout=timeout
    )
    hdrs = {k.lower(): v for k, v in resp.headers.items()}
    return resp.status_code, resp.content, hdrs, "anonymous"


def make_addon_sentinel_proxy(session: Any, *, timeout: float = 15.0) -> Any:
    """Create a faserf_update_core SentinelProxyFn backed by HA Sentinel HTTP proxy."""
    from faserf_update_core import GitHubResponse

    async def _proxy(path: str, headers: dict[str, str]) -> GitHubResponse | None:
        global _sentinel_unavailable_until
        sup_token = str(os.environ.get("SUPERVISOR_TOKEN") or "").strip()
        now = time.monotonic()
        if not sup_token or now < _sentinel_unavailable_until:
            return None
        proxy_url = f"{SENTINEL_PROXY_URL}?path={quote(path, safe='')}"
        proxy_hdrs = {
            "Authorization": f"Bearer {sup_token}",
            "Accept": headers.get("Accept", "application/vnd.github+json"),
        }
        if etag := headers.get("If-None-Match"):
            proxy_hdrs["If-None-Match"] = etag
        try:
            async with session.get(
                proxy_url, headers=proxy_hdrs, timeout=timeout
            ) as resp:
                hdrs = {k.lower(): v for k, v in resp.headers.items()}
                if not _is_sentinel_usable(resp.status, hdrs):
                    _sentinel_unavailable_until = now + _UNAVAILABLE_TTL_SECONDS
                    return None
                text = "" if resp.status == 304 else await resp.text()
                return GitHubResponse(
                    status=resp.status,
                    text=text,
                    headers=hdrs,
                    auth_source="ha_sentinel",
                )
        except Exception as exc:  # noqa: BLE001 — fall back to direct anonymous API
            _LOGGER.debug("HA Sentinel proxy unreachable: %s", exc)
            _sentinel_unavailable_until = now + _UNAVAILABLE_TTL_SECONDS
            return None

    return _proxy


__all__ = [
    "GITHUB_API_BASE",
    "SENTINEL_PROXY_URL",
    "async_addon_github_get",
    "async_httpx_addon_github_get",
    "make_addon_sentinel_proxy",
    "normalize_github_path",
    "reset_sentinel_backoff",
    "resolve_addon_github_token",
    "sync_addon_github_get",
]
