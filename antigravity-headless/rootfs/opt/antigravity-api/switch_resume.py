"""Collect and concurrently resume interrupted top-level sessions across account switches."""

from __future__ import annotations

import asyncio
import logging
import shutil
import sqlite3
import subprocess
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from agy_watchdog import _LOCK as _WATCHDOG_LOCK
from agy_watchdog import _STATE as _WATCHDOG_STATE
from agy_watchdog import (
    _classify_transcript_tail,
    _extract_conv_id,
    get_active_session_ids,
)
from cli_history import parse_ts_epoch

logger = logging.getLogger("antigravity.switch_resume")

DEFAULT_RESUME_PROMPT = "Account switched automatically. Continue the interrupted task from the last checkpoint."

_SWITCH_LOCK: asyncio.Lock | None = None
_SWITCH_LOCK_LOOP: asyncio.AbstractEventLoop | None = None
_LAST_SWITCH_SUCCESS_TS: float = 0.0
_LAST_SWITCH_TO: str = ""


def _get_switch_lock() -> asyncio.Lock:
    """Return a switch lock bound to the active event loop."""
    global _SWITCH_LOCK, _SWITCH_LOCK_LOOP
    loop = asyncio.get_running_loop()
    if _SWITCH_LOCK is None or _SWITCH_LOCK_LOOP is not loop:
        _SWITCH_LOCK = asyncio.Lock()
        _SWITCH_LOCK_LOOP = loop
    return _SWITCH_LOCK


def reset_switch_cooldown_for_tests() -> None:
    """Reset module-level switch cooldown and lock state for unit tests."""
    global _SWITCH_LOCK, _SWITCH_LOCK_LOOP, _LAST_SWITCH_SUCCESS_TS, _LAST_SWITCH_TO
    _SWITCH_LOCK = None
    _SWITCH_LOCK_LOOP = None
    _LAST_SWITCH_SUCCESS_TS = 0.0
    _LAST_SWITCH_TO = ""


def _table_columns(conn: sqlite3.Connection, table: str) -> set[str]:
    try:
        return {str(r[1]) for r in conn.execute(f"PRAGMA table_info({table})").fetchall()}
    except sqlite3.Error:
        return set()


def _load_subagent_and_running_info(
    cli_data_dir: Path,
    *,
    now: float,
    recent_window_sec: float,
) -> tuple[set[str], list[tuple[float, str]]]:
    """Return (subagent_ids_lower, recent_running_candidates) from conversation_summaries.db."""
    db_path = cli_data_dir / "conversation_summaries.db"
    subagents: set[str] = set()
    running: list[tuple[float, str]] = []
    if not db_path.is_file():
        return subagents, running
    try:
        conn = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True, timeout=5.0)
        conn.row_factory = sqlite3.Row
    except sqlite3.Error as exc:
        logger.debug("Could not open conversation_summaries.db read-only: %s", exc)
        return subagents, running
    try:
        cols = _table_columns(conn, "conversation_summaries")
        if not cols or "conversation_id" not in cols:
            return subagents, running
        select_cols = ["conversation_id"]
        has_parent = "parent_conversation_id" in cols
        has_non_top = "non_top_level" in cols
        has_status = "status" in cols
        has_mtime = "last_modified_time" in cols
        if has_parent:
            select_cols.append("parent_conversation_id")
        if has_non_top:
            select_cols.append("non_top_level")
        if has_status:
            select_cols.append("status")
        if has_mtime:
            select_cols.append("last_modified_time")
        rows = conn.execute(f"SELECT {', '.join(select_cols)} FROM conversation_summaries").fetchall()
        for r in rows:
            cid = str(r["conversation_id"] or "").strip()
            if not cid:
                continue
            is_sub = False
            if has_parent and str(r["parent_conversation_id"] or "").strip():
                is_sub = True
            if has_non_top and bool(r["non_top_level"]):
                is_sub = True
            if is_sub:
                subagents.add(cid.lower())
                continue
            if has_status and "RUNNING" in str(r["status"] or "").upper():
                ts = parse_ts_epoch(r["last_modified_time"]) if has_mtime else None
                if ts is not None and (now - ts) <= recent_window_sec:
                    running.append((ts, cid))
    except sqlite3.Error as exc:
        logger.debug("Failed querying conversation_summaries for switch resume: %s", exc)
    finally:
        conn.close()
    return subagents, running


def collect_resumable_sessions_before_switch(
    cli_data_dir: Path,
    acp_client: Any = None,
    *,
    max_sessions: int = 5,
    recent_window_sec: float = 900.0,
) -> list[str]:
    """Capture top-level sessions active at switch time or recently interrupted within the window."""
    if max_sessions <= 0:
        return []
    now = time.time()
    candidates: dict[str, tuple[float, str]] = {}

    def _add(sid_raw: Any, ts: float) -> None:
        sid = str(sid_raw or "").strip()
        if not sid or len(sid) < 8:
            return
        key = sid.lower()
        prev = candidates.get(key)
        if prev is None or ts > prev[0]:
            candidates[key] = (ts, sid)

    for sid in get_active_session_ids(cli_data_dir):
        _add(sid, now + 10.0)
    acp_sid = getattr(acp_client, "active_session_id", None) if acp_client is not None else None
    if acp_sid:
        _add(acp_sid, now + 10.0)

    subagent_ids, recent_running = _load_subagent_and_running_info(
        cli_data_dir,
        now=now,
        recent_window_sec=recent_window_sec,
    )
    for ts, sid in recent_running:
        _add(sid, ts)

    if cli_data_dir.is_dir():
        try:
            transcripts = sorted(
                cli_data_dir.rglob("transcript*.jsonl"),
                key=lambda p: p.stat().st_mtime,
                reverse=True,
            )[:25]
            for fp in transcripts:
                try:
                    mtime = fp.stat().st_mtime
                except OSError:
                    continue
                if (now - mtime) > recent_window_sec:
                    continue
                if _classify_transcript_tail(fp) is None:
                    continue
                _add(_extract_conv_id(fp), mtime)
        except OSError as exc:
            logger.debug("Transcript scan before switch failed: %s", exc)

    filtered = [(ts, sid) for key, (ts, sid) in candidates.items() if key not in subagent_ids]
    filtered.sort(key=lambda item: item[0], reverse=True)
    return [sid for _, sid in filtered[:max_sessions]]


def _spawn_resume_process(agy_bin: str, sid: str, prompt: str) -> bool:
    try:
        subprocess.Popen(
            [agy_bin, "--resume", sid, "-p", prompt],
            start_new_session=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            stdin=subprocess.DEVNULL,
        )
        return True
    except (OSError, subprocess.SubprocessError) as exc:
        logger.warning("Failed spawning resume for session %s: %s", sid, exc)
        return False


async def resume_sessions_after_switch(
    session_ids: list[str],
    acp_client: Any = None,
    *,
    cli_data_dir: Path,
    prompt: str = DEFAULT_RESUME_PROMPT,
) -> list[str]:
    """Resume captured sessions independently without clobbering active or sibling resumes."""
    del acp_client  # Independent processes avoid single-session ACP contention.
    if not session_ids:
        return []
    agy_bin = shutil.which("agy") or shutil.which("agy-bin")
    if not agy_bin:
        logger.warning("Cannot auto-resume after account switch: agy binary not found")
        return []
    active_lower = {s.lower() for s in get_active_session_ids(cli_data_dir)}
    resumed: list[str] = []
    seen: set[str] = set()
    for raw_sid in session_ids:
        sid = str(raw_sid or "").strip()
        if not sid or sid.lower() in seen or sid.lower() in active_lower:
            continue
        seen.add(sid.lower())
        ok = await asyncio.to_thread(_spawn_resume_process, agy_bin, sid, prompt)
        if ok:
            resumed.append(sid)
    if resumed:
        now_iso = datetime.now(tz=UTC).isoformat()
        with _WATCHDOG_LOCK:
            _WATCHDOG_STATE["last_resumed_task_id"] = resumed[0]
            _WATCHDOG_STATE["last_resumed_at"] = now_iso
            _WATCHDOG_STATE["last_resume_trigger"] = "account_switch"
        logger.info("Auto-resumed %d session(s) after account switch: %s", len(resumed), resumed)
    return resumed


async def execute_switch_with_resume(
    *,
    from_email: str | None,
    target_email: str,
    reason: str,
    acp_client: Any,
    cli_data_dir: Path,
    switch_fn: Any,
    restart_rc_fn: Any,
    record_switch_fn: Any,
    auto_resume: bool = True,
    cooldown_seconds: float = 30.0,
    force: bool = False,
) -> tuple[dict[str, Any], dict[str, Any], list[str]]:
    """Run account switch, restart ACP & remote-control, resume interrupted top-level chats, and log event."""
    global _LAST_SWITCH_SUCCESS_TS, _LAST_SWITCH_TO
    from account_events import record_account_event

    async with _get_switch_lock():
        now = time.monotonic()
        if not force and _LAST_SWITCH_SUCCESS_TS > 0.0 and (now - _LAST_SWITCH_SUCCESS_TS) < cooldown_seconds:
            logger.info(
                "Skipping switch to %s (%s): cooldown active (%.1fs elapsed, last=%s)",
                target_email,
                reason,
                now - _LAST_SWITCH_SUCCESS_TS,
                _LAST_SWITCH_TO,
            )
            return (
                {
                    "ok": True,
                    "skipped": "switch_cooldown",
                    "account": _LAST_SWITCH_TO,
                    "resumed_chats_count": 0,
                    "resumed_session_ids": [],
                },
                {},
                [],
            )

        candidates: list[str] = []
        if auto_resume:
            candidates = await asyncio.to_thread(collect_resumable_sessions_before_switch, cli_data_dir, acp_client)
        res = await asyncio.to_thread(switch_fn, target_email)
        if not res.get("ok"):
            return res, {}, []
        _LAST_SWITCH_SUCCESS_TS = time.monotonic()
        _LAST_SWITCH_TO = target_email
        if getattr(acp_client, "connected", False):
            await acp_client.restart()
        rc = await asyncio.to_thread(restart_rc_fn, target_email)
        resumed_ids: list[str] = []
        if auto_resume and candidates:
            resumed_ids = await resume_sessions_after_switch(candidates, acp_client, cli_data_dir=cli_data_dir)
        record_switch_fn(from_email, target_email, reason, "switched", resumed_chats_count=len(resumed_ids))
        await asyncio.to_thread(
            record_account_event,
            "account_switch",
            from_email=str(from_email or ""),
            to_email=target_email,
            reason=reason,
            source="local",
            resumed_chats_count=len(resumed_ids),
        )
        return res, rc, resumed_ids
