#!/usr/bin/env python3
"""Merge Home Assistant add-on options.json into AutoMorph config.yaml and .env."""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

import yaml

OPTIONS_PATH = Path("/data/options.json")
AUTOMORPH_ROOT = Path(os.getenv("AUTOMORPH_ROOT", "/opt/automorph"))
CONFIG_PATH = AUTOMORPH_ROOT / "tools" / "automorph-data" / "config.yaml"
DEFAULT_CONFIG_PATH = AUTOMORPH_ROOT / "defaults" / "config.yaml"
ENV_PATH = AUTOMORPH_ROOT / ".env"


def _load_options() -> dict[str, Any]:
    if not OPTIONS_PATH.is_file():
        return {}
    raw = json.loads(OPTIONS_PATH.read_text(encoding="utf-8"))
    return raw if isinstance(raw, dict) else {}


def _load_config() -> dict[str, Any]:
    if CONFIG_PATH.is_file():
        loaded = yaml.safe_load(CONFIG_PATH.read_text(encoding="utf-8"))
        if isinstance(loaded, dict):
            return loaded
    if DEFAULT_CONFIG_PATH.is_file():
        loaded = yaml.safe_load(DEFAULT_CONFIG_PATH.read_text(encoding="utf-8"))
        if isinstance(loaded, dict):
            return loaded
    return {}


def main() -> int:
    options = _load_options()
    cfg = _load_config()

    # Preserve user-configured packages list
    existing_packages = cfg.get("packages")

    for key in (
        "architecture",
        "striplibs",
        "low_spec_mode",
        "schedule_time",
        "run_on_startup",
        "timezone",
        "max_logs",
        "max_original_packages",
        "max_patched_packages",
        "preferred_endpoint",
    ):
        if key in options and options[key] is not None:
            cfg[key] = options[key]

    base_url = str(options.get("public_base_url") or "").strip().rstrip("/")
    if base_url:
        cfg["custom_base_url"] = base_url

    email_cfg = cfg.get("email") if isinstance(cfg.get("email"), dict) else {}
    email_cfg["enabled"] = bool(options.get("email_enabled", False))
    cfg["email"] = email_cfg

    if existing_packages is not None:
        cfg["packages"] = existing_packages

    CONFIG_PATH.parent.mkdir(parents=True, exist_ok=True)
    CONFIG_PATH.write_text(yaml.safe_dump(cfg, sort_keys=False, allow_unicode=True), encoding="utf-8")

    env_lines = [
        f"GITHUB_TOKEN={str(options.get('github_token') or '').strip()}",
        f"GOOPDL_ACCOUNT_EMAIL={str(options.get('goopdl_account_email') or '').strip()}",
        f"GOOPDL_AAS_TOKEN={str(options.get('goopdl_aas_token') or '').strip()}",
        f"BASE_URL={base_url}",
    ]
    ENV_PATH.write_text("\n".join(env_lines) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
