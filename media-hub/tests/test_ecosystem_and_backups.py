"""Tests for Media Hub MQTT mutual discovery, ecosystem broker, and launcher backup API."""

from __future__ import annotations

import io
import zipfile
from pathlib import Path
from types import SimpleNamespace

from app.auth import AuthPrincipal
from app.mqtt_companion import MediaHubMqttCompanion
from app.routes_backups import build_backups_router
from app.routes_ecosystem import build_ecosystem_router
from fastapi import FastAPI
from fastapi.testclient import TestClient


def _fake_state(options: dict | None = None) -> SimpleNamespace:
    st = SimpleNamespace(
        options=options
        or {
            "mqtt_discovery_enabled": True,
            "mqtt_topic_prefix": "faserf",
            "jellyfin_url": "http://jf.local:8096",
            "jellyfin_api_key": "test-jf-key",
            "jellyfin_iptv_enabled": True,
            "seerr_url": "http://seerr.local:5055",
            "seerr_api_key": "test-seerr-key",
            "launcher_backup_max_count": 2,
        },
        port=8198,
        public_url="https://media.example.invalid",
    )
    st.mqtt_companion = MediaHubMqttCompanion(st, version="1.4.0")
    return st


def _fake_user() -> AuthPrincipal:
    return AuthPrincipal(user_id="tester", role="admin", auth_method="test")


def test_mqtt_announcement_has_no_secrets() -> None:
    st = _fake_state()
    ann = st.mqtt_companion.build_announcement()
    assert ann["service"] == "media_hub"
    assert ann["base_url"] == "https://media.example.invalid"
    assert set(ann["capabilities"]) == {"media_hub", "backups", "jellyfin", "iptv", "seerr"}
    assert "test-jf-key" not in str(ann)
    assert "test-seerr-key" not in str(ann)


def test_ecosystem_bootstrap_and_backups_roundtrip(tmp_path: Path) -> None:
    st = _fake_state()
    app = FastAPI()
    app.include_router(build_ecosystem_router(st, _fake_user))
    app.include_router(build_backups_router(st, _fake_user, tmp_path))
    client = TestClient(app)

    bs = client.get("/api/v1/ecosystem/bootstrap")
    assert bs.status_code == 200
    data = bs.json()
    assert data["jellyfin"]["configured"] is True
    assert data["jellyfin"]["iptv_enabled"] is True
    assert data["seerr"]["configured"] is True

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("manifest.json", '{"version":1}')
    raw_zip = buf.getvalue()

    ids = []
    for i in range(3):
        resp = client.post(
            "/api/v1/launcher/backups",
            data={"device_id": "tv-living", "app_version": f"0.3.{i}", "note": f"snap-{i}"},
            files={"archive": ("backup.zip", raw_zip, "application/zip")},
        )
        assert resp.status_code == 200
        ids.append(resp.json()["backup"]["backup_id"])

    listed = client.get("/api/v1/launcher/backups", params={"device_id": "tv-living"}).json()
    assert len(listed["backups"]) == 2  # pruned to launcher_backup_max_count=2

    latest = client.get("/api/v1/launcher/backups/latest", params={"device_id": "tv-living"})
    assert latest.status_code == 200
    assert latest.content == raw_zip

    del_resp = client.delete(
        f"/api/v1/launcher/backups/{listed['backups'][0]['backup_id']}",
        params={"device_id": "tv-living"},
    )
    assert del_resp.status_code == 200
