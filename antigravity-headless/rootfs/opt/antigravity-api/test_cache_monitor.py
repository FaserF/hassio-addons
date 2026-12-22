"""Unit tests for the zero-dependency incremental prompt-cache & context monitor."""

from __future__ import annotations

import json
import sys
from pathlib import Path

API_DIR = Path(__file__).resolve().parent
if str(API_DIR) not in sys.path:
    sys.path.insert(0, str(API_DIR))

from cache_monitor import _TailState, collect_cache_snapshot  # noqa: E402


def test_missing_transcript_returns_unavailable(tmp_path: Path) -> None:
    snap = collect_cache_snapshot(tmp_path / "missing.jsonl", state=_TailState())
    assert snap["available"] is False
    assert snap["cache_freshness"] == "unknown"


def test_incremental_read_compaction_ttl_and_tools(tmp_path: Path) -> None:
    fp = tmp_path / "transcript.jsonl"
    now = 1_800_000_000.0
    lines = [
        {
            "timestamp": now - 100,
            "model": "claude-sonnet-4",
            "usage": {"input_tokens": 1000, "cache_read_input_tokens": 0},
        },
        {
            "timestamp": now - 60,
            "model": "claude-sonnet-4",
            "type": "tool_result",
            "tool_name": "read_file",
            "output": "x" * 2048,
        },
        {
            "timestamp": now - 40,
            "model": "claude-sonnet-4",
            "usage": {"input_tokens": 200, "cache_read_input_tokens": 1800},
        },
    ]
    fp.write_text("\n".join(json.dumps(x) for x in lines) + "\n", encoding="utf-8")

    st = _TailState()
    s1 = collect_cache_snapshot(fp, state=st, now=now)
    assert s1["available"] is True
    assert s1["cache_hit_rate_pct"] == 90.0
    assert s1["warm_cache_avg_pct"] == 90.0
    assert s1["session_cache_hit_pct"] == 60.0
    assert s1["cache_freshness"] == "hot"
    assert s1["cache_ttl_sec"] == 300
    assert s1["cache_ttl_remaining_sec"] == 260
    assert s1["compaction_count"] == 0
    assert s1["largest_tool_bytes"] == 2048
    assert s1["top_tools"][0]["name"] == "read_file"

    # Append a compaction step (>25% drop) and verify incremental tail picks up only the new line
    with fp.open("a", encoding="utf-8") as fh:
        fh.write(
            json.dumps(
                {
                    "timestamp": now - 5,
                    "model": "claude-sonnet-4",
                    "usage": {"input_tokens": 200, "cache_read_input_tokens": 800},
                }
            )
            + "\n"
        )
    s2 = collect_cache_snapshot(fp, state=st, now=now)
    assert s2["compaction_count"] == 1
    assert s2["compaction_detected"] is True
    assert len(s2["steps"]) == 3
    assert s2["cache_hit_rate_pct"] == 80.0
    assert s2["warm_cache_avg_pct"] == 85.0

    # After TTL expires -> cold
    s3 = collect_cache_snapshot(fp, state=st, now=now + 400)
    assert s3["cache_freshness"] == "cold"
    assert s3["cache_ttl_remaining_sec"] == 0


def test_real_antigravity_transcript_fields(tmp_path: Path) -> None:
    fp = tmp_path / "transcript.jsonl"
    now = 1_800_000_000.0
    lines = [
        {
            "type": "USER_INPUT",
            "created_at": "2026-12-20T14:00:00Z",
            "content": "hello",
        },
        {
            "type": "PLANNER_RESPONSE",
            "created_at": "2026-12-20T14:01:00Z",
            "model": "gemini-4-helium",
            "input_tokens": 1000,
            "cache_read_tokens": 4000,
            "output_tokens": 300,
        },
    ]
    fp.write_text("\n".join(json.dumps(x) for x in lines) + "\n", encoding="utf-8")
    snap = collect_cache_snapshot(fp, state=_TailState(), now=now)
    assert snap["available"] is True
    assert snap["cache_hit_rate_pct"] == 80.0
    assert snap["cached_tokens"] == 4000
    assert snap["fresh_tokens"] == 1000
    assert snap["model"] == "gemini-4-helium"
