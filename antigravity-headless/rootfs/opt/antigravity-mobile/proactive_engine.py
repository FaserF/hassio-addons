"""Proactive routine scheduler, zero-token heartbeat pre-checks, event collapser, and failure diagnostics."""

from __future__ import annotations

import asyncio
import logging
import subprocess
import time
import urllib.error
import urllib.request
from collections.abc import Awaitable, Callable
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from runtime_store import RuntimeStore

logger = logging.getLogger("antigravity.proactive")

ThreadRunner = Callable[[str, str, str | None], Awaitable[str]]


def classify_failure(error_text: str) -> tuple[str, str, str]:
    """Classify an ACP/CLI error into (category, summary, remedy)."""
    low = (error_text or "").lower()
    if any(tok in low for tok in ("429", "rate limit", "quota", "exhausted", "resource_exhausted")):
        return (
            "quota_exhausted",
            "Model quota or rate limit reached.",
            "Switch to another healthy account or wait for the 5h/weekly reset window.",
        )
    if any(tok in low for tok in ("401", "403", "unauthorized", "unauthenticated", "token expired", "reauth")):
        return (
            "auth_expired",
            "Google OAuth session expired or requires verification.",
            "Re-authenticate via the Antigravity Web Terminal or paste fresh OAuth JSON.",
        )
    if any(tok in low for tok in ("timeout", "timed out", "deadline")):
        return (
            "timeout",
            "Agent execution timed out waiting for response.",
            "Retry or split the task into a smaller scoped background thread.",
        )
    if any(tok in low for tok in ("connection", "unreachable", "dns", "econnrefused", "network")):
        return (
            "network_error",
            "Network or upstream endpoint unreachable.",
            "Check internet/Tailscale connectivity and retry.",
        )
    return (
        "cli_error",
        (error_text or "Unexpected agent execution error.")[:240],
        "Inspect add-on logs or retry the thread with a narrower prompt.",
    )


class EventCollapser:
    """Collapses rapid streaming/tool events into concise per-thread progress summaries."""

    def __init__(self, debounce_seconds: float = 2.0) -> None:
        self.debounce_seconds = max(0.0, float(debounce_seconds))
        self._last_flush: dict[str, float] = {}
        self._buffers: dict[str, list[str]] = {}

    def push(self, thread_id: str, snippet: str, *, force: bool = False, now: float | None = None) -> str | None:
        clean = " ".join((snippet or "").split())
        if clean:
            buf = self._buffers.setdefault(thread_id, [])
            if not buf or buf[-1] != clean:
                buf.append(clean[:180])
                if len(buf) > 5:
                    del buf[0]
        cur = time.time() if now is None else now
        last = self._last_flush.get(thread_id, 0.0)
        if not force and (cur - last) < self.debounce_seconds:
            return None
        self._last_flush[thread_id] = cur
        items = self._buffers.get(thread_id) or []
        return " | ".join(items[-3:])[:400]


def compute_next_run_ts(schedule_type: str, schedule_expr: str, now: float | None = None) -> tuple[float, bool]:
    """Compute (next_run_ts, still_enabled) for interval, once, or cron-like expressions."""
    cur = time.time() if now is None else now
    stype = (schedule_type or "interval").strip().lower()
    expr = (schedule_expr or "3600").strip()
    if stype == "once":
        return (cur, False)
    if stype == "cron":
        # Support */N * * * * minute intervals or numeric seconds fallback
        parts = expr.split()
        if len(parts) == 5 and parts[0].startswith("*/") and parts[0][2:].isdigit():
            return (cur + max(60, int(parts[0][2:]) * 60), True)
        return (cur + 3600.0, True)
    try:
        seconds = max(60.0, float(expr))
    except ValueError:
        seconds = 3600.0
    return (cur + seconds, True)


class ProactiveEngine:
    """Runs zero-token heartbeat pre-checks and dispatches scoped background threads."""

    def __init__(
        self,
        store: RuntimeStore,
        runner: ThreadRunner | None = None,
        tick_seconds: float = 60.0,
        scrum_tick_cb: Callable[[], Awaitable[None]] | None = None,
    ) -> None:
        self.store = store
        self.runner = runner
        self.tick_seconds = max(5.0, float(tick_seconds))
        self.scrum_tick_cb = scrum_tick_cb
        self.collapser = EventCollapser()
        self._task: asyncio.Task[None] | None = None
        self._stop_event = asyncio.Event()
        self._precheck_state: dict[str, str] = {}
        self.last_task_summary: str | None = None
        self.last_routine_triggered_at: str | None = None
        self._last_cleanup_ts: float = 0.0
        self.last_cleanup_pruned: dict[str, int] = {}

    def start(self) -> None:
        if self._task is None or self._task.done():
            self._stop_event.clear()
            self._task = asyncio.create_task(self._loop())

    async def stop(self) -> None:
        self._stop_event.set()
        if self._task and not self._task.done():
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass

    async def _loop(self) -> None:
        while not self._stop_event.is_set():
            try:
                await self.run_due_routines()
                if self.scrum_tick_cb is not None:
                    await self.scrum_tick_cb()
                if (time.time() - self._last_cleanup_ts) >= 3600.0:
                    self.last_cleanup_pruned = self.store.cleanup()
                    self._last_cleanup_ts = time.time()
            except Exception as err:  # noqa: BLE001
                logger.warning("Proactive heartbeat tick failed: %s", err)
            try:
                await asyncio.wait_for(self._stop_event.wait(), timeout=self.tick_seconds)
            except TimeoutError:
                continue

    def evaluate_precheck(self, routine: dict[str, Any]) -> bool:
        """Zero-token pre-check: returns True only if the agent needs to wake up."""
        ptype = str(routine.get("precheck_type") or "always").strip().lower()
        target = str(routine.get("precheck_target") or "").strip()
        rid = str(routine.get("routine_id") or "")
        if ptype == "always" or not target:
            return True
        if ptype == "file_changed":
            p = Path(target)
            sig = f"{p.stat().st_mtime_ns}:{p.stat().st_size}" if p.exists() else "missing"
            prev = self._precheck_state.get(rid)
            self._precheck_state[rid] = sig
            return prev is not None and prev != sig
        if ptype == "git_dirty":
            try:
                res = subprocess.run(
                    ["git", "-C", target, "status", "--porcelain"],
                    capture_output=True,
                    text=True,
                    timeout=5,
                    check=False,
                )
                return bool(res.stdout.strip())
            except Exception:
                return False
        if ptype == "http_unhealthy":
            try:
                with urllib.request.urlopen(target, timeout=5) as resp:
                    return int(resp.status) >= 400
            except (urllib.error.URLError, TimeoutError, ValueError):
                return True
        return True

    async def dispatch_thread(self, title: str, prompt: str, parent_session_id: str | None = None) -> dict[str, Any]:
        thread = self.store.create_thread(title=title, prompt=prompt, parent_session_id=parent_session_id)
        tid = str(thread["thread_id"])
        asyncio.create_task(self._execute_thread(tid, prompt, parent_session_id))
        return thread

    async def _execute_thread(self, thread_id: str, prompt: str, parent_session_id: str | None) -> None:
        self.store.update_thread(thread_id, status="running", progress_summary="Started")
        if self.runner is None:
            self.store.update_thread(thread_id, status="completed", progress_summary="Queued (no runner)")
            return
        try:
            summary = await self.runner(thread_id, prompt, parent_session_id)
            collapsed = self.collapser.push(thread_id, summary or "Completed", force=True) or "Completed"
            self.store.update_thread(thread_id, status="completed", progress_summary=collapsed)
            self.last_task_summary = f"{thread_id}: {collapsed}"
        except Exception as err:  # noqa: BLE001
            cat, summ, remedy = classify_failure(str(err))
            self.store.update_thread(thread_id, status="failed", progress_summary=summ)
            self.store.record_diagnosis(cat, summ, remedy, thread_id=thread_id)
            self.last_task_summary = f"{thread_id}: failed ({cat})"

    async def run_due_routines(self, now: float | None = None) -> int:
        cur = time.time() if now is None else now
        triggered = 0
        for rtn in self.store.list_routines(enabled_only=True):
            if float(rtn.get("next_run_ts") or 0) > cur:
                continue
            rid = str(rtn["routine_id"])
            next_ts, still_enabled = compute_next_run_ts(
                str(rtn.get("schedule_type") or "interval"),
                str(rtn.get("schedule_expr") or "3600"),
                now=cur,
            )
            if not self.evaluate_precheck(rtn):
                self.store.mark_routine_run(
                    rid, last_status="skipped_precheck", next_run_ts=next_ts, enabled=still_enabled, now=cur
                )
                continue
            await self.dispatch_thread(title=f"Routine: {rtn['name']}", prompt=str(rtn["prompt"]))
            self.store.mark_routine_run(
                rid, last_status="triggered", next_run_ts=next_ts, enabled=still_enabled, now=cur
            )
            self.last_routine_triggered_at = datetime.now(UTC).isoformat()
            triggered += 1
        return triggered

    def status_snapshot(self) -> dict[str, Any]:
        diag = self.store.latest_diagnosis()
        return {
            "active_threads_count": self.store.active_threads_count(),
            "scheduled_routines_count": self.store.scheduled_routines_count(),
            "last_diagnosis": diag,
            "last_task_summary": self.last_task_summary,
            "last_routine_triggered_at": self.last_routine_triggered_at,
        }
