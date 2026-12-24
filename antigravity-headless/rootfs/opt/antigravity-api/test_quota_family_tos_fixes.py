"""Regression tests for passive ToS detection, family cleanup, switch deadlock, and usage trimming."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from unittest.mock import MagicMock, patch

API_DIR = Path(__file__).resolve().parent
LOCAL_BIN = API_DIR.parents[1] / "usr" / "local" / "bin"
BIN_DIR = LOCAL_BIN if LOCAL_BIN.is_dir() else Path("/usr/local/bin")
for p in (str(BIN_DIR), str(API_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

from _agy_quota_probe import family as fam_mod  # noqa: E402
from routers import usage as usage_mod  # noqa: E402


def test_reconcile_family_clears_orphan_and_uses_freshest(tmp_path: Path, monkeypatch) -> None:
    """Orphan family_* labels are cleared and freshest healthy member wins."""
    monkeypatch.setenv("AGY_FAMILY_GROUPS_FILE", str(tmp_path / "family_groups.json"))
    data = {
        "orphan@example.com": {
            "email": "orphan@example.com",
            "family_group": "family_1",
            "gemini_weekly_reset": "2026-12-26T00:00:00Z",
            "last_checked": 100,
        },
        "a@example.com": {
            "email": "a@example.com",
            "gemini_rem": 0.0,
            "gemini_weekly_reset": "2026-12-30T00:00:00Z",
            "quota_exhausted": True,
            "tos_healthy": True,
            "tos_status": "family_quota_exhausted",
            "last_checked": 100,
        },
        "b@example.com": {
            "email": "b@example.com",
            "gemini_rem": 0.9,
            "gemini_weekly_reset": "2026-12-30T00:00:00Z",
            "quota_exhausted": False,
            "tos_healthy": True,
            "tos_status": "ok",
            "last_checked": 300,
        },
    }
    groups = fam_mod.reconcile_family_accounts(data)
    assert data["orphan@example.com"]["family_group"] is None
    assert "family_1" in groups
    assert set(groups["family_1"]) == {"a@example.com", "b@example.com"}
    assert data["a@example.com"]["quota_exhausted"] is False
    assert data["a@example.com"]["gemini_rem"] == 0.9


def test_probe_tos_via_cli_never_fakes_ok() -> None:
    """Without a cached observation, passive ToS check returns unknown, never fake ok."""
    import threading

    import quota_cli_probe as qcp

    lock = threading.Lock()
    ok, status = qcp.probe_tos_via_cli({}, "x@example.com", tos_cache={}, cache_lock=lock, ttl_seconds=1800.0)
    assert ok is True
    assert status == "unknown"


def test_run_agy_usage_json_detects_tos_error_on_nonzero_rc() -> None:
    """HTTP 403 / ineligible errors on stderr or JSON must be returned instead of swallowed."""
    import quota_cli_probe as qcp

    fake_proc = MagicMock(
        returncode=1,
        stdout=json.dumps({"ineligibleTiers": [{"reasonCode": "TOS_VIOLATION"}]}),
        stderr="HTTP 403 Forbidden",
    )
    with (
        patch.object(qcp, "resolve_unpatched_agy_bin", return_value="/usr/bin/agy"),
        patch("subprocess.run", return_value=fake_proc),
    ):
        payload, err = qcp.run_agy_usage_json({"id_token_email": "ban@example.com"})
    assert payload is None
    assert err.get("tos_healthy") is False
    assert err.get("tos_status") == "tos_violation"


def test_usage_normalize_english_labels_and_trimming() -> None:
    """Usage summary normalizes Chinese preset labels to English and populates cost_30d_usd."""
    raw = {
        "consumption": {
            "presets": {
                "today": {"label": "今日", "account": {"totalTokens": 500, "costUsd": 1.25}},
                "7d": {"label": "近 7 天", "account": {"totalTokens": 2000, "costUsd": 4.5}},
                "30d": {"label": "近 30 天", "account": {"totalTokens": 8000, "costUsd": 19.75}},
            },
            "topWorkspaces": [{"label": f"proj{i}", "calls": i, "totalTokens": 100} for i in range(8)],
            "sourcesBreakdown": {f"src{i}": {"calls": i, "totalTokens": 50, "costUsd": 0.1} for i in range(4)},
        },
        "modelBreakdown": [{"label": f"mod{i}", "calls": i, "totalTokens": 100} for i in range(8)],
    }
    res = usage_mod.normalize_usage_summary(raw)
    assert res["usage_7d"]["label"] == "Last 7 days"
    assert res["usage_30d"]["label"] == "Last 30 days"
    assert res["cost_30d_usd"] == 19.75
    assert res["today_cost_usd"] == 1.25
    assert len(res["top_models"]) == 5
    assert len(res["top_projects"]) == 5
    assert "raw" not in res
