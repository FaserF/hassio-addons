"""Universal ETag-cached JSON/release fetcher for GitHub, GitLab, and HTTP feeds."""

from __future__ import annotations

import json
import logging
import threading
import time
from pathlib import Path
from typing import Any

import httpx

_LOGGER = logging.getLogger(__name__)

DEFAULT_TTL_SECONDS = 1800.0
DEFAULT_FORCE_COOLDOWN_SECONDS = 60.0
DEFAULT_TIMEOUT_SECONDS = 15.0


class ETagReleaseCache:
    """Per-URL ETag + body cache persisted to JSON with TTL and force-refresh cooldown.

    Sends ``If-None-Match`` headers when an ETag is cached and serves the cached
    JSON payload on HTTP ``304 Not Modified`` without consuming GitHub API quota.
    """

    def __init__(
        self,
        cache_path: str | Path | None = None,
        *,
        ttl_seconds: float = DEFAULT_TTL_SECONDS,
        force_cooldown_seconds: float = DEFAULT_FORCE_COOLDOWN_SECONDS,
        timeout_seconds: float = DEFAULT_TIMEOUT_SECONDS,
        user_agent: str = "FaserF-Addon-SDK/1.0",
    ) -> None:
        self.cache_path = Path(cache_path) if cache_path is not None else None
        self.ttl_seconds = float(ttl_seconds)
        self.force_cooldown_seconds = float(force_cooldown_seconds)
        self.timeout_seconds = float(timeout_seconds)
        self.user_agent = user_agent
        self._lock = threading.Lock()
        self._entries: dict[str, dict[str, Any]] = {}
        self._load()

    def _load(self) -> None:
        if self.cache_path is None or not self.cache_path.is_file():
            return
        try:
            raw = json.loads(self.cache_path.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                self._entries = {
                    str(k): v for k, v in raw.items() if isinstance(v, dict)
                }
        except (OSError, ValueError) as exc:
            _LOGGER.debug("Failed to load ETag cache %s: %s", self.cache_path, exc)

    def _save(self) -> None:
        if self.cache_path is None:
            return
        try:
            self.cache_path.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.cache_path.with_suffix(self.cache_path.suffix + ".tmp")
            tmp.write_text(json.dumps(self._entries, indent=2), encoding="utf-8")
            tmp.replace(self.cache_path)
        except OSError as exc:
            _LOGGER.debug("Failed to persist ETag cache %s: %s", self.cache_path, exc)

    def clear(self) -> None:
        """Clear in-memory and on-disk cache entries."""
        with self._lock:
            self._entries.clear()
            if self.cache_path is not None:
                try:
                    self.cache_path.unlink(missing_ok=True)
                except OSError as exc:
                    _LOGGER.debug("Failed to remove ETag cache %s: %s", self.cache_path, exc)

    def get_entry(self, url: str) -> dict[str, Any] | None:
        with self._lock:
            entry = self._entries.get(url)
            return dict(entry) if entry is not None else None

    def _build_headers(
        self,
        extra_headers: dict[str, str] | None,
        *,
        github_token: str = "",
        etag: str = "",
    ) -> dict[str, str]:
        headers: dict[str, str] = {"User-Agent": self.user_agent}
        if extra_headers:
            headers.update(extra_headers)
        if github_token and "Authorization" not in headers and "authorization" not in headers:
            headers["Authorization"] = f"Bearer {github_token}"
        if etag:
            headers["If-None-Match"] = etag
        return headers

    def _should_use_cached(
        self,
        entry: dict[str, Any] | None,
        *,
        now: float,
        force: bool,
    ) -> bool:
        if not entry or "data" not in entry:
            return False
        age = now - float(entry.get("checked_at") or 0.0)
        if force:
            return age < self.force_cooldown_seconds
        return age < self.ttl_seconds

    def _store(self, url: str, data: Any, etag: str, now: float) -> None:
        with self._lock:
            self._entries[url] = {
                "data": data,
                "etag": etag,
                "checked_at": now,
            }
            self._save()

    def _touch(self, url: str, now: float) -> None:
        with self._lock:
            if url in self._entries:
                self._entries[url]["checked_at"] = now
                self._save()

    async def fetch_json(
        self,
        client: httpx.AsyncClient,
        url: str,
        *,
        headers: dict[str, str] | None = None,
        github_token: str = "",
        force: bool = False,
        now: float | None = None,
    ) -> Any | None:
        """Fetch JSON with TTL, force-refresh cooldown, and ETag/304 handling."""
        ts = time.time() if now is None else now
        entry = self.get_entry(url)
        if self._should_use_cached(entry, now=ts, force=force):
            return entry["data"] if entry else None

        etag = str(entry.get("etag") or "") if entry else ""
        req_headers = self._build_headers(headers, github_token=github_token, etag=etag)
        try:
            resp = await client.get(url, headers=req_headers, timeout=self.timeout_seconds)
            if resp.status_code == 304 and entry is not None and "data" in entry:
                self._touch(url, ts)
                return entry["data"]
            if resp.status_code >= 400:
                if entry is not None and "data" in entry:
                    _LOGGER.debug(
                        "HTTP %d for %s; returning stale cached payload", resp.status_code, url
                    )
                    return entry["data"]
                return None
            data = resp.json()
            new_etag = str(resp.headers.get("ETag") or resp.headers.get("etag") or "")
            self._store(url, data, new_etag, ts)
            return data
        except (httpx.HTTPError, ValueError) as exc:
            _LOGGER.debug("ETag fetch failed for %s: %s", url, exc)
            if entry is not None and "data" in entry:
                return entry["data"]
            return None

    async def fetch_json_dict(
        self,
        client: httpx.AsyncClient,
        url: str,
        *,
        headers: dict[str, str] | None = None,
        github_token: str = "",
        force: bool = False,
        now: float | None = None,
    ) -> dict[str, Any] | None:
        """Fetch JSON and return it only if the parsed payload is a dict."""
        data = await self.fetch_json(
            client,
            url,
            headers=headers,
            github_token=github_token,
            force=force,
            now=now,
        )
        return data if isinstance(data, dict) else None
