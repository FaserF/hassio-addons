"""Unit tests for BLACKICE Colab Remote GPU, Goal Mode, AuditLog, and CLI version detection."""

from __future__ import annotations

import sys
from pathlib import Path

MOBILE_DIR = Path(__file__).resolve().parent
API_DIR = MOBILE_DIR.parent / "antigravity-api"
BIN_DIR = MOBILE_DIR.parent.parent / "usr" / "local" / "bin"
for p in (str(MOBILE_DIR), str(API_DIR), str(BIN_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

import pytest  # noqa: E402
from goal_manager import AuditLog, GoalManager  # noqa: E402
from remote_gpu import RemoteGpuManager, model_alias, model_parts, validate_settings  # noqa: E402


def test_remote_gpu_presets_and_tos_guard(tmp_path: Path) -> None:
    mgr = RemoteGpuManager(tmp_path / "gpu.json")
    assert model_parts("a/b-00001-of-00002.gguf") == ["a/b-00001-of-00002.gguf", "a/b-00002-of-00002.gguf"]
    assert model_alias("UD-Q6_K_XL/Qwen4-35B-A3B-abliterated-UD-Q6_K_XL-00001-of-00002.gguf") == (
        "qwen4-35b-a3b-abliterated-ud-q6_k_xl"
    )

    with pytest.raises(ValueError, match="first part"):
        validate_settings({"model_file": "UD-Q6_K_XL/part-00002-of-00002.gguf"})

    with pytest.raises(ValueError, match="compute units"):
        mgr.start(compute_units_remaining=0)

    # A100 uses 9.59 units/hr -> 1.0 unit is ~6.25m <= 10m reserve -> triggers ToS guard stop
    mgr.start(compute_units_remaining=1.0)
    assert mgr.check_auto_stop() == "low_compute_units_tos_guard"
    assert mgr.get_status()["runtime"]["status"] == "stopped"


def test_goal_manager_and_audit_log(tmp_path: Path) -> None:
    audit = AuditLog(tmp_path / "audit.jsonl")
    audit.record("test_action", "ok", {"k": "v"})
    entries = audit.recent(10)
    assert len(entries) == 1
    assert entries[0]["action"] == "test_action"

    gm = GoalManager(tmp_path / "goal.json")
    gm.start("Finish integration tests", done_when=["pytest passes"], turn_limit=2)
    assert gm.record_turn("ran 1")["goal"]["status"] == "running"
    assert gm.record_turn("ran 2")["goal"]["status"] == "limit_reached"


def test_quota_reset_times_are_iso_and_available_at() -> None:
    from quota_service import _present_account

    out = _present_account(
        {"gemini_rem": 0.0, "gemini_weekly_rem": 0.0, "gemini_reset": None, "gemini_weekly_reset": 1797817861.0}
    )
    assert out["gemini_weekly_reset"].endswith("Z")
    assert out["gemini_reset"] is None  # no 7d quota -> no 5h quota/reset shown
    assert out["available_at"] == out["gemini_weekly_reset"]
    assert out["status"] == "quota_exhausted"
    assert out["eligible"] is False

    tos = _present_account(
        {"gemini_rem": 1.0, "gemini_weekly_rem": 1.0, "tos_healthy": False, "tos_status": "tos_violation"}
    )
    assert tos["gemini_rem"] == tos["gemini_weekly_rem"] == 0.0
    assert tos["status"] == "tos_violation"
    assert tos["available_at"] is None

    unknown = _present_account({"gemini_rem": None, "gemini_weekly_rem": None, "tos_healthy": True, "tos_status": "ok"})
    assert unknown["status"] == "unknown"
    assert unknown["eligible"] is False
