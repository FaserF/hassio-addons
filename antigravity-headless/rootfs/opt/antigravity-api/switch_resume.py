"""Collect and concurrently resume interrupted top-level sessions across account switches."""

from __future__ import annotations

import asyncio
import inspect
import logging
import os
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
    list_running_resume_session_ids,
)
from cli_history import parse_ts_epoch
from switch_compact import build_smart_compact_prompt, should_compact_before_resume
from switch_resume_spawn import (
    build_resume_prompt,
    resolve_workspace_cwd,
    resume_log_dir,
    spawn_and_verify_resume,
    spawn_resume_with_compact_fallback,
    wait_post_switch_ready,
)

logger = logging.getLogger("antigravity.switch_resume")

DEFAULT_RESUME_PROMPT = "Account switched. Continue from the last checkpoint."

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


_RESUMABLE_STATUS_TOKENS = ("RUNNING", "ERROR", "FAILED", "INTERRUPTED", "ABORTED")


def _is_resumable_status(raw_status: Any) -> bool:
    st = str(raw_status or "").upper()
    return any(tok in st for tok in _RESUMABLE_STATUS_TOKENS)


def _load_subagent_and_running_info(
    cli_data_dir: Path,
    *,
    now: float,
    recent_window_sec: float,
) -> tuple[set[str], list[tuple[float, str]], dict[str, dict[str, str | None]]]:
    """Return (subagent_ids_lower, recent_running_candidates, session_meta) from conversation_summaries.db."""
    db_path = cli_data_dir / "conversation_summaries.db"
    subagents: set[str] = set()
    running: list[tuple[float, str]] = []
    meta: dict[str, dict[str, str | None]] = {}
    if not db_path.is_file():
        return subagents, running, meta
    try:
        conn = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True, timeout=5.0)
        conn.row_factory = sqlite3.Row
    except sqlite3.Error as exc:
        logger.debug("Could not open conversation_summaries.db read-only: %s", exc)
        return subagents, running, meta
    try:
        cols = _table_columns(conn, "conversation_summaries")
        if not cols or "conversation_id" not in cols:
            return subagents, running, meta
        select_cols = ["conversation_id"]
        has_parent = "parent_conversation_id" in cols
        has_non_top = "non_top_level" in cols
        has_status = "status" in cols
        has_mtime = "last_modified_time" in cols
        has_ws = "workspace_uris" in cols
        has_title = "title" in cols
        for flag, col in (
            (has_parent, "parent_conversation_id"),
            (has_non_top, "non_top_level"),
            (has_status, "status"),
            (has_mtime, "last_modified_time"),
            (has_ws, "workspace_uris"),
            (has_title, "title"),
        ):
            if flag:
                select_cols.append(col)
        rows = conn.execute(f"SELECT {', '.join(select_cols)} FROM conversation_summaries").fetchall()
        for r in rows:
            cid = str(r["conversation_id"] or "").strip()
            if not cid:
                continue
            is_sub = (has_parent and bool(str(r["parent_conversation_id"] or "").strip())) or (
                has_non_top and bool(r["non_top_level"])
            )
            if is_sub:
                subagents.add(cid.lower())
                continue
            cwd = resolve_workspace_cwd(r["workspace_uris"]) if has_ws else None
            title = str(r["title"] or "").strip()[:80] if has_title else ""
            if cwd or title:
                meta[cid.lower()] = {"cwd": cwd, "hint": title or None}
            if has_status and _is_resumable_status(r["status"]):
                ts = parse_ts_epoch(r["last_modified_time"]) if has_mtime else None
                if ts is not None and (now - ts) <= recent_window_sec:
                    running.append((ts, cid))
    except sqlite3.Error as exc:
        logger.debug("Failed querying conversation_summaries for switch resume: %s", exc)
    finally:
        conn.close()
    return subagents, running, meta


def collect_resumable_session_specs_before_switch(
    cli_data_dir: Path,
    acp_client: Any = None,
    *,
    max_sessions: int = 10,
    recent_window_sec: float = 1800.0,
) -> list[dict[str, Any]]:
    """Capture top-level unfinished sessions with cwd and compact hint before switch."""
    if max_sessions <= 0:
        return []
    now = time.time()
    candidates: dict[str, tuple[float, str, str]] = {}

    def _add(sid_raw: Any, ts: float, reason: str) -> None:
        sid = str(sid_raw or "").strip()
        if not sid or len(sid) < 8:
            return
        key = sid.lower()
        prev = candidates.get(key)
        if prev is None or ts > prev[0]:
            candidates[key] = (ts, sid, reason)

    for sid in get_active_session_ids(cli_data_dir):
        _add(sid, now + 10.0, "active")
    acp_sid = getattr(acp_client, "active_session_id", None) if acp_client is not None else None
    if acp_sid:
        _add(acp_sid, now + 10.0, "acp_active")

    subagent_ids, recent_running, session_meta = _load_subagent_and_running_info(
        cli_data_dir, now=now, recent_window_sec=recent_window_sec
    )
    for ts, sid in recent_running:
        _add(sid, ts, "running")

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
                tail_reason = _classify_transcript_tail(fp)
                if tail_reason is None:
                    continue
                _add(_extract_conv_id(fp), mtime, tail_reason)
        except OSError as exc:
            logger.debug("Transcript scan before switch failed: %s", exc)

    filtered = [(ts, sid, rsn) for key, (ts, sid, rsn) in candidates.items() if key not in subagent_ids]
    filtered.sort(key=lambda item: item[0], reverse=True)
    return [
        {
            "session_id": sid,
            "cwd": (session_meta.get(sid.lower()) or {}).get("cwd"),
            "reason": rsn,
            "checkpoint_hint": (session_meta.get(sid.lower()) or {}).get("hint"),
        }
        for _, sid, rsn in filtered[:max_sessions]
    ]


def collect_resumable_sessions_before_switch(
    cli_data_dir: Path,
    acp_client: Any = None,
    *,
    max_sessions: int = 10,
    recent_window_sec: float = 1800.0,
) -> list[str]:
    """Capture top-level session IDs active at switch time or recently interrupted."""
    specs = collect_resumable_session_specs_before_switch(
        cli_data_dir, acp_client, max_sessions=max_sessions, recent_window_sec=recent_window_sec
    )
    return [str(s["session_id"]) for s in specs]


def _auto_resume_compact_enabled(explicit: bool | None = None) -> bool:
    if explicit is not None:
        return bool(explicit)
    return os.environ.get("AGY_AUTO_RESUME_COMPACT", "true").strip().lower() not in {"0", "false", "no", "off"}


def _spawn_resume_process(agy_bin: str, sid: str, prompt: str, *, cwd: str | None = None) -> bool:
    ok, _ = spawn_and_verify_resume(
        agy_bin,
        sid,
        prompt,
        cwd=cwd,
        log_dir=None,
        verify_wait_sec=0.0,
        retries=0,
        popen_fn=subprocess.Popen,
    )
    return ok


async def resume_sessions_detailed(
    sessions: list[str] | list[dict[str, Any]],
    acp_client: Any = None,
    *,
    cli_data_dir: Path,
    prompt: str = DEFAULT_RESUME_PROMPT,
    verify_wait_sec: float = 3.0,
    retries: int = 1,
    auto_resume_compact: bool | None = None,
    compact_threshold_kb: int = 150,
    pre_switch_sids: set[str] | list[str] | None = None,
    lock_wait_sec: float = 5.0,
) -> tuple[list[str], list[dict[str, Any]], list[str], bool]:
    """Resume captured sessions with optional smart /compact; return (resumed, failed, compacted, compact_fallback)."""
    del acp_client  # Independent processes avoid single-session ACP contention.
    if not sessions:
        return [], [], [], False
    agy_bin = shutil.which("agy") or shutil.which("agy-bin")
    if not agy_bin:
        logger.warning("Cannot auto-resume after account switch: agy binary not found")
        failed = [
            {"session_id": sid, "reason": "agy_binary_not_found", "exit_code": None, "log_tail": ""}
            for s in sessions
            if (sid := str(s.get("session_id") if isinstance(s, dict) else s).strip())
        ]
        return [], failed, [], False
    pre_lower = {str(s).strip().lower() for s in (pre_switch_sids or ()) if str(s).strip()}
    skip_lower = {s.lower() for s in get_active_session_ids(cli_data_dir)} | {
        s.lower() for s in list_running_resume_session_ids()
    }
    compact_enabled = _auto_resume_compact_enabled(auto_resume_compact)
    log_dir = resume_log_dir(cli_data_dir)
    resumed: list[str] = []
    failed_list: list[dict[str, Any]] = []
    compacted_ids: list[str] = []
    any_compact_fallback = False
    seen: set[str] = set()
    for raw in sessions:
        if isinstance(raw, dict):
            sid, cwd, hint = str(raw.get("session_id") or "").strip(), raw.get("cwd"), raw.get("checkpoint_hint")
        else:
            sid, cwd, hint = str(raw or "").strip(), None, None
        if not sid or sid.lower() in seen:
            continue
        if sid.lower() in skip_lower and sid.lower() in pre_lower and lock_wait_sec > 0:
            deadline = time.monotonic() + lock_wait_sec
            while time.monotonic() < deadline:
                cur_skip = {s.lower() for s in get_active_session_ids(cli_data_dir)} | {
                    s.lower() for s in list_running_resume_session_ids()
                }
                if sid.lower() not in cur_skip:
                    skip_lower.discard(sid.lower())
                    break
                await asyncio.sleep(0.25)
        if sid.lower() in skip_lower:
            logger.info("Skipping auto-resume for %s: still active/locked", sid)
            continue
        seen.add(sid.lower())
        plain_prompt = build_resume_prompt(prompt, hint)
        compact_prompt: str | None = None
        if compact_enabled:
            need_compact, active_bytes, ctx_pct = should_compact_before_resume(
                cli_data_dir, sid, enabled=True, threshold_kb=compact_threshold_kb
            )
            if need_compact:
                logger.info(
                    "Auto-resume smart /compact triggered for %s (active=%dB, est=%.1f%%)",
                    sid,
                    active_bytes,
                    ctx_pct,
                )
                compact_prompt = build_smart_compact_prompt(cli_data_dir, sid, prompt, hint=hint)
        ok, err, meta = await asyncio.to_thread(
            spawn_resume_with_compact_fallback,
            agy_bin,
            sid,
            plain_prompt,
            compact_prompt=compact_prompt,
            cwd=cwd,
            log_dir=log_dir,
            verify_wait_sec=verify_wait_sec,
            retries=retries,
            popen_fn=subprocess.Popen,
        )
        if meta.get("compact_fallback"):
            any_compact_fallback = True
        if ok:
            resumed.append(sid)
            if meta.get("compacted"):
                compacted_ids.append(sid)
        elif err:
            failed_list.append(err)
    if resumed:
        now_iso = datetime.now(tz=UTC).isoformat()
        with _WATCHDOG_LOCK:
            _WATCHDOG_STATE["last_resumed_task_id"] = resumed[0]
            _WATCHDOG_STATE["last_resumed_at"] = now_iso
            _WATCHDOG_STATE["last_resume_trigger"] = "account_switch"
        logger.info("Auto-resumed %d session(s) after account switch: %s", len(resumed), resumed)
    if failed_list:
        logger.warning("Failed to auto-resume %d session(s) after account switch: %s", len(failed_list), failed_list)
    return resumed, failed_list, compacted_ids, any_compact_fallback


async def resume_sessions_with_report(
    sessions: list[str] | list[dict[str, Any]],
    acp_client: Any = None,
    *,
    cli_data_dir: Path,
    prompt: str = DEFAULT_RESUME_PROMPT,
    verify_wait_sec: float = 2.0,
    retries: int = 1,
    auto_resume_compact: bool | None = None,
    compact_threshold_kb: int = 150,
) -> tuple[list[str], list[dict[str, Any]]]:
    """Resume captured sessions with cwd/logs/verification; return (resumed_ids, failed_sessions)."""
    resumed, failed_list, _, _ = await resume_sessions_detailed(
        sessions,
        acp_client,
        cli_data_dir=cli_data_dir,
        prompt=prompt,
        verify_wait_sec=verify_wait_sec,
        retries=retries,
        auto_resume_compact=auto_resume_compact,
        compact_threshold_kb=compact_threshold_kb,
    )
    return resumed, failed_list


async def resume_sessions_after_switch(
    session_ids: list[str] | list[dict[str, Any]],
    acp_client: Any = None,
    *,
    cli_data_dir: Path,
    prompt: str = DEFAULT_RESUME_PROMPT,
) -> list[str]:
    """Resume captured sessions independently without clobbering active or sibling resumes."""
    resumed, _ = await resume_sessions_with_report(session_ids, acp_client, cli_data_dir=cli_data_dir, prompt=prompt)
    return resumed


def _call_switch_fn(switch_fn: Any, target_email: str) -> dict[str, Any]:
    """Call switch_fn with emit_event=False when supported to prevent duplicate events."""
    try:
        if "emit_event" in inspect.signature(switch_fn).parameters:
            return switch_fn(target_email, emit_event=False)
    except (TypeError, ValueError) as exc:
        logger.debug("Signature inspection failed for switch_fn: %s", exc)
    return switch_fn(target_email)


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
    auto_resume_compact: bool | None = None,
    compact_threshold_kb: int = 150,
    cooldown_seconds: float = 30.0,
    force: bool = False,
) -> tuple[dict[str, Any], dict[str, Any], list[str]]:
    """Run account switch, restart ACP & remote-control, resume interrupted top-level chats, and log event."""
    global _LAST_SWITCH_SUCCESS_TS, _LAST_SWITCH_TO
    from account_events import record_account_event

    async with _get_switch_lock():
        now = time.monotonic()
        if not force and _LAST_SWITCH_SUCCESS_TS > 0.0 and (now - _LAST_SWITCH_SUCCESS_TS) < cooldown_seconds:
            return (
                {
                    "ok": True,
                    "skipped": "switch_cooldown",
                    "account": _LAST_SWITCH_TO,
                    "resumed_chats_count": 0,
                    "resumed_session_ids": [],
                    "compacted_session_ids": [],
                    "compact_fallback": False,
                    "failed_session_ids": [],
                    "failed_sessions": [],
                },
                {},
                [],
            )

        candidates: list[dict[str, Any]] = []
        if auto_resume:
            candidates = await asyncio.to_thread(
                collect_resumable_session_specs_before_switch, cli_data_dir, acp_client
            )
            logger.info(
                "Pre-switch resume capture (%s -> %s): %d candidate(s) %s",
                from_email,
                target_email,
                len(candidates),
                [c.get("session_id") for c in candidates],
            )
        pre_switch_sids = {str(c.get("session_id") or "").strip().lower() for c in candidates if c.get("session_id")}
        res = await asyncio.to_thread(_call_switch_fn, switch_fn, target_email)
        if not res.get("ok"):
            return res, {}, []
        _LAST_SWITCH_SUCCESS_TS = time.monotonic()
        _LAST_SWITCH_TO = target_email
        had_acp = bool(getattr(acp_client, "connected", False))
        if had_acp:
            await acp_client.restart()
        rc = await asyncio.to_thread(restart_rc_fn, target_email)
        resumed_ids: list[str] = []
        failed_sessions: list[dict[str, Any]] = []
        compacted_ids: list[str] = []
        compact_fallback = False
        if auto_resume and candidates:
            await wait_post_switch_ready(target_email, acp_client, had_acp_connected=had_acp)
            resumed_ids, failed_sessions, compacted_ids, compact_fallback = await resume_sessions_detailed(
                candidates,
                acp_client,
                cli_data_dir=cli_data_dir,
                auto_resume_compact=auto_resume_compact,
                compact_threshold_kb=compact_threshold_kb,
                pre_switch_sids=pre_switch_sids,
            )
        failed_ids = [str(f.get("session_id") or "") for f in failed_sessions if f.get("session_id")]
        resume_err = str(failed_sessions[0].get("reason") or "")[:160] if failed_sessions else None
        res["resumed_session_ids"] = resumed_ids
        res["compacted_session_ids"] = compacted_ids
        res["compact_fallback"] = compact_fallback
        res["failed_session_ids"] = failed_ids
        res["failed_sessions"] = failed_sessions
        record_switch_fn(from_email, target_email, reason, "switched", resumed_chats_count=len(resumed_ids))
        await asyncio.to_thread(
            record_account_event,
            "account_switch",
            from_email=str(from_email or ""),
            to_email=target_email,
            reason=reason,
            source="local",
            resumed_chats_count=len(resumed_ids),
            resumed_session_ids=resumed_ids,
            compacted_session_ids=compacted_ids,
            failed_session_ids=failed_ids,
            resume_error=resume_err,
        )
        return res, rc, resumed_ids
