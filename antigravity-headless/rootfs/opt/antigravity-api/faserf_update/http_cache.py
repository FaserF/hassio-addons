# SPDX-License-Identifier: MIT
"""Persistent conditional HTTP cache using ETag / Last-Modified headers.

Conditional requests that receive HTTP 304 Not Modified preserve cached bodies
and cost zero rate-limit quota on GitHub and most REST APIs.
"""

from __future__ import annotations

import hashlib
import json
import sqlite3
import threading
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any


@dataclass(frozen=True)
class CachedResponse:
    """Stored HTTP response payload and conditional validation headers."""

    key: str
    url: str
    status: int
    body: str
    headers: dict[str, str]
    etag: str | None
    last_modified: str | None
    stored_at: float
    expires_at: float

    @property
    def is_fresh(self) -> bool:
        return time.time() < self.expires_at

    def json(self) -> Any:
        return json.loads(self.body)


class ConditionalHttpCache:
    """Thread-safe SQLite-backed conditional cache with TTL and ETag support."""

    def __init__(
        self, path: str | Path = ":memory:", *, default_ttl_s: float = 300.0
    ) -> None:
        self.default_ttl_s = default_ttl_s
        self._lock = threading.Lock()
        self._path = str(path)
        if self._path != ":memory:":
            Path(self._path).parent.mkdir(parents=True, exist_ok=True)
        self._conn = sqlite3.connect(self._path, check_same_thread=False)
        self._conn.execute(
            """
            CREATE TABLE IF NOT EXISTS http_cache (
                cache_key TEXT PRIMARY KEY,
                url TEXT NOT NULL,
                status INTEGER NOT NULL,
                body TEXT NOT NULL,
                headers_json TEXT NOT NULL,
                etag TEXT,
                last_modified TEXT,
                stored_at REAL NOT NULL,
                expires_at REAL NOT NULL
            )
            """
        )
        self._conn.commit()

    @staticmethod
    def build_key(
        method: str, url: str, params: dict[str, Any] | None = None, scope: str = ""
    ) -> str:
        raw = json.dumps(
            {
                "m": method.upper(),
                "u": url,
                "p": sorted((params or {}).items()),
                "s": scope,
            },
            sort_keys=True,
            default=str,
        )
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    def get(self, key: str) -> CachedResponse | None:
        with self._lock:
            row = self._conn.execute(
                """
                SELECT cache_key, url, status, body, headers_json, etag, last_modified, stored_at, expires_at
                FROM http_cache WHERE cache_key = ?
                """,
                (key,),
            ).fetchone()
        if row is None:
            return None
        return CachedResponse(
            key=row[0],
            url=row[1],
            status=int(row[2]),
            body=row[3],
            headers=json.loads(row[4]),
            etag=row[5],
            last_modified=row[6],
            stored_at=float(row[7]),
            expires_at=float(row[8]),
        )

    def put(
        self,
        key: str,
        url: str,
        status: int,
        body: str,
        headers: dict[str, str],
        *,
        ttl_s: float | None = None,
    ) -> CachedResponse:
        now = time.time()
        lower = {k.lower(): v for k, v in headers.items()}
        ttl = self.default_ttl_s if ttl_s is None else ttl_s
        entry = CachedResponse(
            key=key,
            url=url,
            status=status,
            body=body,
            headers=lower,
            etag=lower.get("etag"),
            last_modified=lower.get("last-modified"),
            stored_at=now,
            expires_at=now + max(0.0, ttl),
        )
        with self._lock:
            self._conn.execute(
                """
                INSERT OR REPLACE INTO http_cache
                (cache_key, url, status, body, headers_json, etag, last_modified, stored_at, expires_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    entry.key,
                    entry.url,
                    entry.status,
                    entry.body,
                    json.dumps(entry.headers, sort_keys=True),
                    entry.etag,
                    entry.last_modified,
                    entry.stored_at,
                    entry.expires_at,
                ),
            )
            self._conn.commit()
        return entry

    def touch(self, key: str, *, ttl_s: float | None = None) -> None:
        """Extend freshness window after HTTP 304 Not Modified."""
        now = time.time()
        ttl = self.default_ttl_s if ttl_s is None else ttl_s
        with self._lock:
            self._conn.execute(
                "UPDATE http_cache SET expires_at = ? WHERE cache_key = ?",
                (now + max(0.0, ttl), key),
            )
            self._conn.commit()

    def close(self) -> None:
        with self._lock:
            self._conn.close()
