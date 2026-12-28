"""Centralized sync GitHub REST API client for FaserF repo-template scripts & workflows."""

from __future__ import annotations

__version__ = "12.5.3"

import datetime as dt
import hashlib
import json
import os
import random
import re
import time
import urllib.error
import urllib.request
from collections.abc import Mapping
from email.utils import parsedate_to_datetime
from pathlib import Path
from typing import Any

GITHUB_API_BASE = "https://api.github.com"
GITHUB_API_VERSION = "2022-11-28"
DEFAULT_USER_AGENT = "FaserF-Repo-Template-GitHub-API/1.0"
DEFAULT_MAX_CACHE_ENTRIES = 512
_IMMUTABLE_RE = re.compile(
    r"^/repos/[^/]+/[^/]+/git/(commits|trees|blobs)/[0-9a-f]{40}(?:\?.*)?$",
    re.IGNORECASE,
)
_RATE_LIMIT_MARKERS = (
    "api rate limit exceeded",
    "secondary rate limit",
    "abuse detection mechanism",
)


class GitHubScriptError(RuntimeError):
    """Raised when a GitHub API request fails in scripts/workflows."""

    def __init__(self, message: str, *, status: int | None = None) -> None:
        super().__init__(message)
        self.status = status


class GitHubScriptRateLimitError(GitHubScriptError):
    """Raised when GitHub primary or secondary rate limits are hit."""

    def __init__(
        self,
        message: str,
        *,
        status: int = 403,
        reset_at: float | None = None,
        retry_after: int | None = None,
        is_secondary: bool = False,
    ) -> None:
        super().__init__(message, status=status)
        self.reset_at = reset_at
        self.retry_after = retry_after
        self.is_secondary = is_secondary


def _token_fp(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()[:16] if token else "anon"


def _redact(text: str, token: str) -> str:
    return text.replace(token, "<REDACTED>") if token and token in text else text


def _is_immutable(path: str) -> bool:
    norm = path.removeprefix(GITHUB_API_BASE)
    if not norm.startswith("/"):
        norm = f"/{norm}"
    return bool(_IMMUTABLE_RE.match(norm))


def _parse_retry_after(value: str | None) -> int | None:
    if not value:
        return None
    s = value.strip()
    if s.isdigit():
        return max(0, int(s))
    try:
        parsed = parsedate_to_datetime(s)
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=dt.UTC)
        return max(0, int((parsed - dt.datetime.now(dt.UTC)).total_seconds()))
    except (TypeError, ValueError, OverflowError):
        return None


def _default_cache_path() -> Path | None:
    if os.environ.get("FASERF_GH_CACHE_DISABLED", "").lower() in ("1", "true", "yes"):
        return None
    override = os.environ.get("FASERF_GH_CACHE_PATH", "").strip()
    if override:
        return Path(override)
    xdg = os.environ.get("XDG_CACHE_HOME", "").strip()
    base = Path(xdg) if xdg else Path.home() / ".cache"
    return base / "faserf-gh-api.json"


class DiskGitHubCache:
    """Atomic JSON disk cache for ETags and immutable Git objects."""

    def __init__(
        self, path: Path | None = None, *, max_entries: int = DEFAULT_MAX_CACHE_ENTRIES
    ) -> None:
        self.path = path if path is not None else _default_cache_path()
        self.max_entries = max(16, max_entries)
        self._entries: dict[str, dict[str, Any]] = {}
        self._loaded = False

    def _ensure_loaded(self) -> None:
        if self._loaded:
            return
        self._loaded = True
        if self.path is None or not self.path.is_file():
            return
        try:
            raw = json.loads(self.path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return
        entries = raw.get("entries") if isinstance(raw, dict) else None
        if isinstance(entries, dict):
            self._entries = {
                str(k): v for k, v in entries.items() if isinstance(v, dict)
            }

    def get(self, key: str) -> dict[str, Any] | None:
        self._ensure_loaded()
        return self._entries.get(key)

    def set(
        self,
        key: str,
        *,
        data: Any,
        etag: str | None = None,
        immutable: bool = False,
    ) -> None:
        self._ensure_loaded()
        self._entries[key] = {
            "fetched_at": time.time(),
            "data": data,
            "etag": etag,
            "immutable": immutable,
        }
        while len(self._entries) > self.max_entries:
            oldest = min(
                self._entries,
                key=lambda k: float(self._entries[k].get("fetched_at") or 0.0),
            )
            self._entries.pop(oldest, None)
        self._save()

    def _save(self) -> None:
        if self.path is None:
            return
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.path.with_name(f"{self.path.name}.{os.getpid()}.tmp")
            tmp.write_text(
                json.dumps(
                    {"schema_version": 1, "entries": self._entries},
                    separators=(",", ":"),
                ),
                encoding="utf-8",
            )
            os.replace(tmp, self.path)
        except OSError:
            return


_GLOBAL_CACHE = DiskGitHubCache()


def github_request(
    path: str,
    *,
    token: str = "",
    method: str = "GET",
    body: dict[str, Any] | list[Any] | None = None,
    headers: Mapping[str, str] | None = None,
    timeout: float = 30.0,
    cache_ttl: float = 0.0,
    allow_404: bool = False,
    max_retries: int = 2,
    user_agent: str = DEFAULT_USER_AGENT,
    cache: DiskGitHubCache | None = None,
    stale_on_rate_limit: bool = True,
) -> Any:
    """Execute a GitHub REST API call with ETag cache, immutable cache, and retries."""
    verb = method.upper()
    url = path if path.startswith("http") else f"{GITHUB_API_BASE}/{path.lstrip('/')}"
    rel_path = url.removeprefix(GITHUB_API_BASE)
    is_get = verb == "GET" and body is None
    immutable = is_get and _is_immutable(rel_path)
    store = cache if cache is not None else _GLOBAL_CACHE
    key = f"{_token_fp(token)}:{verb}:{rel_path}" if is_get else ""
    cached = store.get(key) if key else None

    if cached is not None:
        if immutable and cached.get("immutable"):
            return cached.get("data")
        if (
            cache_ttl > 0
            and (time.time() - float(cached.get("fetched_at") or 0.0)) < cache_ttl
        ):
            return cached.get("data")

    req_headers: dict[str, str] = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": GITHUB_API_VERSION,
        "User-Agent": user_agent,
    }
    if token:
        req_headers["Authorization"] = f"Bearer {token}"
    if headers:
        req_headers.update(headers)
    if is_get and cached and cached.get("etag"):
        req_headers["If-None-Match"] = str(cached["etag"])

    payload_bytes = json.dumps(body).encode("utf-8") if body is not None else None
    if payload_bytes is not None:
        req_headers.setdefault("Content-Type", "application/json")

    attempts = max_retries + 1 if verb in ("GET", "HEAD") else 1
    for attempt in range(attempts):
        req = urllib.request.Request(
            url, data=payload_bytes, headers=req_headers, method=verb
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                raw = resp.read().decode("utf-8", errors="replace")
                data = json.loads(raw) if raw.strip() else None
                resp_headers = getattr(resp, "headers", None)
                etag = resp_headers.get("ETag") if resp_headers is not None else None
                if key and (immutable or cache_ttl > 0 or etag):
                    store.set(key, data=data, etag=etag, immutable=immutable)
                return data
        except urllib.error.HTTPError as err:
            if err.code == 304 and cached is not None:
                store.set(
                    key,
                    data=cached.get("data"),
                    etag=err.headers.get("ETag") or cached.get("etag"),
                    immutable=immutable,
                )
                return cached.get("data")
            if allow_404 and err.code == 404:
                return None
            err_body = err.read().decode("utf-8", errors="replace")
            if err.code in (403, 429):
                retry_after = _parse_retry_after(err.headers.get("Retry-After"))
                rem = err.headers.get("X-RateLimit-Remaining")
                rst_raw = err.headers.get("X-RateLimit-Reset")
                rst_ts = float(rst_raw) if rst_raw and rst_raw.isdigit() else None
                lower = err_body.lower()
                is_rl = (
                    err.code == 429
                    or retry_after is not None
                    or rem == "0"
                    or any(m in lower for m in _RATE_LIMIT_MARKERS)
                )
                if is_rl:
                    if stale_on_rate_limit and cached is not None:
                        return cached.get("data")
                    raise GitHubScriptRateLimitError(
                        f"GitHub API {verb} {rel_path} rate limited ({err.code})",
                        status=err.code,
                        reset_at=rst_ts,
                        retry_after=retry_after,
                        is_secondary=(
                            err.code == 429
                            or retry_after is not None
                            or "secondary" in lower
                        ),
                    ) from err
            if err.code >= 500 and attempt + 1 < attempts:
                time.sleep((0.5 * (2**attempt)) + random.uniform(0.0, 0.25))
                continue
            raise GitHubScriptError(
                _redact(
                    f"GitHub API {verb} {rel_path} failed ({err.code}): {err_body[:240]}",
                    token,
                ),
                status=err.code,
            ) from err
        except (urllib.error.URLError, TimeoutError, OSError) as err:
            if attempt + 1 < attempts:
                time.sleep((0.5 * (2**attempt)) + random.uniform(0.0, 0.25))
                continue
            raise GitHubScriptError(
                _redact(f"GitHub network error on {rel_path}: {err}", token)
            ) from err
    raise GitHubScriptError(f"GitHub API exhausted retries on {rel_path}")


def github_paginate(
    path: str,
    *,
    token: str = "",
    item_key: str | None = None,
    per_page: int = 100,
    max_pages: int = 10,
    cache_ttl: float = 0.0,
    user_agent: str = DEFAULT_USER_AGENT,
    cache: DiskGitHubCache | None = None,
) -> list[Any]:
    """Paginate through a GitHub REST list endpoint cleanly."""
    items: list[Any] = []
    sep = "&" if "?" in path else "?"
    size = max(1, min(per_page, 100))
    for page in range(1, max_pages + 1):
        data = github_request(
            f"{path}{sep}per_page={size}&page={page}",
            token=token,
            cache_ttl=cache_ttl,
            user_agent=user_agent,
            cache=cache,
        )
        batch = data.get(item_key, []) if item_key and isinstance(data, dict) else data
        if not isinstance(batch, list) or not batch:
            break
        items.extend(batch)
        if len(batch) < size:
            break
    return items
