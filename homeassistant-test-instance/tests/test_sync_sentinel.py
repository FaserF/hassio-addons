"""Unit tests for HA Dev Instance Sentinel bootstrap helper."""

from __future__ import annotations

import json
import sys
from pathlib import Path

_LIB_DIR = Path(__file__).resolve().parents[1] / "rootfs" / "usr" / "local" / "lib" / "ha-dev"
if str(_LIB_DIR) not in sys.path:
    sys.path.insert(0, str(_LIB_DIR))

from sync_sentinel import bootstrap_sentinel, strip_sentinel_from_disabled  # noqa: E402


def _make_local_sentinel(tmp_path: Path) -> Path:
    src = tmp_path / "src_sentinel"
    comp = src / "custom_components" / "ha_sentinel"
    comp.mkdir(parents=True)
    (comp / "manifest.json").write_text('{"domain":"ha_sentinel","version":"1.0.0"}', encoding="utf-8")
    return src


def test_strip_sentinel_from_disabled() -> None:
    assert strip_sentinel_from_disabled(["telegram_bot", "ha_sentinel"], auto_install=True) == ["telegram_bot"]
    assert strip_sentinel_from_disabled(["telegram_bot", "ha_sentinel"], auto_install=False) == [
        "telegram_bot",
        "ha_sentinel",
    ]


def test_bootstrap_sentinel_creates_and_preserves_auth(tmp_path: Path) -> None:
    cfg = tmp_path / "config"
    cfg.mkdir()
    src = _make_local_sentinel(tmp_path)

    res1 = bootstrap_sentinel(
        cfg,
        enabled=True,
        issue_dry_run=True,
        update_manager_enabled=True,
        update_manager_preset="smart_autonomous",
        update_manager_dry_run=False,
        notify_services=["notify.test"],
        rclone_offload_enabled=True,
        local_source_dir=src,
    )
    assert res1["installed"] is True
    assert res1["created"] is True
    assert (cfg / "custom_components" / "ha_sentinel" / "manifest.json").is_file()

    storage_path = cfg / ".storage" / "core.config_entries"
    data = json.loads(storage_path.read_text(encoding="utf-8"))
    entry = data["data"]["entries"][0]
    assert entry["domain"] == "ha_sentinel"
    assert entry["data"]["auth_method"] == "none"
    assert entry["options"]["dry_run"] is True
    assert entry["options"]["update_manager_enabled"] is True
    assert entry["options"]["rclone_offload_enabled"] is True

    # Simulate existing synced auth token and verify idempotent update preserves it
    entry["data"]["auth_method"] = "pat"
    entry["data"]["github_token"] = "kept-token"
    entry["disabled_by"] = "user"
    storage_path.write_text(json.dumps(data), encoding="utf-8")

    res2 = bootstrap_sentinel(
        cfg,
        enabled=True,
        issue_dry_run=True,
        update_manager_enabled=True,
        update_manager_preset="approval_first",
        local_source_dir=src,
    )
    assert res2["created"] is False
    data2 = json.loads(storage_path.read_text(encoding="utf-8"))
    assert len(data2["data"]["entries"]) == 1
    entry2 = data2["data"]["entries"][0]
    assert entry2["data"]["github_token"] == "kept-token"
    assert entry2["disabled_by"] is None
    assert entry2["options"]["update_manager_preset"] == "approval_first"
    assert entry2["options"]["dry_run"] is True


def test_bootstrap_sentinel_disabled_noop(tmp_path: Path) -> None:
    res = bootstrap_sentinel(tmp_path / "config", enabled=False)
    assert res == {"enabled": False, "installed": False, "config_entry": None}
