"""Unit tests for homeassistant-test-instance sync/isolation and dev control API."""

from __future__ import annotations

import datetime as dt
import importlib.util
import io
import json
import sys
import tarfile
from pathlib import Path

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


def _load_module(name: str, filename: str):
    spec = importlib.util.spec_from_file_location(name, LIB_DIR / filename)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


sync_mod = _load_module("ha_dev_sync", "sync_from_prod.py")
ctrl_mod = _load_module("ha_dev_ctrl", "dev_control_server.py")


def test_build_recorder_db_url_sqlite(tmp_path: Path) -> None:
    url = sync_mod.build_recorder_db_url("sqlite", tmp_path)
    assert url.startswith("sqlite:///")
    assert url.endswith("/home-assistant_v2.db")


def test_build_recorder_db_url_mariadb_rejects_prod_db(tmp_path: Path) -> None:
    with pytest.raises(ValueError, match="prod DB"):
        sync_mod.build_recorder_db_url(
            "mariadb_addon",
            tmp_path,
            mariadb_host="core-mariadb",
            mariadb_database="home",
            mariadb_username="u",
            mariadb_password="p",
        )


def test_build_recorder_db_url_mariadb_encodes_password(tmp_path: Path) -> None:
    url = sync_mod.build_recorder_db_url(
        "mariadb_addon",
        tmp_path,
        mariadb_host="core-mariadb",
        mariadb_port="3306",
        mariadb_database="homeassistant_dev",
        mariadb_username="devuser",
        mariadb_password="p@ss#word/1",
    )
    assert url == "mysql://devuser:p%40ss%23word%2F1@core-mariadb:3306/homeassistant_dev?charset=utf8mb4"


def test_patch_recorder_db_url_preserves_secret_tags(tmp_path: Path) -> None:
    cfg = tmp_path / "configuration.yaml"
    cfg.write_text(
        "homeassistant:\n"
        "  name: Test\n"
        "recorder:\n"
        "  db_url: !secret recorder_db_url\n"
        "  commit_interval: 5\n"
        "api:\n"
        "  token: !secret api_tok\n",
        encoding="utf-8",
    )
    ok = sync_mod.patch_recorder_db_url(cfg, "sqlite:////data/homeassistant/home-assistant_v2.db")
    assert ok is True
    text = cfg.read_text(encoding="utf-8")
    assert "sqlite:////data/homeassistant/home-assistant_v2.db" in text
    assert "!secret recorder_db_url" not in text
    assert "!secret api_tok" in text
    assert "commit_interval: 5" in text


def test_disable_automations_and_core_config_and_integrations(tmp_path: Path) -> None:
    (tmp_path / "automations.yaml").write_text(
        "- id: a1\n  alias: Test\n  trigger: []\n  action: []\n",
        encoding="utf-8",
    )
    storage = tmp_path / ".storage"
    storage.mkdir()
    (storage / "core.restore_state").write_text(
        json.dumps({"data": [{"state": {"entity_id": "automation.test", "state": "on"}}]}),
        encoding="utf-8",
    )
    (storage / "core.config").write_text(
        json.dumps({"data": {"location_name": "Prod", "external_url": "https://prod.example"}}),
        encoding="utf-8",
    )
    (storage / "core.config_entries").write_text(
        json.dumps(
            {
                "data": {
                    "entries": [
                        {"entry_id": "1", "domain": "telegram_bot", "disabled_by": None},
                        {"entry_id": "2", "domain": "sun", "disabled_by": None},
                    ]
                }
            }
        ),
        encoding="utf-8",
    )

    sync_mod.disable_automations(tmp_path)
    sync_mod.update_core_config(
        tmp_path,
        instance_name="Dev HA",
        external_url="https://dev.example",
        internal_url="https://dev.local",
    )
    sync_mod.update_http_storage(tmp_path, ["127.0.0.1"], True, 5)
    disabled = sync_mod.disable_integrations(tmp_path, ["telegram_bot"])

    assert disabled == 1
    assert "initial_state: false" in (tmp_path / "automations.yaml").read_text(encoding="utf-8")
    restore = json.loads((storage / "core.restore_state").read_text(encoding="utf-8"))
    assert restore["data"][0]["state"]["state"] == "off"
    core_cfg = json.loads((storage / "core.config").read_text(encoding="utf-8"))
    assert core_cfg["data"]["location_name"] == "Dev HA"
    assert core_cfg["data"]["external_url"] == "https://dev.example"
    http_cfg = json.loads((storage / "http").read_text(encoding="utf-8"))
    assert http_cfg["data"]["use_x_forwarded_for"] is True
    assert http_cfg["data"]["ip_ban_enabled"] is True


def test_snapshot_and_restore_dev_auth(tmp_path: Path) -> None:
    storage = tmp_path / ".storage"
    storage.mkdir()
    backup = tmp_path / "dev_auth_backup.json"
    (storage / "auth").write_text(
        json.dumps(
            {
                "data": {
                    "refresh_tokens": [
                        {"id": "dev1", "token_type": "long_lived_access_token", "client_name": "hermes-ci-dev"},
                        {"id": "prod1", "token_type": "long_lived_access_token", "client_name": "phone"},
                    ]
                }
            }
        ),
        encoding="utf-8",
    )
    (storage / "core.config_entries").write_text(
        json.dumps({"data": {"entries": [{"entry_id": "mcp1", "domain": "mcp_server"}]}}),
        encoding="utf-8",
    )

    sync_mod.snapshot_dev_auth(tmp_path, backup)
    # Simulate prod overwrite with a different owner user_id
    (storage / "auth").write_text(
        json.dumps({"data": {"users": [{"id": "prod_owner", "is_owner": True}], "refresh_tokens": []}}),
        encoding="utf-8",
    )
    (storage / "core.config_entries").write_text(json.dumps({"data": {"entries": []}}), encoding="utf-8")
    sync_mod.restore_dev_auth(tmp_path, backup)

    auth = json.loads((storage / "auth").read_text(encoding="utf-8"))
    assert [t["id"] for t in auth["data"]["refresh_tokens"]] == ["dev1"]
    assert auth["data"]["refresh_tokens"][0]["user_id"] == "prod_owner"
    entries = json.loads((storage / "core.config_entries").read_text(encoding="utf-8"))
    assert [e["entry_id"] for e in entries["data"]["entries"]] == ["mcp1"]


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


def test_http_storage_v3_updates_stable(tmp_path: Path) -> None:
    storage = tmp_path / ".storage"
    storage.mkdir()
    (storage / "http").write_text(
        json.dumps({"version": 3, "minor_version": 2, "key": "http", "data": {"stable": {"ip_ban_enabled": False}}}),
        encoding="utf-8",
    )
    sync_mod.update_http_storage(tmp_path, ["100.64.0.0/10"], True, 5)
    out = json.loads((storage / "http").read_text(encoding="utf-8"))
    assert out["data"]["stable"]["ip_ban_enabled"] is True
    assert out["data"]["stable"]["trusted_proxies"] == ["100.64.0.0/10"]


def test_disable_domain_bound_mfa(tmp_path: Path) -> None:
    storage = tmp_path / ".storage"
    storage.mkdir()
    webauthn = storage / "auth_module.webauthn"
    webauthn.write_text("{}", encoding="utf-8")
    assert sync_mod.disable_domain_bound_mfa(tmp_path) is True
    assert not webauthn.exists()
    assert sync_mod.disable_domain_bound_mfa(tmp_path) is False


def test_ensure_dev_admin_user_creates_and_rotates(tmp_path: Path) -> None:
    pytest.importorskip("bcrypt")
    import base64

    import bcrypt

    pw1 = sync_mod.ensure_dev_admin_user(tmp_path, "devadmin")
    pw2 = sync_mod.ensure_dev_admin_user(tmp_path, "devadmin")
    assert pw1 != pw2

    prov = json.loads((tmp_path / ".storage" / "auth_provider.homeassistant").read_text(encoding="utf-8"))
    assert len(prov["data"]["users"]) == 1
    hashed = base64.b64decode(prov["data"]["users"][0]["password"])
    assert bcrypt.checkpw(pw2.encode("utf-8"), hashed)
    assert not bcrypt.checkpw(pw1.encode("utf-8"), hashed)

    auth = json.loads((tmp_path / ".storage" / "auth").read_text(encoding="utf-8"))
    assert len(auth["data"]["users"]) == 1
    assert auth["data"]["users"][0]["group_ids"] == ["system-admin"]
    assert len(auth["data"]["credentials"]) == 1


def test_ensure_unique_dev_uuid_persists_and_overrides_prod(tmp_path: Path) -> None:
    storage = tmp_path / ".storage"
    storage.mkdir()
    prod_uuid = "50a0f35bd4c1413797f29d835922c31d"
    (storage / "core.uuid").write_text(json.dumps({"data": {"uuid": prod_uuid}}), encoding="utf-8")

    u1 = sync_mod.ensure_unique_dev_uuid(tmp_path)
    u2 = sync_mod.ensure_unique_dev_uuid(tmp_path)
    assert u1 == u2
    assert u1 != prod_uuid
    stored = json.loads((storage / "core.uuid").read_text(encoding="utf-8"))
    assert stored["data"]["uuid"] == u1


def test_http_storage_v3_merges_proxies_and_cors(tmp_path: Path) -> None:
    storage = tmp_path / ".storage"
    storage.mkdir()
    (storage / "http").write_text(
        json.dumps(
            {
                "version": 3,
                "key": "http",
                "data": {
                    "stable": {
                        "trusted_proxies": ["127.0.0.1/32"],
                        "cors_allowed_origins": ["https://cast.home-assistant.io"],
                    }
                },
            }
        ),
        encoding="utf-8",
    )
    sync_mod.update_http_storage(
        tmp_path,
        ["100.64.0.0/10", "127.0.0.1/32"],
        True,
        5,
        cors_origins=["https://dev.ha.example"],
    )
    out = json.loads((storage / "http").read_text(encoding="utf-8"))
    assert out["data"]["stable"]["trusted_proxies"] == ["127.0.0.1/32", "100.64.0.0/10"]
    assert out["data"]["stable"]["cors_allowed_origins"] == [
        "https://cast.home-assistant.io",
        "https://dev.ha.example",
    ]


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


def test_apply_extra_configuration_yaml_idempotent(tmp_path: Path) -> None:
    cfg = tmp_path / "configuration.yaml"
    cfg.write_text("homeassistant:\n  name: Dev\n", encoding="utf-8")
    sync_mod.apply_extra_configuration_yaml(cfg, "auth_oidc:\n  client_id: abc\n")
    sync_mod.apply_extra_configuration_yaml(cfg, "auth_oidc:\n  client_id: xyz\n")
    text = cfg.read_text(encoding="utf-8")
    assert text.count(sync_mod.EXTRA_CONFIG_BEGIN) == 1
    assert "client_id: xyz" in text
    assert "client_id: abc" not in text


def test_enforce_disable_password_auth_preserves_secrets(tmp_path: Path) -> None:
    cfg = tmp_path / "configuration.yaml"
    cfg.write_text(
        "homeassistant:\n"
        "  auth_providers:\n"
        "    - type: homeassistant\n"
        "    - type: trusted_networks\n"
        "      trusted_networks:\n"
        "        - 127.0.0.1\n"
        "  name: Dev\n"
        "recorder:\n"
        "  db_url: !secret db_url\n",
        encoding="utf-8",
    )
    assert sync_mod.enforce_disable_password_auth(cfg) is True
    text = cfg.read_text(encoding="utf-8")
    assert "auth_providers: []" in text
    assert "type: homeassistant" not in text
    assert "name: Dev" in text
    assert "!secret db_url" in text


def test_extract_custom_component(tmp_path: Path) -> None:
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as tf:
        payload = b'{"domain": "auth_oidc"}\n'
        info = tarfile.TarInfo("hass-oidc-auth-1.0/custom_components/auth_oidc/manifest.json")
        info.size = len(payload)
        tf.addfile(info, io.BytesIO(payload))
    dest = tmp_path / "custom_components" / "auth_oidc"
    assert sync_mod._extract_custom_component(buf.getvalue(), "auth_oidc", dest) is True
    assert (dest / "manifest.json").read_bytes() == b'{"domain": "auth_oidc"}\n'


def test_extract_custom_component_zip_flat_hacs_asset(tmp_path: Path) -> None:
    import zipfile

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("manifest.json", '{"domain": "auth_oidc"}\n')
        zf.writestr("static/style.css", "body { color: #fff; }\n")
    dest = tmp_path / "custom_components" / "auth_oidc"
    assert sync_mod._extract_custom_component_zip(buf.getvalue(), "auth_oidc", dest) is True
    assert (dest / "static" / "style.css").read_text(encoding="utf-8") == "body { color: #fff; }\n"


def test_has_meaningful_traffic_ignores_keepalives() -> None:
    assert ctrl_mod.has_meaningful_traffic(None, 10000) is False
    assert ctrl_mod.has_meaningful_traffic(10000, 10512) is False
    assert ctrl_mod.has_meaningful_traffic(10000, 15000) is True
