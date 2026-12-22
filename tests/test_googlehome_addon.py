"""Unit tests for the graduated Google Auth Hub (googlehome) add-on."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from unittest.mock import AsyncMock, patch

import pytest
import yaml

REPO_ROOT = Path(__file__).resolve().parent.parent
GOOGLEHOME_DIR = REPO_ROOT / "googlehome"
if not GOOGLEHOME_DIR.is_dir():
    pytest.skip("googlehome add-on directory is not present in this checkout", allow_module_level=True)

from fastapi.testclient import TestClient  # noqa: E402

sys.path = [x for x in sys.path if "media-hub" not in x]
for _mod in [k for k in sys.modules if k == "app" or k.startswith("app.")]:
    sys.modules.pop(_mod, None)
if str(GOOGLEHOME_DIR) not in sys.path:
    sys.path.insert(0, str(GOOGLEHOME_DIR))

from app.core.findmy_service import (  # noqa: E402
    deploy_secrets_to_homeassistant,
    normalize_shared_key,
    validate_findmy_bundle,
)
from app.core.supervisor import register_supervisor_discovery  # noqa: E402
from app.main import app  # noqa: E402

_GOOGLEHOME_APP_MODULES = {k: v for k, v in sys.modules.items() if k == "app" or k.startswith("app.")}


@pytest.fixture(autouse=True)
def _restore_googlehome_app_modules():
    saved = {k: v for k, v in sys.modules.items() if k == "app" or k.startswith("app.")}
    for k in list(saved):
        sys.modules.pop(k, None)
    sys.modules.update(_GOOGLEHOME_APP_MODULES)
    yield
    for k in [m for m in sys.modules if m == "app" or m.startswith("app.")]:
        sys.modules.pop(k, None)
    sys.modules.update(saved)


VALID_SHARED_KEY = "a1b2c3d4" * 8  # 64 hex chars (32 bytes)


def test_findmy_bundle_validation_valid_and_normalized():
    """Valid bundle produces exact GoogleFindMy-HA v1.9+ fields with whitespace stripped."""
    res = validate_findmy_bundle(
        email=" user@gmail.com ",
        master_token=" aas_et/AKg_test_token\n",
        shared_key=f"0x{VALID_SHARED_KEY[:32]} {VALID_SHARED_KEY[32:].upper()}",
        adm_token=" adm_tok_123 ",
    )
    assert res["ready_for_import"] is True
    assert res["missing"] == []
    assert res["checks"]["email_valid"] is True
    assert res["checks"]["aas_token_valid"] is True
    assert res["checks"]["shared_key_valid"] is True
    assert res["checks"]["adm_token_present"] is True
    assert res["bundle"]["googleHomeUsername"] == "user@gmail.com"
    assert res["bundle"]["username"] == "user@gmail.com"
    assert res["bundle"]["aas_token"] == "aas_et/AKg_test_token"
    assert res["bundle"]["shared_key"] == VALID_SHARED_KEY
    assert res["bundle"]["adm_token"] == "adm_tok_123"


def test_findmy_bundle_rejects_missing_or_short_shared_key():
    """Incomplete or malformed shared_key is flagged so GoogleFindMy-HA never gets keys_missing."""
    assert normalize_shared_key("abcd1234") is None
    assert normalize_shared_key("z" * 64) is None

    res = validate_findmy_bundle(
        email="user@gmail.com",
        master_token="aas_et/AKg_valid",
        shared_key="too_short",
    )
    assert res["ready_for_import"] is False
    assert "shared_key" in res["missing"]
    assert "shared_key" not in res["bundle"]


def test_atomic_deploy_secrets_to_homeassistant(tmp_path: Path):
    """deploy_secrets_to_homeassistant blocks incomplete bundles and writes complete bundles atomically."""
    comp_dir = tmp_path / "custom_components" / "googlefindmy"
    comp_dir.mkdir(parents=True)

    ok_bad, msg_bad = deploy_secrets_to_homeassistant(
        {"googleHomeUsername": "user@gmail.com", "aas_token": "aas_et/AKg_tok"},
        require_complete=True,
        ha_config_root=str(tmp_path),
    )
    assert ok_bad is False
    assert "shared_key" in msg_bad
    assert not (comp_dir / "Auth" / "secrets.json").exists()

    ok_good, target_path = deploy_secrets_to_homeassistant(
        {
            "googleHomeUsername": "user@gmail.com",
            "aas_token": "aas_et/AKg_tok",
            "shared_key": VALID_SHARED_KEY,
        },
        require_complete=True,
        ha_config_root=str(tmp_path),
    )
    assert ok_good is True
    written = json.loads(Path(target_path).read_text(encoding="utf-8"))
    assert written["shared_key"] == VALID_SHARED_KEY
    assert written["googleHomeUsername"] == "user@gmail.com"
    assert not (comp_dir / "Auth" / ".secrets.json.tmp").exists()


@pytest.mark.asyncio
async def test_register_supervisor_discovery_posts_google_home():
    """Supervisor discovery announces service='google_home' with dynamic hostname."""
    captured: dict = {}

    class _FakeResp:
        status = 200

        async def text(self) -> str:
            return "ok"

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

    class _FakeSession:
        def post(self, url, json=None, headers=None, timeout=None):
            captured["url"] = url
            captured["json"] = json
            captured["headers"] = headers
            return _FakeResp()

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

    with (
        patch.dict("os.environ", {"SUPERVISOR_TOKEN": "test-sup-token", "PORT": "8195"}),
        patch("app.core.supervisor._CACHED_ADDON_HOSTNAME", "605cee21-googlehome"),
        patch("app.core.supervisor._CACHED_ADDON_SLUG", "605cee21_googlehome"),
        patch("app.core.supervisor.asyncio.sleep", new=AsyncMock()),
        patch("app.core.supervisor.aiohttp.ClientSession", return_value=_FakeSession()),
    ):
        await register_supervisor_discovery()

    assert captured["url"] == "http://supervisor/discovery"
    assert captured["json"]["service"] == "google_home"
    assert captured["json"]["config"]["host"] == "605cee21-googlehome"
    assert captured["json"]["config"]["port"] == 8195
    assert captured["json"]["config"]["slug"] == "605cee21_googlehome"


def test_browser_live_open_rejects_arbitrary_urls():
    """SSRF check: /api/v1/browser/open strictly rejects targets outside allowlist."""
    client = TestClient(app)
    resp = client.post(
        "/api/v1/browser/open",
        json={"target": "http://169.254.169.254/latest/meta-data"},
        headers={"X-Ingress-Path": "/api/hassio_ingress/test"},
    )
    assert resp.status_code == 400


def test_findmy_download_requires_complete_bundle(monkeypatch):
    """GET /api/v1/findmy/download returns 400 if shared_key missing and attachment JSON when complete."""
    from app.core.state import state

    client = TestClient(app)
    monkeypatch.setattr(state, "email", "user@gmail.com")
    monkeypatch.setattr(state, "master_token", "aas_et/AKg_test")
    monkeypatch.setattr(state, "findmy_shared_key", None)

    resp_bad = client.get("/api/v1/findmy/download")
    assert resp_bad.status_code == 400

    monkeypatch.setattr(state, "findmy_shared_key", VALID_SHARED_KEY)
    resp_ok = client.get("/api/v1/findmy/download")
    assert resp_ok.status_code == 200
    assert 'filename="secrets.json"' in resp_ok.headers["content-disposition"]
    parsed = json.loads(resp_ok.text)
    assert parsed["shared_key"] == VALID_SHARED_KEY


def test_i18n_parity_and_ui_dom():
    """Verify EN/DE i18n keys match 100% and index.html exposes wizard & live-browser IDs."""
    en_data = json.loads((GOOGLEHOME_DIR / "app" / "static" / "i18n" / "en.json").read_text(encoding="utf-8"))
    de_data = json.loads((GOOGLEHOME_DIR / "app" / "static" / "i18n" / "de.json").read_text(encoding="utf-8"))
    assert set(en_data.keys()) == set(de_data.keys())
    assert en_data["title"] == "Google Auth Hub"
    assert de_data["title"] == "Google Auth Hub"

    html = (GOOGLEHOME_DIR / "app" / "templates" / "index.html").read_text(encoding="utf-8")
    for dom_id in (
        'id="findmy-readiness-checklist"',
        'id="btn-copy-findmy-json"',
        'id="btn-download-findmy-json"',
        'id="btn-deploy-findmy"',
        'id="findmy-paste-steps"',
        'id="live-browser-modal"',
        'id="live-browser-canvas"',
    ):
        assert dom_id in html, f"Missing expected DOM marker {dom_id}"


def test_graduation_and_antigravity_removal():
    """Verify googlehome graduated to stable and .dev/antigravity is removed."""
    cfg = yaml.safe_load((GOOGLEHOME_DIR / "config.yaml").read_text(encoding="utf-8"))
    assert cfg["name"] == "Google Auth Hub (Deprecated)"
    assert cfg["slug"] == "googlehome"
    assert cfg["image"] == "ghcr.io/faserf/hassio-addons-googlehome-{arch}"
    assert cfg["discovery"] == ["google_home"]
    assert "stage" not in cfg

    assert not (REPO_ROOT / ".dev" / "antigravity").exists()
    assert not (REPO_ROOT / ".dev" / "googlehome").exists()

    sys.path.insert(0, str(REPO_ROOT / ".scripts"))
    import addons_config

    assert "antigravity" not in addons_config.DEV_ADDONS
    assert "googlehome" not in addons_config.DEV_ADDONS


def test_ingress_prefix_middleware_is_pure_asgi():
    """Verify IngressPrefixMiddleware normalizes paths without BaseHTTPMiddleware."""
    from starlette.middleware.base import BaseHTTPMiddleware

    assert all(m.cls is not BaseHTTPMiddleware for m in app.user_middleware)
    client = TestClient(app)
    res = client.get(
        "/api/ingress/abc/api/v1/status",
        headers={"X-Ingress-Path": "/api/ingress/abc"},
    )
    assert res.status_code == 200
