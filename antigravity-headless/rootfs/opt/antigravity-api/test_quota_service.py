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


def test_ha_addon_base_lazy_import_and_cli_version_fallback() -> None:
    addon_root = API_DIR.parents[2]
    if str(addon_root) not in sys.path:
        sys.path.insert(0, str(addon_root))
    import ha_addon_base  # noqa: F401

    assert hasattr(ha_addon_base, "__getattr__")

    # Verify proxy routes exclude duplicate schema entries.
    ttyd_src = (API_DIR / "routers" / "ttyd_proxy.py").read_text(encoding="utf-8")
    hub_src = (API_DIR / "routers" / "hub_proxy.py").read_text(encoding="utf-8")
    assert "include_in_schema=False" in ttyd_src
    assert "include_in_schema=False" in hub_src

    # Verify get_cached_cli_version reads AGY_CLI_VERSION fallback without blocking.
    import os

    old_env = os.environ.get("AGY_CLI_VERSION")
    os.environ["AGY_CLI_VERSION"] = "1.6.1"
    try:
        probe_mod = sys.modules["agy_quota_probe"]
        probe_mod.parse_cli_version = lambda s: s.strip() or None  # type: ignore[attr-defined]
        spec = importlib.util.spec_from_file_location("cli_updater_test_mod", API_DIR / "cli_updater.py")
        assert spec and spec.loader
        cu = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cu)
        assert cu.get_cached_cli_version() == "1.6.1"
    finally:
        if old_env is None:
            os.environ.pop("AGY_CLI_VERSION", None)
        else:
            os.environ["AGY_CLI_VERSION"] = old_env


def test_install_latest_cli_includes_cli_version_field(monkeypatch) -> None:
    """install_latest_cli must always include cli_version matching version (even on error)."""
    import io
    import json

    probe_mod = sys.modules.get("agy_quota_probe")
    if probe_mod is None:
        probe_mod = types.ModuleType("agy_quota_probe")
        sys.modules["agy_quota_probe"] = probe_mod
    probe_mod.parse_cli_version = lambda s: s.strip() or None  # type: ignore[attr-defined]

    spec = importlib.util.spec_from_file_location("cli_updater_ver_mod", API_DIR / "cli_updater.py")
    assert spec and spec.loader
    cu = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cu)

    monkeypatch.setattr(cu, "get_cli_version", lambda **kw: "1.6.3")

    class _EmptyManifestResp(io.BytesIO):
        def __enter__(self):
            return self

        def __exit__(self, *_a):
            return False

    monkeypatch.setattr(
        cu.urllib.request,
        "urlopen",
        lambda *_a, **_k: _EmptyManifestResp(json.dumps({}).encode("utf-8")),
    )
    res = cu.install_latest_cli()
    assert res["ok"] is False
    assert res["version"] == "1.6.3"
    assert res["cli_version"] == "1.6.3"
