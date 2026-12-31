"""Unit tests for QuotaNapEngine on_checkpoint_cmd parsing without a shell."""

from __future__ import annotations

import logging
import sys
from pathlib import Path
from unittest.mock import patch

import pytest

MOBILE_DIR = Path(__file__).resolve().parents[1] / "rootfs" / "opt" / "antigravity-mobile"
if MOBILE_DIR.exists() and str(MOBILE_DIR) not in sys.path:
    sys.path.insert(0, str(MOBILE_DIR))

from quotanap_engine import QuotaNapEngine  # noqa: E402


def test_on_checkpoint_cmd_runs_argv_without_shell(tmp_path: Path) -> None:
    engine = QuotaNapEngine(tmp_path)
    engine.cfg.auto_git_wip = False
    engine.cfg.on_checkpoint_cmd = "notify-send 'checkpoint done' --urgency=low"

    with patch("quotanap_engine.subprocess.Popen") as mock_popen:
        engine.trigger_checkpoint(reason="test")

    mock_popen.assert_called_once()
    args, kwargs = mock_popen.call_args
    assert args[0] == ["notify-send", "checkpoint done", "--urgency=low"]
    assert "shell" not in kwargs


def test_on_checkpoint_cmd_malformed_logs_warning_and_skips(
    tmp_path: Path, caplog: pytest.LogCaptureFixture
) -> None:
    engine = QuotaNapEngine(tmp_path)
    engine.cfg.auto_git_wip = False
    engine.cfg.on_checkpoint_cmd = 'echo "unterminated'

    with (
        caplog.at_level(logging.WARNING, logger="antigravity.quotanap"),
        patch("quotanap_engine.subprocess.Popen") as mock_popen,
    ):
        engine.trigger_checkpoint(reason="test")

    mock_popen.assert_not_called()
    assert any("could not be parsed" in rec.message for rec in caplog.records)
