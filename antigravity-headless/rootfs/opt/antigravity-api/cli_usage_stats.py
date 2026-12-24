"""Local SQLite usage statistics aggregation for Antigravity CLI conversations."""

from __future__ import annotations

import logging
import os
import sqlite3
import time
from collections import Counter, defaultdict
from datetime import UTC, date, datetime, timedelta
from pathlib import Path
from typing import Any

from cli_session_meta import _db_path, _open_ro

logger = logging.getLogger("antigravity.cli_usage_stats")

_STATS_CACHE_TTL_SEC = int(os.environ.get("AGY_CLI_STATS_TTL", "120"))
_stats_cache_ts = 0.0
_stats_cache_val: dict[str, Any] | None = None


def _is_iso_date(val: str) -> bool:
    try:
        date.fromisoformat(val)
        return True
    except ValueError:
        return False


def compute_cli_usage_stats(
    *,
    cli_dir: Path | None = None,
    force: bool = False,
    clean_project_fn: Any = None,
    norm_ts_fn: Any = None,
) -> dict[str, Any]:
    """Aggregate usage metrics directly from conversation_summaries.db (zero external deps)."""
    global _stats_cache_ts, _stats_cache_val
    use_cache = cli_dir is None
    now = time.monotonic()
    if use_cache and not force and _stats_cache_val is not None and (now - _stats_cache_ts) < _STATS_CACHE_TTL_SEC:
        return _stats_cache_val

    conn = _open_ro(_db_path(cli_dir))
    if conn is None:
        return {"available": False, "total_sessions": 0, "top_projects": [], "daily_activity": []}
    try:
        rows = conn.execute(
            "SELECT step_count, last_modified_time, project_id, workspace_uris FROM conversation_summaries"
        ).fetchall()
    except sqlite3.Error as exc:
        logger.warning("Failed computing CLI usage stats: %s", exc)
        return {"available": False, "total_sessions": 0, "top_projects": [], "daily_activity": []}
    finally:
        conn.close()

    total_convs = len(rows)
    non_empty = 0
    total_steps = 0
    proj_counts: Counter[str] = Counter()
    day_counts: defaultdict[str, int] = defaultdict(int)
    active_days: set[str] = set()

    for r in rows:
        steps = int(r["step_count"] or 0)
        if steps > 0:
            non_empty += 1
            total_steps += steps
            proj = (
                clean_project_fn(r["project_id"], r["workspace_uris"])
                if callable(clean_project_fn)
                else str(r["project_id"] or "CLI Project")
            )
            proj_counts[proj] += 1
        ts = norm_ts_fn(r["last_modified_time"]) if callable(norm_ts_fn) else str(r["last_modified_time"] or "")
        if ts and len(ts) >= 10:
            day_str = ts[:10]
            active_days.add(day_str)
            if steps > 0:
                day_counts[day_str] += 1

    today = datetime.now(UTC).date()
    daily_activity = []
    for i in range(13, -1, -1):
        d = today - timedelta(days=i)
        ds = d.isoformat()
        daily_activity.append({"date": ds, "label": ds[5:], "value": int(day_counts.get(ds, 0))})

    sorted_days = sorted(date.fromisoformat(d) for d in active_days if _is_iso_date(d))
    longest = cur = 1 if sorted_days else 0
    for prev, nxt in zip(sorted_days, sorted_days[1:], strict=False):
        if (nxt - prev).days == 1:
            cur += 1
            longest = max(longest, cur)
        else:
            cur = 1

    result = {
        "available": True,
        "total_conversations": total_convs,
        "total_sessions": non_empty,
        "empty_conversations": max(0, total_convs - non_empty),
        "total_steps": total_steps,
        "total_projects": len(proj_counts),
        "days_active": len(sorted_days),
        "longest_streak_days": longest,
        "top_projects": [{"name": k, "count": int(v)} for k, v in proj_counts.most_common(10)],
        "daily_activity": daily_activity,
    }
    if use_cache:
        _stats_cache_ts = now
        _stats_cache_val = result
    return result
