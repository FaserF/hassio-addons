"""Sessions and projects endpoint parity handlers for Android AVF HTTP API."""

from __future__ import annotations

import json
import logging
import re
import shutil
import sqlite3
import time
from datetime import datetime
from pathlib import Path
from typing import Any
from urllib.parse import unquote

from agy_android_store import cli_data_dir, read_json_file, state_dir, write_json_file

_SAFE_ID_RE = re.compile(r"^[A-Za-z0-9._-]+$")
_RUNNING_STALE_SEC = 900.0
_LOGGER = logging.getLogger(__name__)


def _annotations_path() -> Path:
    return state_dir() / "session_annotations.json"


def _load_annotations() -> dict[str, dict[str, Any]]:
    raw = read_json_file(_annotations_path(), {})
    return raw if isinstance(raw, dict) else {}


def _save_annotations(data: dict[str, dict[str, Any]]) -> None:
    write_json_file(_annotations_path(), data)


def _brain_dir() -> Path:
    return cli_data_dir() / "brain"


def _summary_db_path() -> Path:
    return cli_data_dir() / "conversation_summaries.db"


def _valid_session_id(session_id: str) -> bool:
    if not session_id or session_id in (".", "..") or ".." in session_id:
        return False
    return bool(_SAFE_ID_RE.match(session_id))


def _open_summary_db_ro() -> sqlite3.Connection | None:
    db_path = _summary_db_path()
    if not db_path.is_file():
        return None
    try:
        conn = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True, timeout=3.0)
        conn.row_factory = sqlite3.Row
        return conn
    except sqlite3.Error:
        return None


def _parse_ts_epoch(raw: Any) -> float | None:
    if isinstance(raw, (int, float)):
        return float(raw) if raw > 0 else None
    text = str(raw or "").strip()
    if not text or text.startswith("0001-01-01"):
        return None
    try:
        return float(text)
    except ValueError:
        try:
            return datetime.fromisoformat(text.replace("Z", "+00:00")).timestamp()
        except ValueError:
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
            except ValueError:
                first = raw_ws.strip("[]\"' ").split(",")[0].strip()
        else:
            first = raw_ws.split(",")[0].strip()
        first = first.strip("\"' ").replace("file://", "").rstrip("/")
        if first:
            name = Path(first).name.strip("\"' ")
            if name:
                return name
    return ""


def _read_db_summaries() -> dict[str, dict[str, Any]]:
    conn = _open_summary_db_ro()
    if conn is None:
        return {}
    out: dict[str, dict[str, Any]] = {}
    try:
        cols = {str(c[1]) for c in conn.execute("PRAGMA table_info(conversation_summaries)").fetchall()}
        if "conversation_id" not in cols:
            return {}
        has_parent = "parent_conversation_id" in cols
        has_non_top = "non_top_level" in cols
        sel = (
            "conversation_id, title, preview, step_count, last_modified_time, "
            "workspace_uris, status, project_id, agent_name"
            + (", parent_conversation_id" if has_parent else "")
            + (", non_top_level" if has_non_top else "")
        )
        for row in conn.execute(f"SELECT {sel} FROM conversation_summaries").fetchall():
            cid = str(row["conversation_id"] or "").strip()
            if not _valid_session_id(cid):
                continue
            status_str = str(row["status"] or "")
            ts_ep = _parse_ts_epoch(row["last_modified_time"])
            is_running = (
                "RUNNING" in status_str.upper() and ts_ep is not None and (time.time() - ts_ep) <= _RUNNING_STALE_SEC
            )
            is_sub = (has_parent and bool(str(row["parent_conversation_id"] or "").strip())) or (
                has_non_top and bool(row["non_top_level"])
            )
            out[cid] = {
                "title": str(row["title"] or "").strip() or str(row["preview"] or "").strip()[:60],
                "project": _clean_project(row["project_id"], row["workspace_uris"]),
                "updatedAt": str(row["last_modified_time"] or "").strip(),
                "updated_epoch": ts_ep,
                "step_count": int(row["step_count"] or 0),
                "status": status_str,
                "is_running": is_running,
                "empty": int(row["step_count"] or 0) <= 0,
                "subagent": is_sub,
            }
    except sqlite3.Error:
        return {}
    finally:
        conn.close()
    return out


def _transcript_mtime(conv_dir: Path) -> float | None:
    logs_dir = conv_dir / ".system_generated" / "logs"
    mtimes: list[float] = []
    for name in ("transcript.jsonl", "transcript_full.jsonl"):
        fp = logs_dir / name
        if fp.is_file():
            try:
                mtimes.append(fp.stat().st_mtime)
            except OSError:
                continue
    return max(mtimes) if mtimes else None


def _build_session_record(
    sid: str,
    conv_dir: Path | None,
    annotations: dict[str, dict[str, Any]],
    db_row: dict[str, Any] | None,
) -> dict[str, Any]:
    meta_path = conv_dir / "metadata.json" if conv_dir is not None else None
    meta = read_json_file(meta_path, {}) if meta_path is not None and meta_path.is_file() else {}
    if not isinstance(meta, dict):
        meta = {}
    ann = annotations.get(sid) if isinstance(annotations.get(sid), dict) else {}
    db = db_row or {}

    activity_ep = db.get("updated_epoch") or _parse_ts_epoch(meta.get("updatedAt"))
    if activity_ep is None and conv_dir is not None:
        activity_ep = _transcript_mtime(conv_dir)
    if activity_ep is None and conv_dir is not None:
        try:
            activity_ep = conv_dir.stat().st_mtime
        except OSError:
            activity_ep = 0.0

    updated_at = str(db.get("updatedAt") or meta.get("updatedAt") or int(activity_ep or 0))
    title = str(ann.get("title") or db.get("title") or meta.get("title") or sid)
    project = str(db.get("project") or meta.get("project") or meta.get("workspace") or "")
    return {
        "id": sid,
        "session_id": sid,
        "title": title,
        "project": project,
        "updatedAt": updated_at,
        "updated_epoch": float(activity_ep or 0.0),
        "pinned": bool(ann.get("pinned", meta.get("pinned", False))),
        "archived": bool(ann.get("archived", meta.get("archived", False))),
        "muted": bool(ann.get("muted", meta.get("muted", False))),
        "is_live": False,
        "is_running": bool(db.get("is_running", False)),
        "status": str(db.get("status") or ""),
        "empty": bool(db.get("empty", meta.get("empty", False))),
        "subagent": bool(db.get("subagent", meta.get("subagent", False))),
    }


def _scan_sessions(*, include_archived: bool = False, include_empty: bool = False) -> list[dict[str, Any]]:
    brain = _brain_dir()
    db_map = _read_db_summaries()
    annotations = _load_annotations()
    ids: set[str] = set(db_map)
    if brain.is_dir():
        for entry in brain.iterdir():
            if entry.is_dir() and _valid_session_id(entry.name):
                ids.add(entry.name)
    items: list[dict[str, Any]] = []
    for sid in sorted(ids):
        conv_dir = brain / sid if (brain / sid).is_dir() else None
        rec = _build_session_record(sid, conv_dir, annotations, db_map.get(sid))
        if not include_archived and rec["archived"]:
            continue
        if not include_empty and rec["empty"]:
            continue
        items.append(rec)
    items.sort(key=lambda r: (not r["pinned"], r["updatedAt"]), reverse=False)
    return items


def _normalize_transcript_line(ev: dict[str, Any], idx: int) -> dict[str, Any] | None:
    role_raw = str(ev.get("role") or ev.get("type") or "").lower()
    content_val = ev.get("text") or ev.get("content") or ev.get("message") or ""
    if isinstance(content_val, list):
        parts = [str(p.get("text") or "") for p in content_val if isinstance(p, dict) and p.get("text")]
        text = "\n".join(parts).strip()
    else:
        text = str(content_val).strip()
    if not text:
        return None
    role = "user" if ("user" in role_raw or role_raw == "human") else "assistant"
    if "system" in role_raw:
        role = "system"
    ts = str(ev.get("created_at") or ev.get("timestamp") or ev.get("ts") or "").strip() or None
    return {
        "id": str(ev.get("id") or f"t-{idx}"),
        "role": role,
        "author": "You" if role == "user" else "Antigravity" if role == "assistant" else "System",
        "text": text[:16000],
        "content": text[:16000],
        "timestamp": ts,
        "status": "sent",
    }


def _read_fts_messages(sid: str, limit: int) -> list[dict[str, Any]]:
    conn = _open_summary_db_ro()
    if conn is None:
        return []
    msgs: list[dict[str, Any]] = []
    try:
        rows = conn.execute(
            "SELECT chunk_index, user_body, agent_body FROM conversations_fts "
            "WHERE conversation_id = ? ORDER BY chunk_index ASC",
            (sid,),
        ).fetchall()
        for row in rows:
            idx = row["chunk_index"]
            u_txt = str(row["user_body"] or "").strip()
            a_txt = str(row["agent_body"] or "").strip()
            if u_txt:
                msgs.append(
                    {
                        "id": f"fts-{idx}-u",
                        "role": "user",
                        "author": "You",
                        "text": u_txt,
                        "content": u_txt,
                        "status": "sent",
                    }
                )
            if a_txt:
                msgs.append(
                    {
                        "id": f"fts-{idx}-a",
                        "role": "assistant",
                        "author": "Antigravity",
                        "text": a_txt,
                        "content": a_txt,
                        "status": "sent",
                    }
                )
    except sqlite3.Error:
        return []
    finally:
        conn.close()
    return msgs[-max(1, limit) :]


def _read_messages(sid: str, conv_dir: Path | None, limit: int = 200) -> list[dict[str, Any]]:
    if conv_dir is not None:
        logs_dir = conv_dir / ".system_generated" / "logs"
        for name in ("transcript.jsonl", "transcript_full.jsonl"):
            log_path = logs_dir / name
            if not log_path.is_file():
                continue
            messages: list[dict[str, Any]] = []
            try:
                for idx, line in enumerate(log_path.read_text(encoding="utf-8", errors="ignore").splitlines()):
                    line = line.strip()
                    if not line:
                        continue
                    try:
                        obj = json.loads(line)
                    except ValueError:
                        continue
                    if isinstance(obj, dict):
                        norm = _normalize_transcript_line(obj, idx)
                        if norm is not None:
                            messages.append(norm)
            except OSError:
                continue
            return messages[-max(1, limit) :]
    return _read_fts_messages(sid, limit)


def _q_bool(query: dict[str, list[str]], key: str, default: bool = False) -> bool:
    vals = query.get(key)
    return default if not vals else vals[0].strip().lower() in ("1", "true", "yes", "on")


def _q_int(query: dict[str, list[str]], key: str, default: int) -> int:
    vals = query.get(key)
    if not vals:
        return default
    try:
        return int(vals[0])
    except ValueError:
        return default


def handle_sessions_get(path: str, query: dict[str, list[str]]) -> tuple[int, dict[str, Any]] | None:
    if path == "/api/projects":
        sessions = _scan_sessions(include_archived=True, include_empty=_q_bool(query, "include_empty", False))
        counts: dict[str, int] = {}
        for s in sessions:
            proj = s["project"] or "default"
            counts[proj] = counts.get(proj, 0) + 1
        return 200, {"ok": True, "projects": [{"name": k, "count": v} for k, v in sorted(counts.items())]}

    if path == "/api/sessions":
        q_text = (query.get("q") or [""])[0].strip().lower()
        project_filter = (query.get("project") or [""])[0].strip().lower()
        limit = max(1, min(500, _q_int(query, "limit", 120)))
        offset = max(0, _q_int(query, "offset", 0))
        sessions = _scan_sessions(
            include_archived=_q_bool(query, "include_archived", False),
            include_empty=_q_bool(query, "include_empty", False),
        )
        if project_filter:
            sessions = [s for s in sessions if s["project"].lower() == project_filter]
        if q_text:
            sessions = [s for s in sessions if q_text in s["title"].lower() or q_text in s["id"].lower()]
        return 200, {
            "ok": True,
            "sessions": sessions[offset : offset + limit],
            "total": len(sessions),
            "limit": limit,
            "offset": offset,
        }

    if path.startswith("/api/sessions/") and path.count("/") == 3:
        sid = unquote(path.removeprefix("/api/sessions/"))
        if not _valid_session_id(sid):
            return 400, {"ok": False, "error": "invalid_session_id"}
        db_row = _read_db_summaries().get(sid)
        conv_dir = _brain_dir() / sid if (_brain_dir() / sid).is_dir() else None
        if conv_dir is None and db_row is None:
            return 404, {"ok": False, "error": "session_not_found", "session_id": sid}
        limit = max(1, min(1000, _q_int(query, "limit", 200)))
        rec = _build_session_record(sid, conv_dir, _load_annotations(), db_row)
        return 200, {"ok": True, "session": rec, "messages": _read_messages(sid, conv_dir, limit=limit)}
    return None


def _prune_session_ids(ids: list[str]) -> list[str]:
    annotations = _load_annotations()
    changed = False
    pruned: list[str] = []
    data_dir = cli_data_dir()
    convs_dir = data_dir / "conversations"
    ann_dir = data_dir / "annotations"
    db_path = _summary_db_path()
    for sid in ids:
        if not _valid_session_id(sid):
            continue
        removed_any = False
        conv_dir = _brain_dir() / sid
        if conv_dir.is_dir():
            shutil.rmtree(conv_dir, ignore_errors=True)
            removed_any = True
        for suffix in (".db", ".db-wal", ".db-shm"):
            db_file = convs_dir / f"{sid}{suffix}"
            if db_file.is_file():
                db_file.unlink(missing_ok=True)
                removed_any = True
        pbtxt = ann_dir / f"{sid}.pbtxt"
        if pbtxt.is_file():
            pbtxt.unlink(missing_ok=True)
            removed_any = True
        if annotations.pop(sid, None) is not None:
            changed = True
            removed_any = True
        if removed_any:
            pruned.append(sid)
    if pruned and db_path.is_file():
        try:
            conn = sqlite3.connect(str(db_path), timeout=3.0)
            try:
                placeholders = ",".join("?" for _ in pruned)
                conn.execute(
                    f"DELETE FROM conversation_summaries WHERE conversation_id IN ({placeholders})",  # noqa: S608
                    pruned,
                )
                conn.commit()
            finally:
                conn.close()
        except sqlite3.Error as exc:
            _LOGGER.warning("Failed to delete pruned rows from conversation_summaries: %s", exc)
    if changed:
        _save_annotations(annotations)
    return pruned


def handle_sessions_post(path: str, body: dict[str, Any]) -> tuple[int, dict[str, Any]] | None:
    if path == "/api/sessions/ha-chat/rotate":
        project_name = str(body.get("project") or "Home Assistant Chats").strip()
        keep = max(1, int(body.get("keep") or 2))
        reason = str(body.get("reason") or "").strip().lower()
        if reason != "integration_reload":
            return 501, {"ok": False, "error": "session_rotation_requires_acp", "project": project_name}
        scoped = [
            s
            for s in _scan_sessions(include_archived=True)
            if s["project"].lower() == project_name.lower() and not s["is_running"]
        ]
        scoped.sort(key=lambda s: s["updated_epoch"], reverse=True)
        pruned = _prune_session_ids([old["id"] for old in scoped[keep:]])
        return 200, {"ok": True, "project": project_name, "session_id": None, "pruned": pruned}

    if path == "/api/sessions/cleanup":
        dry_run = bool(body.get("dry_run", True))
        if bool(body.get("ingest_to_pgvector", False)) or bool(body.get("require_ingest_success", False)):
            return 501, {"ok": False, "error": "pgvector_ingest_unavailable", "deleted": []}
        older_days = max(0, int(body.get("older_than_days", 7)))
        cutoff = (time.time() - (older_days * 86400)) if older_days > 0 else None
        candidates: list[str] = []
        if cutoff is not None:
            for s in _scan_sessions(include_archived=True, include_empty=True):
                if s["is_running"]:
                    continue
                if s["updated_epoch"] and s["updated_epoch"] < cutoff:
                    candidates.append(s["id"])
        deleted = [] if dry_run else _prune_session_ids(candidates)
        return 200, {
            "ok": True,
            "dry_run": dry_run,
            "older_than_days": older_days,
            "candidates": candidates,
            "deleted": deleted,
        }

    parts = path.strip("/").split("/")
    if len(parts) == 4 and parts[0] == "api" and parts[1] == "sessions":
        sid, action = unquote(parts[2]), parts[3]
        if not _valid_session_id(sid):
            return 400, {"ok": False, "error": "invalid_session_id"}
        if action == "compact":
            return 200, {"ok": True, "session_id": sid, "compacted": False, "backend": "android_noop"}
        if action == "cancel":
            return 200, {"ok": True, "session_id": sid, "backend": "noop"}
        if action == "handoff":
            target = str(body.get("target") or "").strip()
            if not target:
                return 400, {"ok": False, "error": "missing_target"}
            return 200, {"ok": True, "session_id": sid, "target": target, "status": "queued"}
        if action == "answer":
            return 501, {"ok": False, "error": "answer_dispatch_unavailable", "session_id": sid}
    return None


def handle_sessions_patch(path: str, body: dict[str, Any]) -> tuple[int, dict[str, Any]] | None:
    if not (path.startswith("/api/sessions/") and path.count("/") == 3):
        return None
    sid = unquote(path.removeprefix("/api/sessions/"))
    if not _valid_session_id(sid):
        return 400, {"ok": False, "error": "invalid_session_id"}
    annotations = _load_annotations()
    entry = dict(annotations.get(sid) or {})
    for key in ("pinned", "archived", "muted"):
        if key in body:
            entry[key] = bool(body[key])
    if "title" in body and str(body["title"]).strip():
        entry["title"] = str(body["title"]).strip()
    annotations[sid] = entry
    _save_annotations(annotations)
    return 200, {"ok": True, "session_id": sid, "annotations": entry, "backend": "cli_overlay"}


def handle_sessions_delete(path: str, query: dict[str, list[str]]) -> tuple[int, dict[str, Any]] | None:
    parts = path.strip("/").split("/")
    if len(parts) == 5 and parts[:3] == ["api", "sessions", "project"] and parts[4] == "prune":
        project_name = unquote(parts[3]).strip()
        keep_n = max(0, _q_int(query, "keep", 2))
        scoped = [
            s
            for s in _scan_sessions(include_archived=True)
            if s["project"].lower() == project_name.lower() and not s["is_running"]
        ]
        scoped.sort(key=lambda s: s["updated_epoch"], reverse=True)
        pruned = _prune_session_ids([old["id"] for old in scoped[keep_n:]])
        return 200, {"ok": True, "project": project_name, "kept": min(len(scoped), keep_n), "pruned": pruned}

    if path.startswith("/api/sessions/") and path.count("/") == 3:
        sid = unquote(path.removeprefix("/api/sessions/"))
        if not _valid_session_id(sid):
            return 400, {"ok": False, "error": "invalid_session_id"}
        db_row = _read_db_summaries().get(sid)
        if db_row and db_row.get("is_running"):
            return 409, {"ok": False, "error": "session_running", "session_id": sid}
        conv_dir = _brain_dir() / sid
        if not conv_dir.is_dir() and db_row is None:
            return 404, {"ok": False, "error": "session_not_found", "session_id": sid}
        _prune_session_ids([sid])
        return 200, {"ok": True, "session_id": sid, "backend": "cli"}
    return None
