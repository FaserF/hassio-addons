"""Sessions and projects endpoint parity handlers for Android AVF HTTP API."""

from __future__ import annotations

import json
import re
import time
import uuid
from pathlib import Path
from typing import Any
from urllib.parse import unquote

from agy_android_store import cli_data_dir, read_json_file, state_dir, write_json_file

_SAFE_ID_RE = re.compile(r"^[A-Za-z0-9._-]+$")


def _annotations_path() -> Path:
    return state_dir() / "session_annotations.json"


def _load_annotations() -> dict[str, dict[str, Any]]:
    raw = read_json_file(_annotations_path(), {})
    return raw if isinstance(raw, dict) else {}


def _save_annotations(data: dict[str, dict[str, Any]]) -> None:
    write_json_file(_annotations_path(), data)


def _brain_dir() -> Path:
    return cli_data_dir() / "brain"


def _valid_session_id(session_id: str) -> bool:
    return bool(session_id) and bool(_SAFE_ID_RE.match(session_id)) and ".." not in session_id


def _load_session_record(conv_dir: Path, annotations: dict[str, dict[str, Any]]) -> dict[str, Any]:
    sid = conv_dir.name
    meta_path = conv_dir / "metadata.json"
    meta = read_json_file(meta_path, {}) if meta_path.is_file() else {}
    if not isinstance(meta, dict):
        meta = {}
    ann = annotations.get(sid) if isinstance(annotations.get(sid), dict) else {}
    try:
        mtime = int(conv_dir.stat().st_mtime)
    except OSError:
        mtime = 0
    title = str(ann.get("title") or meta.get("title") or sid)
    project = str(meta.get("project") or meta.get("workspace") or "")
    return {
        "id": sid,
        "session_id": sid,
        "title": title,
        "project": project,
        "updatedAt": str(meta.get("updatedAt") or mtime),
        "pinned": bool(ann.get("pinned", meta.get("pinned", False))),
        "archived": bool(ann.get("archived", meta.get("archived", False))),
        "muted": bool(ann.get("muted", meta.get("muted", False))),
        "is_live": False,
        "empty": bool(meta.get("empty", False)),
        "subagent": bool(meta.get("subagent", False)),
    }


def _scan_sessions(*, include_archived: bool = False, include_empty: bool = False) -> list[dict[str, Any]]:
    brain = _brain_dir()
    if not brain.is_dir():
        return []
    annotations = _load_annotations()
    items: list[dict[str, Any]] = []
    for entry in sorted(brain.iterdir()):
        if not entry.is_dir() or not _valid_session_id(entry.name):
            continue
        rec = _load_session_record(entry, annotations)
        if not include_archived and rec["archived"]:
            continue
        if not include_empty and rec["empty"]:
            continue
        items.append(rec)
    items.sort(key=lambda r: (not r["pinned"], r["updatedAt"]), reverse=False)
    return items


def _read_messages(conv_dir: Path, limit: int = 200) -> list[dict[str, Any]]:
    log_path = conv_dir / ".system_generated" / "logs" / "transcript_full.jsonl"
    if not log_path.is_file():
        return []
    messages: list[dict[str, Any]] = []
    try:
        for line in log_path.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = line.strip()
            if not line:
                continue
            try:
                obj = json.loads(line)
                if isinstance(obj, dict):
                    messages.append(obj)
            except ValueError:
                continue
    except OSError:
        return []
    return messages[-max(1, limit) :]


def _q_bool(query: dict[str, list[str]], key: str, default: bool = False) -> bool:
    vals = query.get(key)
    if not vals:
        return default
    return vals[0].strip().lower() in ("1", "true", "yes", "on")


def _q_int(query: dict[str, list[str]], key: str, default: int) -> int:
    vals = query.get(key)
    if not vals:
        return default
    try:
        return int(vals[0])
    except ValueError:
        return default


def handle_sessions_get(
    path: str,
    query: dict[str, list[str]],
) -> tuple[int, dict[str, Any]] | None:
    if path == "/api/projects":
        include_empty = _q_bool(query, "include_empty", False)
        sessions = _scan_sessions(include_archived=True, include_empty=include_empty)
        counts: dict[str, int] = {}
        for s in sessions:
            proj = s["project"] or "default"
            counts[proj] = counts.get(proj, 0) + 1
        projects = [{"name": k, "count": v} for k, v in sorted(counts.items())]
        return 200, {"ok": True, "projects": projects}

    if path == "/api/sessions":
        q_text = (query.get("q") or [""])[0].strip().lower()
        project_filter = (query.get("project") or [""])[0].strip().lower()
        include_empty = _q_bool(query, "include_empty", False)
        include_archived = _q_bool(query, "include_archived", False)
        limit = max(1, min(500, _q_int(query, "limit", 120)))
        offset = max(0, _q_int(query, "offset", 0))
        sessions = _scan_sessions(include_archived=include_archived, include_empty=include_empty)
        if project_filter:
            sessions = [s for s in sessions if s["project"].lower() == project_filter]
        if q_text:
            sessions = [
                s for s in sessions if q_text in s["title"].lower() or q_text in s["id"].lower()
            ]
        total = len(sessions)
        return 200, {
            "ok": True,
            "sessions": sessions[offset : offset + limit],
            "total": total,
            "limit": limit,
            "offset": offset,
        }

    if path.startswith("/api/sessions/") and path.count("/") == 3:
        sid = unquote(path.removeprefix("/api/sessions/"))
        if not _valid_session_id(sid):
            return 400, {"ok": False, "error": "invalid_session_id"}
        conv_dir = _brain_dir() / sid
        if not conv_dir.is_dir():
            return 404, {"ok": False, "error": "session_not_found", "session_id": sid}
        limit = max(1, min(1000, _q_int(query, "limit", 200)))
        rec = _load_session_record(conv_dir, _load_annotations())
        return 200, {"ok": True, "session": rec, "messages": _read_messages(conv_dir, limit=limit)}

    return None


def handle_sessions_post(path: str, body: dict[str, Any]) -> tuple[int, dict[str, Any]] | None:
    if path == "/api/sessions/ha-chat/rotate":
        project_name = str(body.get("project") or "Home Assistant Chats").strip()
        keep = max(1, int(body.get("keep") or 2))
        reason = str(body.get("reason") or "").strip().lower()
        new_sid = None if reason == "integration_reload" else f"ha-{uuid.uuid4().hex[:12]}"
        scoped = [s for s in _scan_sessions(include_archived=True) if s["project"].lower() == project_name.lower()]
        scoped.sort(key=lambda s: s["updatedAt"], reverse=True)
        pruned: list[str] = []
        for old in scoped[keep:]:
            pruned.append(old["id"])
        return 200, {"ok": True, "project": project_name, "session_id": new_sid, "pruned": pruned}

    if path == "/api/sessions/cleanup":
        dry_run = bool(body.get("dry_run", True))
        older_days = max(0, int(body.get("older_than_days", 7)))
        cutoff = time.time() - (older_days * 86400)
        candidates: list[str] = []
        for s in _scan_sessions(include_archived=True, include_empty=True):
            conv_dir = _brain_dir() / s["id"]
            try:
                if conv_dir.stat().st_mtime < cutoff:
                    candidates.append(s["id"])
            except OSError:
                continue
        deleted: list[str] = []
        if not dry_run:
            import shutil

            for sid in candidates:
                shutil.rmtree(_brain_dir() / sid, ignore_errors=True)
                deleted.append(sid)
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
            reply_parts: list[str] = []
            if body.get("approve") is True:
                reply_parts.append("Approved. Please proceed.")
            elif body.get("approve") is False:
                reply_parts.append("Rejected. Please stop and wait for updated instructions.")
            indices = body.get("option_indices")
            if isinstance(indices, list) and indices and not body.get("text"):
                reply_parts.append("Selected option(s): " + ", ".join(str(i) for i in indices))
            if body.get("text"):
                reply_parts.append(str(body["text"]).strip())
            reply_text = "\n".join(p for p in reply_parts if p).strip()
            if not reply_text:
                return 400, {"ok": False, "error": "empty_reply"}
            return 200, {"ok": True, "session_id": sid, "backend": "android_queue", "reply": reply_text}

    return None


def handle_sessions_patch(path: str, body: dict[str, Any]) -> tuple[int, dict[str, Any]] | None:
    if not (path.startswith("/api/sessions/") and path.count("/") == 3):
        return None
    sid = unquote(path.removeprefix("/api/sessions/"))
    if not _valid_session_id(sid):
        return 400, {"ok": False, "error": "invalid_session_id"}
    annotations = _load_annotations()
    entry = dict(annotations.get(sid) or {})
    if "pinned" in body:
        entry["pinned"] = bool(body["pinned"])
    if "archived" in body:
        entry["archived"] = bool(body["archived"])
    if "muted" in body:
        entry["muted"] = bool(body["muted"])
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
        scoped = [s for s in _scan_sessions(include_archived=True) if s["project"].lower() == project_name.lower()]
        scoped.sort(key=lambda s: s["updatedAt"], reverse=True)
        import shutil

        pruned: list[str] = []
        for old in scoped[keep_n:]:
            shutil.rmtree(_brain_dir() / old["id"], ignore_errors=True)
            pruned.append(old["id"])
        return 200, {"ok": True, "project": project_name, "kept": min(len(scoped), keep_n), "pruned": pruned}

    if path.startswith("/api/sessions/") and path.count("/") == 3:
        sid = unquote(path.removeprefix("/api/sessions/"))
        if not _valid_session_id(sid):
            return 400, {"ok": False, "error": "invalid_session_id"}
        conv_dir = _brain_dir() / sid
        if not conv_dir.is_dir():
            return 404, {"ok": False, "error": "session_not_found", "session_id": sid}
        import shutil

        shutil.rmtree(conv_dir, ignore_errors=True)
        annotations = _load_annotations()
        if annotations.pop(sid, None) is not None:
            _save_annotations(annotations)
        return 200, {"ok": True, "session_id": sid, "backend": "cli"}

    return None
