"""Unit and API tests for unified OS & system package updater."""

from __future__ import annotations

import importlib.util
import json
import sys
import urllib.error
from io import BytesIO
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

API_DIR = Path(__file__).resolve().parent
MOBILE_DIR = API_DIR.parent / "antigravity-mobile"
BIN_DIR = API_DIR.parents[1] / "usr" / "local" / "bin"
ANDROID_BIN = API_DIR.parents[2] / "android" / "bin"
for p in (str(API_DIR), str(MOBILE_DIR), str(BIN_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

import os_updater  # noqa: E402
from main import create_app  # noqa: E402


def test_fingerprint_and_version_label() -> None:
    assert os_updater.compute_fingerprint([]) == ""
    assert os_updater.format_version_label(0, "", os_name="Debian GNU/Linux 13 (trixie)") == "Debian 13 (current)"

    a = [{"source": "linux.pkg.apt", "name": "curl", "current": "1.0", "latest": "1.1"}]
    b = [{"source": "linux.lang.npm", "name": "eslint", "current": "8.0", "latest": "9.0"}]
    fp1 = os_updater.compute_fingerprint(a + b)
    fp2 = os_updater.compute_fingerprint(b + a)
    assert fp1 == fp2
    assert len(fp1) == 6
    assert os_updater.format_version_label(1, fp1, updates=a) == f"APT 1 · #{fp1}"
    assert os_updater.format_version_label(2, fp1, updates=a + b) == f"APT 1 · npm 1 · #{fp1}"

    c = [{"source": "linux.pkg.apt", "name": "curl", "current": "1.0", "latest": "1.2"}]
    assert os_updater.compute_fingerprint(c + b) != fp1


def test_build_changelog_markdown_grouped() -> None:
    md = os_updater.build_changelog_markdown(
        [
            {"source": "linux.pkg.apt", "name": "curl", "current": "8.11.0", "latest": "8.11.1"},
            {"source": "linux.lang.pip", "name": "ruff", "current": "0.11.0", "latest": "0.11.2"},
            {"source": "linux.lang.npm", "name": "eslint", "current": "9.0.0", "latest": "10.0.0"},
            {"source": "linux.tool.cli", "name": "yq", "current": "4.45.4", "latest": "4.46.0"},
        ],
        warnings=["GitHub rate-limited"],
        os_name="Debian 13",
    )
    assert "### System Updates (Debian 13)" in md
    assert "**3 actionable** (APT 1 · CLI 1 · npm 1) · 1 advisory · ⚠ 1 major" in md
    assert "<details><summary>APT System Packages (1)</summary>" in md
    assert "Python Dev Venv (Advisory) (1 advisory — not auto-installed)" in md
    assert "<details><summary>Global npm Packages (1, ⚠ 1 major)</summary>" in md
    assert "<details><summary>Standalone CLI Tools (1)</summary>" in md
    assert "| `eslint` | `9.0.0` | `10.0.0` | ⚠ major, confirm |" in md
    assert "GitHub rate-limited" in md

    assert "up to date" in os_updater.build_changelog_markdown([], os_name="Debian 13")


def test_check_apt_parsing() -> None:
    sample_out = (
        "Listing...\n"
        "curl/trixie-security 8.11.1-1 arm64 [upgradable from: 8.11.0-1]\n"
        "git/trixie 1:2.47.2-1 arm64 [upgradable from: 1:2.47.1-1]\n"
    )
    with (
        patch("os_updater.shutil.which", side_effect=lambda x: f"/usr/bin/{x}" if x in ("apt-get", "apt") else None),
        patch(
            "os_updater.subprocess.run",
            side_effect=[
                SimpleNamespace(returncode=0, stdout="", stderr=""),
                SimpleNamespace(returncode=0, stdout=sample_out, stderr=""),
            ],
        ),
    ):
        updates, warnings = os_updater._check_apt()
    assert warnings == []
    assert updates == [
        {"source": "linux.pkg.apt", "name": "curl", "current": "8.11.0-1", "latest": "8.11.1-1"},
        {"source": "linux.pkg.apt", "name": "git", "current": "1:2.47.1-1", "latest": "1:2.47.2-1"},
    ]


def test_check_pip_and_npm_parsing(tmp_path: Path) -> None:
    pip_json = json.dumps([{"name": "ruff", "version": "0.11.0", "latest_version": "0.11.2"}])
    npm_json = json.dumps({"prettier": {"current": "3.5.0", "latest": "3.5.3"}})
    with (
        patch("os_updater._find_venv_pip", return_value=tmp_path / "pip"),
        patch("os_updater.shutil.which", side_effect=lambda x: "/usr/bin/npm" if x == "npm" else None),
        patch(
            "os_updater.subprocess.run",
            side_effect=[
                SimpleNamespace(returncode=0, stdout=pip_json, stderr=""),
                SimpleNamespace(returncode=1, stdout=npm_json, stderr=""),
            ],
        ),
    ):
        pip_upd, pip_warn = os_updater._check_pip_venv()
        npm_upd, npm_warn = os_updater._check_npm_global()
    assert pip_warn == []
    assert npm_warn == []
    assert pip_upd == [
        {"source": "linux.lang.pip", "name": "ruff", "current": "0.11.0", "latest": "0.11.2", "advisory": True}
    ]
    assert npm_upd == [{"source": "linux.lang.npm", "name": "prettier", "current": "3.5.0", "latest": "3.5.3"}]


def test_check_pip_exit_1_suppressed_cleanly(tmp_path: Path) -> None:
    with (
        patch("os_updater._find_venv_pip", return_value=tmp_path / "pip"),
        patch("os_updater.subprocess.run", return_value=SimpleNamespace(returncode=1, stdout="", stderr="")),
    ):
        pip_upd, pip_warn = os_updater._check_pip_venv()
    assert pip_upd == []
    assert pip_warn == []


def test_check_cli_tools_rate_limit_persisted_and_atom_fallback(tmp_path: Path) -> None:
    etag_file = tmp_path / "etags.json"
    err_429 = urllib.error.HTTPError(
        "https://api.github.com/repos/tsl0922/ttyd/releases/latest", 429, "Too Many", {}, BytesIO()
    )  # type: ignore[arg-type]
    with (
        patch("os_updater.shutil.which", side_effect=lambda x: f"/usr/local/bin/{x}" if x in ("ttyd", "yq") else None),
        patch("os_updater._detect_tool_version", return_value="1.7.0"),
        patch("os_updater.urllib.request.urlopen", side_effect=err_429),
    ):
        updates, warnings = os_updater._check_cli_tools(etag_file)
    assert updates == []
    assert len(warnings) == 2
    assert "rate-limited" in warnings[0].lower()
    saved = json.loads(etag_file.read_text(encoding="utf-8"))
    assert saved["_meta"]["rate_limit_until"] > 0


def test_check_and_install_lifecycle(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    cache_file = tmp_path / "os_updates_cache.json"
    monkeypatch.setenv("AGY_OS_UPDATE_CACHE_FILE", str(cache_file))

    first_apt = [{"source": "linux.pkg.apt", "name": "curl", "current": "8.11.0", "latest": "8.11.1"}]
    pip_adv = [
        {"source": "linux.lang.pip", "name": "SQLAlchemy", "current": "2.0.0", "latest": "2.1.0", "advisory": True}
    ]
    with (
        patch("os_updater._check_apt", return_value=(first_apt, [])),
        patch("os_updater._check_pip_venv", return_value=(pip_adv, [])),
        patch("os_updater._check_npm_global", return_value=([], [])),
        patch("os_updater._check_cli_tools", return_value=([], [])),
    ):
        res = os_updater.check_os_updates(force=True)
    assert res["pending_count"] == 1
    assert res["actionable_count"] == 1
    assert res["advisory_count"] == 1
    assert res["installed_version"] == "1 outdated"
    assert res["latest_version"].startswith("APT 1 · #")
    assert cache_file.is_file()
    assert not os_updater.is_cache_stale(86400)

    calls: list[list[str]] = []

    def _fake_run(cmd: list[str], **kwargs: object) -> SimpleNamespace:
        calls.append(cmd)
        return SimpleNamespace(returncode=0, stdout="", stderr="")

    with (
        patch("os_updater.shutil.which", side_effect=lambda x: "/usr/bin/apt-get" if x == "apt-get" else None),
        patch("os_updater.subprocess.run", side_effect=_fake_run),
        patch("os_updater._check_apt", return_value=([], [])),
        patch("os_updater._check_pip_venv", return_value=(pip_adv, [])),
        patch("os_updater._check_npm_global", return_value=([], [])),
        patch("os_updater._check_cli_tools", return_value=([], [])),
    ):
        inst = os_updater.install_os_updates()
    assert inst["ok"] is True
    assert inst["pending_count"] == 0
    assert inst["advisory_count"] == 1
    assert inst["installed_version"] == inst["latest_version"]
    assert inst["installed_version"].endswith("(current)")
    assert inst["last_install"]["upgraded"] == ["linux.pkg.apt:curl"]
    assert any("upgrade" in c and "-y" in c for c in calls)
    assert any("autoremove" in c for c in calls)


def test_fastapi_os_updates_endpoints(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("AGY_OS_UPDATE_CACHE_FILE", str(tmp_path / "cache.json"))
    app = create_app()
    fake_state = {
        "checked_at": 100.0,
        "os_name": "Debian 13",
        "pending_count": 1,
        "fingerprint": "abc123",
        "installed_version": "Up to date",
        "latest_version": "1 update (abc123)",
        "updates": [{"source": "linux.pkg.apt", "name": "curl", "current": "1.0", "latest": "1.1"}],
        "sources": {"linux.pkg.apt": 1},
        "warnings": [],
        "changelog_md": "changelog",
        "last_install": {"at": None, "ok": None, "upgraded": [], "services_restarted": [], "error": None},
    }
    with (
        patch("routers.status.check_os_updates", return_value=fake_state),
        patch("routers.status.install_os_updates", return_value={"ok": True, **fake_state, "pending_count": 0}),
    ):
        with TestClient(app) as client:
            r_health = client.get("/api/health")
            assert r_health.status_code == 200
            assert "os_updates" in r_health.json()

            r_get = client.get("/api/os-updates")
            assert r_get.status_code == 200
            assert r_get.json()["ok"] is True

            r_chk = client.post("/api/os-updates/check")
            assert r_chk.status_code == 200
            assert r_chk.json()["pending_count"] == 1

            r_inst = client.post("/api/os-updates/install")
            assert r_inst.status_code == 200
            assert r_inst.json()["ok"] is True


def test_os_updates_internal_peer_auth_allowed_external_blocked() -> None:
    """HA Supervisor ingress peer may call /api/os-updates* without OIDC/Bearer; external may not."""
    import auth as auth_mod

    mgr = SimpleNamespace(
        config=SimpleNamespace(cookie_name="agy_session"),
        is_ingress_peer=lambda ip: ip == "172.30.32.2",
        is_auth_required=lambda ip, has_ingress_header=False: True,
        verify_session=lambda cookie: None,
    )

    def _req(path: str, peer: str) -> SimpleNamespace:
        return SimpleNamespace(
            url=SimpleNamespace(path=path),
            headers={},
            cookies={},
            client=SimpleNamespace(host=peer),
        )

    with patch.object(auth_mod, "is_bearer_authorized", return_value=False):
        for p in ("/os-updates", "/api/os-updates", "/api/os-updates/check", "/api/os-updates/install"):
            assert auth_mod.is_request_authorized(_req(p, "172.30.32.2"), mgr) is True
            assert auth_mod.is_request_authorized(_req(p, "203.0.113.10"), mgr) is False


def test_android_battery_guard() -> None:
    script = ANDROID_BIN / "agy-os-update-check"
    from importlib.machinery import SourceFileLoader

    loader = SourceFileLoader("agy_os_update_check_mod", str(script))
    spec = importlib.util.spec_from_loader(loader.name, loader)
    assert spec is not None
    mod = importlib.util.module_from_spec(spec)
    loader.exec_module(mod)

    low_bat = SimpleNamespace(returncode=0, stdout=json.dumps({"battery_pct": 12, "charging": False}), stderr="")
    with (
        patch.object(mod.shutil, "which", return_value="/usr/local/bin/agy-phone"),
        patch.object(mod.subprocess, "run", return_value=low_bat),
        patch.object(
            mod,
            "check_os_updates",
            return_value={"pending_count": 0, "latest_version": "Up to date"},
        ) as mock_chk,
    ):
        assert mod.main([]) == 0
        mock_chk.assert_not_called()
        assert mod.main(["--force"]) == 0
        mock_chk.assert_called_once_with(force=True)
