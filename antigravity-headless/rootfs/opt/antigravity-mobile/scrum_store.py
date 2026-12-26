"""Scrum task, subtask, and settings store supporting both MariaDB (HA add-on) and SQLite."""

from __future__ import annotations

import json
import logging
import os
import time
import uuid
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path
from typing import Any

import scrum_db as _db
from scrum_db import _DBCursorWrapper, resolve_mariadb_config

logger = logging.getLogger("antigravity.scrum_store")

__all__ = [
    "DEFAULT_SCRUM_SETTINGS",
    "PRIORITY_ORDER",
    "VALID_STATUSES",
    "ScrumStore",
    "_DBCursorWrapper",
    "get_scrum_store",
    "resolve_mariadb_config",
]

PRIORITY_ORDER = {"P0": 0, "P1": 1, "P2": 2, "P3": 3}
VALID_STATUSES = ("backlog", "planned", "queued", "running", "paused_quota", "done", "failed")
DEFAULT_SCRUM_SETTINGS: dict[str, Any] = {
    "default_model": "hydrogen",
    "default_thinking": "medium",
    "omnifilter_enabled": True,
    "omnifilter_model": "auto/smart",
    "omnifilter_mode": "auto_apply",
    "auto_dispatch_enabled": True,
    "auto_quota_recovery": True,
    "workspace_roots": ["/homeassistant", "/config", "/workspaces", "/root/GitHub"],
    "custom_repos": [],
}


class ScrumStore:
    """Persistent Scrum tasks, subtasks, and settings store (MariaDB or SQLite)."""

    def __init__(
        self,
        *,
        sqlite_path: str | Path | None = None,
        mariadb_config: dict[str, Any] | None = None,
        force_sqlite: bool = False,
    ) -> None:
        self.sqlite_path = Path(sqlite_path or os.environ.get("AGY_RUNTIME_DB") or _db.default_sqlite_path())
        self.mariadb_config = None if force_sqlite else (mariadb_config or resolve_mariadb_config())
        self.backend = "sqlite"
        if self.mariadb_config is not None and _db.pymysql is not None:
            try:
                _db.init_mariadb_schema(self.sqlite_path, self.mariadb_config)
                self.backend = "mariadb"
            except Exception as exc:
                mode = (os.environ.get("AGY_DB_BACKEND") or "auto").strip().lower()
                if mode == "mariadb":
                    logger.warning("MariaDB init failed (%s); falling back to SQLite", exc)
                else:
                    logger.info("MariaDB unavailable in auto mode (%s); using SQLite", exc)
                self.mariadb_config = None
                self.backend = "sqlite"
        if self.backend == "sqlite":
            self.sqlite_path.parent.mkdir(parents=True, exist_ok=True)
            _db.init_sqlite_schema(self.sqlite_path)

    def backend_info(self) -> dict[str, Any]:
        if self.backend == "mariadb" and self.mariadb_config:
            return {
                "backend": "mariadb",
                "host": self.mariadb_config["host"],
                "port": self.mariadb_config["port"],
                "database": self.mariadb_config["database"],
            }
        return {"backend": "sqlite", "path": str(self.sqlite_path)}

    @contextmanager
    def _conn(self) -> Iterator[_DBCursorWrapper]:
        with _db.open_db_connection(self.backend, self.sqlite_path, self.mariadb_config) as cur:
            yield cur

    def get_settings(self) -> dict[str, Any]:
        merged = dict(DEFAULT_SCRUM_SETTINGS)
        with self._conn() as cur:
            cur.execute("SELECT setting_key, value_json FROM scrum_settings")
            for row in cur.fetchall():
                try:
                    merged[str(row["setting_key"])] = json.loads(str(row["value_json"]))
                except ValueError:
                    continue
        return merged

    def update_settings(self, patch: dict[str, Any]) -> dict[str, Any]:
        now = time.time()
        allowed_keys = set(DEFAULT_SCRUM_SETTINGS.keys())
        with self._conn() as cur:
            for k, v in patch.items():
                if k not in allowed_keys:
                    continue
                payload = json.dumps(v)
                if self.backend == "mariadb":
                    cur.execute(
                        "INSERT INTO scrum_settings (setting_key, value_json, updated_at) VALUES (?, ?, ?) "
                        "ON DUPLICATE KEY UPDATE value_json = VALUES(value_json), updated_at = VALUES(updated_at)",
                        (k, payload, now),
                    )
                else:
                    cur.execute(
                        "INSERT INTO scrum_settings (setting_key, value_json, updated_at) VALUES (?, ?, ?) "
                        "ON CONFLICT(setting_key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at",
                        (k, payload, now),
                    )
        return self.get_settings()

    def list_tasks(self, *, status: str | None = None, limit: int = 200) -> list[dict[str, Any]]:
        with self._conn() as cur:
            if status:
                cur.execute(
                    "SELECT * FROM scrum_tasks WHERE status = ? ORDER BY priority ASC, created_at ASC LIMIT ?",
                    (status, max(1, min(limit, 500))),
                )
            else:
                cur.execute(
                    "SELECT * FROM scrum_tasks ORDER BY priority ASC, created_at ASC LIMIT ?",
                    (max(1, min(limit, 500)),),
                )
            tasks = cur.fetchall()
            cur.execute("SELECT * FROM scrum_subtasks ORDER BY created_at ASC")
            subtasks_by_task: dict[str, list[dict[str, Any]]] = {}
            for st in cur.fetchall():
                subtasks_by_task.setdefault(str(st["task_id"]), []).append(st)
        for t in tasks:
            t["subtasks"] = subtasks_by_task.get(str(t["task_id"]), [])
        return tasks

    def get_task(self, task_id: str) -> dict[str, Any] | None:
        with self._conn() as cur:
            cur.execute("SELECT * FROM scrum_tasks WHERE task_id = ?", (task_id,))
            row = cur.fetchone()
            if not row:
                return None
            cur.execute("SELECT * FROM scrum_subtasks WHERE task_id = ? ORDER BY created_at ASC", (task_id,))
            row["subtasks"] = cur.fetchall()
            return row

    def upsert_task(self, data: dict[str, Any]) -> dict[str, Any]:
        now = time.time()
        tid = str(data.get("task_id") or "").strip()
        existing = self.get_task(tid) if tid else None
        settings = self.get_settings()
        base = existing or {}

        prio = str(data.get("priority") or base.get("priority") or "P2").upper()
        if prio not in PRIORITY_ORDER:
            prio = "P2"
        status = str(data.get("status") or base.get("status") or "backlog").lower()
        if status not in VALID_STATUSES:
            status = "backlog"

        def _val(key: str, default: Any = "") -> Any:
            return data.get(key) if key in data else base.get(key, default)

        prompt = str(_val("prompt") or "").strip()
        raw_prompt = str(_val("raw_prompt") or prompt).strip()
        title = str(_val("title") or (prompt[:60] or "Untitled Task")).strip()
        repo_path = str(_val("repo_path") or "").strip()
        model = str(_val("model") or settings["default_model"]).strip()
        thinking = str(_val("thinking_level") or settings["default_thinking"]).strip()
        schedule_at = _val("schedule_at", None)
        cron_expr = str(_val("cron_expr") or "").strip()
        session_id = _val("session_id", None)
        thread_id = _val("thread_id", None)
        prefilter_mode = str(_val("prefilter_mode") or "auto").strip()
        error_summary = str(_val("error_summary") or "")
        resume_after = _val("resume_after", None)

        with self._conn() as cur:
            if existing is None:
                tid = tid or f"scr_{uuid.uuid4().hex[:12]}"
                cur.execute(
                    """
                    INSERT INTO scrum_tasks (
                        task_id, title, repo_path, prompt, raw_prompt, priority, status,
                        model, thinking_level, schedule_at, cron_expr, session_id, thread_id,
                        prefilter_mode, error_summary, resume_after, created_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        tid,
                        title,
                        repo_path,
                        prompt,
                        raw_prompt,
                        prio,
                        status,
                        model,
                        thinking,
                        schedule_at,
                        cron_expr,
                        session_id,
                        thread_id,
                        prefilter_mode,
                        error_summary,
                        resume_after,
                        now,
                        now,
                    ),
                )
            else:
                cur.execute(
                    """
                    UPDATE scrum_tasks SET
                        title = ?, repo_path = ?, prompt = ?, raw_prompt = ?, priority = ?,
                        status = ?, model = ?, thinking_level = ?, schedule_at = ?, cron_expr = ?,
                        session_id = ?, thread_id = ?, prefilter_mode = ?, error_summary = ?,
                        resume_after = ?, updated_at = ?
                    WHERE task_id = ?
                    """,
                    (
                        title,
                        repo_path,
                        prompt,
                        raw_prompt,
                        prio,
                        status,
                        model,
                        thinking,
                        schedule_at,
                        cron_expr,
                        session_id,
                        thread_id,
                        prefilter_mode,
                        error_summary,
                        resume_after,
                        now,
                        tid,
                    ),
                )
        return self.get_task(tid) or {}

    def delete_task(self, task_id: str) -> bool:
        with self._conn() as cur:
            cur.execute("DELETE FROM scrum_subtasks WHERE task_id = ?", (task_id,))
            cur.execute("DELETE FROM scrum_tasks WHERE task_id = ?", (task_id,))
            return cur.rowcount > 0

    def add_subtask(
        self, task_id: str, prompt: str, *, status: str = "pending", acp_queue_id: str | None = None
    ) -> dict[str, Any]:
        now = time.time()
        sid = f"sub_{uuid.uuid4().hex[:12]}"
        with self._conn() as cur:
            cur.execute(
                """
                INSERT INTO scrum_subtasks (subtask_id, task_id, prompt, status, acp_queue_id, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (sid, task_id, prompt.strip(), status, acp_queue_id, now),
            )
            cur.execute("SELECT * FROM scrum_subtasks WHERE subtask_id = ?", (sid,))
            return cur.fetchone() or {}

    def update_subtask(self, subtask_id: str, *, status: str | None = None, acp_queue_id: str | None = None) -> None:
        fields: list[str] = []
        params: list[Any] = []
        if status is not None:
            fields.append("status = ?")
            params.append(status)
        if acp_queue_id is not None:
            fields.append("acp_queue_id = ?")
            params.append(acp_queue_id)
        if not fields:
            return
        params.append(subtask_id)
        with self._conn() as cur:
            cur.execute(f"UPDATE scrum_subtasks SET {', '.join(fields)} WHERE subtask_id = ?", params)

    def next_due_task(self, now: float | None = None) -> dict[str, Any] | None:
        """Return the highest-priority due task from 'queued' or 'planned'."""
        cur_ts = time.time() if now is None else now
        with self._conn() as cur:
            cur.execute(
                """
                SELECT * FROM scrum_tasks
                WHERE status IN ('queued', 'planned')
                  AND (schedule_at IS NULL OR schedule_at <= ?)
                ORDER BY
                  CASE status WHEN 'queued' THEN 0 ELSE 1 END ASC,
                  priority ASC,
                  created_at ASC
                LIMIT 1
                """,
                (cur_ts,),
            )
            row = cur.fetchone()
            if not row:
                return None
            cur.execute("SELECT * FROM scrum_subtasks WHERE task_id = ? ORDER BY created_at ASC", (row["task_id"],))
            row["subtasks"] = cur.fetchall()
            return row

    def list_paused_quota_tasks(self, now: float | None = None) -> list[dict[str, Any]]:
        cur_ts = time.time() if now is None else now
        with self._conn() as cur:
            cur.execute(
                """
                SELECT * FROM scrum_tasks
                WHERE status = 'paused_quota'
                  AND (resume_after IS NULL OR resume_after <= ?)
                ORDER BY priority ASC, created_at ASC
                """,
                (cur_ts,),
            )
            return cur.fetchall()


_SHARED_SCRUM_STORE: ScrumStore | None = None


def get_scrum_store() -> ScrumStore:
    """Return process-wide singleton ScrumStore (MariaDB or SQLite)."""
    global _SHARED_SCRUM_STORE
    if _SHARED_SCRUM_STORE is None:
        _SHARED_SCRUM_STORE = ScrumStore()
    return _SHARED_SCRUM_STORE
