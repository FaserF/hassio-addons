"""Content-hash-gated SQLite WAL summary cache + optional OmniRoute auto/fast digest."""

from __future__ import annotations

import asyncio
import logging
import os
import sqlite3
import time
from pathlib import Path
from typing import Any

import aiohttp
from config import CLI_DATA_DIR

logger = logging.getLogger("antigravity.session_summarizer")

_SCHEMA = """
CREATE TABLE IF NOT EXISTS session_summaries (
    session_id TEXT NOT NULL,
    summary_hash TEXT NOT NULL,
    summary_1l TEXT NOT NULL,
    summary_source TEXT NOT NULL,
    updated_at REAL NOT NULL,
    PRIMARY KEY (session_id, summary_hash)
);
"""


def _default_db_path() -> Path:
    return CLI_DATA_DIR / "session_summaries_cache.db"


class SessionSummarizer:
    """Hash-gated background summarizer calling ONLY OmniRoute auto/fast (0 Google tokens)."""

    def __init__(
        self,
        db_path: Path | None = None,
        *,
        omniroute_url: str | None = None,
        omniroute_key: str | None = None,
        model: str | None = None,
        debounce_sec: float = 15.0,
        max_concurrent: int = 2,
    ) -> None:
        self.db_path = db_path or _default_db_path()
        self.omniroute_url = (
            omniroute_url
            if omniroute_url is not None
            else os.environ.get("AGY_SUMMARY_OMNIROUTE_URL", "")
        ).strip().rstrip("/")
        self.omniroute_key = (
            omniroute_key
            if omniroute_key is not None
            else os.environ.get("AGY_SUMMARY_OMNIROUTE_KEY", "")
        ).strip()
        self.model = (
            model if model is not None else os.environ.get("AGY_SUMMARY_MODEL", "auto/fast")
        ).strip()
        self.debounce_sec = max(0.0, float(debounce_sec))
        self._sem = asyncio.Semaphore(max(1, int(max_concurrent)))
        self._last_attempt: dict[str, float] = {}
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(str(self.db_path), timeout=5.0)
        conn.execute("PRAGMA journal_mode=WAL")
        return conn

    def _init_db(self) -> None:
        try:
            with self._connect() as conn:
                conn.executescript(_SCHEMA)
        except sqlite3.Error as exc:
            logger.debug("Summary cache DB init skipped: %s", exc)

    def get_cached(self, session_id: str, summary_hash: str) -> dict[str, str] | None:
        """Read-only lookup; returns None on cache miss."""
        if not session_id or not summary_hash or not self.db_path.is_file():
            return None
        try:
            with self._connect() as conn:
                row = conn.execute(
                    "SELECT summary_1l, summary_source FROM session_summaries "
                    "WHERE session_id = ? AND summary_hash = ?",
                    (session_id, summary_hash),
                ).fetchone()
            if row and row[0]:
                return {"summary_1l": str(row[0]), "summary_source": str(row[1])}
        except sqlite3.Error as exc:
            logger.debug("Summary cache read failed: %s", exc)
        return None

    def put_cached(
        self, session_id: str, summary_hash: str, summary_1l: str, summary_source: str
    ) -> None:
        """Store a computed summary keyed by (session_id, summary_hash)."""
        if not session_id or not summary_hash or not summary_1l:
            return
        try:
            with self._connect() as conn:
                conn.execute(
                    "INSERT OR REPLACE INTO session_summaries "
                    "(session_id, summary_hash, summary_1l, summary_source, updated_at) "
                    "VALUES (?, ?, ?, ?, ?)",
                    (session_id, summary_hash, summary_1l[:140], summary_source, time.time()),
                )
        except sqlite3.Error as exc:
            logger.debug("Summary cache write failed: %s", exc)

    async def summarize_if_changed(
        self,
        session_id: str,
        summary_hash: str,
        context_text: str,
        heuristic_summary: str,
        *,
        http_client: aiohttp.ClientSession | None = None,
    ) -> dict[str, str]:
        """Return cached summary or call OmniRoute auto/fast ONLY if hash changed."""
        cached = self.get_cached(session_id, summary_hash)
        if cached is not None:
            return cached
        fallback = {"summary_1l": heuristic_summary[:140], "summary_source": "local_heuristic"}
        if not self.omniroute_url or len(context_text.strip()) < 24:
            return fallback

        now = time.monotonic()
        last = self._last_attempt.get(session_id, 0.0)
        if last and (now - last) < self.debounce_sec:
            return fallback
        self._last_attempt[session_id] = now

        async with self._sem:
            text = await self._call_omniroute(context_text, http_client=http_client)
        if not text:
            return fallback
        clean = " ".join(text.split()).strip().strip('"')[:140]
        if not clean:
            return fallback
        self.put_cached(session_id, summary_hash, clean, "omniroute_cached")
        return {"summary_1l": clean, "summary_source": "omniroute_cached"}

    async def _call_omniroute(
        self,
        context_text: str,
        *,
        http_client: aiohttp.ClientSession | None = None,
    ) -> str:
        url = (
            self.omniroute_url
            if self.omniroute_url.endswith("/chat/completions")
            else f"{self.omniroute_url}/chat/completions"
        )
        headers: dict[str, str] = {"Content-Type": "application/json"}
        if self.omniroute_key:
            headers["Authorization"] = f"Bearer {self.omniroute_key}"
        payload: dict[str, Any] = {
            "model": self.model or "auto/fast",
            "max_tokens": 48,
            "temperature": 0.1,
            "messages": [
                {
                    "role": "system",
                    "content": "Summarize this agent session status in ONE concise line (<= 100 chars, plain text).",
                },
                {"role": "user", "content": context_text[:1200]},
            ],
        }
        own_session = http_client is None
        client = http_client or aiohttp.ClientSession()
        try:
            async with client.post(
                url,
                json=payload,
                headers=headers,
                timeout=aiohttp.ClientTimeout(total=8.0),
            ) as resp:
                if resp.status >= 400:
                    return ""
                data = await resp.json()
                choices = data.get("choices") or []
                if choices and isinstance(choices[0], dict):
                    return str((choices[0].get("message") or {}).get("content") or "").strip()
        except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
            logger.debug("OmniRoute summary call unavailable: %s", exc)
        finally:
            if own_session:
                await client.close()
        return ""
