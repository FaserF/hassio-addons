"""Lightweight mtime watcher broadcasting session_delta events to SSE & WS clients."""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Awaitable, Callable
from pathlib import Path
from typing import Any

from cli_history import list_sessions
from config import CLI_DATA_DIR

logger = logging.getLogger("antigravity.session_watcher")

DeltaCallback = Callable[[dict[str, Any]], Awaitable[None]]


class SessionWatcher:
    """Poll conversation_summaries.db and brain/ mtimes with near-zero CPU/0 tokens."""

    def __init__(
        self,
        cli_dir: Path | None = None,
        *,
        poll_interval_sec: float = 2.0,
        summarizer: Any = None,
        broadcast: DeltaCallback | None = None,
    ) -> None:
        self.cli_dir = cli_dir or CLI_DATA_DIR
        self.poll_interval_sec = max(0.5, float(poll_interval_sec))
        self.summarizer = summarizer
        self.broadcast = broadcast
        self._sse_queues: set[asyncio.Queue[dict[str, Any]]] = set()
        self._prev_states: dict[str, tuple[str, str]] = {}
        self._last_sig: tuple[int, int] = (0, 0)

    def subscribe(self) -> asyncio.Queue[dict[str, Any]]:
        """Create an SSE event queue receiving session_delta dicts."""
        q: asyncio.Queue[dict[str, Any]] = asyncio.Queue(maxsize=64)
        self._sse_queues.add(q)
        return q

    def unsubscribe(self, q: asyncio.Queue[dict[str, Any]]) -> None:
        """Detach an SSE subscriber queue."""
        self._sse_queues.discard(q)

    def _compute_mtime_sig(self) -> tuple[int, int]:
        db_fp = self.cli_dir / "conversation_summaries.db"
        db_mtime = 0
        brain_max = 0
        try:
            if db_fp.is_file():
                db_mtime = db_fp.stat().st_mtime_ns
        except OSError:
            db_mtime = 0
        brain_dir = self.cli_dir / "brain"
        if brain_dir.is_dir():
            try:
                for entry in list(brain_dir.iterdir())[:60]:
                    tr = entry / ".system_generated" / "logs" / "transcript.jsonl"
                    if tr.is_file():
                        mt = tr.stat().st_mtime_ns
                        if mt > brain_max:
                            brain_max = mt
            except OSError:
                brain_max = 0
        return (db_mtime, brain_max)

    async def emit(self, event: dict[str, Any]) -> None:
        """Deliver a delta event to WS broadcast and all active SSE queues."""
        if self.broadcast is not None:
            try:
                await self.broadcast(event)
            except Exception as exc:
                logger.debug("WS session_delta broadcast skipped: %s", exc)
        dead: list[asyncio.Queue[dict[str, Any]]] = []
        for q in list(self._sse_queues):
            try:
                q.put_nowait(event)
            except asyncio.QueueFull:
                dead.append(q)
        for q in dead:
            self._sse_queues.discard(q)

    async def scan_once(self, *, force: bool = False) -> list[dict[str, Any]]:
        """Check mtimes and emit session_delta frames for changed sessions."""
        sig = self._compute_mtime_sig()
        if not force and sig == self._last_sig:
            return []
        self._last_sig = sig
        data = await asyncio.to_thread(
            list_sessions,
            cli_dir=self.cli_dir,
            include_triage=True,
            include_archived=True,
            limit=60,
        )
        emitted: list[dict[str, Any]] = []
        for item in data.get("sessions") or []:
            sid = str(item.get("session_id") or item.get("id") or "")
            if not sid:
                continue
            cur_state = str(item.get("triage_state") or "idle")
            cur_hash = str(item.get("summary_hash") or "")
            prev = self._prev_states.get(sid)
            if prev is None or prev != (cur_state, cur_hash):
                prev_state = prev[0] if prev else ""
                self._prev_states[sid] = (cur_state, cur_hash)
                if self.summarizer is not None and item.get("summary_1l"):
                    cached = self.summarizer.get_cached(sid, cur_hash)
                    if cached:
                        item["summary_1l"] = cached["summary_1l"]
                        item["summary_source"] = cached["summary_source"]
                ev = {"type": "session_delta", "session": item, "prev_state": prev_state}
                emitted.append(ev)
                await self.emit(ev)
        return emitted

    async def run(self, stop_event: asyncio.Event) -> None:
        """Background watch loop exiting cleanly on stop_event."""
        while not stop_event.is_set():
            try:
                await self.scan_once()
            except Exception as exc:
                logger.debug("SessionWatcher scan error: %s", exc)
            try:
                await asyncio.wait_for(stop_event.wait(), timeout=self.poll_interval_sec)
            except TimeoutError:
                continue
