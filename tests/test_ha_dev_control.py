"""Unit tests for homeassistant-test-instance dev control API and deploy verification."""

from __future__ import annotations

import datetime as dt
import importlib.util
import io
import json
import sys
import tarfile
from pathlib import Path
from typing import Any

import pytest
from aiohttp.test_utils import TestClient, TestServer

LIB_DIR = (
    Path(__file__).resolve().parent.parent
    / "homeassistant-test-instance"
    / "rootfs"
    / "usr"
    / "local"
    / "lib"
    / "ha-dev"
)
if str(LIB_DIR) not in sys.path:
    sys.path.insert(0, str(LIB_DIR))


def _load_module(name: str, filename: str):
    spec = importlib.util.spec_from_file_location(name, LIB_DIR / filename)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


ctrl_mod = _load_module("ha_dev_ctrl", "dev_control_server.py")


def test_cron_matches() -> None:
    assert ctrl_mod.cron_matches("0 3 * * *", dt.datetime(2026, 12, 21, 3, 0))
    assert not ctrl_mod.cron_matches("0 3 * * *", dt.datetime(2026, 12, 21, 3, 1))


def test_extract_integration(tmp_path: Path) -> None:
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as tf:
        payload = b"DOMAIN = 'demo'\n"
        info = tarfile.TarInfo("repo-main/custom_components/demo/const.py")
        info.size = len(payload)
        tf.addfile(info, io.BytesIO(payload))
    dest = tmp_path / "custom_components" / "demo"
    assert ctrl_mod._extract_integration(buf.getvalue(), "demo", dest) is True
    assert (dest / "const.py").read_bytes() == b"DOMAIN = 'demo'\n"


@pytest.mark.asyncio
async def test_dev_control_api_auth_and_allowlist() -> None:
    app = ctrl_mod.create_app(control_token="secret-token")
    async with TestClient(TestServer(app)) as client:
        r_health = await client.get("/health")
        assert r_health.status == 200

        r_unauth = await client.post("/sync")
        assert r_unauth.status == 401

        r_bad_repo = await client.post(
            "/deploy-integration",
            headers={"Authorization": "Bearer secret-token"},
            json={"repo": "evil/repo", "ref": "main", "domain": "demo"},
        )
        assert r_bad_repo.status == 400

        r_act_unauth = await client.post("/activity")
        assert r_act_unauth.status == 401

        r_act_ok = await client.post(
            "/activity",
            headers={"Authorization": "Bearer secret-token"},
        )
        assert r_act_ok.status == 200

        r_stop_unauth = await client.post("/stop")
        assert r_stop_unauth.status == 401


@pytest.mark.asyncio
async def test_sync_endpoint_schedules_atomic_sync(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    pending = tmp_path / "sync.pending"
    monkeypatch.setattr(ctrl_mod, "SYNC_PENDING_FILE", pending)
    monkeypatch.setattr(ctrl_mod, "_restart_hass", lambda: True)
    app = ctrl_mod.create_app(control_token="secret-token")
    async with TestClient(TestServer(app)) as client:
        resp = await client.post("/sync", headers={"Authorization": "Bearer secret-token"})
        assert resp.status == 200
        body = await resp.json()
        assert body["scheduled_sync"] is True
        assert pending.is_file()


def test_has_meaningful_traffic_ignores_keepalives() -> None:
    assert ctrl_mod.has_meaningful_traffic(None, 10000) is False
    assert ctrl_mod.has_meaningful_traffic(10000, 10512) is False
    assert ctrl_mod.has_meaningful_traffic(10000, 15000) is True


@pytest.mark.asyncio
async def test_deploy_lock_and_unlock_endpoints() -> None:
    app = ctrl_mod.create_app(control_token="secret-token")
    hdr = {"Authorization": "Bearer secret-token"}
    async with TestClient(TestServer(app)) as client:
        r1 = await client.post("/lock", headers=hdr, json={"owner": "repoA#1", "ttl_seconds": 120})
        assert r1.status == 200
        # Re-entrant acquire by same owner succeeds
        r_re = await client.post("/lock", headers=hdr, json={"owner": "repoA#1", "ttl_seconds": 120})
        assert r_re.status == 200
        # Contention from different owner returns 409 + Retry-After
        r_conflict = await client.post("/lock", headers=hdr, json={"owner": "repoB#2"})
        assert r_conflict.status == 409
        assert int(r_conflict.headers["Retry-After"]) >= 1
        # Health exposes lock_holder
        r_health = await client.get("/health")
        assert (await r_health.json())["lock_holder"] == "repoA#1"
        # Deploy without matching owner rejected with 409
        r_deploy = await client.post(
            "/deploy-integration",
            headers={**hdr, "X-Lock-Owner": "repoB#2"},
            json={"repo": "FaserF/ha-demo", "ref": "main", "domain": "demo"},
        )
        assert r_deploy.status == 409
        # Wrong owner unlock rejected
        r_bad_unlock = await client.post("/unlock", headers=hdr, json={"owner": "repoB#2"})
        assert r_bad_unlock.status == 409
        # Owner unlock releases lock
        r_unlock = await client.post("/unlock", headers=hdr, json={"owner": "repoA#1"})
        assert r_unlock.status == 200
        assert (await (await client.get("/health")).json())["lock_holder"] == ""


@pytest.mark.asyncio
async def test_verify_flows_and_restart_endpoints(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    comp = tmp_path / "custom_components" / "demo"
    (comp / "translations").mkdir(parents=True)
    for rel in ("strings.json", "translations/en.json", "translations/de.json"):
        (comp / rel).write_text(
            json.dumps(
                {
                    "config": {
                        "step": {
                            "user": {
                                "title": "Setup Demo",
                                "description": "{start_banner}\nAPIs: {external_apis}",
                            }
                        }
                    }
                }
            ),
            encoding="utf-8",
        )
    (comp / "manifest.json").write_text('{"domain":"demo"}', encoding="utf-8")
    monkeypatch.setattr(ctrl_mod, "CONFIG_DIR", tmp_path)
    monkeypatch.setattr(ctrl_mod, "_restart_hass", lambda: True)
    app = ctrl_mod.create_app(control_token="secret-token")
    hdr = {"Authorization": "Bearer secret-token"}
    async with TestClient(TestServer(app)) as client:
        r_unauth = await client.get("/verify-flows?domain=demo")
        assert r_unauth.status == 401

        r_ok = await client.get("/verify-flows?domain=demo", headers=hdr)
        assert r_ok.status == 200
        body = await r_ok.json()
        assert body["ok"] is True
        assert body["translations"]["files"]["strings.json"]["has_dynamic_banner"] is True

        r_batch = await client.get("/verify-flows?domains=all", headers=hdr)
        assert r_batch.status == 200
        batch = await r_batch.json()
        assert batch["total"] == 1 and batch["passed"] == 1

        r_restart = await client.post("/restart", headers=hdr)
        assert r_restart.status == 200
        assert (await r_restart.json())["restarted"] is True


def test_deploy_lock_ttl_expiry() -> None:
    import time

    from dev_verify import DeployLock

    lock = DeployLock(default_ttl=30)
    ok, _ = lock.acquire("owner1", ttl_seconds=30)
    assert ok is True
    lock._expires_at = time.time() - 1
    ok2, info = lock.acquire("owner2", ttl_seconds=60)
    assert ok2 is True
    assert info["owner"] == "owner2"


@pytest.mark.asyncio
async def test_deploy_private_token_backup_and_rollback(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    import dev_verify

    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as tf:
        payload = b'{"domain": "demo", "version": "2.0.0"}\n'
        info = tarfile.TarInfo("FaserF-ha-demo-abc/custom_components/demo/manifest.json")
        info.size = len(payload)
        tf.addfile(info, io.BytesIO(payload))
    tar_bytes = buf.getvalue()

    comp = tmp_path / "custom_components" / "demo"
    comp.mkdir(parents=True)
    (comp / "manifest.json").write_text('{"domain": "demo", "version": "1.0.0"}\n', encoding="utf-8")
    backup_root = tmp_path / "backups"
    monkeypatch.setattr(ctrl_mod, "CONFIG_DIR", tmp_path)
    monkeypatch.setattr(dev_verify, "BACKUP_ROOT", backup_root)
    monkeypatch.setattr(ctrl_mod, "_restart_hass", lambda: True)
    monkeypatch.setattr(ctrl_mod, "backup_integration", lambda c, d: dev_verify.backup_integration(c, d, backup_root))
    monkeypatch.setattr(
        ctrl_mod, "rollback_integration", lambda c, d: dev_verify.rollback_integration(c, d, backup_root)
    )

    seen: dict[str, Any] = {}

    class FakeResp:
        status = 200

        async def read(self) -> bytes:
            return tar_bytes

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

    class FakeSession:
        def __init__(self, **kwargs):
            _ = kwargs

        def get(self, url: str, headers: dict[str, str] | None = None):
            seen["url"] = url
            seen["headers"] = headers or {}
            return FakeResp()

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

    monkeypatch.setattr(ctrl_mod, "ClientSession", FakeSession)
    app = ctrl_mod.create_app(control_token="secret-token")
    hdr = {"Authorization": "Bearer secret-token", "X-GitHub-Token": "ghs_dummy_token"}
    async with TestClient(TestServer(app)) as client:
        r_dep = await client.post(
            "/deploy-integration",
            headers=hdr,
            json={"repo": "FaserF/ha-demo", "ref": "abc123", "domain": "demo"},
        )
        assert r_dep.status == 200
        body = await r_dep.json()
        assert body["backed_up"] is True
        assert seen["url"] == "https://api.github.com/repos/FaserF/ha-demo/tarball/abc123"
        assert seen["headers"]["Authorization"] == "Bearer ghs_dummy_token"
        assert json.loads((comp / "manifest.json").read_text(encoding="utf-8"))["version"] == "2.0.0"

        r_rb = await client.post(
            "/rollback-integration",
            headers={"Authorization": "Bearer secret-token"},
            json={"domain": "demo"},
        )
        assert r_rb.status == 200
        assert (await r_rb.json())["restored"] is True
        assert json.loads((comp / "manifest.json").read_text(encoding="utf-8"))["version"] == "1.0.0"


@pytest.mark.asyncio
async def test_verify_integration_and_check_config(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    comp = tmp_path / "custom_components" / "demo"
    comp.mkdir(parents=True)
    (comp / "manifest.json").write_text('{"domain": "demo", "version": "1.2.3"}\n', encoding="utf-8")
    (tmp_path / ".storage").mkdir()
    (tmp_path / ".storage" / "core.config_entries").write_text(
        json.dumps({"data": {"entries": [{"entry_id": "e1", "domain": "demo", "title": "Demo", "disabled_by": None}]}}),
        encoding="utf-8",
    )
    (tmp_path / "home-assistant.log").write_text(
        "2026-12-21 Starting Home Assistant\n2026-12-21 INFO [custom_components.demo] Ready\n",
        encoding="utf-8",
    )
    monkeypatch.setattr(ctrl_mod, "CONFIG_DIR", tmp_path)
    monkeypatch.setattr(ctrl_mod, "run_check_config", lambda c: {"ok": True, "returncode": 0, "output": "ok"})
    app = ctrl_mod.create_app(control_token="secret-token")
    hdr = {"Authorization": "Bearer secret-token"}
    async with TestClient(TestServer(app)) as client:
        r_ok = await client.get("/verify-integration?domain=demo", headers=hdr)
        assert r_ok.status == 200
        data = await r_ok.json()
        assert data["ok"] is True
        assert data["manifest_version"] == "1.2.3"
        assert len(data["config_entries"]) == 1

        (tmp_path / "home-assistant.log").write_text(
            "2026-12-21 Starting Home Assistant\n2026-12-21 ERROR [custom_components.demo] Boom\n",
            encoding="utf-8",
        )
        r_err = await client.get("/verify-integration?domain=demo", headers=hdr)
        assert r_err.status == 200
        err_data = await r_err.json()
        assert err_data["ok"] is False
        assert len(err_data["domain_errors"]) == 1

        r_cfg = await client.post("/check-config", headers=hdr)
        assert r_cfg.status == 200
        assert (await r_cfg.json())["ok"] is True
