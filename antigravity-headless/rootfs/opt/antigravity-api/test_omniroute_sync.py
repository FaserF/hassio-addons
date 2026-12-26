"""Unit tests for sync_omniroute_models.py."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from unittest.mock import patch

BIN_DIR = Path(__file__).resolve().parents[2] / "usr" / "local" / "bin"
if str(BIN_DIR) not in sys.path:
    sys.path.insert(0, str(BIN_DIR))

from sync_omniroute_models import sync_omniroute_models  # noqa: E402


def test_sync_skips_when_no_api_key(tmp_path: Path, monkeypatch) -> None:
    for var in ("AGX_URL", "AGX_API_KEY", "OMNIROUTE_URL", "OMNIROUTE_API_KEY"):
        monkeypatch.delenv(var, raising=False)
    cfg = tmp_path / "cfg"
    rt = tmp_path / "rt"
    res = sync_omniroute_models(
        omniroute_url="https://omniroute.example/v1",
        api_key="",
        agx_url="",
        agx_api_key="",
        config_dir=cfg,
        template_dir=tmp_path / "missing",
        runtime_dir=rt,
    )
    assert res["ok"] is False
    assert res["skipped"] is True
    assert not (cfg / "models.json").exists()


def test_sync_provisions_curated_plus_discovered(tmp_path: Path) -> None:
    cfg = tmp_path / "cfg"
    rt = tmp_path / "rt"
    tpl = tmp_path / "tpl"
    tpl.mkdir()
    (tpl / "models.json.example").write_text(
        json.dumps(
            {
                "models": [
                    {
                        "name": "models/omniroute-smart",
                        "displayName": "OmniRoute Smart",
                        "provider": "custom",
                        "apiKey": "${OMNIROUTE_API_KEY}",
                        "apiUrl": "${OMNIROUTE_URL}/chat/completions",
                        "externalModelName": "smart",
                    }
                ]
            }
        ),
        encoding="utf-8",
    )

    with (
        patch("sync_omniroute_models.fetch_omniroute_model_ids", return_value=["smart", "claude-sonnet-4"]),
        patch("sync_omniroute_models.probe_providers", return_value={"providers": {}}),
    ):
        res = sync_omniroute_models(
            omniroute_url="https://omniroute.example/v1/",
            api_key="sk-test-123",
            agx_url="",
            agx_api_key="",
            config_dir=cfg,
            template_dir=tpl,
            runtime_dir=rt,
            discover_all=True,
        )

    assert res["ok"] is True
    assert res["count"] == 2
    assert res["discovered"] == 2

    saved = json.loads((cfg / "models.json").read_text(encoding="utf-8"))
    assert saved["managedBy"] == "omniroute-auto-sync"
    # Persistent file keeps placeholders (no plaintext secret)
    assert saved["models"][0]["apiKey"] == "${OMNIROUTE_API_KEY}"
    assert saved["models"][1]["externalModelName"] == "claude-sonnet-4"

    # Runtime file resolves placeholders
    runtime_saved = json.loads((rt / "models.json").read_text(encoding="utf-8"))
    assert runtime_saved["models"][0]["apiKey"] == "sk-test-123"
    assert runtime_saved["models"][0]["apiUrl"] == "https://omniroute.example/v1/chat/completions"


def test_sync_preserves_user_managed_models_json(tmp_path: Path) -> None:
    cfg = tmp_path / "cfg"
    rt = tmp_path / "rt"
    cfg.mkdir()
    user_models = {
        "models": [
            {
                "name": "models/my-custom",
                "displayName": "My Custom",
                "provider": "custom",
                "apiKey": "${OMNIROUTE_API_KEY}",
                "apiUrl": "${OMNIROUTE_URL}/chat/completions",
                "externalModelName": "my-custom",
            }
        ]
    }
    (cfg / "models.json").write_text(json.dumps(user_models), encoding="utf-8")

    with patch("sync_omniroute_models.fetch_omniroute_model_ids", return_value=["extra-model"]):
        res = sync_omniroute_models(
            omniroute_url="https://omniroute.example/v1",
            api_key="sk-user-456",
            config_dir=cfg,
            template_dir=tmp_path / "missing",
            runtime_dir=rt,
        )

    assert res["ok"] is True
    assert res["preserved"] is True
    assert res["count"] == 1
    runtime_saved = json.loads((rt / "models.json").read_text(encoding="utf-8"))
    assert runtime_saved["models"][0]["apiKey"] == "sk-user-456"


def test_sync_skips_when_bridge_disabled(tmp_path: Path) -> None:
    cfg = tmp_path / "cfg"
    res = sync_omniroute_models(
        omniroute_url="https://omniroute.example/v1",
        api_key="sk-test",
        enable_bridge=False,
        config_dir=cfg,
        template_dir=tmp_path / "missing",
        runtime_dir=tmp_path / "rt",
    )
    assert res["ok"] is False
    assert res["skipped"] is True
    assert not (cfg / "models.json").exists()


def test_sync_merges_agx_and_excludes_gweb(tmp_path: Path) -> None:
    cfg = tmp_path / "cfg"
    rt = tmp_path / "rt"
    with (
        patch("sync_omniroute_models.fetch_omniroute_model_ids", return_value=["auto/smart"]),
        patch("sync_omniroute_models.fetch_agx_model_ids", return_value=["gemini-4-carbon-max", "gemini-4-neon-xhigh"]),
        patch("sync_omniroute_models.probe_providers", return_value={"providers": {}}),
    ):
        res = sync_omniroute_models(
            omniroute_url="https://omniroute.example/v1",
            api_key="sk-omni",
            agx_url="https://agx.example",
            agx_api_key="AQ.test-agx",
            enable_bridge=True,
            config_dir=cfg,
            template_dir=tmp_path / "missing",
            runtime_dir=rt,
            discover_all=True,
        )
    assert res["ok"] is True
    assert res["agxDiscovered"] == 2
    saved = json.loads((cfg / "models.json").read_text(encoding="utf-8"))
    exts = [m["externalModelName"] for m in saved["models"]]
    assert "gweb" not in exts
    assert "gemini-4-carbon-max" in exts
    assert "auto/smart" in exts
    rt_saved = json.loads((rt / "models.json").read_text(encoding="utf-8"))
    agx_entry = next(m for m in rt_saved["models"] if m["externalModelName"] == "gemini-4-carbon-max")
    assert agx_entry["apiKey"] == "AQ.test-agx"
    assert agx_entry["apiUrl"] == "https://agx.example/v1/chat/completions"


def test_sanitize_display_name_and_tier_ordering() -> None:
    from sync_omniroute_models import sanitize_display_name, sort_models_by_tier

    assert sanitize_display_name("Local Qwen4 (local-qwen4-node1/local:src-iq4_xs:3d3efb3ae8a8)") == "Local Qwen4"
    assert sanitize_display_name("AGX Gemini 4 Carbon (Max)") == "AGX Gemini 4 Carbon (Max)"

    ordered = sort_models_by_tier(
        [
            {"name": "models/local-qwen4", "displayName": "Local Qwen4 (node/local:tag)"},
            {"name": "models/omniroute-auto-fast", "displayName": "OmniRoute Auto Fast"},
            {"name": "models/agx-gemini-4-carbon-max", "displayName": "AGX Gemini 4 Carbon (Max)"},
        ]
    )
    assert [m["name"] for m in ordered] == [
        "models/agx-gemini-4-carbon-max",
        "models/omniroute-auto-fast",
        "models/local-qwen4",
    ]
    assert ordered[-1]["displayName"] == "Local Qwen4"
    assert ordered[-1]["wakeOnDemand"] is True


def test_probe_providers_marks_sleeping_local_qwen(tmp_path: Path) -> None:
    from sync_omniroute_models import probe_providers

    with patch("sync_omniroute_models._probe_models_endpoint", return_value=(False, [], 12.3, "conn refused")):
        report = probe_providers(
            omniroute_url="",
            api_key="",
            agx_url="",
            agx_api_key="",
            local_qwen_health_url="http://local-qwen.invalid/v1/models",
            local_qwen_wake_url="http://wake.invalid/trigger",
            config_dir=tmp_path,
        )
    assert report["providers"]["local_qwen"]["status"] == "sleeping_on_demand"
    assert report["providers"]["local_qwen"]["wakeConfigured"] is True
    assert (tmp_path / "provider-status.json").is_file()
