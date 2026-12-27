"""Active-run detection, transcript tail enrichment, annotations overlay, and delete helpers for CLI sessions."""

from __future__ import annotations

import json
import logging
import os
import re
import shutil
import sqlite3
import subprocess
import tempfile
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from config import CLI_DATA_DIR

logger = logging.getLogger("antigravity.cli_session_meta")

_META_FILENAME = "ha_session_meta.json"
_FRAC_RE = re.compile(r"(\.\d{6})\d+")
_SAFE_ID_RE = re.compile(r"^[A-Za-z0-9._-]+$")
_DEFAULT_CONTEXT_LIMIT = int(os.environ.get("AGY_CONTEXT_LIMIT", "1000000"))

_QUESTION_PATTERNS = (
    re.compile(r"\?\s*$"),
    re.compile(
        r"\b(would you like|shall i|should i|do you want|please confirm|approve|proceed\?|ready to proceed|which option|let me know)\b",
        re.IGNORECASE,
    ),
)


def _base_dir(cli_dir: Path | None = None) -> Path:
    return cli_dir or CLI_DATA_DIR


def _db_path(cli_dir: Path | None = None) -> Path:
    return _base_dir(cli_dir) / "conversation_summaries.db"


def _brain_dir(cli_dir: Path | None = None) -> Path:
    return _base_dir(cli_dir) / "brain"


def _meta_path(cli_dir: Path | None = None) -> Path:
    return _base_dir(cli_dir) / _META_FILENAME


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


def parse_ts_epoch(raw: Any) -> float | None:
    """Parse ISO-8601 (including space separator, Z, and nanosecond precision) to UTC epoch seconds."""
    if isinstance(raw, (int, float)) and not isinstance(raw, bool):
        f = float(raw)
        return (f / 1000.0 if f > 1e12 else f) if f > 0 else None
    text = str(raw or "").strip()
    if not text or text.startswith("0001-01-01"):
        return None
    norm = text.replace("Z", "+00:00").replace(" ", "T", 1)
    norm = _FRAC_RE.sub(r"\1", norm)
    try:
        dt = datetime.fromisoformat(norm)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=UTC)
        return dt.timestamp()
    except ValueError:
        return None


def count_active_cli_runs(cli_dir: Path | None = None, max_age_sec: float = 900.0) -> tuple[int, list[str]]:
    """Return (count, sorted_ids) of CLI conversations marked RUNNING within max_age_sec."""
    conn = _open_ro(_db_path(cli_dir))
    if conn is None:
        return 0, []
    now = time.time()
    active_ids: list[str] = []
    try:
        rows = conn.execute(
            "SELECT conversation_id, status, last_modified_time FROM conversation_summaries "
            "WHERE UPPER(COALESCE(status, '')) LIKE '%RUNNING%'"
        ).fetchall()
        for r in rows:
            cid = str(r["conversation_id"] or "").strip()
            if not cid:
                continue
            ts = parse_ts_epoch(r["last_modified_time"])
            if ts is not None and (now - ts) <= max(1.0, max_age_sec):
                active_ids.append(cid)
    except sqlite3.Error as exc:
        logger.debug("Failed counting active CLI runs: %s", exc)
        return 0, []
    finally:
        conn.close()
    active_ids.sort()
    return len(active_ids), active_ids


def load_session_meta_overlay(cli_dir: Path | None = None) -> dict[str, dict[str, Any]]:
    """Load HA session annotation overlay (pin/title/deleted tombstones)."""
    path = _meta_path(cli_dir)
    if not path.is_file():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return {str(k): v for k, v in data.items() if isinstance(v, dict)} if isinstance(data, dict) else {}
    except (OSError, json.JSONDecodeError) as exc:
        logger.debug("Failed reading session overlay %s: %s", path, exc)
        return {}


def _save_overlay(overlay: dict[str, dict[str, Any]], cli_dir: Path | None = None) -> None:
    path = _meta_path(cli_dir)
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", dir=str(path.parent), delete=False, encoding="utf-8") as tmp:
        json.dump(overlay, tmp, indent=2, sort_keys=True)
        tmp_path = Path(tmp.name)
    os.replace(str(tmp_path), str(path))


def _valid_session_id(session_id: str) -> bool:
    sid = (session_id or "").strip()
    return bool(sid) and "/" not in sid and "\\" not in sid and ".." not in sid and bool(_SAFE_ID_RE.match(sid))


def update_cli_session_annotations(
    session_id: str,
    *,
    pinned: bool | None = None,
    title: str | None = None,
    archived: bool | None = None,
    muted: bool | None = None,
    cli_dir: Path | None = None,
) -> dict[str, Any]:
    """Persist pin/rename/archive/mute annotations to sidecar overlay JSON without touching live SQLite WAL."""
    sid = (session_id or "").strip()
    if not _valid_session_id(sid):
        return {"ok": False, "error": "invalid_session_id"}
    overlay = load_session_meta_overlay(cli_dir)
    entry = dict(overlay.get(sid) or {})
    if pinned is not None:
        entry["pinned"] = bool(pinned)
    if archived is not None:
        entry["archived"] = bool(archived)
    if muted is not None:
        entry["muted"] = bool(muted)
    if title is not None and title.strip():
        entry["title"] = title.strip()[:160]
    entry["updated_at"] = datetime.now(UTC).isoformat().replace("+00:00", "Z")
    overlay[sid] = entry
    try:
        _save_overlay(overlay, cli_dir)
    except OSError as exc:
        logger.warning("Failed writing session overlay for %s: %s", sid, exc)
        return {"ok": False, "error": str(exc)}
    return {"ok": True, "session_id": sid, "annotation": entry}


def delete_cli_session(session_id: str, cli_dir: Path | None = None) -> dict[str, Any]:
    """Delete an idle CLI conversation safely (refuses if currently running)."""
    sid = (session_id or "").strip()
    if not _valid_session_id(sid):
        return {"ok": False, "error": "invalid_session_id", "status_code": 400}
    _cnt, active_ids = count_active_cli_runs(cli_dir)
    if sid in active_ids:
        return {
            "ok": False,
            "error": "session_running",
            "detail": "Cannot delete a conversation while it is actively running.",
            "session_id": sid,
            "status_code": 409,
        }
    base = _base_dir(cli_dir)
    if cli_dir is None and shutil.which("agy"):
        try:
            subprocess.run(
                ["agy", "conversations", "clean", "--yes", sid],
                capture_output=True,
                timeout=20,
                check=False,
            )
        except (OSError, subprocess.SubprocessError) as exc:
            logger.debug("agy conversations clean failed for %s: %s", sid, exc)
    removed: list[str] = []
    conv_dir = base / "conversations"
    for ext in (".db", ".db-wal", ".db-shm"):
        fp = conv_dir / f"{sid}{ext}"
        if fp.exists():
            fp.unlink(missing_ok=True)
            removed.append(fp.name)
    brain_path = base / "brain" / sid
    if brain_path.is_dir():
        shutil.rmtree(brain_path, ignore_errors=True)
        removed.append(f"brain/{sid}")
    ann_path = base / "annotations" / f"{sid}.pbtxt"
    if ann_path.exists():
        ann_path.unlink(missing_ok=True)
        removed.append(f"annotations/{sid}.pbtxt")
    # Remove from summary DB only if writable and not locked
    db_file = _db_path(cli_dir)
    if db_file.is_file():
        try:
            with sqlite3.connect(str(db_file), timeout=3.0) as conn:
                conn.execute("DELETE FROM conversation_summaries WHERE conversation_id = ?", (sid,))
                conn.commit()
        except sqlite3.Error as exc:
            logger.debug("Summary DB delete skipped for %s: %s", sid, exc)
    overlay = load_session_meta_overlay(cli_dir)
    if sid in overlay:
        overlay.pop(sid, None)
        try:
            _save_overlay(overlay, cli_dir)
        except OSError as exc:
            logger.debug("Overlay cleanup failed for %s: %s", sid, exc)
    return {"ok": True, "session_id": sid, "removed": removed}


def _looks_like_question(text: str) -> bool:
    tail = (text or "").strip()[-450:]
    if not tail:
        return False
    return any(p.search(tail) for p in _QUESTION_PATTERNS)


def _read_tail_events(fp: Path, max_bytes: int = 24576) -> list[dict[str, Any]]:
    if not fp.is_file():
        return []
    try:
        size = fp.stat().st_size
        with fp.open("rb") as fh:
            if size > max_bytes:
                fh.seek(size - max_bytes)
                chunk = fh.read()
                nl = chunk.find(b"\n")
                if nl >= 0:
                    chunk = chunk[nl + 1 :]
            else:
                chunk = fh.read()
    except OSError as exc:
        logger.debug("Failed tail-reading transcript %s: %s", fp, exc)
        return []
    events: list[dict[str, Any]] = []
    for raw in chunk.decode("utf-8", errors="replace").splitlines():
        line = raw.strip()
        if not line:
            continue
        try:
            ev = json.loads(line)
        except json.JSONDecodeError:
            continue
        if isinstance(ev, dict):
            events.append(ev)
    return events


def _extract_event_text(ev: dict[str, Any]) -> str:
    txt = str(ev.get("text") or ev.get("content") or ev.get("message") or "").strip()
    if isinstance(ev.get("content"), list):
        parts = [str(p.get("text") or "") for p in ev["content"] if isinstance(p, dict) and p.get("text")]
        txt = "\n".join(parts).strip()
    return txt


def inspect_transcript_tail(
    session_id: str,
    *,
    is_running: bool,
    cli_dir: Path | None = None,
) -> dict[str, Any]:
    """Read only the tail of transcript.jsonl to derive waiting/question/user_ts/error hints."""
    fp = _brain_dir(cli_dir) / session_id / ".system_generated" / "logs" / "transcript.jsonl"
    events = _read_tail_events(fp)
    result: dict[str, Any] = {
        "waiting_for_user": False,
        "pending_question": None,
        "last_user_activity_ts": None,
        "last_error": None,
    }
    if not events:
        return result
    last_role = ""
    last_assistant_text = ""
    for ev in events:
        role_raw = str(ev.get("role") or ev.get("type") or "").lower()
        ts = str(ev.get("created_at") or ev.get("timestamp") or ev.get("ts") or "").strip() or None
        err = ev.get("error")
        if err:
            result["last_error"] = str(err)[:240]
        if "user" in role_raw or role_raw == "human":
            last_role = "user"
            if ts:
                result["last_user_activity_ts"] = ts
        elif "assistant" in role_raw or "model" in role_raw:
            txt = _extract_event_text(ev)
            if txt:
                last_role = "assistant"
                last_assistant_text = txt
    if not is_running and last_role == "assistant" and _looks_like_question(last_assistant_text):
        result["waiting_for_user"] = True
        result["pending_question"] = last_assistant_text.strip()[-400:]
    return result


def get_session_context_pct(session_id: str, cli_dir: Path | None = None) -> float | None:
    """Estimate current context window usage percent (0..100) from transcript tail."""
    sid = (session_id or "").strip()
    if not _valid_session_id(sid):
        return None
    fp = _brain_dir(cli_dir) / sid / ".system_generated" / "logs" / "transcript.jsonl"
    events = _read_tail_events(fp, max_bytes=32768)
    if not events:
        return None
    limit = max(1, _DEFAULT_CONTEXT_LIMIT)
    for ev in reversed(events):
        usage = ev.get("usage") if isinstance(ev.get("usage"), dict) else ev
        pct = usage.get("context_usage_pct") or ev.get("contextPercent")
        if isinstance(pct, (int, float)) and not isinstance(pct, bool):
            return round(max(0.0, min(100.0, float(pct))), 1)
        total = 0
        for key in ("total_tokens", "totalTokens", "input_tokens", "inputTokens", "prompt_tokens"):
            val = usage.get(key)
            if isinstance(val, (int, float)) and not isinstance(val, bool) and val > 0:
                total = max(total, int(val))
        cached = 0
        for key in ("cached_tokens", "cachedTokens", "cache_read_input_tokens"):
            val = usage.get(key)
            if isinstance(val, (int, float)) and not isinstance(val, bool) and val > 0:
                cached = max(cached, int(val))
        if total > 0:
            used = max(total, cached)
            ctx_lim = ev.get("context_limit") or usage.get("context_limit") or limit
            if not isinstance(ctx_lim, (int, float)) or ctx_lim <= 0:
                ctx_lim = limit
            return round(max(0.0, min(100.0, (used / float(ctx_lim)) * 100.0)), 1)
    return None
