"""Unit tests for github_runner_ops and github_runner_spawn."""

from __future__ import annotations

import subprocess
from pathlib import Path
from unittest.mock import patch

import github_runner_ops as gro
import github_runner_spawn as grs


def _cp(stdout: str = "", returncode: int = 0, stderr: str = "") -> subprocess.CompletedProcess[str]:
    return subprocess.CompletedProcess(args=["docker"], returncode=returncode, stdout=stdout, stderr=stderr)


def test_classify_job() -> None:
    assert gro.classify_job("Linter", "CI", ["self-hosted", "linux"]) == "light"
    assert gro.classify_job("Build Docker Image", "Release", ["self-hosted"]) == "heavy"
    assert gro.classify_job("Any Job", "Test", ["self-hosted", "heavy"]) == "heavy"
    assert gro.classify_job("Any Job", "Test", ["self-hosted", "light"]) == "light"


def test_needs_virtual_android() -> None:
    assert grs.needs_virtual_android("android-e2e", "CI", ["self-hosted"])
    assert grs.needs_virtual_android("test", "CI", ["virtual-android"])
    assert not grs.needs_virtual_android("lint", "CI", ["self-hosted"])


def test_reconcile_runners_dry_run(monkeypatch) -> None:
    monkeypatch.setenv("GITHUB_RUNNER_ORCHESTRATOR_ENABLED", "true")
    monkeypatch.setenv("GITHUB_RUNNER_OWNER", "FaserF")
    monkeypatch.setenv("GH_TOKEN", "ghs_test")

    with (
        patch.object(gro, "_list_target_repos", return_value=["demo"]),
        patch.object(
            gro,
            "_collect_queued_jobs",
            return_value=[{"job": {"id": 99, "name": "Lint"}, "run_name": "CI", "labels": ["self-hosted"]}],
        ),
        patch.object(gro, "local_has_capacity", return_value=True),
        patch.object(gro, "spawn_runner") as mock_spawn,
    ):
        res = gro.reconcile_runners(dry_run=True)
    assert res["ok"] is True
    assert res["queued"] == 1
    assert res["dispatched"] == 0
    assert res["plan"][0]["target"] == "local"
    mock_spawn.assert_not_called()


def test_reap_idle_runners_stops_idle() -> None:
    def _fake_run(cmd, **_kwargs):
        if cmd[:2] == ["docker", "ps"]:
            return _cp("runner-local-demo-123\n")
        if cmd[:2] == ["docker", "inspect"]:
            return _cp("2020-01-01T00:00:00Z\n")
        if cmd[:2] == ["docker", "stats"]:
            return _cp("0.05%\n")
        if cmd[:2] == ["docker", "top"]:
            return _cp("PID CMD\n1 sleep infinity\n")
        return _cp("")

    with patch.object(gro.subprocess, "run", side_effect=_fake_run):
        res = gro.reap_idle_runners(min_age_sec=600, max_cpu_pct=0.20)
    assert res["ok"] is True
    assert res["reaped"] == ["runner-local-demo-123"]


def test_prune_runner_caches_removes_old_files(monkeypatch, tmp_path: Path) -> None:
    monkeypatch.setenv("GITHUB_RUNNER_CACHE_DIR", str(tmp_path))
    pip_dir = tmp_path / "pip-cache"
    pip_dir.mkdir()
    old_file = pip_dir / "old.whl"
    old_file.write_text("old", encoding="utf-8")
    # Set atime/mtime to 30 days ago
    import os
    import time

    old_ts = time.time() - (30 * 86400)
    os.utime(old_file, (old_ts, old_ts))

    with patch.object(gro.subprocess, "run", return_value=_cp("")):
        res = gro.prune_runner_caches(max_age_days=14)
    assert res["ok"] is True
    assert res["files_deleted"] == 1
    assert not old_file.exists()
