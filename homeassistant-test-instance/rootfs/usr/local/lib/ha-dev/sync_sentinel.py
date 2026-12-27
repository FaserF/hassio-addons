#!/usr/bin/env python3
"""Bootstrap and preconfigure ha-sentinel on Home Assistant dev instances."""

from __future__ import annotations

import argparse
import json
import os
import shutil
import sys
import uuid
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

_HERE = str(Path(__file__).resolve().parent)
if _HERE not in sys.path:
    sys.path.insert(0, _HERE)

from sync_custom_integrations import install_custom_integrations  # noqa: E402

SENTINEL_REPO = "FaserF/ha-sentinel"
SENTINEL_DOMAIN = "ha_sentinel"


def strip_sentinel_from_disabled(disabled_domains: list[str], *, auto_install: bool) -> list[str]:
    """Remove ha_sentinel from disable_integrations when auto_install_sentinel is enabled."""
    if not auto_install:
        return list(disabled_domains)
    return [d for d in disabled_domains if d.strip().lower() != SENTINEL_DOMAIN]


def _load_config_entries(storage_path: Path) -> dict[str, Any]:
    if storage_path.is_file():
        try:
            raw = json.loads(storage_path.read_text(encoding="utf-8"))
            if isinstance(raw, dict) and isinstance(raw.get("data"), dict):
                raw["data"].setdefault("entries", [])
                return raw
        except (OSError, ValueError):
            pass
    return {
        "version": 1,
        "minor_version": 5,
        "key": "core.config_entries",
        "data": {"entries": []},
    }


def _save_config_entries(storage_path: Path, payload: dict[str, Any]) -> None:
    storage_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = storage_path.with_suffix(".tmp")
    tmp_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    tmp_path.replace(storage_path)


def _install_sentinel_component(
    config_dir: Path,
    *,
    ref: str,
    local_source_dir: Path | None,
) -> bool:
    dst = config_dir / "custom_components" / SENTINEL_DOMAIN
    if local_source_dir is not None:
        src = local_source_dir / "custom_components" / SENTINEL_DOMAIN
        if not (src / "manifest.json").is_file():
            src = local_source_dir
        if not (src / "manifest.json").is_file():
            raise FileNotFoundError(f"ha_sentinel manifest.json not found under {local_source_dir}")
        dst.parent.mkdir(parents=True, exist_ok=True)
        if dst.is_symlink():
            dst.unlink()
        elif dst.exists():
            shutil.rmtree(dst)
        shutil.copytree(src, dst)
        return True
    count = install_custom_integrations(
        config_dir,
        [{"repo": SENTINEL_REPO, "ref": ref, "domain": SENTINEL_DOMAIN}],
    )
    return count > 0


def bootstrap_sentinel(
    config_dir: Path,
    *,
    enabled: bool = True,
    ref: str = "latest",
    issue_dry_run: bool = True,
    update_manager_enabled: bool = True,
    update_manager_preset: str = "smart_autonomous",
    update_manager_dry_run: bool = False,
    notify_services: list[str] | None = None,
    rclone_offload_enabled: bool = False,
    local_source_dir: Path | None = None,
) -> dict[str, Any]:
    """Install ha_sentinel (optional) and idempotently seed/patch its config entry."""
    if not enabled:
        return {"enabled": False, "installed": False, "config_entry": None}

    installed = _install_sentinel_component(config_dir, ref=ref, local_source_dir=local_source_dir)
    storage_path = config_dir / ".storage" / "core.config_entries"
    payload = _load_config_entries(storage_path)
    entries: list[dict[str, Any]] = payload["data"]["entries"]

    existing = next(
        (e for e in entries if isinstance(e, dict) and e.get("domain") == SENTINEL_DOMAIN),
        None,
    )
    now_iso = datetime.now(UTC).isoformat()
    desired_options: dict[str, Any] = {
        "dry_run": bool(issue_dry_run),
        "update_manager_enabled": bool(update_manager_enabled),
        "update_manager_preset": str(update_manager_preset or "smart_autonomous"),
        "update_manager_dry_run": bool(update_manager_dry_run),
        "update_notify_services": list(notify_services or []),
        "rclone_offload_enabled": bool(rclone_offload_enabled),
    }

    if existing is not None:
        existing["disabled_by"] = None
        opts = dict(existing.get("options") or {})
        opts.update(desired_options)
        existing["options"] = opts
        existing["modified_at"] = now_iso
        target_entry = existing
        created = False
    else:
        target_entry = {
            "created_at": now_iso,
            "data": {
                "auth_method": "none",
                "dry_run": bool(issue_dry_run),
            },
            "discovery_keys": {},
            "disabled_by": None,
            "domain": SENTINEL_DOMAIN,
            "entry_id": uuid.uuid4().hex[:26].upper(),
            "minor_version": 1,
            "modified_at": now_iso,
            "options": desired_options,
            "pref_disable_new_entities": False,
            "pref_disable_polling": False,
            "source": "user",
            "subentries": [],
            "title": "HA Sentinel (Dev)",
            "unique_id": f"{SENTINEL_DOMAIN}_dev",
            "version": 1,
        }
        entries.append(target_entry)
        created = True

    _save_config_entries(storage_path, payload)
    return {
        "enabled": True,
        "installed": installed,
        "created": created,
        "entry_id": target_entry["entry_id"],
        "config_entry": target_entry,
    }


def _parse_bool(raw: str | None, default: bool) -> bool:
    if raw is None or raw == "":
        return default
    return raw.strip().lower() in ("1", "true", "yes", "on")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Bootstrap ha-sentinel on HA dev instances")
    parser.add_argument("--config-dir", default=os.getenv("HA_DEV_CONFIG_DIR", "/data/homeassistant"))
    parser.add_argument("--ref", default=os.getenv("SENTINEL_REF", "latest"))
    parser.add_argument("--local-source", default=os.getenv("SENTINEL_LOCAL_SOURCE", ""))
    parser.add_argument("--issue-dry-run", default=os.getenv("SENTINEL_ISSUE_REPORTING_DRY_RUN", "true"))
    parser.add_argument("--update-manager-enabled", default=os.getenv("SENTINEL_UPDATE_MANAGER_ENABLED", "true"))
    parser.add_argument("--preset", default=os.getenv("SENTINEL_UPDATE_MANAGER_PRESET", "smart_autonomous"))
    parser.add_argument("--update-manager-dry-run", default=os.getenv("SENTINEL_UPDATE_MANAGER_DRY_RUN", "false"))
    parser.add_argument("--notify-services", default=os.getenv("SENTINEL_NOTIFY_SERVICES", ""))
    parser.add_argument("--rclone-offload-enabled", default=os.getenv("SENTINEL_RCLONE_OFFLOAD_ENABLED", "false"))
    args = parser.parse_args(argv)

    notify = [x.strip() for x in args.notify_services.split(",") if x.strip()]
    local_src = Path(args.local_source) if args.local_source.strip() else None
    res = bootstrap_sentinel(
        Path(args.config_dir),
        enabled=True,
        ref=args.ref,
        issue_dry_run=_parse_bool(args.issue_dry_run, True),
        update_manager_enabled=_parse_bool(args.update_manager_enabled, True),
        update_manager_preset=args.preset,
        update_manager_dry_run=_parse_bool(args.update_manager_dry_run, False),
        notify_services=notify,
        rclone_offload_enabled=_parse_bool(args.rclone_offload_enabled, False),
        local_source_dir=local_src,
    )
    print(
        f"INFO: ha_sentinel bootstrap complete (installed={res['installed']}, created={res.get('created')}, entry_id={res.get('entry_id')})",
        flush=True,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
