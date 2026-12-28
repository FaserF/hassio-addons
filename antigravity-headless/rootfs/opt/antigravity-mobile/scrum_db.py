"""Database connection, backend discovery, and schema setup for ScrumStore."""

from __future__ import annotations

import json
import logging
import os
import sqlite3
import urllib.error
import urllib.request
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

try:
    import psycopg
    from psycopg.rows import dict_row as _pg_dict_row
except ImportError:  # pragma: no cover - optional in local dev without psycopg
    psycopg = None  # type: ignore[assignment]
    _pg_dict_row = None  # type: ignore[assignment]


def resolve_pg_dsn() -> str:
    """Resolve external Postgres DSN (reusing mcphub-postgres/faserf_scrum)."""
    mode = os.environ.get("AGY_DB_BACKEND", "auto").strip().lower()
    if mode in ("sqlite", "mariadb") or psycopg is None:
        return ""
    for key in ("SCRUM_PG_DSN", "SCRUM_DATABASE_URL", "DATABASE_URL"):
        val = os.environ.get(key, "").strip()
        if val.startswith(("postgres://", "postgresql://")):
            return val
    opts_path = Path(os.environ.get("AGY_OPTIONS_FILE", "/data/options.json"))
    if opts_path.is_file():
        try:
            opts = json.loads(opts_path.read_text(encoding="utf-8"))
            val = str(opts.get("scrum_pg_dsn") or "").strip()
            if val.startswith(("postgres://", "postgresql://")):
                return val
        except (OSError, ValueError, TypeError):
            logger.debug("Could not read scrum_pg_dsn from %s", opts_path)
    return ""


def redact_pg_dsn(dsn: str) -> dict[str, Any]:
    """Return safe host/port/database metadata without credentials."""
    from urllib.parse import urlparse

    p = urlparse(dsn)
    return {"host": p.hostname or "", "port": p.port or 5432, "database": (p.path or "").lstrip("/") or "postgres"}


def default_sqlite_path() -> Path:
    """Resolve the default SQLite path for the runtime database."""
    data_dir = Path("/data") if Path("/data").is_dir() else Path("./data")
    data_dir.mkdir(parents=True, exist_ok=True)
    return data_dir / "agy_runtime.db"


def fetch_supervisor_mysql() -> dict[str, Any] | None:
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

    sup = fetch_supervisor_mysql()
    if sup:
        return {
            "host": str(sup["host"]),
            "port": int(sup.get("port") or 3306),
            "user": str(sup.get("username") or sup.get("user") or "root"),
            "password": str(sup.get("password") or ""),
            "database": database,
        }
    return None


class _DBCursorWrapper:
    """Normalizes `?` vs `%s` placeholders and dict row returns across SQLite and MariaDB."""

    def __init__(self, backend: str, cursor: Any) -> None:
        self._backend = backend
        self._cursor = cursor

    def execute(self, sql: str, params: tuple[Any, ...] | list[Any] = ()) -> Any:
        q = sql.replace("?", "%s") if self._backend in ("mariadb", "postgres") else sql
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


@contextmanager
def open_db_connection(
    backend: str,
    sqlite_path: Path,
    mariadb_config: dict[str, Any] | None,
    pg_dsn: str = "",
) -> Iterator[_DBCursorWrapper]:
    """Open a transactional cursor wrapper against Postgres, MariaDB, or SQLite."""
    if backend == "postgres" and pg_dsn and psycopg is not None:
        conn_pg = psycopg.connect(pg_dsn, row_factory=_pg_dict_row, connect_timeout=8)
        try:
            with conn_pg.cursor() as cur_pg:
                yield _DBCursorWrapper("postgres", cur_pg)
            conn_pg.commit()
        except Exception:
            conn_pg.rollback()
            raise
        finally:
            conn_pg.close()
        return
    if backend == "mariadb" or (mariadb_config is not None and backend != "sqlite"):
        assert mariadb_config is not None and pymysql is not None
        conn = pymysql.connect(
            host=mariadb_config["host"],
            port=int(mariadb_config["port"]),
            user=mariadb_config["user"],
            password=mariadb_config["password"],
            database=mariadb_config["database"],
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

    conn_sq = sqlite3.connect(str(sqlite_path), timeout=30.0)
    conn_sq.row_factory = sqlite3.Row
    conn_sq.execute("PRAGMA busy_timeout=30000")
    conn_sq.execute("PRAGMA journal_mode=WAL")
    conn_sq.execute("PRAGMA synchronous=NORMAL")
    try:
        cur_sq = conn_sq.cursor()
        yield _DBCursorWrapper("sqlite", cur_sq)
        conn_sq.commit()
    except Exception:
        conn_sq.rollback()
        raise
    finally:
        conn_sq.close()


def init_postgres_schema(pg_dsn: str) -> None:
    """Create Postgres Scrum tables and idempotent extra columns."""
    with open_db_connection("postgres", Path("."), None, pg_dsn) as cur:
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS scrum_tasks (
                task_id VARCHAR(64) PRIMARY KEY, title TEXT NOT NULL, repo_path TEXT NOT NULL DEFAULT '',
                prompt TEXT NOT NULL, raw_prompt TEXT NOT NULL, priority VARCHAR(8) NOT NULL DEFAULT 'P2',
                status VARCHAR(32) NOT NULL DEFAULT 'backlog', model VARCHAR(128) NOT NULL DEFAULT 'hydrogen',
                thinking_level VARCHAR(32) NOT NULL DEFAULT 'medium', schedule_at DOUBLE PRECISION,
                cron_expr VARCHAR(64) NOT NULL DEFAULT '', session_id VARCHAR(128), thread_id VARCHAR(128),
                prefilter_mode VARCHAR(32) NOT NULL DEFAULT 'auto', error_summary TEXT NOT NULL DEFAULT '',
                resume_after DOUBLE PRECISION, created_at DOUBLE PRECISION NOT NULL,
                updated_at DOUBLE PRECISION NOT NULL
            )
            """
        )
        cur.execute(
            "CREATE TABLE IF NOT EXISTS scrum_subtasks (subtask_id VARCHAR(64) PRIMARY KEY, "
            "task_id VARCHAR(64) NOT NULL, prompt TEXT NOT NULL, status VARCHAR(32) NOT NULL DEFAULT 'pending', "
            "acp_queue_id VARCHAR(128), created_at DOUBLE PRECISION NOT NULL)"
        )
        cur.execute(
            "CREATE TABLE IF NOT EXISTS scrum_settings (setting_key VARCHAR(128) PRIMARY KEY, "
            "value_json TEXT NOT NULL, updated_at DOUBLE PRECISION NOT NULL)"
        )
        cur.execute(
            "CREATE TABLE IF NOT EXISTS scrum_comments (comment_id VARCHAR(64) PRIMARY KEY, "
            "task_id VARCHAR(64) NOT NULL, author VARCHAR(128) NOT NULL DEFAULT 'agent', "
            "visibility VARCHAR(16) NOT NULL DEFAULT 'internal', kind VARCHAR(32) NOT NULL DEFAULT 'note', "
            "body TEXT NOT NULL, github_comment_id VARCHAR(128) NOT NULL DEFAULT '', "
            "synced_at DOUBLE PRECISION, created_at DOUBLE PRECISION NOT NULL)"
        )
        for col_name, sqlite_def, _mariadb_def in _SCRUM_EXTRA_COLUMNS:
            pg_def = sqlite_def.replace("REAL", "DOUBLE PRECISION")
            cur.execute(f"ALTER TABLE scrum_tasks ADD COLUMN IF NOT EXISTS {col_name} {pg_def}")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_scrum_status_prio ON scrum_tasks(status, priority, created_at)")


def init_mariadb_schema(sqlite_path: Path, cfg: dict[str, Any]) -> None:
    """Create the MariaDB database and Scrum tables if missing."""
    assert pymysql is not None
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
            cur.execute(f"CREATE DATABASE IF NOT EXISTS `{db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
    finally:
        conn.close()

    with open_db_connection("mariadb", sqlite_path, cfg) as cur:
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
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS scrum_comments (
                comment_id VARCHAR(64) PRIMARY KEY,
                task_id VARCHAR(64) NOT NULL,
                author VARCHAR(128) NOT NULL DEFAULT 'agent',
                visibility VARCHAR(16) NOT NULL DEFAULT 'internal',
                kind VARCHAR(32) NOT NULL DEFAULT 'note',
                body MEDIUMTEXT NOT NULL,
                github_comment_id VARCHAR(128) NOT NULL DEFAULT '',
                synced_at DOUBLE NULL,
                created_at DOUBLE NOT NULL,
                INDEX idx_scrum_comments_task (task_id, created_at)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
            """
        )
        _ensure_scrum_columns(cur, "mariadb")


def init_sqlite_schema(sqlite_path: Path) -> None:
    """Create the SQLite Scrum tables and indexes if missing."""
    with open_db_connection("sqlite", sqlite_path, None) as cur:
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
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS scrum_comments (
                comment_id TEXT PRIMARY KEY,
                task_id TEXT NOT NULL,
                author TEXT NOT NULL DEFAULT 'agent',
                visibility TEXT NOT NULL DEFAULT 'internal',
                kind TEXT NOT NULL DEFAULT 'note',
                body TEXT NOT NULL,
                github_comment_id TEXT NOT NULL DEFAULT '',
                synced_at REAL,
                created_at REAL NOT NULL
            )
            """
        )
        cur.execute("CREATE INDEX IF NOT EXISTS idx_scrum_status_prio ON scrum_tasks(status, priority, created_at)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_subtasks_task ON scrum_subtasks(task_id, created_at)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_scrum_comments_task ON scrum_comments(task_id, created_at)")
        _ensure_scrum_columns(cur, "sqlite")


_SCRUM_EXTRA_COLUMNS: tuple[tuple[str, str, str], ...] = (
    ("repo_full_name", "TEXT NOT NULL DEFAULT ''", "VARCHAR(255) NOT NULL DEFAULT ''"),
    ("target_node", "TEXT NOT NULL DEFAULT ''", "VARCHAR(64) NOT NULL DEFAULT ''"),
    ("source", "TEXT NOT NULL DEFAULT 'manual'", "VARCHAR(32) NOT NULL DEFAULT 'manual'"),
    ("skill_preset", "TEXT NOT NULL DEFAULT ''", "VARCHAR(64) NOT NULL DEFAULT ''"),
    ("autonomy_mode", "TEXT NOT NULL DEFAULT 'branch_pr'", "VARCHAR(32) NOT NULL DEFAULT 'branch_pr'"),
    ("branch_name", "TEXT NOT NULL DEFAULT ''", "VARCHAR(255) NOT NULL DEFAULT ''"),
    ("pr_url", "TEXT NOT NULL DEFAULT ''", "VARCHAR(512) NOT NULL DEFAULT ''"),
    ("pr_number", "INTEGER", "INT NULL"),
    ("issue_number", "INTEGER", "INT NULL"),
    ("issue_url", "TEXT NOT NULL DEFAULT ''", "VARCHAR(512) NOT NULL DEFAULT ''"),
    ("github_project_item_id", "TEXT NOT NULL DEFAULT ''", "VARCHAR(128) NOT NULL DEFAULT ''"),
    ("github_project_number", "INTEGER", "INT NULL"),
    ("github_synced_at", "REAL", "DOUBLE NULL"),
    ("claimed_by", "TEXT NOT NULL DEFAULT ''", "VARCHAR(128) NOT NULL DEFAULT ''"),
    ("progress_summary", "TEXT NOT NULL DEFAULT ''", "TEXT NOT NULL"),
    ("last_heartbeat_at", "REAL", "DOUBLE NULL"),
    ("dedup_key", "TEXT NOT NULL DEFAULT ''", "VARCHAR(255) NOT NULL DEFAULT ''"),
    ("executor", "TEXT NOT NULL DEFAULT 'auto'", "VARCHAR(32) NOT NULL DEFAULT 'auto'"),
    ("resolved_executor", "TEXT NOT NULL DEFAULT ''", "VARCHAR(32) NOT NULL DEFAULT ''"),
    ("escalated_from_paseo", "INTEGER NOT NULL DEFAULT 0", "TINYINT(1) NOT NULL DEFAULT 0"),
    ("paseo_session_id", "TEXT NOT NULL DEFAULT ''", "VARCHAR(128) NOT NULL DEFAULT ''"),
    ("paseo_provider", "TEXT NOT NULL DEFAULT ''", "VARCHAR(64) NOT NULL DEFAULT ''"),
    ("paseo_mode", "TEXT NOT NULL DEFAULT ''", "VARCHAR(32) NOT NULL DEFAULT ''"),
    ("paseo_attempts", "INTEGER NOT NULL DEFAULT 0", "INT NOT NULL DEFAULT 0"),
    ("worktree_path", "TEXT NOT NULL DEFAULT ''", "VARCHAR(512) NOT NULL DEFAULT ''"),
    ("sandbox_status", "TEXT NOT NULL DEFAULT ''", "VARCHAR(32) NOT NULL DEFAULT ''"),
    ("sandbox_url", "TEXT NOT NULL DEFAULT ''", "VARCHAR(512) NOT NULL DEFAULT ''"),
    ("sandbox_evidence_json", "TEXT NOT NULL DEFAULT '{}'", "MEDIUMTEXT NOT NULL"),
)


def _ensure_scrum_columns(cur: _DBCursorWrapper, backend: str) -> None:
    """Idempotently add upgraded Scrum autonomy and GitHub Projects columns."""
    existing: set[str] = set()
    if backend == "mariadb":
        cur.execute(
            "SELECT COLUMN_NAME AS col FROM information_schema.COLUMNS "
            "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'scrum_tasks'"
        )
        for row in cur.fetchall():
            col = str(row.get("col") or row.get("COLUMN_NAME") or "").strip().lower()
            if col:
                existing.add(col)
    else:
        cur.execute("PRAGMA table_info(scrum_tasks)")
        for row in cur.fetchall():
            col = str(row.get("name") or "").strip().lower()
            if col:
                existing.add(col)

    for col_name, sqlite_def, mariadb_def in _SCRUM_EXTRA_COLUMNS:
        if col_name.lower() in existing:
            continue
        col_def = mariadb_def if backend == "mariadb" else sqlite_def
        cur.execute(f"ALTER TABLE scrum_tasks ADD COLUMN {col_name} {col_def}")
