"""Permissions, recovery, capabilities, and OS update handlers for Android AVF API."""

from __future__ import annotations

import logging
import os
import re
import shutil
import subprocess
import time
from collections.abc import Callable
from pathlib import Path
from typing import Any
from urllib.parse import unquote

from agy_android_store import (
    cli_data_dir,
    load_config_map,
    read_agy_settings,
    read_json_file,
    run_agy_auth,
    state_dir,
    upsert_config_env,
    write_agy_settings,
    write_json_file,
)

_LOG = logging.getLogger(__name__)
AuthRunner = Callable[..., dict[str, Any]]

_VALID_RECOVERY_ACTIONS = {"resume", "switch", "cancel"}
_EFFORT_RE = re.compile(r"--effort\s+[^\n]*\(([^)]+)\)")
_MODE_RE = re.compile(r"--mode\s+[^\n]*\(([^)]+)\)")
_FLAG_RE = re.compile(r"^\s{2}(--[a-zA-Z0-9_-]+)\s+(.*)$", re.MULTILINE)
CHANGELOG_URL = "https://antigravity.google/docs/changelog/?tab=cli"


def _permissions_path() -> Path:
    return state_dir() / "pending_permissions.json"


def _recovery_path() -> Path:
    return state_dir() / "recovery_state.json"


def _capabilities_cache_path() -> Path:
    return Path(os.environ.get("AGY_CAPABILITIES_CACHE", "/tmp/agy-capabilities.json"))


def _load_pending_permissions() -> list[dict[str, Any]]:
    raw = read_json_file(_permissions_path(), [])
    return [x for x in raw if isinstance(x, dict)] if isinstance(raw, list) else []


def _save_pending_permissions(items: list[dict[str, Any]]) -> None:
    write_json_file(_permissions_path(), items)


def build_capabilities_payload() -> dict[str, Any]:
    version = ""
    if shutil.which("agy"):
        try:
            v_res = subprocess.run(["agy", "--version"], capture_output=True, text=True, timeout=5, check=False)
            if v_res.returncode == 0 and v_res.stdout.strip():
                version = v_res.stdout.strip().splitlines()[0].strip()
        except (OSError, subprocess.SubprocessError):
            version = ""

    cache_path = _capabilities_cache_path()
    if version and cache_path.is_file():
        cached = read_json_file(cache_path, None)
        if isinstance(cached, dict) and cached.get("version") == version:
            return {"ok": True, **cached}

    efforts = ["none", "low", "medium", "high", "xhigh", "max"]
    modes = ["accept-edits", "auto", "plan"]
    flags: list[dict[str, str]] = []
    subcommands: list[dict[str, str]] = []
    models: list[str] = []
    if shutil.which("agy"):
        try:
            h_res = subprocess.run(["agy", "--help"], capture_output=True, text=True, timeout=8, check=False)
            help_txt = (h_res.stdout or "") + "\n" + (h_res.stderr or "")
            m_eff = _EFFORT_RE.search(help_txt)
            if m_eff:
                efforts = [x.strip() for x in m_eff.group(1).split("|") if x.strip()]
            m_mod = _MODE_RE.search(help_txt)
            if m_mod:
                modes = [x.strip() for x in re.split(r"[,|]", m_mod.group(1)) if x.strip()]
            for m_flag in _FLAG_RE.finditer(help_txt):
                flags.append({"flag": m_flag.group(1), "desc": m_flag.group(2).strip()})
            in_subs = False
            for line in help_txt.splitlines():
                if "Available subcommands:" in line:
                    in_subs = True
                    continue
                if in_subs:
                    m_sub = re.match(r"^\s{2}([a-zA-Z0-9_-]+)\s{2,}(.+)$", line)
                    if m_sub:
                        subcommands.append({"name": m_sub.group(1).strip(), "desc": m_sub.group(2).strip()})
                    elif line.strip() and not line.startswith(" "):
                        in_subs = False
        except (OSError, subprocess.SubprocessError) as exc:
            _LOG.debug("agy --help probe failed: %s", exc)
        try:
            m_res = subprocess.run(["agy", "models"], capture_output=True, text=True, timeout=8, check=False)
            if m_res.returncode == 0 and m_res.stdout.strip():
                for ln in m_res.stdout.splitlines():
                    tok = ln.strip().split()[0] if ln.strip() else ""
                    if tok and not tok.startswith(("Available", "Model", "---")):
                        models.append(tok)
        except (OSError, subprocess.SubprocessError) as exc:
            _LOG.debug("agy models probe failed: %s", exc)

    manifest: dict[str, Any] = {
        "version": version,
        "efforts": efforts,
        "modes": modes,
        "flags": flags,
        "subcommands": subcommands,
        "models": models,
        "changelog_url": CHANGELOG_URL,
        "cached_at": int(time.time()),
        "ha_access": False,
        "supervisor_available": False,
        "ha_mcp_servers": [],
        "companions": {},
        "runtime": "android17_debian",
    }
    try:
        write_json_file(cache_path, manifest, mode=0o644)
    except OSError as exc:
        _LOG.debug("Could not write capabilities cache %s: %s", cache_path, exc)
    return {"ok": True, **manifest}


def handle_ops_get(path: str) -> tuple[int, dict[str, Any]] | None:
    if path in ("/api/permissions", "/permissions"):
        items = _load_pending_permissions()
        return 200, {"ok": True, "count": len(items), "permissions": items}
    if path == "/api/capabilities":
        return 200, build_capabilities_payload()
    if path == "/api/models":
        caps = build_capabilities_payload()
        return 200, {
            "ok": True,
            "connected": False,
            "models": caps.get("models") or [],
            "currentModel": None,
            "modes": caps.get("modes") or [],
            "currentMode": None,
            "thoughtLevels": caps.get("efforts") or [],
            "contextWindow": None,
            "configOptions": [],
        }
    return None


def _handle_permission_respond(request_id: str, body: dict[str, Any]) -> tuple[int, dict[str, Any]]:
    decision = str(body.get("decision") or "").strip().lower()
    option_id = body.get("option_id") or body.get("optionId")
    cancelled = bool(body.get("cancelled", False)) or decision == "deny"
    resolved_by = str(body.get("resolved_by") or "api").strip()
    reply_text = str(body.get("reply_text") or body.get("answer") or "").strip()

    items = _load_pending_permissions()
    match_idx = next(
        (idx for idx, it in enumerate(items) if str(it.get("request_id") or "") == request_id),
        None,
    )
    if match_idx is not None:
        item = items.pop(match_idx)
        _save_pending_permissions(items)
        if decision == "allow" and not option_id and not cancelled:
            option_id = "allow_once"
        return 200, {
            "ok": True,
            "request_id": request_id,
            "kind": item.get("kind") or "permission",
            "option_id": str(option_id) if option_id else None,
            "cancelled": cancelled,
            "resolved_by": resolved_by,
        }

    if request_id.startswith("ask_") and reply_text:
        return 200, {
            "ok": True,
            "request_id": request_id,
            "kind": "question",
            "result": {"ok": True, "reply": reply_text},
        }
    return 404, {"ok": False, "error": "permission_not_found", "request_id": request_id}


def _handle_recovery_action(body: dict[str, Any], auth_fn: AuthRunner) -> tuple[int, dict[str, Any]]:
    session_id = str(body.get("session_id") or "active").strip()
    action = str(body.get("action") or "").strip().lower()
    if action not in _VALID_RECOVERY_ACTIONS:
        return 400, {"ok": False, "error": "invalid_action", "allowed": sorted(_VALID_RECOVERY_ACTIONS)}
    rec = {
        "session_id": session_id,
        "action": action,
        "updated_at": int(time.time()),
    }
    write_json_file(_recovery_path(), rec)
    payload: dict[str, Any] = {"ok": True, "session_id": session_id, "action": action}
    if action == "switch":
        payload["execution"] = auth_fn(["rotate", "--target=cli"])
    elif action == "resume":
        payload["execution"] = {"ok": True, "resumed": False, "backend": "android_noop"}
    else:
        payload["execution"] = {"ok": True, "cancelled": True, "backend": "android_noop"}
    return 200, payload


def _prune_orphans() -> dict[str, Any]:
    summaries_dir = cli_data_dir() / "summaries"
    brain_dir = cli_data_dir() / "brain"
    pruned = 0
    if summaries_dir.is_dir():
        for entry in list(summaries_dir.glob("*.json")):
            sid = entry.stem
            if not (brain_dir / sid).is_dir():
                try:
                    entry.unlink()
                    pruned += 1
                except OSError:
                    continue
    return {"ok": True, "pruned": pruned}


def handle_ops_post(
    path: str,
    body: dict[str, Any],
    *,
    auth_fn: AuthRunner = run_agy_auth,
) -> tuple[int, dict[str, Any]] | None:
    parts = path.strip("/").split("/")
    if len(parts) == 4 and parts[:2] == ["api", "permissions"] and parts[3] == "respond":
        return _handle_permission_respond(unquote(parts[2]), body)
    if path == "/resume":
        conv_id = str(body.get("conversation_id") or body.get("session_id") or "").strip() or None
        prompt = str(body.get("prompt") or "").strip() or None
        return 200, {
            "ok": True,
            "conversation_id": conv_id,
            "prompt": prompt,
            "trigger": "api",
            "resumed": False,
            "backend": "android_noop",
        }
    if path == "/config/auto-resume":
        enabled = bool(body.get("enabled", True))
        upsert_config_env({"AGY_AUTO_RESUME": "true" if enabled else "false"})
        os.environ["AGY_AUTO_RESUME"] = "true" if enabled else "false"
        return 200, {"ok": True, "auto_resume": enabled}
    if path == "/api/recovery/action":
        return _handle_recovery_action(body, auth_fn)
    if path == "/api/cleanup-orphans":
        return 200, _prune_orphans()
    if path in ("/restart", "/api/restart"):
        return 200, {"ok": True, "action": "restart"}
    if path == "/api/node/rename":
        new_name = " ".join(str(body.get("remote_name") or body.get("name") or "").strip().split())
        if not new_name:
            return 400, {"ok": False, "error": "missing_remote_name"}
        upsert_config_env({"AGY_REMOTE_NAME": new_name})
        os.environ["AGY_REMOTE_NAME"] = new_name
        return 200, {"ok": True, "remote_name": new_name}
    if path == "/api/settings":
        updates = body.get("updates") if isinstance(body.get("updates"), dict) else body
        env_patch: dict[str, str] = {}
        if updates.get("remote_name"):
            new_name = " ".join(str(updates["remote_name"]).strip().split())
            env_patch["AGY_REMOTE_NAME"] = new_name
            os.environ["AGY_REMOTE_NAME"] = new_name
        opts = updates.get("addon_options") if isinstance(updates.get("addon_options"), dict) else {}
        if "cluster_enabled" in opts:
            env_patch["AGY_CLUSTER_ENABLED"] = "true" if opts["cluster_enabled"] else "false"
        if "power_save_on_battery" in opts:
            env_patch["AGY_POWER_SAVE_ON_BATTERY"] = "true" if opts["power_save_on_battery"] else "false"
        if "idle_timeout_battery_sec" in opts:
            env_patch["AGY_IDLE_TIMEOUT_BATTERY_SEC"] = str(int(opts["idle_timeout_battery_sec"]))
        if env_patch:
            upsert_config_env(env_patch)
        agy_patch = updates.get("agy_settings") if isinstance(updates.get("agy_settings"), dict) else None
        saved_agy = write_agy_settings(agy_patch) if agy_patch else read_agy_settings()
        return 200, {"ok": True, "settings": {"agy_settings": saved_agy, "env_updated": list(env_patch)}}
    return None


def build_settings_payload() -> dict[str, Any]:
    env = load_config_map()
    from agy_android_store import resolve_name

    return {
        "ok": True,
        "remote_name": resolve_name(env),
        "settings": {
            "agy_settings": read_agy_settings(),
            "addon_options": {
                "cluster_enabled": env.get("AGY_CLUSTER_ENABLED", "false").lower() in ("1", "true", "yes"),
                "power_save_on_battery": env.get("AGY_POWER_SAVE_ON_BATTERY", "true").lower() in ("1", "true", "yes"),
                "idle_timeout_battery_sec": int(env.get("AGY_IDLE_TIMEOUT_BATTERY_SEC", "300")),
                "auto_resume": env.get("AGY_AUTO_RESUME", "true").lower() in ("1", "true", "yes"),
                "default_workspace_repo": env.get("AGY_DEFAULT_WORKSPACE_REPO", ""),
            },
            "mcp_servers": [],
            "plugins": [],
        },
    }
