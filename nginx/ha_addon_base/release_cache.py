"""Universal ETag-cached JSON/release fetcher with rate-limit backoff & OTA manager."""

from __future__ import annotations

import asyncio
import json
import logging
import subprocess
import threading
import time
from email.utils import parsedate_to_datetime
from pathlib import Path
from typing import Any

import httpx

_LOGGER = logging.getLogger(__name__)

DEFAULT_TTL_SECONDS = 86400.0
DEFAULT_FORCE_COOLDOWN_SECONDS = 900.0
DEFAULT_TIMEOUT_SECONDS = 10.0
_BACKOFF_BASE_SECONDS = 300.0
_BACKOFF_MAX_SECONDS = 21600.0


def _compute_rate_limit_wait(headers: Any, now: float) -> float:
    retry_after = str(headers.get("Retry-After") or headers.get("retry-after") or "").strip()
    if retry_after.isdigit():
        return max(60.0, min(float(int(retry_after)), 86400.0))
    if retry_after:
        try:
            delta = parsedate_to_datetime(retry_after).timestamp() - now
            return max(60.0, min(delta, 86400.0))
        except (TypeError, ValueError):
            _LOGGER.debug("Ignoring unparseable Retry-After header: %s", retry_after)
    reset = str(
        headers.get("X-RateLimit-Reset") or headers.get("x-ratelimit-reset") or ""
    ).strip()
    if reset.isdigit():
        return max(60.0, min(float(int(reset) - int(now)), 86400.0))
    return 3600.0


class ETagReleaseCache:
    """Per-URL ETag + body cache persisted to JSON with TTL and rate-limit backoff."""

    def __init__(
        self,
        cache_path: str | Path | None = None,
        *,
        ttl_seconds: float = DEFAULT_TTL_SECONDS,
        force_cooldown_seconds: float = DEFAULT_FORCE_COOLDOWN_SECONDS,
        timeout_seconds: float = DEFAULT_TIMEOUT_SECONDS,
        user_agent: str = "faserf-update/8.4.0 (ha-addon)",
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
                self._entries = {str(k): v for k, v in raw.items() if isinstance(v, dict)}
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

    def _build_headers(self, extra_headers: dict[str, str] | None, *, etag: str = "") -> dict[str, str]:
        headers: dict[str, str] = {
            "User-Agent": self.user_agent,
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
        }
        if extra_headers:
            headers.update(extra_headers)
        if etag:
            headers["If-None-Match"] = etag
        return headers

    def _should_use_cached(self, entry: dict[str, Any] | None, *, now: float, force: bool) -> bool:
        if not entry or "data" not in entry:
            return False
        if float(entry.get("next_allowed_at") or 0.0) > now:
            return True
        age = now - float(entry.get("checked_at") or 0.0)
        return age < (self.force_cooldown_seconds if force else self.ttl_seconds)

    def _store(self, url: str, data: Any, etag: str, now: float) -> None:
        with self._lock:
            self._entries[url] = {
                "data": data,
                "etag": etag,
                "checked_at": now,
                "next_allowed_at": 0.0,
                "backoff_step": 0,
            }
            self._save()

    def _record_backoff(self, url: str, wait_seconds: float, now: float, *, step: int) -> None:
        with self._lock:
            cur = self._entries.setdefault(url, {})
            cur["next_allowed_at"] = now + wait_seconds
            cur["backoff_step"] = step
            self._save()

    def _touch(self, url: str, now: float) -> None:
        with self._lock:
            if url in self._entries:
                self._entries[url]["checked_at"] = now
                self._entries[url]["next_allowed_at"] = 0.0
                self._entries[url]["backoff_step"] = 0
                self._save()

    async def fetch_json(
        self,
        client: httpx.AsyncClient,
        url: str,
        *,
        headers: dict[str, str] | None = None,
        force: bool = False,
        now: float | None = None,
    ) -> Any | None:
        """Fetch JSON with TTL, cooldown, ETag/304, and 403/429/5xx backoff."""
        ts = time.time() if now is None else now
        entry = self.get_entry(url)
        if self._should_use_cached(entry, now=ts, force=force):
            return entry["data"] if entry else None

        etag = str(entry.get("etag") or "") if entry else ""
        req_headers = self._build_headers(headers, etag=etag)
        try:
            resp = await client.get(url, headers=req_headers, timeout=self.timeout_seconds)
            if resp.status_code == 304 and entry is not None and "data" in entry:
                self._touch(url, ts)
                return entry["data"]
            if resp.status_code in (403, 429):
                rem = str(resp.headers.get("X-RateLimit-Remaining") or "").strip()
                if resp.status_code == 429 or rem in ("", "0"):
                    wait = _compute_rate_limit_wait(resp.headers, ts)
                    step = int((entry or {}).get("backoff_step") or 0)
                    self._record_backoff(url, wait, ts, step=step)
                return entry["data"] if entry is not None and "data" in entry else None
            if resp.status_code >= 400:
                step = int((entry or {}).get("backoff_step") or 0) + 1
                wait = min(_BACKOFF_BASE_SECONDS * (2 ** (step - 1)), _BACKOFF_MAX_SECONDS)
                self._record_backoff(url, wait, ts, step=step)
                return entry["data"] if entry is not None and "data" in entry else None
            data = resp.json()
            new_etag = str(resp.headers.get("ETag") or resp.headers.get("etag") or "")
            self._store(url, data, new_etag, ts)
            return data
        except (httpx.HTTPError, ValueError) as exc:
            _LOGGER.debug("ETag fetch failed for %s: %s", url, exc)
            step = int((entry or {}).get("backoff_step") or 0) + 1
            wait = min(_BACKOFF_BASE_SECONDS * (2 ** (step - 1)), _BACKOFF_MAX_SECONDS)
            self._record_backoff(url, wait, ts, step=step)
            return entry["data"] if entry is not None and "data" in entry else None

    async def fetch_json_dict(
        self,
        client: httpx.AsyncClient,
        url: str,
        *,
        headers: dict[str, str] | None = None,
        force: bool = False,
        now: float | None = None,
    ) -> dict[str, Any] | None:
        data = await self.fetch_json(client, url, headers=headers, force=force, now=now)
        return data if isinstance(data, dict) else None


class AndroidOTAManager:
    """Atomic A/B OTA updater for native Android 17 AVF Debian releases."""

    DEFAULT_REPO = "FaserF/ha-agy-headless"
    DEFAULT_ASSET = "agy-headless-android.sh"

    def __init__(
        self,
        install_root: str | Path = "/opt/agy-headless",
        *,
        repo: str = DEFAULT_REPO,
        asset_name: str = DEFAULT_ASSET,
    ) -> None:
        self.install_root = Path(install_root)
        self.releases_dir = self.install_root / "releases"
        self.current_link = self.install_root / "current"
        self.repo = repo
        self.asset_name = asset_name

    def latest_release_url(self) -> str:
        return f"https://api.github.com/repos/{self.repo}/releases/latest"

    @staticmethod
    def verify_sha256(file_path: str | Path, expected_sha256: str) -> bool:
        import hashlib

        h = hashlib.sha256()
        with Path(file_path).open("rb") as fh:
            for chunk in iter(lambda: fh.read(65536), b""):
                h.update(chunk)
        return h.hexdigest().lower() == expected_sha256.strip().split()[0].lower()

    def atomic_swap(self, new_version: str) -> Path | None:
        import os

        target = self.releases_dir / new_version
        if not target.is_dir():
            raise FileNotFoundError(f"Release directory not found: {target}")
        prev: Path | None = self.current_link.resolve() if self.current_link.is_symlink() else None
        tmp_link = self.install_root / ".current.tmp"
        tmp_link.unlink(missing_ok=True)
        os.symlink(target, tmp_link)
        tmp_link.replace(self.current_link)
        return prev

    def rollback(self, previous_target: Path | None) -> bool:
        import os

        if previous_target is None or not previous_target.is_dir():
            return False
        tmp_link = self.install_root / ".current.tmp"
        tmp_link.unlink(missing_ok=True)
        os.symlink(previous_target, tmp_link)
        tmp_link.replace(self.current_link)
        return True

    async def restart_and_verify(
        self,
        units: tuple[str, ...] = ("agy-remote.service", "agy-cluster-sync.service"),
        *,
        health_url: str = "http://127.0.0.1:7681/health",
        timeout_seconds: float = 30.0,
        previous_target: Path | None = None,
    ) -> bool:
        """Restart systemd units and auto-rollback if health check fails within timeout."""
        await asyncio.to_thread(subprocess.run, ["systemctl", "restart", *units], check=False)
        deadline = time.monotonic() + timeout_seconds
        async with httpx.AsyncClient() as client:
            while time.monotonic() < deadline:
                try:
                    resp = await client.get(health_url, timeout=3.0)
                    if resp.status_code == 200:
                        return True
                except httpx.HTTPError as exc:
                    _LOGGER.debug("OTA health check probe failed (%s): %s", health_url, exc)
                await asyncio.sleep(1.0)
        _LOGGER.error("OTA health check failed after %.0fs; rolling back", timeout_seconds)
        if self.rollback(previous_target):
            await asyncio.to_thread(subprocess.run, ["systemctl", "restart", *units], check=False)
        return False
