"""Scrum task, subtask, and settings store supporting both MariaDB (HA add-on) and SQLite."""

from __future__ import annotations

import json
import logging
import os
import sqlite3
import time
import urllib.error
import urllib.request
import uuid
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.scrum_store")

try:
    import pymysql
    import pymysql.cursors
except ImportError:  # pragma: no cover - optional in local dev without pymysql
    pymysql = None  # type: ignore[assignment]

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


def _default_sqlite_path() -> Path:
    data_dir = Path("/data") if Path("/data").is_dir() else Path("./data")
    data_dir.mkdir(parents=True, exist_ok=True)
    return data_dir / "agy_runtime.db"


def _fetch_supervisor_mysql() -> dict[str, Any] | None:
    """Query Home Assistant Supervisor for the MariaDB add-on service credentials."""
    token = os.environ.get("SUPERVISOR_TOKEN", "").strip()
    if not token:
        return None
    req = urllib.request.Request(
        "http://supervisor/services/mysql",
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=4.0) as resp:
            if resp.status != 200:
                return None
            payload = json.loads(resp.read().decode("utf-8"))
            data = payload.get("data") if isinstance(payload, dict) else None
            if isinstance(data, dict) and data.get("host"):
                return data
    except (urllib.error.URLError, TimeoutError, ValueError, OSError) as exc:
        logger.debug("Supervisor mysql service unavailable: %s", exc)
    return None


def resolve_mariadb_config() -> dict[str, Any] | None:
    """Resolve MariaDB connection config from env vars or HA Supervisor."""
    backend = os.environ.get("AGY_DB_BACKEND", "auto").strip().lower()
    if backend == "sqlite" or pymysql is None:
        return None

    host = os.environ.get("AGY_MARIADB_HOST", "").strip()
    port = int(os.environ.get("AGY_MARIADB_PORT", "3306") or "3306")
    user = os.environ.get("AGY_MARIADB_USER", "").strip()
    password = os.environ.get("AGY_MARIADB_PASSWORD", "").strip()
    database = os.environ.get("AGY_MARIADB_DATABASE", "antigravity_headless").strip() or "antigravity_headless"

    if host and user:
        return {"host": host, "port": port, "user": user, "password": password, "database": database}

    sup = _fetch_supervisor_mysql()
    if sup:
        return {
            "host": str(sup["host"]),
            "port": int(sup.get("port") or 3306),
            "user": str(sup.get("username") or sup.get("user") or "root"),
            "password": str(sup.get("password") or ""),
            "database": os.environ.get("AGY_MARIADB_DATABASE", "antigravity_headless").strip()
            or "antigravity_headless",
        }
    return None


class _DBCursorWrapper:
    """Normalizes `?` vs `%s` placeholders and dict row returns across SQLite and MariaDB."""

    def __init__(self, backend: str, cursor: Any) -> None:
        self._backend = backend
        self._cursor = cursor

    def execute(self, sql: str, params: tuple[Any, ...] | list[Any] = ()) -> Any:
        q = sql.replace("?", "%s") if self._backend == "mariadb" else sql
        self._cursor.execute(q, tuple(params))
        return self._cursor

    def fetchone(self) -> dict[str, Any] | None:
        row = self._cursor.fetchone()
        return dict(row) if row is not None else None

    def fetchall(self) -> list[dict[str, Any]]:
        return [dict(r) for r in self._cursor.fetchall()]

    @property
    def rowcount(self) -> int:
        return int(getattr(self._cursor, "rowcount", 0))


class ScrumStore:
    """Persistent Scrum tasks, subtasks, and settings store (MariaDB or SQLite)."""

    def __init__(
        self,
        *,
        sqlite_path: str | Path | None = None,
        mariadb_config: dict[str, Any] | None = None,
        force_sqlite: bool = False,
    ) -> None:
        self.sqlite_path = Path(sqlite_path or os.environ.get("AGY_RUNTIME_DB") or _default_sqlite_path())
        self.mariadb_config = None if force_sqlite else (mariadb_config or resolve_mariadb_config())
        self.backend = "sqlite"
        if self.mariadb_config is not None and pymysql is not None:
            try:
                self._init_mariadb()
                self.backend = "mariadb"
            except Exception as exc:
                logger.warning("MariaDB init failed (%s); falling back to SQLite", exc)
                self.mariadb_config = None
                self.backend = "sqlite"
        if self.backend == "sqlite":
            self.sqlite_path.parent.mkdir(parents=True, exist_ok=True)
            self._init_sqlite()

    def backend_info(self) -> dict[str, Any]:
        if self.backend == "mariadb" and self.mariadb_config:
            return {
                "backend": "mariadb",
                "host": self.mariadb_config["host"],
                "port": self.mariadb_config["port"],
                "database": self.mariadb_config["database"],
            }
        return {"backend": "sqlite", "path": str(self.sqlite_path)}

    def _init_mariadb(self) -> None:
        cfg = self.mariadb_config
        assert cfg is not None and pymysql is not None
        conn = pymysql.connect(
            host=cfg["host"],
            port=int(cfg["port"]),
            user=cfg["user"],
            password=cfg["password"],
            charset="utf8mb4",
            autocommit=True,
        )
        try:
            with conn.cursor() as cur:
                db_name = cfg["database"].replace("`", "")
                cur.execute(
                    f"CREATE DATABASE IF NOT EXISTS `{db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
                )
        finally:
            conn.close()

        with self._conn() as cur:
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS scrum_tasks (
                    task_id VARCHAR(64) PRIMARY KEY,
                    title VARCHAR(255) NOT NULL,
                    repo_path VARCHAR(512) NOT NULL DEFAULT '',
                    prompt MEDIUMTEXT NOT NULL,
                    raw_prompt MEDIUMTEXT NOT NULL,
                    priority VARCHAR(8) NOT NULL DEFAULT 'P2',
                    status VARCHAR(32) NOT NULL DEFAULT 'backlog',
                    model VARCHAR(128) NOT NULL DEFAULT 'hydrogen',
                    thinking_level VARCHAR(32) NOT NULL DEFAULT 'medium',
                    schedule_at DOUBLE NULL,
                    cron_expr VARCHAR(64) NOT NULL DEFAULT '',
                    session_id VARCHAR(128) NULL,
                    thread_id VARCHAR(64) NULL,
                    prefilter_mode VARCHAR(32) NOT NULL DEFAULT 'auto',
                    error_summary TEXT NOT NULL,
                    resume_after DOUBLE NULL,
                    created_at DOUBLE NOT NULL,
                    updated_at DOUBLE NOT NULL,
                    INDEX idx_scrum_status_prio (status, priority, created_at)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                """
            )
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS scrum_subtasks (
                    subtask_id VARCHAR(64) PRIMARY KEY,
                    task_id VARCHAR(64) NOT NULL,
                    prompt MEDIUMTEXT NOT NULL,
                    status VARCHAR(32) NOT NULL DEFAULT 'pending',
                    acp_queue_id VARCHAR(128) NULL,
                    created_at DOUBLE NOT NULL,
                    INDEX idx_subtasks_task (task_id, created_at)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                """
            )
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS scrum_settings (
                    setting_key VARCHAR(128) PRIMARY KEY,
                    value_json MEDIUMTEXT NOT NULL,
                    updated_at DOUBLE NOT NULL
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                """
            )

    def _init_sqlite(self) -> None:
        with self._conn() as cur:
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS scrum_tasks (
                    task_id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    repo_path TEXT NOT NULL DEFAULT '',
                    prompt TEXT NOT NULL,
                    raw_prompt TEXT NOT NULL,
                    priority TEXT NOT NULL DEFAULT 'P2',
                    status TEXT NOT NULL DEFAULT 'backlog',
                    model TEXT NOT NULL DEFAULT 'hydrogen',
                    thinking_level TEXT NOT NULL DEFAULT 'medium',
                    schedule_at REAL,
                    cron_expr TEXT NOT NULL DEFAULT '',
                    session_id TEXT,
                    thread_id TEXT,
                    prefilter_mode TEXT NOT NULL DEFAULT 'auto',
                    error_summary TEXT NOT NULL DEFAULT '',
                    resume_after REAL,
                    created_at REAL NOT NULL,
                    updated_at REAL NOT NULL
                )
                """
            )
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS scrum_subtasks (
                    subtask_id TEXT PRIMARY KEY,
                    task_id TEXT NOT NULL,
                    prompt TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'pending',
                    acp_queue_id TEXT,
                    created_at REAL NOT NULL
                )
                """
            )
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS scrum_settings (
                    setting_key TEXT PRIMARY KEY,
                    value_json TEXT NOT NULL,
                    updated_at REAL NOT NULL
                )
                """
            )
            cur.execute("CREATE INDEX IF NOT EXISTS idx_scrum_status_prio ON scrum_tasks(status, priority, created_at)")
            cur.execute("CREATE INDEX IF NOT EXISTS idx_subtasks_task ON scrum_subtasks(task_id, created_at)")

    @contextmanager
    def _conn(self) -> Iterator[_DBCursorWrapper]:
        if self.backend == "mariadb" or (self.mariadb_config is not None and self.backend != "sqlite"):
            cfg = self.mariadb_config
            assert cfg is not None and pymysql is not None
            conn = pymysql.connect(
                host=cfg["host"],
                port=int(cfg["port"]),
                user=cfg["user"],
                password=cfg["password"],
                database=cfg["database"],
                charset="utf8mb4",
                cursorclass=pymysql.cursors.DictCursor,
                autocommit=False,
            )
            try:
                cur = conn.cursor()
                yield _DBCursorWrapper("mariadb", cur)
                conn.commit()
            except Exception:
                conn.rollback()
                raise
            finally:
                conn.close()
            return

        conn_sq = sqlite3.connect(str(self.sqlite_path), timeout=15.0)
        conn_sq.row_factory = sqlite3.Row
        conn_sq.execute("PRAGMA journal_mode=WAL")
        try:
            cur_sq = conn_sq.cursor()
            yield _DBCursorWrapper("sqlite", cur_sq)
            conn_sq.commit()
        except Exception:
            conn_sq.rollback()
            raise
        finally:
            conn_sq.close()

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

        prio = str(data.get("priority") or (existing or {}).get("priority") or "P2").upper()
        if prio not in PRIORITY_ORDER:
            prio = "P2"
        status = str(data.get("status") or (existing or {}).get("status") or "backlog").lower()
        if status not in VALID_STATUSES:
            status = "backlog"

        prompt = str(data.get("prompt") if "prompt" in data else (existing or {}).get("prompt") or "").strip()
        raw_prompt = str(
            data.get("raw_prompt") if "raw_prompt" in data else (existing or {}).get("raw_prompt") or prompt
        ).strip()
        title = str(
            data.get("title") if "title" in data else (existing or {}).get("title") or (prompt[:60] or "Untitled Task")
        ).strip()
        repo_path = str(
            data.get("repo_path") if "repo_path" in data else (existing or {}).get("repo_path") or ""
        ).strip()
        model = str(
            data.get("model") if "model" in data else (existing or {}).get("model") or settings["default_model"]
        ).strip()
        thinking = str(
            data.get("thinking_level")
            if "thinking_level" in data
            else (existing or {}).get("thinking_level") or settings["default_thinking"]
        ).strip()
        schedule_at = data.get("schedule_at") if "schedule_at" in data else (existing or {}).get("schedule_at")
        cron_expr = str(
            data.get("cron_expr") if "cron_expr" in data else (existing or {}).get("cron_expr") or ""
        ).strip()
        session_id = data.get("session_id") if "session_id" in data else (existing or {}).get("session_id")
        thread_id = data.get("thread_id") if "thread_id" in data else (existing or {}).get("thread_id")
        prefilter_mode = str(
            data.get("prefilter_mode") if "prefilter_mode" in data else (existing or {}).get("prefilter_mode") or "auto"
        ).strip()
        error_summary = str(
            data.get("error_summary") if "error_summary" in data else (existing or {}).get("error_summary") or ""
        )
        resume_after = data.get("resume_after") if "resume_after" in data else (existing or {}).get("resume_after")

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
