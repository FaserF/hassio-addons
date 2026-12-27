"""Internal vs. external comment helpers for ScrumStore."""

from __future__ import annotations

import time
import uuid
from typing import Any

VALID_VISIBILITIES = ("internal", "external")
VALID_COMMENT_KINDS = ("note", "handoff", "progress", "review", "debug", "quotanap", "system")


def add_scrum_comment(
    store: Any,
    task_id: str,
    body: str,
    *,
    author: str = "agent",
    visibility: str = "internal",
    kind: str = "note",
    github_comment_id: str = "",
) -> dict[str, Any]:
    """Insert a comment onto a Scrum task ('internal' stays local; 'external' syncs to GitHub)."""
    clean_body = str(body or "").strip()
    if not clean_body:
        raise ValueError("empty_comment")
    vis = str(visibility or "internal").strip().lower()
    if vis not in VALID_VISIBILITIES:
        vis = "internal"
    knd = str(kind or "note").strip().lower()
    if knd not in VALID_COMMENT_KINDS:
        knd = "note"
    cid = f"cmt_{uuid.uuid4().hex[:12]}"
    now = time.time()
    with store._conn() as cur:
        cur.execute(
            """
            INSERT INTO scrum_comments (
                comment_id, task_id, author, visibility, kind, body,
                github_comment_id, synced_at, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (cid, task_id, str(author or "agent")[:128], vis, knd, clean_body, str(github_comment_id or ""), None, now),
        )
        cur.execute("SELECT * FROM scrum_comments WHERE comment_id = ?", (cid,))
        return cur.fetchone() or {}


def list_scrum_comments(
    store: Any,
    task_id: str,
    *,
    visibility: str | None = None,
    unsynced_only: bool = False,
) -> list[dict[str, Any]]:
    """List comments for a Scrum task, optionally filtered by visibility or unsynced status."""
    sql = "SELECT * FROM scrum_comments WHERE task_id = ?"
    params: list[Any] = [task_id]
    if visibility in VALID_VISIBILITIES:
        sql += " AND visibility = ?"
        params.append(visibility)
    if unsynced_only:
        sql += " AND (synced_at IS NULL OR github_comment_id = '')"
    sql += " ORDER BY created_at ASC"
    with store._conn() as cur:
        cur.execute(sql, params)
        return cur.fetchall()


def mark_scrum_comment_synced(store: Any, comment_id: str, github_comment_id: str) -> None:
    """Record that an external comment has been synced to GitHub."""
    with store._conn() as cur:
        cur.execute(
            "UPDATE scrum_comments SET github_comment_id = ?, synced_at = ? WHERE comment_id = ?",
            (str(github_comment_id or ""), time.time(), comment_id),
        )


def attach_comments_to_tasks(store: Any, tasks: list[dict[str, Any]]) -> None:
    """Batch-attach comments and latest Swarm Handoff snippet to a list of task dicts."""
    if not tasks:
        return
    with store._conn() as cur:
        cur.execute("SELECT * FROM scrum_comments ORDER BY created_at ASC")
        by_task: dict[str, list[dict[str, Any]]] = {}
        for row in cur.fetchall():
            by_task.setdefault(str(row["task_id"]), []).append(row)
    for t in tasks:
        cmts = by_task.get(str(t["task_id"]), [])
        t["comments"] = cmts[-20:]
        t["comment_count"] = len(cmts)
        handoffs = [c for c in cmts if c.get("kind") == "handoff"]
        t["latest_handoff"] = handoffs[-1]["body"][:400] if handoffs else ""
