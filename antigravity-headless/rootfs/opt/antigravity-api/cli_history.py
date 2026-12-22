"""Read-only Antigravity CLI conversation DB, FTS search, history, and usage stats."""

from __future__ import annotations

import json
import logging
import os
import sqlite3
import time
from collections import Counter, defaultdict
from datetime import UTC, date, datetime, timedelta
from pathlib import Path
from typing import Any

from config import CLI_DATA_DIR

logger = logging.getLogger("antigravity.cli_history")

_STATS_CACHE_TTL_SEC = int(os.environ.get("AGY_CLI_STATS_TTL", "120"))
_stats_cache_ts = 0.0
_stats_cache_val: dict[str, Any] | None = None


def _db_path(cli_dir: Path | None = None) -> Path:
    base = cli_dir or CLI_DATA_DIR
    return base / "conversation_summaries.db"


def _brain_dir(cli_dir: Path | None = None) -> Path:
    base = cli_dir or CLI_DATA_DIR
    return base / "brain"


def _open_ro(path: Path) -> sqlite3.Connection | None:
    if not path.is_file():
        return None
    try:
        conn = sqlite3.connect(f"file:{path}?mode=ro", uri=True, timeout=5.0)
        conn.row_factory = sqlite3.Row
        return conn
    except sqlite3.Error as exc:
        logger.debug("Could not open SQLite DB %s read-only: %s", path, exc)
        return None


def _clean_project(project_id: str | None, workspace_uris: str | None) -> str:
    pid = (project_id or "").strip()
    if pid and pid not in ("default-cli-project", "default"):
        return pid
    raw_ws = (workspace_uris or "").strip()
    if raw_ws:
        first = ""
        if raw_ws.startswith("["):
            try:
                arr = json.loads(raw_ws)
                if isinstance(arr, list) and arr:
                    first = str(arr[0] or "").strip()
            except json.JSONDecodeError:
                first = raw_ws.strip("[]\"' ").split(",")[0].strip()
        else:
            first = raw_ws.split(",")[0].strip()
        first = first.strip("\"' ").replace("file://", "").rstrip("/")
        if first:
            name = Path(first).name.strip("\"' ")
            if name:
                return name
    return "CLI Project"


def _norm_ts(raw: Any) -> str | None:
    s = str(raw or "").strip()
    if not s or s.startswith("0001-01-01"):
        return None
    return s


def list_projects(
    *,
    cli_dir: Path | None = None,
    include_empty: bool = False,
) -> list[dict[str, Any]]:
    """Return discovered CLI projects with conversation and step counts."""
    conn = _open_ro(_db_path(cli_dir))
    if conn is None:
        return []
    try:
        rows = conn.execute(
            "SELECT project_id, workspace_uris, step_count, last_modified_time FROM conversation_summaries"
        ).fetchall()
    except sqlite3.Error as exc:
        logger.warning("Failed reading projects from conversation_summaries: %s", exc)
        return []
    finally:
        conn.close()

    buckets: dict[str, dict[str, Any]] = {}
    for r in rows:
        steps = int(r["step_count"] or 0)
        if not include_empty and steps <= 0:
            continue
        proj = _clean_project(r["project_id"], r["workspace_uris"])
        entry = buckets.setdefault(
            proj,
            {"name": proj, "conversations": 0, "total_steps": 0, "last_modified": None},
        )
        entry["conversations"] += 1
        entry["total_steps"] += steps
        ts = _norm_ts(r["last_modified_time"])
        if ts and (entry["last_modified"] is None or ts > entry["last_modified"]):
            entry["last_modified"] = ts
    return sorted(
        buckets.values(),
        key=lambda x: (x["last_modified"] or "", x["conversations"]),
        reverse=True,
    )


def _fts_matching_ids(conn: sqlite3.Connection, query: str) -> set[str] | None:
    q = query.strip()
    if not q:
        return None
    safe_q = q.replace('"', '""')
    try:
        rows = conn.execute(
            "SELECT DISTINCT conversation_id FROM conversations_fts WHERE conversations_fts MATCH ?",
            (f'"{safe_q}"*',),
        ).fetchall()
        return {str(r[0]) for r in rows if r[0]}
    except sqlite3.Error:
        try:
            like = f"%{q}%"
            rows = conn.execute(
                "SELECT conversation_id FROM conversation_summaries "
                "WHERE title LIKE ? OR preview LIKE ? OR project_id LIKE ? OR workspace_uris LIKE ?",
                (like, like, like, like),
            ).fetchall()
            return {str(r[0]) for r in rows if r[0]}
        except sqlite3.Error:
            return set()


def list_sessions(
    *,
    cli_dir: Path | None = None,
    query: str = "",
    project: str = "",
    include_empty: bool = False,
    limit: int = 120,
    offset: int = 0,
    live_sessions: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Return merged list of live ACP + archived CLI conversations with FTS search."""
    live_map: dict[str, dict[str, Any]] = {}
    for ls in live_sessions or []:
        sid = str(ls.get("id") or ls.get("sessionId") or "").strip()
        if sid:
            live_map[sid] = ls

    items: dict[str, dict[str, Any]] = {}
    brain = _brain_dir(cli_dir)
    conn = _open_ro(_db_path(cli_dir))
    total_db = 0
    empty_count = 0

    if conn is not None:
        try:
            matched_ids = _fts_matching_ids(conn, query)
            rows = conn.execute(
                "SELECT conversation_id, title, preview, step_count, last_modified_time, "
                "workspace_uris, status, project_id, agent_name "
                "FROM conversation_summaries "
                "ORDER BY last_modified_time DESC"
            ).fetchall()
            total_db = len(rows)
            for r in rows:
                cid = str(r["conversation_id"] or "").strip()
                if not cid:
                    continue
                steps = int(r["step_count"] or 0)
                if steps <= 0:
                    empty_count += 1
                    if not include_empty and cid not in live_map:
                        continue
                if matched_ids is not None and cid not in matched_ids:
                    continue
                proj = _clean_project(r["project_id"], r["workspace_uris"])
                if project and proj.lower() != project.strip().lower():
                    continue
                live = live_map.pop(cid, None)
                has_transcript = (brain / cid / ".system_generated" / "logs" / "transcript.jsonl").is_file()
                title = (
                    (live or {}).get("title")
                    or str(r["title"] or "").strip()
                    or str(r["preview"] or "").strip()[:60]
                    or f"Chat {cid[:8]}"
                )
                items[cid] = {
                    "id": cid,
                    "title": title,
                    "subtitle": str(r["preview"] or "").strip()[:120] or proj,
                    "project": proj,
                    "group": proj,
                    "step_count": steps,
                    "updated_at": (live or {}).get("updatedAt") or _norm_ts(r["last_modified_time"]),
                    "pinned": bool((live or {}).get("pinned", False)),
                    "status": str(r["status"] or ""),
                    "agent_name": str(r["agent_name"] or ""),
                    "source": "acp" if live else "cli",
                    "read_only": live is None,
                    "has_transcript": has_transcript,
                }
        except sqlite3.Error as exc:
            logger.warning("Failed listing CLI conversations: %s", exc)
        finally:
            conn.close()

    # Append any live ACP sessions not yet indexed in SQLite
    q_low = query.strip().lower()
    for cid, live in live_map.items():
        title = str(live.get("title") or live.get("name") or f"Chat {cid[:8]}").strip()
        proj = _clean_project(live.get("project"), live.get("cwd"))
        if project and proj.lower() != project.strip().lower():
            continue
        if q_low and q_low not in title.lower() and q_low not in proj.lower():
            continue
        items[cid] = {
            "id": cid,
            "title": title,
            "subtitle": str(live.get("summary") or live.get("cwd") or proj)[:120],
            "project": proj,
            "group": proj,
            "step_count": int(live.get("stepCount") or 0),
            "updated_at": _norm_ts(live.get("updatedAt") or live.get("lastModified")),
            "pinned": bool(live.get("pinned", False)),
            "source": "acp",
            "read_only": False,
            "has_transcript": (brain / cid / ".system_generated" / "logs" / "transcript.jsonl").is_file(),
        }

    ordered = sorted(
        items.values(),
        key=lambda x: (1 if x.get("pinned") else 0, x.get("updated_at") or ""),
        reverse=True,
    )
    total_filtered = len(ordered)
    sliced = ordered[max(0, offset) : max(0, offset) + max(1, min(limit, 500))]
    return {
        "sessions": sliced,
        "total": total_filtered,
        "total_db": total_db,
        "empty_count": empty_count,
        "include_empty": include_empty,
    }


def _parse_transcript_messages(fp: Path, limit: int = 200) -> list[dict[str, Any]]:
    messages: list[dict[str, Any]] = []
    try:
        with fp.open(encoding="utf-8", errors="replace") as fh:
            for idx, raw_line in enumerate(fh):
                line = raw_line.strip()
                if not line:
                    continue
                try:
                    ev = json.loads(line)
                except json.JSONDecodeError:
                    continue
                if not isinstance(ev, dict):
                    continue
                role_raw = str(ev.get("role") or ev.get("type") or "").lower()
                text = str(ev.get("text") or ev.get("content") or ev.get("message") or "").strip()
                if isinstance(ev.get("content"), list):
                    parts = [str(p.get("text") or "") for p in ev["content"] if isinstance(p, dict) and p.get("text")]
                    text = "\n".join(parts).strip()
                if not text:
                    continue
                role = "user" if "user" in role_raw or role_raw == "human" else "assistant"
                if "system" in role_raw:
                    role = "system"
                ts = _norm_ts(ev.get("created_at") or ev.get("timestamp") or ev.get("ts"))
                msg: dict[str, Any] = {
                    "id": str(ev.get("id") or f"t-{idx}"),
                    "role": role,
                    "author": "You" if role == "user" else "Antigravity" if role == "assistant" else "System",
                    "text": text[:16000],
                    "timestamp": ts[11:16] if ts and len(ts) >= 16 else ts,
                    "status": "sent",
                }
                reasoning = str(ev.get("thinking") or ev.get("reasoning") or "").strip()
                if reasoning:
                    msg["reasoning"] = reasoning[:8000]
                tool_calls = ev.get("tool_calls") or ev.get("tools")
                if isinstance(tool_calls, list) and tool_calls:
                    msg["toolGroup"] = [
                        {
                            "name": str((tc or {}).get("name") or "tool"),
                            "summary": str((tc or {}).get("summary") or "")[:120],
                            "status": "done",
                        }
                        for tc in tool_calls[:20]
                        if isinstance(tc, dict)
                    ]
                messages.append(msg)
    except OSError as exc:
        logger.debug("Failed reading transcript %s: %s", fp, exc)
    return messages[-max(1, limit) :]


def get_session_history(
    session_id: str,
    *,
    cli_dir: Path | None = None,
    limit: int = 200,
    is_live: bool = False,
) -> dict[str, Any]:
    """Return metadata and messages for a CLI conversation (transcript -> FTS fallback)."""
    sid = session_id.strip()
    if not sid or "/" in sid or "\\" in sid or ".." in sid:
        return {"ok": False, "error": "invalid_session_id", "messages": []}

    transcript_fp = _brain_dir(cli_dir) / sid / ".system_generated" / "logs" / "transcript.jsonl"
    if transcript_fp.is_file():
        msgs = _parse_transcript_messages(transcript_fp, limit=limit)
        return {
            "ok": True,
            "session_id": sid,
            "source": "transcript",
            "read_only": not is_live,
            "messages": msgs,
        }

    conn = _open_ro(_db_path(cli_dir))
    if conn is None:
        return {"ok": False, "error": "history_unavailable", "messages": [], "read_only": True}

    try:
        meta = conn.execute(
            "SELECT title, preview, step_count, last_modified_time, project_id, workspace_uris "
            "FROM conversation_summaries WHERE conversation_id = ?",
            (sid,),
        ).fetchone()
        fts_rows = conn.execute(
            "SELECT chunk_index, user_body, agent_body FROM conversations_fts "
            "WHERE conversation_id = ? ORDER BY chunk_index ASC",
            (sid,),
        ).fetchall()
    except sqlite3.Error as exc:
        logger.warning("Failed reading history for %s: %s", sid, exc)
        return {"ok": False, "error": str(exc), "messages": [], "read_only": True}
    finally:
        conn.close()

    messages: list[dict[str, Any]] = []
    for idx, row in enumerate(fts_rows):
        ub = str(row["user_body"] or "").strip()
        ab = str(row["agent_body"] or "").strip()
        if ub:
            messages.append({"id": f"u-{idx}", "role": "user", "author": "You", "text": ub[:16000], "status": "sent"})
        if ab:
            messages.append(
                {"id": f"a-{idx}", "role": "assistant", "author": "Antigravity", "text": ab[:16000], "status": "sent"}
            )

    if not messages and meta:
        preview = str(meta["preview"] or meta["title"] or "").strip()
        if preview:
            messages.append(
                {
                    "id": "meta-0",
                    "role": "system",
                    "author": "Archive",
                    "text": f"{preview}\n\n(Archived summary — full transcript file not stored locally.)",
                    "status": "sent",
                }
            )

    return {
        "ok": True,
        "session_id": sid,
        "title": str(meta["title"] or "") if meta else "",
        "project": _clean_project(meta["project_id"], meta["workspace_uris"]) if meta else "CLI Project",
        "step_count": int(meta["step_count"] or 0) if meta else 0,
        "source": "fts_archive" if fts_rows else "summary",
        "read_only": not is_live,
        "messages": messages[-max(1, limit) :],
    }


def compute_cli_usage_stats(*, cli_dir: Path | None = None, force: bool = False) -> dict[str, Any]:
    """Aggregate usage metrics directly from conversation_summaries.db (zero external deps)."""
    global _stats_cache_ts, _stats_cache_val
    use_cache = cli_dir is None
    now = time.monotonic()
    if use_cache and not force and _stats_cache_val is not None and (now - _stats_cache_ts) < _STATS_CACHE_TTL_SEC:
        return _stats_cache_val

    conn = _open_ro(_db_path(cli_dir))
    if conn is None:
        return {"available": False, "total_sessions": 0, "top_projects": [], "daily_activity": []}
    try:
        rows = conn.execute(
            "SELECT step_count, last_modified_time, project_id, workspace_uris FROM conversation_summaries"
        ).fetchall()
    except sqlite3.Error as exc:
        logger.warning("Failed computing CLI usage stats: %s", exc)
        return {"available": False, "total_sessions": 0, "top_projects": [], "daily_activity": []}
    finally:
        conn.close()

    total_convs = len(rows)
    non_empty = 0
    total_steps = 0
    proj_counts: Counter[str] = Counter()
    day_counts: defaultdict[str, int] = defaultdict(int)
    active_days: set[str] = set()

    for r in rows:
        steps = int(r["step_count"] or 0)
        if steps > 0:
            non_empty += 1
            total_steps += steps
            proj = _clean_project(r["project_id"], r["workspace_uris"])
            proj_counts[proj] += 1
        ts = _norm_ts(r["last_modified_time"])
        if ts and len(ts) >= 10:
            day_str = ts[:10]
            active_days.add(day_str)
            if steps > 0:
                day_counts[day_str] += 1

    today = datetime.now(UTC).date()
    daily_activity = []
    for i in range(13, -1, -1):
        d = today - timedelta(days=i)
        ds = d.isoformat()
        daily_activity.append({"date": ds, "label": ds[5:], "value": int(day_counts.get(ds, 0))})

    sorted_days = sorted(date.fromisoformat(d) for d in active_days if _is_iso_date(d))
    longest = cur = 1 if sorted_days else 0
    for prev, nxt in zip(sorted_days, sorted_days[1:], strict=False):
        if (nxt - prev).days == 1:
            cur += 1
            longest = max(longest, cur)
        else:
            cur = 1

    result = {
        "available": True,
        "total_conversations": total_convs,
        "total_sessions": non_empty,
        "empty_conversations": max(0, total_convs - non_empty),
        "total_steps": total_steps,
        "total_projects": len(proj_counts),
        "days_active": len(sorted_days),
        "longest_streak_days": longest,
        "top_projects": [{"name": k, "count": int(v)} for k, v in proj_counts.most_common(10)],
        "daily_activity": daily_activity,
    }
    if use_cache:
        _stats_cache_ts = now
        _stats_cache_val = result
    return result


def _is_iso_date(val: str) -> bool:
    try:
        date.fromisoformat(val)
        return True
    except ValueError:
        return False
