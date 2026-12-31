"""Unit tests for account pinning, auto-return, and verified remote-control restart."""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path

API_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(API_DIR))

import account_policy  # noqa: E402
import remote_control_manager  # noqa: E402


def test_save_and_load_account_policy(tmp_path: Path, monkeypatch) -> None:
    pf = tmp_path / "account_policy.json"
    monkeypatch.setenv("AGY_ACCOUNT_POLICY_FILE", str(pf))
    saved = account_policy.save_account_policy("primary@example.com", "auto_return")
    assert saved["preferred_account"] == "primary@example.com"
    assert saved["pin_mode"] == "auto_return"
    loaded = account_policy.load_account_policy()
    assert loaded["preferred_account"] == "primary@example.com"
    assert loaded["pin_mode"] == "auto_return"


def test_strict_pin_blocks_auto_switch() -> None:
    policy = {"preferred_account": "primary@example.com", "pin_mode": "strict_pin"}
    assert account_policy.should_block_auto_switch("primary@example.com", policy) is True
    assert account_policy.should_block_auto_switch("backup@example.com", policy) is False
    assert (
        account_policy.should_block_auto_switch("primary@example.com", {**policy, "pin_mode": "auto_return"}) is False
    )


def test_auto_return_checks_idle_and_quota_health() -> None:
    policy = {
        "preferred_account": "primary@example.com",
        "pin_mode": "auto_return",
        "min_return_5h_pct": 20.0,
        "min_return_weekly_pct": 10.0,
    }
    healthy = {"primary@example.com": {"gemini_rem": 0.98, "gemini_weekly_rem": 0.99, "tos_healthy": True}}
    assert account_policy.should_return_to_preferred("backup@example.com", healthy, policy, is_busy=False) is True
    assert account_policy.should_return_to_preferred("backup@example.com", healthy, policy, is_busy=True) is False
    assert account_policy.should_return_to_preferred("primary@example.com", healthy, policy, is_busy=False) is False

    low = {"primary@example.com": {"gemini_rem": 0.03, "gemini_weekly_rem": 0.80, "tos_healthy": True}}
    assert account_policy.should_return_to_preferred("backup@example.com", low, policy, is_busy=False) is False


def test_restart_and_verify_remote_control_mismatch_and_success(tmp_path: Path, monkeypatch) -> None:
    oauth = tmp_path / "oauth.json"
    oauth.write_text(json.dumps({"id_token_email": "backup@example.com"}), encoding="utf-8")
    res_bad = remote_control_manager.restart_and_verify_remote_control(
        "TestNode",
        expected_email="primary@example.com",
        cli_data_dir=tmp_path,
        oauth_file=oauth,
    )
    assert res_bad["ok"] is False
    assert "oauth_email_mismatch" in str(res_bad["error"])

    oauth.write_text(json.dumps({"id_token_email": "primary@example.com"}), encoding="utf-8")
    log_dir = tmp_path / "log"
    log_dir.mkdir()
    log_file = log_dir / "cli-test.log"
    log_file.write_text(
        'Headless auth: authenticated as "primary@example.com"\nConnection status: Connected\n',
        encoding="utf-8",
    )
    now = time.time()
    monkeypatch.setattr(remote_control_manager.shutil, "which", lambda name: "/usr/bin/agy" if name == "agy" else None)

    class _Done:
        returncode = 0
        stdout = "ok"
        stderr = ""

    monkeypatch.setattr(remote_control_manager.subprocess, "run", lambda *_a, **_kw: _Done())
    monkeypatch.setattr(remote_control_manager.time, "time", lambda: now)
    res_ok = remote_control_manager.restart_and_verify_remote_control(
        "TestNode",
        stop_first=True,
        expected_email="primary@example.com",
        cli_data_dir=tmp_path,
        oauth_file=oauth,
        verify_timeout_sec=2.0,
    )
    assert res_ok["ok"] is True
    assert res_ok["connected"] is True
    assert res_ok["verified_email"] == "primary@example.com"


def test_remote_control_large_log_head_and_cli_fallback(tmp_path: Path, monkeypatch) -> None:
    oauth = tmp_path / "oauth.json"
    oauth.write_text(json.dumps({"id_token_email": "primary@example.com"}), encoding="utf-8")
    log_dir = tmp_path / "log"
    log_dir.mkdir()
    log_file = log_dir / "cli-large.log"
    log_file.write_text(
        'Headless auth: authenticated as "primary@example.com"\n' + ("x" * 20000) + "\nstill starting\n",
        encoding="utf-8",
    )
    now = time.time()
    monkeypatch.setattr(remote_control_manager.shutil, "which", lambda name: "/usr/bin/agy" if name == "agy" else None)

    def _fake_run(cmd, **_kw):
        class _Done:
            returncode = 0
            stdout = "Status: running\nSigned in as: primary@example.com\n" if "status" in cmd else "ok"
            stderr = ""

        return _Done()

    monkeypatch.setattr(remote_control_manager.subprocess, "run", _fake_run)
    monkeypatch.setattr(remote_control_manager.time, "time", lambda: now)
    res = remote_control_manager.restart_and_verify_remote_control(
        "TestNode",
        stop_first=True,
        expected_email="primary@example.com",
        cli_data_dir=tmp_path,
        oauth_file=oauth,
        verify_timeout_sec=0.6,
    )
    assert res["ok"] is True
    assert res["connected"] is True
    assert res["verified_email"] == "primary@example.com"
