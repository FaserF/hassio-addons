"""Atomic JSON persisted cache for update check results (schema v2)."""

from __future__ import annotations

import json
import logging
import os
import threading
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from .models import ReleaseInfo, SourceKind

_LOGGER = logging.getLogger(__name__)
CACHE_SCHEMA_VERSION = 2


@dataclass(slots=True)
class RepoCacheEntry:
    """Persisted state for a single owner/repo."""

    etag: str = ""
    fetched_at: float = 0.0
    next_allowed_at: float = 0.0
    backoff_step: int = 0
    source: SourceKind = "api"
    last_error: str | None = None
    releases: list[ReleaseInfo] = field(default_factory=list)

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> RepoCacheEntry:
        raw_source = str(data.get("source") or "api")
        source: SourceKind = (
            raw_source  # type: ignore[assignment]
            if raw_source in ("api", "atom", "raw", "cache")
            else "api"
        )
        raw_releases = data.get("releases") or []
        releases = [
            ReleaseInfo.from_dict(r) for r in raw_releases if isinstance(r, dict)
        ]
        last_err = data.get("last_error")
        return cls(
            etag=str(data.get("etag") or ""),
            fetched_at=float(data.get("fetched_at") or 0.0),
            next_allowed_at=float(data.get("next_allowed_at") or 0.0),
            backoff_step=int(data.get("backoff_step") or 0),
            source=source,
            last_error=str(last_err) if last_err else None,
            releases=releases,
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "etag": self.etag,
            "fetched_at": self.fetched_at,
            "next_allowed_at": self.next_allowed_at,
            "backoff_step": self.backoff_step,
            "source": self.source,
            "last_error": self.last_error,
            "releases": [r.to_dict() for r in self.releases],
        }


class UpdateCacheStore:
    """Thread-safe JSON file cache written atomically via temp file + os.replace."""

    def __init__(
        self, cache_path: str | Path | None = None, *, lazy: bool = True
    ) -> None:
        self.cache_path = Path(cache_path) if cache_path is not None else None
        self._lock = threading.Lock()
        self._repos: dict[str, RepoCacheEntry] = {}
        self._loaded = False
        if not lazy:
            self.load()

    def load(self) -> None:
        """Load persisted cache entries from disk once (thread-safe, idempotent)."""
        with self._lock:
            self._load_locked()

    def _load(self) -> None:
        self.load()

    def _load_locked(self) -> None:
        if self._loaded:
            return
        self._loaded = True
        if self.cache_path is None or not self.cache_path.is_file():
            return
        try:
            raw = json.loads(self.cache_path.read_text(encoding="utf-8"))
        except (OSError, ValueError) as exc:
            _LOGGER.debug(
                "Ignoring unreadable update cache %s: %s", self.cache_path, exc
            )
            return
        if not isinstance(raw, dict):
            return
        repos_raw = raw.get("repos")
        if isinstance(repos_raw, dict):
            self._repos = {
                str(k): RepoCacheEntry.from_dict(v)
                for k, v in repos_raw.items()
                if isinstance(v, dict)
            }

    def _save_locked(self) -> None:
        if self.cache_path is None:
            return
        payload = {
            "schema_version": CACHE_SCHEMA_VERSION,
            "repos": {k: v.to_dict() for k, v in self._repos.items()},
        }
        try:
            self.cache_path.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.cache_path.with_name(f"{self.cache_path.name}.{os.getpid()}.tmp")
            tmp.write_text(
                json.dumps(payload, indent=2, ensure_ascii=False),
                encoding="utf-8",
            )
            os.replace(tmp, self.cache_path)
        except OSError as exc:
            _LOGGER.debug("Failed to persist update cache %s: %s", self.cache_path, exc)

    def get(self, repo: str) -> RepoCacheEntry:
        with self._lock:
            self._load_locked()
            entry = self._repos.get(repo)
            if entry is None:
                return RepoCacheEntry()
            return RepoCacheEntry.from_dict(entry.to_dict())

    def set(self, repo: str, entry: RepoCacheEntry) -> None:
        with self._lock:
            self._load_locked()
            self._repos[repo] = RepoCacheEntry.from_dict(entry.to_dict())
            self._save_locked()

    def clear(self, repo: str | None = None) -> None:
        with self._lock:
            self._load_locked()
            if repo is None:
                self._repos.clear()
            else:
                self._repos.pop(repo, None)
            self._save_locked()
