"""Transcript and FTS message reading helpers for Android AVF HTTP API."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

from agy_android_store import cli_data_dir


def _open_summary_db_ro() -> sqlite3.Connection | None:
    db_path = cli_data_dir() / "conversation_summaries.db"
    if not db_path.is_file():
        return None
    try:
        conn = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True, timeout=3.0)
        conn.row_factory = sqlite3.Row
        return conn
    except sqlite3.Error:
        return None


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
