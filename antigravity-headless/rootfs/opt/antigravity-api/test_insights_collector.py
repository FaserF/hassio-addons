"""Unit tests for the zero-dependency multi-session Antigravity insights collector."""

from __future__ import annotations

import json
import sys
from pathlib import Path

API_DIR = Path(__file__).resolve().parent
if str(API_DIR) not in sys.path:
    sys.path.insert(0, str(API_DIR))

from insights_collector import collect_insights, render_insights_html  # noqa: E402


def test_collect_insights_and_html_escape(tmp_path: Path) -> None:
    brain = tmp_path / "brain"
    s1 = brain / "conv-1111" / ".system_generated" / "logs"
    s2 = brain / "conv-2222" / ".system_generated" / "logs"
    s1.mkdir(parents=True)
    s2.mkdir(parents=True)

    (s1 / "transcript.jsonl").write_text(
        "\n".join(
            [
                json.dumps(
                    {
                        "type": "USER_INPUT",
                        "created_at": "2026-12-19T10:00:00Z",
                        "content": "secret raw prompt text must not appear in stats",
                    }
                ),
                json.dumps(
                    {
                        "type": "PLANNER_RESPONSE",
                        "created_at": "2026-12-19T10:02:00Z",
                        "model": "gemini-4-helium",
                        "input_tokens": 1000,
                        "cache_read_tokens": 3000,
                        "output_tokens": 500,
                        "tool_calls": [{"name": "read_file"}, {"name": "read_file"}],
                    }
                ),
                json.dumps({"exit_code": 1, "created_at": "2026-12-19T10:02:30Z"}),
            ]
        )
        + "\n",
        encoding="utf-8",
    )
    (s2 / "transcript.jsonl").write_text(
        "\n".join(
            [
                json.dumps({"type": "USER_INPUT", "created_at": "2026-12-20T14:00:00Z"}),
                json.dumps(
                    {
                        "type": "PLANNER_RESPONSE",
                        "created_at": "2026-12-20T14:05:00Z",
                        "model": "<script>alert(1)</script>",
                        "input_tokens": 500,
                        "cache_read_tokens": 500,
                        "output_tokens": 200,
                        "tool_calls": [{"name": "run_command"}],
                    }
                ),
            ]
        )
        + "\n",
        encoding="utf-8",
    )

    stats = collect_insights(roots=[brain], force=True)
    assert stats["available"] is True
    assert stats["totals"]["sessions"] == 2
    assert stats["days_active"] == 2
    assert stats["longest_streak_days"] == 2
    assert stats["totals"]["user_messages"] == 2
    assert stats["totals"]["tool_calls"] == 3
    assert stats["totals"]["errors"] == 1
    assert stats["totals"]["input_tokens"] == 1500
    assert stats["totals"]["cache_read_tokens"] == 3500
    assert stats["totals"]["output_tokens"] == 700
    assert stats["cache_hit_pct"] == 70.0
    assert stats["top_tools"][0]["name"] == "read_file"
    assert stats["top_tools"][0]["count"] == 2
    assert stats["hours_utc"][10] == 3
    assert stats["hours_utc"][14] == 2
    # Privacy check: raw chat content must never be retained
    assert "secret raw prompt text" not in json.dumps(stats)

    doc = render_insights_html(stats)
    assert "<script>alert(1)</script>" not in doc
    assert "&lt;script&gt;alert(1)&lt;/script&gt;" in doc
