"""Shared constants and JSON/string helpers for HA dev instance sync."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

EXCLUDED_PATTERNS = (
    "*.db*",
    "home-assistant.log*",
    "backups/",
    ".cloud/",
    ".ha_mcp/",
    "tts/",
    "deps/",
    "storage_pre_restore_backup/",
    "*.bak*",
    "tmp*",
    "ip_bans.yaml",
)

FORBIDDEN_DEV_DBS = {"home", "homeassistant"}
DEV_TOKEN_KEYWORDS = ("dev", "ci", "hermes", "mcp")
DEV_AUTH_BACKUP_NAME = "dev_auth_backup.json"
EXTRA_CONFIG_BEGIN = "# --- BEGIN HA-DEV EXTRA CONFIG ---"
EXTRA_CONFIG_END = "# --- END HA-DEV EXTRA CONFIG ---"
GITHUB_REPO_RE = re.compile(r"^[A-Za-z0-9._-]+/[A-Za-z0-9._-]+$")
DOMAIN_RE = re.compile(r"^[a-z0-9_]+$")


def _load_json(path: Path) -> dict[str, Any] | None:
    if not path.is_file():
        return None
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else None
    except (OSError, json.JSONDecodeError) as exc:
        print(f"WARNING: Could not read JSON {path}: {exc}", flush=True)
        return None


def _save_json(path: Path, data: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    tmp.replace(path)


def _merge_unique(existing: Any, additions: list[str]) -> list[str]:
    result: list[str] = []
    seen: set[str] = set()
    for item in (existing if isinstance(existing, list) else []) + additions:
        s = str(item).strip()
        if s and s not in seen:
            seen.add(s)
            result.append(s)
    return result


def _split_csv(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]
