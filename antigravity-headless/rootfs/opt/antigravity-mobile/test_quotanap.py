"""Unit tests for native Python QuotaNap engine."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from quotanap_engine import QuotaNapEngine, read_handoff  # noqa: E402


def test_quotanap_traffic_light_and_breakers(tmp_path: Path) -> None:
    eng = QuotaNapEngine(tmp_path)
    s = eng.record_quota_sample(remaining_5h_pct=80.0, remaining_weekly_pct=90.0, now=1000.0)
    assert s.traffic_light == "green"
    assert eng.evaluate_hook("PreInvocation") == {}

    # Gradual step down into Yellow (drop < 8% single-turn spike)
    eng.record_quota_sample(remaining_5h_pct=28.0, remaining_weekly_pct=89.0, now=1015.0)
    s = eng.record_quota_sample(remaining_5h_pct=22.0, remaining_weekly_pct=88.0, now=1030.0)
    assert s.traffic_light == "yellow"
    msg1 = eng.evaluate_hook("PreInvocation")
    assert "QuotaNap Yellow" in msg1.get("systemMessage", "")
    assert eng.evaluate_hook("PreInvocation") == {}

    # Single-turn spike >= 8% trips Red with dynamic floor 2.5x
    s = eng.record_quota_sample(remaining_5h_pct=12.0, remaining_weekly_pct=88.0, now=1060.0)
    assert s.traffic_light == "red"
    assert s.dynamic_red_floor_pct == 25.0
    assert "turn_spike" in s.breaker_reason

    # 2-turn Red grace -> triggers checkpoint
    assert "QuotaNap RED" in eng.evaluate_hook("PreInvocation").get("systemMessage", "")
    assert "QuotaNap RED" in eng.evaluate_hook("PreInvocation").get("systemMessage", "")
    eng.evaluate_hook("PostInvocation")
    handoff = read_handoff(tmp_path)
    assert handoff is not None
    assert handoff["completed"] is False


def test_quotanap_weekly_cap_and_reset_clears_state(tmp_path: Path) -> None:
    eng = QuotaNapEngine(tmp_path)
    eng.record_quota_sample(remaining_5h_pct=90.0, remaining_weekly_pct=95.0, now=100.0)
    s = eng.record_quota_sample(remaining_5h_pct=85.0, remaining_weekly_pct=78.0, now=200.0)
    assert s.traffic_light == "red"
    assert "weekly_cap" in s.breaker_reason

    # Quota reset >= +15% clears rolling burn state
    s2 = eng.record_quota_sample(remaining_5h_pct=100.0, remaining_weekly_pct=78.0, now=300.0)
    assert s2.last_turn_delta_pct == 0.0
    assert eng.state.checkpoint_written is False


def test_quotanap_poll_error_backoff_and_handoff_schema(tmp_path: Path) -> None:
    eng = QuotaNapEngine(tmp_path)
    s = eng.record_poll_error(now=500.0)
    assert s.traffic_light == "poll_err"
    assert s.poll_errors == 1
    res = eng.trigger_checkpoint(goal="Ship UI", next_action="Verify Playwright", reason="test")
    data = json.loads(Path(res["handoff_path"]).read_text(encoding="utf-8"))
    assert data["goal"] == "Ship UI"
    assert data["next_action"] == "Verify Playwright"
    assert data["completed"] is False


def test_quotanap_dynamic_floor_clamped_to_100(tmp_path: Path) -> None:
    eng = QuotaNapEngine(tmp_path)
    eng.record_quota_sample(remaining_5h_pct=100.0, remaining_weekly_pct=100.0, now=100.0)
    s = eng.record_quota_sample(remaining_5h_pct=0.0, remaining_weekly_pct=0.0, now=200.0)
    assert s.dynamic_red_floor_pct == 100.0
