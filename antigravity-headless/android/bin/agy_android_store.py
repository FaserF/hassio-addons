"""Local state, config.env, settings.json, and agy-auth helpers for Android AVF nodes."""

from __future__ import annotations

import json
import logging
import os
import shutil
import subprocess
from pathlib import Path
from typing import Any

CONFIG_ENV = Path(os.environ.get("AGY_CONFIG_ENV", "/etc/agy-headless/config.env"))
SETTINGS_JSON = Path.home() / ".gemini" / "antigravity-cli" / "settings.json"
DEFAULT_STATE_DIR = Path(os.environ.get("AGY_STATE_DIR", "/etc/agy-headless/state"))
DEFAULT_CLI_DATA_DIR = Path(os.environ.get("AGY_CLI_DATA_DIR") or (Path.home() / ".gemini" / "antigravity-cli"))

_LOG = logging.getLogger(__name__)


def state_dir() -> Path:
    raw = os.environ.get("AGY_STATE_DIR")
    return Path(raw) if raw else DEFAULT_STATE_DIR


def cli_data_dir() -> Path:
    raw = os.environ.get("AGY_CLI_DATA_DIR")
    return Path(raw) if raw else DEFAULT_CLI_DATA_DIR


def config_env_path() -> Path:
    raw = os.environ.get("AGY_CONFIG_ENV")
    return Path(raw) if raw else CONFIG_ENV


def settings_json_path() -> Path:
    raw = os.environ.get("AGY_SETTINGS_JSON")
    return Path(raw) if raw else SETTINGS_JSON


def read_json_file(path: Path, default: Any) -> Any:
    if not path.is_file():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        _LOG.debug("Could not read JSON %s: %s", path, exc)
        return default


def write_json_file(path: Path, data: Any, *, mode: int = 0o600) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    try:
        os.chmod(tmp, mode)
    except OSError as exc:
        _LOG.debug("Could not chmod %s: %s", tmp, exc)
    tmp.replace(path)


def load_config_map() -> dict[str, str]:
    env: dict[str, str] = {}
    cfg_path = config_env_path()
    try:
        if cfg_path.is_file():
            for line in cfg_path.read_text(encoding="utf-8", errors="ignore").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    except OSError as exc:
        _LOG.debug("Could not read %s: %s", cfg_path, exc)
    env.update(os.environ)
    return env


def upsert_config_env(updates: dict[str, str]) -> None:
    cfg_path = config_env_path()
    existing: dict[str, str] = {}
    if cfg_path.is_file():
        for line in cfg_path.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            existing[k.strip()] = v.strip().strip('"').strip("'")
    for k, v in updates.items():
        existing[str(k)] = str(v)
    cfg_path.parent.mkdir(parents=True, exist_ok=True)
    tmp = cfg_path.with_suffix(".tmp")
    tmp.write_text("\n".join(f'{k}="{v}"' for k, v in sorted(existing.items())) + "\n", encoding="utf-8")
    try:
        os.chmod(tmp, 0o600)
    except OSError as exc:
        _LOG.debug("Could not chmod %s: %s", tmp, exc)
    tmp.replace(cfg_path)


def resolve_name(env: dict[str, str]) -> str:
    try:
        from ha_addon_base.node_naming import resolve_remote_name

        return resolve_remote_name(
            remote_name=env.get("AGY_REMOTE_NAME", ""),
            node=env.get("AGY_NODE_ID") or env.get("AGY_NODE", ""),
            runtime_target=env.get("AGY_RUNTIME_TARGET", "android17_debian"),
        )
    except ImportError:
        return env.get("AGY_REMOTE_NAME") or "Pixel Android"


def read_agy_settings() -> dict[str, Any]:
    data = read_json_file(settings_json_path(), {})
    return data if isinstance(data, dict) else {}


def write_agy_settings(patch: dict[str, Any]) -> dict[str, Any]:
    cur = read_agy_settings()
    cur.update(patch)
    write_json_file(settings_json_path(), cur, mode=0o600)
    return cur


def run_agy_auth(args: list[str], timeout: int = 30) -> dict[str, Any]:
    binary = shutil.which("agy-auth")
    if not binary:
        return {"ok": False, "error": "agy_auth_not_found"}
    env = os.environ.copy()
    env.setdefault("AGY_AUTH_HOME", str(Path(os.environ.get("AGY_ETC_DIR", "/etc/agy-headless")) / "agy-auth"))
    env.setdefault("AGY_AUTH_NO_UPDATE_CHECK", "1")
    try:
        proc = subprocess.run(
            [binary, *args, "--json"],
            env=env,
            capture_output=True,
            text=True,
            encoding="utf-8",
            timeout=timeout,
            check=False,
        )
        payload = json.loads((proc.stdout or "{}").strip() or "{}")
        if isinstance(payload, dict) and isinstance(payload.get("error"), dict):
            return {
                "ok": False,
                "error": str(payload["error"].get("message") or "agy-auth failed"),
                "error_code": payload["error"].get("code"),
            }
        if proc.returncode != 0:
            return {"ok": False, "error": (proc.stderr or proc.stdout or f"exit {proc.returncode}").strip()[:300]}
        data = payload.get("data") if isinstance(payload, dict) else {}
        return {"ok": True, **(data if isinstance(data, dict) else {})}
    except (OSError, subprocess.TimeoutExpired, json.JSONDecodeError) as exc:
        return {"ok": False, "error": str(exc)}
