"""Focused tests for quota_service._present_account timestamp filtering."""

from __future__ import annotations

import importlib.util
import sys
import types
from pathlib import Path

API_DIR = Path(__file__).resolve().parent


def _load_quota_service():
    if str(API_DIR) not in sys.path:
        sys.path.insert(0, str(API_DIR))
    probe_stub = types.ModuleType("agy_quota_probe")
    probe_stub.detect_cli_tos_error = lambda *a, **k: {}  # type: ignore[attr-defined]
    probe_stub.extract_quota_buckets = lambda *a, **k: {}  # type: ignore[attr-defined]
    probe_stub.probe_oauth_cloudcode = lambda *a, **k: {}  # type: ignore[attr-defined]
    probe_stub.reconcile_family_accounts = lambda *a, **k: {}  # type: ignore[attr-defined]
    sys.modules.setdefault("agy_quota_probe", probe_stub)

    cfg_stub = types.ModuleType("config")
    cfg_stub.ACCOUNTS_DIR = API_DIR / "_tmp_accounts"  # type: ignore[attr-defined]
    cfg_stub.OAUTH_FILE = API_DIR / "_tmp_oauth"  # type: ignore[attr-defined]
    sys.modules.setdefault("config", cfg_stub)

    spec = importlib.util.spec_from_file_location("quota_service_test_mod", API_DIR / "quota_service.py")
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_present_account_strips_past_resets_and_available_at_for_healthy() -> None:
    qs = _load_quota_service()
    now_ts = 1_800_000_000.0  # 2027-01-15T08:00:00Z

    healthy = qs._present_account(
        {
            "email": "ok@example.com",
            "gemini_rem": 0.8,
            "gemini_weekly_rem": 0.9,
            "gemini_reset": "2020-01-01T00:00:00Z",
            "gemini_weekly_reset": "2099-01-01T00:00:00Z",
            "tos_healthy": True,
            "tos_status": "ok",
            "quota_exhausted": False,
        },
        now_ts=now_ts,
    )
    assert healthy["status"] == "ok"
    assert healthy["gemini_reset"] is None
    assert healthy["gemini_weekly_reset"] == "2099-01-01T00:00:00Z"
    assert healthy["available_at"] is None

    exhausted = qs._present_account(
        {
            "email": "empty@example.com",
            "gemini_rem": 0.0,
            "gemini_weekly_rem": 0.0,
            "gemini_reset": "2020-01-01T00:00:00Z",
            "gemini_weekly_reset": "2099-02-01T00:00:00Z",
            "tos_healthy": True,
            "tos_status": "ok",
            "quota_exhausted": True,
        },
        now_ts=now_ts,
    )
    assert exhausted["status"] == "quota_exhausted"
    assert exhausted["available_at"] == "2099-02-01T00:00:00Z"
    assert exhausted["gemini_reset"] is None
