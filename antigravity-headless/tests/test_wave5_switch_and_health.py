"""Regression checks for Wave 5 add-on health, ToS toggle, and switch resume options."""

from __future__ import annotations

from pathlib import Path

ADDON_API = Path(__file__).resolve().parents[1] / "rootfs" / "opt" / "antigravity-api"


def test_health_exposes_terminal_port() -> None:
    src = (ADDON_API / "routers" / "status.py").read_text(encoding="utf-8")
    assert '"terminal_port": 7681' in src


def test_tos_recheck_respects_env_flag() -> None:
    src = (ADDON_API / "lifespan_tos.py").read_text(encoding="utf-8")
    assert 'AGY_TOS_RECHECK_ENABLED' in src
    assert 'return None' in src


def test_switch_forwards_auto_resume_compact_options() -> None:
    src = (ADDON_API / "routers" / "status_accounts.py").read_text(encoding="utf-8")
    assert "auto_resume_compact=auto_resume_compact" in src
    assert "compact_threshold_kb=compact_threshold_kb" in src
    assert "max(50, min(1000, int(" in src
