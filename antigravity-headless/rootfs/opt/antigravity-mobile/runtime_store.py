"""SQLite persistence for scoped task threads, proactive routines, checkpoints, and diagnoses."""

from __future__ import annotations

import json
import os
import sqlite3
import time
import uuid
from pathlib import Path
from typing import Any


def _default_db_path() -> Path:
    data_dir = Path("/data") if Path("/data").is_dir() else Path("./data")
    data_dir.mkdir(parents=True, exist_ok=True)
    return data_dir / "agy_runtime.db"


class RuntimeStore:
    """Thread-safe SQLite store for agentic threads, routines, checkpoints, and failure diagnoses."""

    def __init__(self, db_path: str | Path | None = None) -> None:
        env_path = os.environ.get("AGY_RUNTIME_DB", "").strip()
        self.db_path = Path(db_path or env_path or _default_db_path())
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.db_path), timeout=15.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("PRAGMA synchronous=NORMAL")
        return conn

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS task_threads (
                    thread_id TEXT PRIMARY KEY,
                    parent_session_id TEXT,
                    title TEXT NOT NULL,
                    prompt TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'queued',
                    progress_summary TEXT NOT NULL DEFAULT '',
                    last_event_ts REAL NOT NULL,
                    created_at REAL NOT NULL,
                    updated_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS proactive_routines (
                    routine_id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    schedule_type TEXT NOT NULL DEFAULT 'interval',
                    schedule_expr TEXT NOT NULL,
                    precheck_type TEXT NOT NULL DEFAULT 'always',
                    precheck_target TEXT NOT NULL DEFAULT '',
                    prompt TEXT NOT NULL,
                    enabled INTEGER NOT NULL DEFAULT 1,
                    next_run_ts REAL NOT NULL,
                    last_run_ts REAL,
                    last_status TEXT NOT NULL DEFAULT 'pending',
                    created_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS context_checkpoints (
                    checkpoint_id TEXT PRIMARY KEY,
                    session_id TEXT NOT NULL,
                    summary TEXT NOT NULL,
                    open_items_json TEXT NOT NULL DEFAULT '[]',
                    created_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS failure_diagnoses (
                    diag_id TEXT PRIMARY KEY,
                    thread_id TEXT,
                    category TEXT NOT NULL,
                    summary TEXT NOT NULL,
                    remedy TEXT NOT NULL,
                    created_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS kv_store (
                    key TEXT PRIMARY KEY,
                    value_json TEXT NOT NULL,
                    expires_at REAL,
                    updated_at REAL NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_threads_updated ON task_threads(updated_at);
                CREATE INDEX IF NOT EXISTS idx_routines_due ON proactive_routines(enabled, next_run_ts);
                CREATE INDEX IF NOT EXISTS idx_checkpoints_sess ON context_checkpoints(session_id, created_at);
                CREATE INDEX IF NOT EXISTS idx_kv_expires ON kv_store(expires_at);
                """
            )

    def create_thread(self, title: str, prompt: str, parent_session_id: str | None = None) -> dict[str, Any]:
        now = time.time()
        tid = f"thr_{uuid.uuid4().hex[:12]}"
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO task_threads
                (thread_id, parent_session_id, title, prompt, status, progress_summary, last_event_ts, created_at, updated_at)
                VALUES (?, ?, ?, ?, 'queued', '', ?, ?, ?)
                """,
                (tid, parent_session_id, title.strip() or "Background Thread", prompt, now, now, now),
            )
        return self.get_thread(tid) or {}

    def update_thread(
        self,
        thread_id: str,
        *,
        status: str | None = None,
        progress_summary: str | None = None,
    ) -> dict[str, Any] | None:
        now = time.time()
        fields: list[str] = ["updated_at = ?", "last_event_ts = ?"]
        params: list[Any] = [now, now]
        if status is not None:
            fields.append("status = ?")
            params.append(status)
        if progress_summary is not None:
            fields.append("progress_summary = ?")
            params.append(progress_summary)
        params.append(thread_id)
        with self._connect() as conn:
            conn.execute(f"UPDATE task_threads SET {', '.join(fields)} WHERE thread_id = ?", params)
        return self.get_thread(thread_id)

    def get_thread(self, thread_id: str) -> dict[str, Any] | None:
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM task_threads WHERE thread_id = ?", (thread_id,)).fetchone()
            return dict(row) if row else None

    def list_threads(self, limit: int = 50) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM task_threads ORDER BY updated_at DESC LIMIT ?", (max(1, min(limit, 200)),)
            ).fetchall()
            return [dict(r) for r in rows]

    def active_threads_count(self) -> int:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT COUNT(*) AS cnt FROM task_threads WHERE status IN ('queued', 'running')"
            ).fetchone()
            return int(row["cnt"]) if row else 0

    def create_routine(
        self,
        name: str,
        schedule_expr: str,
        prompt: str,
        *,
        schedule_type: str = "interval",
        precheck_type: str = "always",
        precheck_target: str = "",
        next_run_ts: float | None = None,
    ) -> dict[str, Any]:
        now = time.time()
        rid = f"rtn_{uuid.uuid4().hex[:12]}"
        due_ts = next_run_ts if next_run_ts is not None else now + 60.0
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO proactive_routines
                (routine_id, name, schedule_type, schedule_expr, precheck_type, precheck_target, prompt, enabled, next_run_ts, last_status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, 'scheduled', ?)
                """,
                (
                    rid,
                    name.strip() or "Proactive Routine",
                    schedule_type,
                    schedule_expr,
                    precheck_type,
                    precheck_target,
                    prompt,
                    due_ts,
                    now,
                ),
            )
        return self.get_routine(rid) or {}

    def get_routine(self, routine_id: str) -> dict[str, Any] | None:
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM proactive_routines WHERE routine_id = ?", (routine_id,)).fetchone()
            return dict(row) if row else None

    def list_routines(self, enabled_only: bool = False) -> list[dict[str, Any]]:
        sql = "SELECT * FROM proactive_routines"
        if enabled_only:
            sql += " WHERE enabled = 1"
        sql += " ORDER BY next_run_ts ASC"
        with self._connect() as conn:
            return [dict(r) for r in conn.execute(sql).fetchall()]

    def delete_routine(self, routine_id: str) -> bool:
        with self._connect() as conn:
            cur = conn.execute("DELETE FROM proactive_routines WHERE routine_id = ?", (routine_id,))
            return cur.rowcount > 0

    def mark_routine_run(
        self,
        routine_id: str,
        *,
        last_status: str,
        next_run_ts: float,
        enabled: bool = True,
        now: float | None = None,
    ) -> None:
        ts = time.time() if now is None else now
        with self._connect() as conn:
            conn.execute(
                """
                UPDATE proactive_routines
                SET last_run_ts = ?, last_status = ?, next_run_ts = ?, enabled = ?
                WHERE routine_id = ?
                """,
                (ts, last_status, next_run_ts, 1 if enabled else 0, routine_id),
            )

    def scheduled_routines_count(self) -> int:
        with self._connect() as conn:
            row = conn.execute("SELECT COUNT(*) AS cnt FROM proactive_routines WHERE enabled = 1").fetchone()
            return int(row["cnt"]) if row else 0

    def save_checkpoint(self, session_id: str, summary: str, open_items: list[str] | None = None) -> dict[str, Any]:
        now = time.time()
        cid = f"chk_{uuid.uuid4().hex[:12]}"
        items_json = json.dumps(open_items or [])
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO context_checkpoints (checkpoint_id, session_id, summary, open_items_json, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (cid, session_id.strip() or "default", summary, items_json, now),
            )
            row = conn.execute("SELECT * FROM context_checkpoints WHERE checkpoint_id = ?", (cid,)).fetchone()
            return self._decode_checkpoint(row) if row else {}

    def list_checkpoints(self, session_id: str | None = None, limit: int = 20) -> list[dict[str, Any]]:
        with self._connect() as conn:
            if session_id:
                rows = conn.execute(
                    "SELECT * FROM context_checkpoints WHERE session_id = ? ORDER BY created_at DESC LIMIT ?",
                    (session_id, max(1, min(limit, 100))),
                ).fetchall()
            else:
                rows = conn.execute(
                    "SELECT * FROM context_checkpoints ORDER BY created_at DESC LIMIT ?",
                    (max(1, min(limit, 100)),),
                ).fetchall()
            return [self._decode_checkpoint(r) for r in rows]

    @staticmethod
    def _decode_checkpoint(row: sqlite3.Row) -> dict[str, Any]:
        d = dict(row)
        try:
            d["open_items"] = json.loads(d.pop("open_items_json", "[]"))
        except ValueError:
            d["open_items"] = []
        return d

    def record_diagnosis(
        self, category: str, summary: str, remedy: str, thread_id: str | None = None
    ) -> dict[str, Any]:
        now = time.time()
        did = f"diag_{uuid.uuid4().hex[:12]}"
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO failure_diagnoses (diag_id, thread_id, category, summary, remedy, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (did, thread_id, category, summary, remedy, now),
            )
            row = conn.execute("SELECT * FROM failure_diagnoses WHERE diag_id = ?", (did,)).fetchone()
            return dict(row) if row else {}

    def latest_diagnosis(self) -> dict[str, Any] | None:
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM failure_diagnoses ORDER BY created_at DESC LIMIT 1").fetchone()
            return dict(row) if row else None

    def kv_set(self, key: str, value: Any, ttl_seconds: float | None = None, now: float | None = None) -> None:
        cur = time.time() if now is None else now
        exp = (cur + max(1.0, float(ttl_seconds))) if ttl_seconds is not None else None
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO kv_store (key, value_json, expires_at, updated_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(key) DO UPDATE SET
                    value_json = excluded.value_json,
                    expires_at = excluded.expires_at,
                    updated_at = excluded.updated_at
                """,
                (key, json.dumps(value), exp, cur),
            )

    def kv_get(self, key: str, default: Any = None, now: float | None = None) -> Any:
        cur = time.time() if now is None else now
        with self._connect() as conn:
            row = conn.execute("SELECT value_json, expires_at FROM kv_store WHERE key = ?", (key,)).fetchone()
            if not row:
                return default
            if row["expires_at"] is not None and float(row["expires_at"]) < cur:
                conn.execute("DELETE FROM kv_store WHERE key = ?", (key,))
                return default
            try:
                return json.loads(row["value_json"])
            except ValueError:
                return default

    def cleanup(
        self,
        *,
        thread_retention_days: float = 7.0,
        routine_retention_days: float = 14.0,
        checkpoint_retention_days: float = 30.0,
        diagnosis_retention_days: float = 14.0,
        keep_latest_threads: int = 100,
        now: float | None = None,
    ) -> dict[str, int]:
        """Automatically prune expired kv entries and old threads/routines/checkpoints/diagnoses."""
        cur = time.time() if now is None else now
        thr_cutoff = cur - max(1.0, thread_retention_days) * 86400.0
        rtn_cutoff = cur - max(1.0, routine_retention_days) * 86400.0
        chk_cutoff = cur - max(1.0, checkpoint_retention_days) * 86400.0
        diag_cutoff = cur - max(1.0, diagnosis_retention_days) * 86400.0
        counts: dict[str, int] = {}
        with self._connect() as conn:
            counts["kv_expired"] = conn.execute(
                "DELETE FROM kv_store WHERE expires_at IS NOT NULL AND expires_at < ?", (cur,)
            ).rowcount
            counts["threads_pruned"] = conn.execute(
                """
                DELETE FROM task_threads
                WHERE status NOT IN ('queued', 'running')
                  AND updated_at < ?
                  AND thread_id NOT IN (
                    SELECT thread_id FROM task_threads ORDER BY updated_at DESC LIMIT ?
                  )
                """,
                (thr_cutoff, max(10, keep_latest_threads)),
            ).rowcount
            counts["routines_pruned"] = conn.execute(
                "DELETE FROM proactive_routines WHERE enabled = 0 AND created_at < ?", (rtn_cutoff,)
            ).rowcount
            counts["checkpoints_pruned"] = conn.execute(
                "DELETE FROM context_checkpoints WHERE created_at < ?", (chk_cutoff,)
            ).rowcount
            counts["diagnoses_pruned"] = conn.execute(
                "DELETE FROM failure_diagnoses WHERE created_at < ?", (diag_cutoff,)
            ).rowcount
            conn.execute("PRAGMA optimize")
        return counts


_SHARED_STORE: RuntimeStore | None = None


def get_runtime_store() -> RuntimeStore:
    """Return process-wide singleton RuntimeStore sharing /data/agy_runtime.db."""
    global _SHARED_STORE
    if _SHARED_STORE is None:
        _SHARED_STORE = RuntimeStore()
    return _SHARED_STORE
