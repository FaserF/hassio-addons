"""Async persistent database layer supporting SQLite and MariaDB/MySQL."""

from __future__ import annotations

import asyncio
import json
import logging
import sqlite3
import time
import warnings
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import httpx

logger = logging.getLogger("media_hub.db")

_SQLITE_DDL = [
    """CREATE TABLE IF NOT EXISTS track_stats (
        canonical_key TEXT PRIMARY KEY,
        isrc TEXT,
        title TEXT NOT NULL,
        artist TEXT NOT NULL,
        duration_s REAL DEFAULT 0,
        best_provider TEXT DEFAULT '',
        best_quality TEXT DEFAULT '',
        best_url TEXT DEFAULT '',
        play_count INTEGER DEFAULT 0,
        liked INTEGER DEFAULT 0,
        last_played_at REAL DEFAULT 0,
        updated_at REAL DEFAULT 0
    )""",
    """CREATE TABLE IF NOT EXISTS stream_cache (
        cache_key TEXT PRIMARY KEY,
        canonical_key TEXT NOT NULL,
        provider TEXT NOT NULL,
        quality TEXT DEFAULT '',
        stream_url TEXT NOT NULL,
        headers_json TEXT DEFAULT '{}',
        local_path TEXT DEFAULT '',
        size_bytes INTEGER DEFAULT 0,
        expires_at REAL NOT NULL,
        last_accessed_at REAL NOT NULL
    )""",
    """CREATE TABLE IF NOT EXISTS extension_state (
        ext_id TEXT PRIMARY KEY,
        enabled INTEGER DEFAULT 1,
        settings_json TEXT DEFAULT '{}',
        error_count INTEGER DEFAULT 0,
        last_error TEXT DEFAULT '',
        pending_update_json TEXT DEFAULT '',
        updated_at REAL DEFAULT 0
    )""",
    """CREATE TABLE IF NOT EXISTS extension_repos (
        url TEXT PRIMARY KEY,
        name TEXT DEFAULT '',
        last_fetched_at REAL DEFAULT 0,
        index_json TEXT DEFAULT '{}'
    )""",
    """CREATE TABLE IF NOT EXISTS area_priorities (
        area TEXT PRIMARY KEY,
        ordered_ids_json TEXT NOT NULL
    )""",
    """CREATE TABLE IF NOT EXISTS user_profiles (
        user_id TEXT PRIMARY KEY,
        provider TEXT NOT NULL,
        account_handle TEXT NOT NULL,
        display_name TEXT DEFAULT '',
        avatar_url TEXT DEFAULT '',
        state_json TEXT DEFAULT '{}',
        updated_at REAL DEFAULT 0
    )""",
    """CREATE TABLE IF NOT EXISTS group_sessions (
        token TEXT PRIMARY KEY,
        host_user_id TEXT NOT NULL,
        title TEXT DEFAULT 'Group Session',
        deduplication_enabled INTEGER DEFAULT 1,
        state_json TEXT NOT NULL,
        last_activity_at REAL NOT NULL,
        created_at REAL NOT NULL
    )""",
]

_MYSQL_DDL = [
    """CREATE TABLE IF NOT EXISTS track_stats (
        canonical_key VARCHAR(255) PRIMARY KEY,
        isrc VARCHAR(64) DEFAULT '',
        title VARCHAR(512) NOT NULL,
        artist VARCHAR(512) NOT NULL,
        duration_s DOUBLE DEFAULT 0,
        best_provider VARCHAR(128) DEFAULT '',
        best_quality VARCHAR(64) DEFAULT '',
        best_url TEXT,
        play_count INT DEFAULT 0,
        liked TINYINT(1) DEFAULT 0,
        last_played_at DOUBLE DEFAULT 0,
        updated_at DOUBLE DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""",
    """CREATE TABLE IF NOT EXISTS stream_cache (
        cache_key VARCHAR(255) PRIMARY KEY,
        canonical_key VARCHAR(255) NOT NULL,
        provider VARCHAR(128) NOT NULL,
        quality VARCHAR(64) DEFAULT '',
        stream_url TEXT NOT NULL,
        headers_json LONGTEXT,
        local_path TEXT,
        size_bytes BIGINT DEFAULT 0,
        expires_at DOUBLE NOT NULL,
        last_accessed_at DOUBLE NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""",
    """CREATE TABLE IF NOT EXISTS extension_state (
        ext_id VARCHAR(191) PRIMARY KEY,
        enabled TINYINT(1) DEFAULT 1,
        settings_json LONGTEXT,
        error_count INT DEFAULT 0,
        last_error TEXT,
        pending_update_json LONGTEXT,
        updated_at DOUBLE DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""",
    """CREATE TABLE IF NOT EXISTS extension_repos (
        url VARCHAR(512) PRIMARY KEY,
        name VARCHAR(255) DEFAULT '',
        last_fetched_at DOUBLE DEFAULT 0,
        index_json LONGTEXT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""",
    """CREATE TABLE IF NOT EXISTS area_priorities (
        area VARCHAR(128) PRIMARY KEY,
        ordered_ids_json LONGTEXT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""",
    """CREATE TABLE IF NOT EXISTS user_profiles (
        user_id VARCHAR(191) PRIMARY KEY,
        provider VARCHAR(64) NOT NULL,
        account_handle VARCHAR(255) NOT NULL,
        display_name VARCHAR(255) DEFAULT '',
        avatar_url TEXT,
        state_json LONGTEXT,
        updated_at DOUBLE DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""",
    """CREATE TABLE IF NOT EXISTS group_sessions (
        token VARCHAR(512) PRIMARY KEY,
        host_user_id VARCHAR(191) NOT NULL,
        title VARCHAR(255) DEFAULT 'Group Session',
        deduplication_enabled TINYINT(1) DEFAULT 1,
        state_json LONGTEXT NOT NULL,
        last_activity_at DOUBLE NOT NULL,
        created_at DOUBLE NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""",
]


async def discover_supervisor_mysql(supervisor_token: str) -> str:
    """Query HA Supervisor /services/mysql when running inside Home Assistant."""
    if not supervisor_token:
        return ""
    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.get(
                "http://supervisor/services/mysql",
                headers={"Authorization": f"Bearer {supervisor_token}"},
            )
            if resp.status_code != 200:
                return ""
            data = resp.json().get("data") or {}
            host = data.get("host")
            port = data.get("port", 3306)
            user = data.get("username")
            password = data.get("password", "")
            if host and user:
                return f"mysql://{user}:{password}@{host}:{port}/media_hub"
    except Exception as exc:  # noqa: BLE001
        logger.debug("Supervisor MySQL discovery skipped: %s", exc)
    return ""


class DatabaseManager:
    """Unified async SQLite / MariaDB persistence manager."""

    def __init__(self, sqlite_path: Path, database_url: str = "") -> None:
        self.sqlite_path = sqlite_path
        self.database_url = database_url.strip()
        self.backend: str = "sqlite"
        self._sqlite_conn: sqlite3.Connection | None = None
        self._sqlite_lock = asyncio.Lock()
        self._mysql_pool: Any = None

    async def initialize(self, supervisor_token: str = "") -> None:
        """Connect to MariaDB (if configured/discovered) or SQLite and apply DDL."""
        dsn = self.database_url or await discover_supervisor_mysql(supervisor_token)
        if dsn.startswith(("mysql://", "mariadb://")):
            try:
                await self._init_mysql(dsn)
                self.backend = "mariadb"
                logger.info("Connected to MariaDB persistence backend")
                return
            except Exception as exc:  # noqa: BLE001
                logger.warning("MariaDB unavailable (%s); falling back to SQLite", exc)

        self.sqlite_path.parent.mkdir(parents=True, exist_ok=True)
        self._sqlite_conn = sqlite3.connect(str(self.sqlite_path), check_same_thread=False)
        self._sqlite_conn.row_factory = sqlite3.Row
        async with self._sqlite_lock:
            cur = self._sqlite_conn.cursor()
            for stmt in _SQLITE_DDL:
                cur.execute(stmt)
            self._sqlite_conn.commit()
        self.backend = "sqlite"
        logger.info("Using SQLite persistence backend at %s", self.sqlite_path)

    async def _init_mysql(self, dsn: str) -> None:
        import aiomysql  # type: ignore[import-untyped]

        parsed = urlparse(dsn)
        db_name = parsed.path.lstrip("/") or "media_hub"
        host = parsed.hostname or "core-mariadb"
        port = parsed.port or 3306
        user = parsed.username or "root"
        password = parsed.password or ""

        bootstrap_conn = await aiomysql.connect(host=host, port=port, user=user, password=password, autocommit=True)
        try:
            with warnings.catch_warnings():
                warnings.filterwarnings("ignore", category=aiomysql.Warning)
                async with bootstrap_conn.cursor() as cur:
                    await cur.execute(
                        f"CREATE DATABASE IF NOT EXISTS `{db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
                    )
        finally:
            bootstrap_conn.close()

        self._mysql_pool = await aiomysql.create_pool(
            host=host,
            port=port,
            user=user,
            password=password,
            db=db_name,
            autocommit=True,
            minsize=1,
            maxsize=8,
            charset="utf8mb4",
        )
        async with self._mysql_pool.acquire() as conn:
            with warnings.catch_warnings():
                warnings.filterwarnings("ignore", category=aiomysql.Warning)
                async with conn.cursor() as cur:
                    for stmt in _MYSQL_DDL:
                        await cur.execute(stmt)
                    await cur.execute("ALTER TABLE group_sessions MODIFY COLUMN token VARCHAR(512) NOT NULL")

    async def close(self) -> None:
        if self._mysql_pool is not None:
            self._mysql_pool.close()
            await self._mysql_pool.wait_closed()
            self._mysql_pool = None
        if self._sqlite_conn is not None:
            self._sqlite_conn.close()
            self._sqlite_conn = None

    async def execute(self, sql_sqlite: str, params: tuple[Any, ...] = (), sql_mysql: str | None = None) -> None:
        if self.backend == "mariadb" and self._mysql_pool is not None:
            query = (sql_mysql or sql_sqlite).replace("?", "%s")
            async with self._mysql_pool.acquire() as conn:
                async with conn.cursor() as cur:
                    await cur.execute(query, params)
            return

        if self._sqlite_conn is None:
            return
        async with self._sqlite_lock:

            def _run() -> None:
                assert self._sqlite_conn is not None
                self._sqlite_conn.execute(sql_sqlite, params)
                self._sqlite_conn.commit()

            await asyncio.to_thread(_run)

    async def fetch_all(self, sql: str, params: tuple[Any, ...] = ()) -> list[dict[str, Any]]:
        if self.backend == "mariadb" and self._mysql_pool is not None:
            import aiomysql  # type: ignore[import-untyped]

            query = sql.replace("?", "%s")
            async with self._mysql_pool.acquire() as conn:
                async with conn.cursor(aiomysql.DictCursor) as cur:
                    await cur.execute(query, params)
                    rows = await cur.fetchall()
                    return [dict(r) for r in rows]

        if self._sqlite_conn is None:
            return []
        async with self._sqlite_lock:

            def _run() -> list[dict[str, Any]]:
                assert self._sqlite_conn is not None
                cur = self._sqlite_conn.execute(sql, params)
                return [dict(row) for row in cur.fetchall()]

            return await asyncio.to_thread(_run)

    async def fetch_one(self, sql: str, params: tuple[Any, ...] = ()) -> dict[str, Any] | None:
        rows = await self.fetch_all(sql, params)
        return rows[0] if rows else None

    async def upsert(self, table: str, key_col: str, data: dict[str, Any]) -> None:
        cols = list(data.keys())
        placeholders = ", ".join("?" for _ in cols)
        col_list = ", ".join(cols)
        updates = ", ".join(f"{c}=excluded.{c}" for c in cols if c != key_col)
        mysql_updates = ", ".join(f"{c}=VALUES({c})" for c in cols if c != key_col)
        sql_sqlite = (
            f"INSERT INTO {table} ({col_list}) VALUES ({placeholders}) ON CONFLICT({key_col}) DO UPDATE SET {updates}"
        )
        sql_mysql = f"INSERT INTO {table} ({col_list}) VALUES ({placeholders}) ON DUPLICATE KEY UPDATE {mysql_updates}"
        vals = tuple(json.dumps(v) if isinstance(v, (dict, list)) else v for v in data.values())
        await self.execute(sql_sqlite, vals, sql_mysql=sql_mysql)

    async def prune_expired_cache(self, max_mb: int) -> int:
        now = time.time()
        await self.execute("DELETE FROM stream_cache WHERE expires_at < ?", (now,))
        rows = await self.fetch_all(
            "SELECT cache_key, size_bytes, local_path FROM stream_cache ORDER BY last_accessed_at ASC"
        )
        total_bytes = sum(int(r.get("size_bytes") or 0) for r in rows)
        limit_bytes = max_mb * 1024 * 1024
        removed = 0
        for row in rows:
            if total_bytes <= limit_bytes:
                break
            await self.execute("DELETE FROM stream_cache WHERE cache_key = ?", (row["cache_key"],))
            local_path = row.get("local_path") or ""
            if local_path:
                Path(local_path).unlink(missing_ok=True)
            total_bytes -= int(row.get("size_bytes") or 0)
            removed += 1
        return removed
