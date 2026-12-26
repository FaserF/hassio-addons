"""PGVector archiving helpers extracted from session_cleanup.py."""

from __future__ import annotations

import json
import os
import urllib.request
from typing import Any


def fetch_embedding(embed_url: str, text: str, timeout_s: float = 15.0) -> list[float] | None:
    if not embed_url:
        return None
    body = json.dumps({"input": text}).encode("utf-8")
    req = urllib.request.Request(
        embed_url,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout_s) as resp:
        data = json.loads(resp.read().decode("utf-8", errors="ignore"))
    items = data.get("data") or []
    if items and isinstance(items[0], dict) and isinstance(items[0].get("embedding"), list):
        return [float(x) for x in items[0]["embedding"]]
    return None


def ingest_chunk_pgvector(
    cfg: Any,
    row: dict[str, Any],
    reason: str,
    repos: list[str],
    digest: str,
) -> tuple[bool, str | None]:
    """Ingest a single distilled chat summary into Oracle PG hermes_memory.rag_chunks."""
    cid = str(row["conversation_id"])
    node = cfg.node_name or os.environ.get("AGY_NODE", "unknown")
    chunk_id = f"agy:{node}:{cid}:0"
    metadata = {
        "node": node,
        "project": row.get("project_id") or "",
        "workspace_uris": row.get("workspace_uris") or "",
        "repos": repos,
        "step_count": int(row.get("step_count") or 0),
        "last_modified_time": str(row.get("last_modified_time") or ""),
        "cleanup_reason": reason,
    }
    payload_meta = {
        "chunk_id": chunk_id,
        "source_type": "agy_chat_archive",
        "source_id": cid,
        "title": str(row.get("title") or row.get("preview") or "")[:200],
        "content": digest,
        "metadata": metadata,
    }
    if cfg.pg_ingest_url:
        req = urllib.request.Request(
            cfg.pg_ingest_url,
            data=json.dumps(payload_meta).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=20.0) as resp:
                return (200 <= resp.status < 300), None
        except Exception as exc:
            return False, f"pg_ingest_url failed: {exc}"

    if not cfg.pgvector_dsn:
        return False, "pgvector_dsn or pg_ingest_url not configured"
    try:
        emb = fetch_embedding(cfg.embed_url, digest) if cfg.embed_url else None
    except Exception as exc:
        return False, f"embed failed: {exc}"

    try:
        import psycopg  # type: ignore[import-not-found]
    except ImportError:
        return False, "psycopg not installed"

    emb_literal = "[" + ",".join(f"{v:.6f}" for v in emb) + "]" if emb else None
    try:
        with psycopg.connect(cfg.pgvector_dsn, autocommit=True) as pg_conn:
            with pg_conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO rag_chunks (chunk_id, source_type, source_id, title, content, metadata_json, embedding, updated_at)
                    VALUES (%s, 'agy_chat_archive', %s, %s, %s, %s::jsonb, %s::vector, now())
                    ON CONFLICT (chunk_id) DO UPDATE SET
                        title = EXCLUDED.title,
                        content = EXCLUDED.content,
                        metadata_json = EXCLUDED.metadata_json,
                        embedding = COALESCE(EXCLUDED.embedding, rag_chunks.embedding),
                        updated_at = now()
                    """,
                    (
                        chunk_id,
                        cid,
                        str(row.get("title") or row.get("preview") or "")[:200],
                        digest,
                        json.dumps(metadata),
                        emb_literal,
                    ),
                )
                cur.execute(
                    """
                    INSERT INTO vector_sources (id, source_name, last_synced_at, items_indexed, status)
                    VALUES ('agy_chat_archive', 'Antigravity Headless Chat Archive', now()::text, 1, 'active')
                    ON CONFLICT (id) DO UPDATE SET
                        last_synced_at = now()::text,
                        items_indexed = vector_sources.items_indexed + 1
                    """
                )
        return True, None
    except Exception as exc:
        return False, str(exc)
