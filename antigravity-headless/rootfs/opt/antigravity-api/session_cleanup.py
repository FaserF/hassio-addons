"""Cleanup engine for Antigravity conversation DBs with optional pgvector archiving."""

from __future__ import annotations

import json
import logging
import re
import shutil
import sqlite3
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any
from urllib.parse import unquote

from session_cleanup_rag import fetch_embedding as _fetch_embedding  # noqa: F401
from session_cleanup_rag import ingest_chunk_pgvector as _ingest_chunk_pgvector

logger = logging.getLogger("antigravity.session_cleanup")

_SPAM_PATTERNS: tuple[re.Pattern[str], ...] = tuple(
    re.compile(p, re.IGNORECASE)
    for p in (
        r"^\s*reply\s+with\s+(only\s+)?ok(\s+only)?[\.\!\s]*$",
        r"^\s*reply\s+ok[\.\!\s]*$",
        r"^\s*say\s+ok[\.\!\s]*$",
        r"^\s*respond\s+with\s+exactly\s*:\s*(pong|online|success|[a-z0-9_]+)\s*$",
        r"^\s*ping[\.\!\s]*$",
        r"^\s*pong[\.\!\s]*$",
        r"^\s*echo\s+['\"].*ping.*['\"]\s*$",
        r"^\s*reply\s+with\s+the\s+single\s+word\s*:\s*ready\s*$",
    )
)

_NON_REPO_DIRS = frozenset(
    {
        "",
        "root",
        "home",
        "ubuntu",
        "workspaces",
        "workspace",
        "github",
        "homeassistant",
        "config",
        "media",
        "paseo",
        "users",
        "fabian",
        "opt",
        "docker",
        "stacks",
    }
)


@dataclass(slots=True)
class CleanupConfig:
    """Parameters controlling conversation classification, ingestion, and deletion."""

    dry_run: bool = True
    older_than_days: int = 7
    delete_spam: bool = True
    delete_empty: bool = True
    delete_orphans: bool = True
    delete_untitled_subagents: bool = True
    delete_untitled_top_level: bool = False
    empty_grace_minutes: int = 10
    delete_archived_repos: bool = True
    archived_repos: set[str] = field(default_factory=set)
    active_repos: set[str] = field(default_factory=set)
    include_desktop_store: bool = True
    ingest_to_pgvector: bool = False
    require_ingest_success: bool = True
    pgvector_dsn: str = ""
    embed_url: str = ""
    pg_ingest_url: str = ""
    node_name: str = ""


def is_spam_conversation(title: str | None, preview: str | None, step_count: int) -> bool:
    """Return True if a short conversation matches healthcheck/probe spam patterns."""
    if step_count > 4:
        return False
    for raw in (title, preview):
        text = (raw or "").strip()
        if not text:
            continue
        if any(p.match(text) for p in _SPAM_PATTERNS):
            return True
    return False


def _parse_iso_dt(raw: Any) -> datetime | None:
    if isinstance(raw, (int, float)):
        val = float(raw) / 1000.0 if float(raw) > 1e12 else float(raw)
        return datetime.fromtimestamp(val, tz=UTC)
    text = str(raw or "").strip()
    if not text or text.startswith("0001-01-01"):
        return None
    norm = text.replace("Z", "+00:00")
    # SQLite Go timestamps often have space separator and >6 fractional digits.
    norm = norm.replace(" ", "T", 1)
    if "." in norm:
        head, tail = norm.split(".", 1)
        tz_pos = max(tail.find("+"), tail.find("-"))
        if tz_pos != -1:
            frac = tail[:tz_pos][:6]
            norm = f"{head}.{frac}{tail[tz_pos:]}"
        else:
            norm = f"{head}.{tail[:6]}"
    try:
        dt = datetime.fromisoformat(norm)
        return dt if dt.tzinfo else dt.replace(tzinfo=UTC)
    except ValueError:
        return None


def extract_repo_names(workspace_uris: str | None) -> list[str]:
    """Extract candidate GitHub repository names from a workspace_uris JSON string."""
    raw = (workspace_uris or "").strip()
    if not raw:
        return []
    uris: list[str] = []
    if raw.startswith("["):
        try:
            parsed = json.loads(raw)
            if isinstance(parsed, list):
                uris = [str(u or "") for u in parsed]
        except json.JSONDecodeError:
            uris = [raw]
    else:
        uris = [u.strip() for u in raw.split(",")]
    repos: list[str] = []
    for uri in uris:
        decoded = unquote(uri).replace("\\", "/").replace("file://", "").rstrip("/")
        if not decoded or "worktrees/" in decoded.lower():
            continue
        parts = [p for p in decoded.split("/") if p]
        repo: str | None = None
        for idx, part in enumerate(parts):
            if part.lower() == "github" and idx + 1 < len(parts):
                repo = parts[idx + 1]
                break
        if repo is None:
            continue
        if repo.lower() not in _NON_REPO_DIRS and repo not in repos:
            repos.append(repo)
    return repos


def _is_fts_spam(conn: sqlite3.Connection, cid: str) -> bool:
    """Return True if the first user turn in conversations_fts matches a probe spam pattern."""
    try:
        rows = conn.execute(
            "SELECT user_body FROM conversations_fts WHERE conversation_id = ? ORDER BY chunk_index ASC LIMIT 2",
            (cid,),
        ).fetchall()
    except sqlite3.Error:
        return False
    return any(is_spam_conversation("", str(r[0] or ""), 1) for r in rows)


def _has_conv_file(store_dir: Path, cid: str) -> bool:
    convs = store_dir / "conversations"
    if not convs.is_dir():
        return True
    return any((convs / f"{cid}{ext}").exists() for ext in (".db", ".pb", ".pbtxt"))


def classify_conversation(
    row: dict[str, Any],
    cfg: CleanupConfig,
    cutoff: datetime,
    *,
    conn: sqlite3.Connection | None = None,
    store_dir: Path | None = None,
    empty_cutoff: datetime | None = None,
) -> tuple[str | None, list[str]]:
    """Return (reason, repos) if conversation should be cleaned up, else (None, repos)."""
    cid = str(row.get("conversation_id") or "")
    title = str(row.get("title") or "")
    preview = str(row.get("preview") or "")
    steps = int(row.get("step_count") or 0)
    repos = extract_repo_names(row.get("workspace_uris"))
    pinned = bool(row.get("pinned"))

    if cfg.delete_spam and (
        is_spam_conversation(title, preview, steps) or (conn is not None and steps <= 4 and _is_fts_spam(conn, cid))
    ):
        return "spam", repos

    raw_ts = str(row.get("last_modified_time") or "").strip()
    dt = _parse_iso_dt(raw_ts)
    if (cfg.delete_spam or cfg.delete_empty) and steps <= 0 and (not raw_ts or raw_ts.startswith("0001-01-01")):
        return "spam", repos
    if (
        cfg.delete_empty
        and not pinned
        and steps <= 0
        and dt is not None
        and empty_cutoff is not None
        and dt < empty_cutoff
    ):
        return "empty", repos
    if cfg.delete_orphans and not pinned and store_dir is not None and cid and not _has_conv_file(store_dir, cid):
        return "orphan", repos
    is_sub = bool(str(row.get("parent_conversation_id") or "").strip()) or bool(row.get("non_top_level"))
    if cfg.delete_untitled_subagents and not pinned and is_sub and not title.strip():
        return "untitled_subagent", repos
    if cfg.delete_untitled_top_level and not pinned and not is_sub and not title.strip():
        return "untitled", repos

    if cfg.delete_archived_repos and repos:
        archived_l = {r.lower() for r in cfg.archived_repos}
        active_l = {r.lower() for r in cfg.active_repos}
        all_archived_or_deleted = True
        for r in repos:
            rl = r.lower()
            if rl in active_l:
                all_archived_or_deleted = False
                break
            if rl not in archived_l and active_l:
                # Repo not present in active list -> deleted or renamed.
                continue
            if rl not in archived_l and not active_l:
                all_archived_or_deleted = False
                break
        if all_archived_or_deleted and (archived_l or active_l):
            return "archived_repo", repos

    if cfg.older_than_days > 0:
        dt = _parse_iso_dt(row.get("last_modified_time"))
        if dt is not None and dt < cutoff:
            return "expired", repos

    return None, repos


def _extract_digest(conn: sqlite3.Connection, row: dict[str, Any], max_chars: int = 1500) -> str:
    cid = str(row["conversation_id"])
    title = str(row.get("title") or "").strip()
    preview = str(row.get("preview") or "").strip()
    ws = str(row.get("workspace_uris") or "").strip()
    parts = [f"Title: {title or preview[:120]}"]
    if ws:
        parts.append(f"Workspace: {ws}")
    try:
        fts_rows = conn.execute(
            "SELECT user_body, agent_body FROM conversations_fts WHERE conversation_id = ? ORDER BY chunk_index ASC LIMIT 4",
            (cid,),
        ).fetchall()
        for fr in fts_rows:
            ub = str(fr[0] or "").strip()
            ab = str(fr[1] or "").strip()
            if ub:
                parts.append(f"User: {ub[:450]}")
            if ab:
                parts.append(f"Agent: {ab[:450]}")
    except sqlite3.Error:
        pass
    if len(parts) <= 2 and preview:
        parts.append(f"Prompt: {preview[:500]}")
    return "\n".join(parts)[:max_chars]


def _dir_size(path: Path) -> int:
    if not path.exists():
        return 0
    if path.is_file():
        return path.stat().st_size
    total = 0
    for item in path.rglob("*"):
        if item.is_file():
            try:
                total += item.stat().st_size
            except OSError:
                continue
    return total


def _remove_conversation_files(base_dir: Path, cid: str, dry_run: bool) -> int:
    freed = 0
    targets = [
        base_dir / "brain" / cid,
        base_dir / "presence" / cid,
        base_dir / "annotations" / f"{cid}.pbtxt",
        *(base_dir / "conversations" / f"{cid}{e}" for e in (".db", ".db-shm", ".db-wal", ".pb", ".pbtxt")),
    ]
    for path in targets:
        if not path.exists():
            continue
        freed += _dir_size(path)
        if not dry_run:
            try:
                if path.is_dir():
                    shutil.rmtree(path, ignore_errors=True)
                else:
                    path.unlink(missing_ok=True)
            except OSError as exc:
                logger.debug("Could not delete %s: %s", path, exc)
    return freed


def cleanup_store(
    store_dir: Path,
    cfg: CleanupConfig,
    *,
    live_session_ids: set[str] | None = None,
) -> dict[str, Any]:
    """Classify, optionally ingest into pgvector, and delete matching chats in one store dir."""
    db_path = store_dir / "conversation_summaries.db"
    result: dict[str, Any] = {
        "store": str(store_dir),
        "exists": db_path.is_file(),
        "total": 0,
        "matched": 0,
        "deleted": 0,
        "ingested": 0,
        "skipped_live": 0,
        "skipped_ingest_error": 0,
        "freed_bytes": 0,
        "by_reason": {"spam": 0, "expired": 0, "archived_repo": 0},
        "errors": [],
        "items": [],
    }
    if not db_path.is_file():
        return result

    live_ids = live_session_ids or set()
    now = datetime.now(tz=UTC)
    cutoff = now - timedelta(days=max(0, cfg.older_than_days))
    empty_cutoff = now - timedelta(minutes=max(0, cfg.empty_grace_minutes))
    conn = sqlite3.connect(str(db_path), timeout=10.0)
    conn.row_factory = sqlite3.Row
    to_delete: list[str] = []
    try:
        rows = [dict(r) for r in conn.execute("SELECT * FROM conversation_summaries").fetchall()]
        result["total"] = len(rows)
        for row in rows:
            cid = str(row["conversation_id"])
            reason, repos = classify_conversation(
                row, cfg, cutoff, conn=conn, store_dir=store_dir, empty_cutoff=empty_cutoff
            )
            if not reason:
                continue
            if cid in live_ids:
                result["skipped_live"] += 1
                continue
            result["matched"] += 1
            result["by_reason"][reason] = result["by_reason"].get(reason, 0) + 1
            if len(result["items"]) < 40:
                result["items"].append(
                    {
                        "id": cid,
                        "reason": reason,
                        "title": str(row.get("title") or row.get("preview") or "")[:80],
                        "repos": repos,
                        "last_modified_time": str(row.get("last_modified_time") or "")[:19],
                    }
                )
            if cfg.ingest_to_pgvector and reason != "spam" and not cfg.dry_run:
                digest = _extract_digest(conn, row)
                ok, err = _ingest_chunk_pgvector(cfg, row, reason, repos, digest)
                if ok:
                    result["ingested"] += 1
                elif cfg.require_ingest_success:
                    result["skipped_ingest_error"] += 1
                    result["errors"].append(f"{cid[:8]}: {err}")
                    continue
                else:
                    result["errors"].append(f"{cid[:8]}: {err}")

            result["freed_bytes"] += _remove_conversation_files(store_dir, cid, dry_run=cfg.dry_run)
            to_delete.append(cid)

        if not cfg.dry_run and to_delete:
            for cid in to_delete:
                conn.execute("DELETE FROM conversation_summaries WHERE conversation_id = ?", (cid,))
                for extra_table in ("conversations_fts", "conversation_parents"):
                    try:
                        conn.execute(f"DELETE FROM {extra_table} WHERE conversation_id = ?", (cid,))
                    except sqlite3.Error:
                        continue
            conn.commit()
            try:
                conn.execute("VACUUM")
            except sqlite3.Error as exc:
                logger.debug("VACUUM skipped on %s: %s", db_path, exc)
            result["deleted"] = len(to_delete)
    finally:
        conn.close()
    return result


def run_cleanup(
    cli_dir: Path,
    cfg: CleanupConfig,
    *,
    live_session_ids: set[str] | None = None,
) -> dict[str, Any]:
    """Run cleanup on CLI store and optionally sibling Desktop store (`~/.gemini/antigravity`)."""
    stores = [cli_dir]
    if cfg.include_desktop_store:
        desktop = cli_dir.parent / "antigravity"
        if desktop != cli_dir and (desktop / "conversation_summaries.db").is_file():
            stores.append(desktop)

    store_results = [cleanup_store(s, cfg, live_session_ids=live_session_ids) for s in stores]
    agg_reasons = {"spam": 0, "expired": 0, "archived_repo": 0}
    for sr in store_results:
        for k, v in sr["by_reason"].items():
            agg_reasons[k] = agg_reasons.get(k, 0) + v
    return {
        "ok": True,
        "dry_run": cfg.dry_run,
        "total": sum(sr["total"] for sr in store_results),
        "matched": sum(sr["matched"] for sr in store_results),
        "deleted": sum(sr["deleted"] for sr in store_results),
        "ingested": sum(sr["ingested"] for sr in store_results),
        "skipped_live": sum(sr["skipped_live"] for sr in store_results),
        "skipped_ingest_error": sum(sr["skipped_ingest_error"] for sr in store_results),
        "freed_bytes": sum(sr["freed_bytes"] for sr in store_results),
        "by_reason": agg_reasons,
        "errors": [e for sr in store_results for e in sr["errors"]],
        "stores": store_results,
    }
