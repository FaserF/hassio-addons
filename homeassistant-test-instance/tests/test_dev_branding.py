"""Unit tests for automated HA dev instance visual branding."""

from __future__ import annotations

import sys
from pathlib import Path

LIB_DIR = Path(__file__).resolve().parent.parent / "rootfs" / "usr" / "local" / "lib" / "ha-dev"
if str(LIB_DIR) not in sys.path:
    sys.path.insert(0, str(LIB_DIR))

from dev_branding import (  # noqa: E402
    BRANDING_JS_NAME,
    BRANDING_URL_PREFIX,
    apply_dev_branding,
    build_branding_js,
    patch_frontend_extra_module_url,
)


def test_build_branding_js_escapes_and_sanitizes() -> None:
    js = build_branding_js(
        label="dev<script>",
        instance_name='My "Home" (Dev)',
        color="not-a-color",
    )
    assert '"DEVSCRIPT"' in js
    assert '"DEVSCRIPT · My \\"Home\\" (Dev)"' in js
    assert '"#d97706"' in js
    assert "pointer-events: none;" in js
    assert "theme-color" in js
    assert "MutationObserver" in js


def test_patch_frontend_adds_section_and_preserves_tags(tmp_path: Path) -> None:
    cfg = tmp_path / "configuration.yaml"
    cfg.write_text("homeassistant:\n  name: !secret ha_name\n", encoding="utf-8")
    url = f"{BRANDING_URL_PREFIX}?v=abc123def456"
    assert patch_frontend_extra_module_url(cfg, url) is True
    text = cfg.read_text(encoding="utf-8")
    assert "!secret ha_name" in text
    assert f"    - {url}" in text
    # Idempotent re-run
    assert patch_frontend_extra_module_url(cfg, url) is False


def test_patch_frontend_existing_block_and_themes_include(tmp_path: Path) -> None:
    cfg = tmp_path / "configuration.yaml"
    cfg.write_text(
        "frontend:\n  themes: !include_dir_merge_named themes\n\nrecorder:\n  purge_keep_days: 7\n",
        encoding="utf-8",
    )
    url = f"{BRANDING_URL_PREFIX}?v=111111111111"
    assert patch_frontend_extra_module_url(cfg, url) is True
    text = cfg.read_text(encoding="utf-8")
    assert "themes: !include_dir_merge_named themes" in text
    assert f"    - {url}" in text
    assert "recorder:\n  purge_keep_days: 7" in text


def test_patch_frontend_updates_and_removes_entry_keeping_others(tmp_path: Path) -> None:
    cfg = tmp_path / "configuration.yaml"
    cfg.write_text(
        f"frontend:\n  extra_module_url:\n    - /local/other-card.js\n    - {BRANDING_URL_PREFIX}?v=oldhash\n",
        encoding="utf-8",
    )
    new_url = f"{BRANDING_URL_PREFIX}?v=newhash"
    assert patch_frontend_extra_module_url(cfg, new_url) is True
    text = cfg.read_text(encoding="utf-8")
    assert "/local/other-card.js" in text
    assert new_url in text
    assert "oldhash" not in text

    assert patch_frontend_extra_module_url(cfg, None) is True
    cleaned = cfg.read_text(encoding="utf-8")
    assert "/local/other-card.js" in cleaned
    assert BRANDING_URL_PREFIX not in cleaned


def test_apply_dev_branding_enable_and_disable(tmp_path: Path) -> None:
    cfg = tmp_path / "configuration.yaml"
    cfg.write_text("frontend:\n  themes: !include_dir_merge_named themes\n", encoding="utf-8")

    assert apply_dev_branding(tmp_path, enabled=True, label="DEV", instance_name="Home Assistant (Dev)") is True
    js_file = tmp_path / "www" / BRANDING_JS_NAME
    assert js_file.is_file()
    assert BRANDING_URL_PREFIX in cfg.read_text(encoding="utf-8")

    assert apply_dev_branding(tmp_path, enabled=False) is True
    assert not js_file.exists()
    assert BRANDING_URL_PREFIX not in cfg.read_text(encoding="utf-8")


def test_resolve_dev_location_name_dynamic() -> None:
    from sync_from_prod import _resolve_dev_location_name

    assert _resolve_dev_location_name("My House", "") == "My House (Dev)"
    assert _resolve_dev_location_name("My House (Dev)", "") == "My House (Dev)"
    assert _resolve_dev_location_name("", "") == "Home Assistant (Dev)"
    assert _resolve_dev_location_name("My House", "HA Dev App") == "HA Dev App"
