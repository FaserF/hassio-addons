#!/usr/bin/env python3
"""Sync and sanitize a production Home Assistant /config snapshot for a dev instance."""

from __future__ import annotations

import argparse
import base64
import datetime as dt
import io
import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import tarfile
import tempfile
import urllib.request
import uuid
import zipfile
from pathlib import Path
from typing import Any
from urllib.parse import quote_plus

import yaml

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


def build_recorder_db_url(
    database_type: str,
    config_dir: Path,
    mariadb_host: str = "",
    mariadb_port: str = "3306",
    mariadb_database: str = "homeassistant_dev",
    mariadb_username: str = "",
    mariadb_password: str = "",
    custom_db_url: str = "",
    allow_prod_db_name: bool = False,
) -> str:
    """Return an isolated SQLAlchemy db_url for the dev instance."""
    mode = (database_type or "sqlite").strip().lower()
    if mode == "sqlite":
        return f"sqlite:///{config_dir.as_posix()}/home-assistant_v2.db"
    if mode == "mariadb_addon":
        db_name = (mariadb_database or "homeassistant_dev").strip()
        if not allow_prod_db_name and db_name.lower() in FORBIDDEN_DEV_DBS:
            raise ValueError(f"Refusing to use database '{db_name}' for dev instance (matches prod DB name)")
        if not mariadb_host or not mariadb_username:
            raise ValueError("mariadb_addon mode requires mariadb_host and mariadb_username")
        user_enc = quote_plus(mariadb_username)
        pass_enc = quote_plus(mariadb_password)
        port_str = str(mariadb_port or "3306").strip()
        return f"mysql://{user_enc}:{pass_enc}@{mariadb_host}:{port_str}/{db_name}?charset=utf8mb4"
    if mode == "custom_db_url":
        if not custom_db_url.strip():
            raise ValueError("custom_db_url mode requires a non-empty custom_db_url")
        return custom_db_url.strip()
    raise ValueError(f"Unsupported database_type: {database_type}")


def patch_recorder_db_url(config_yaml: Path, db_url: str) -> bool:
    """Replace or inject recorder.db_url while preserving !secret/!include tags."""
    if not config_yaml.is_file():
        return False
    lines = config_yaml.read_text(encoding="utf-8").splitlines(keepends=True)
    new_lines: list[str] = []
    in_recorder = False
    recorder_indent = 0
    found_recorder = False
    replaced_db_url = False

    for line in lines:
        stripped = line.lstrip(" ")
        indent = len(line) - len(stripped)
        is_blank_or_comment = not stripped.strip() or stripped.startswith("#")

        if not in_recorder:
            if re.match(r"^recorder\s*:", line):
                in_recorder = True
                found_recorder = True
                recorder_indent = indent
                new_lines.append(line)
                continue
            new_lines.append(line)
            continue

        if not is_blank_or_comment and indent <= recorder_indent:
            if not replaced_db_url:
                child_indent = " " * (recorder_indent + 2)
                new_lines.append(f"{child_indent}db_url: {db_url}\n")
                replaced_db_url = True
            in_recorder = False
            new_lines.append(line)
            continue

        if re.match(r"^\s+db_url\s*:", line):
            child_indent = " " * indent
            new_lines.append(f"{child_indent}db_url: {db_url}\n")
            replaced_db_url = True
            continue

        new_lines.append(line)

    if in_recorder and not replaced_db_url:
        child_indent = " " * (recorder_indent + 2)
        new_lines.append(f"{child_indent}db_url: {db_url}\n")
        replaced_db_url = True

    if not found_recorder:
        if new_lines and not new_lines[-1].endswith("\n"):
            new_lines.append("\n")
        new_lines.append(f"\nrecorder:\n  db_url: {db_url}\n")
        replaced_db_url = True

    config_yaml.write_text("".join(new_lines), encoding="utf-8")
    return replaced_db_url


def rewrite_config_symlinks(target_dir: Path, source_root: str = "/config") -> int:
    """Rewrite symlinks pointing under source_root to target_dir."""
    count = 0
    cc_dir = target_dir / "custom_components"
    if not cc_dir.is_dir():
        return 0
    prefix = source_root.rstrip("/") + "/"
    for entry in cc_dir.iterdir():
        if not entry.is_symlink():
            continue
        link_target = os.readlink(entry)
        if link_target.startswith(prefix):
            rel = link_target[len(prefix) :]
            new_target = str(target_dir / rel)
            entry.unlink()
            os.symlink(new_target, entry)
            count += 1
    return count


def disable_automations(config_dir: Path) -> None:
    """Set initial_state: false in automations.yaml and turn off restored states."""
    path_yaml = config_dir / "automations.yaml"
    if path_yaml.is_file():
        content = yaml.safe_load(path_yaml.read_text(encoding="utf-8")) or []
        if isinstance(content, list):
            modified = False
            for auto in content:
                if isinstance(auto, dict) and auto.get("initial_state") is not False:
                    auto["initial_state"] = False
                    modified = True
            if modified:
                path_yaml.write_text(
                    yaml.safe_dump(content, allow_unicode=True, sort_keys=False),
                    encoding="utf-8",
                )

    path_restore = config_dir / ".storage" / "core.restore_state"
    data = _load_json(path_restore)
    if data and isinstance(data.get("data"), list):
        modified = False
        for item in data["data"]:
            state_obj = item.get("state") if isinstance(item, dict) else None
            if (
                isinstance(state_obj, dict)
                and str(state_obj.get("entity_id", "")).startswith("automation.")
                and state_obj.get("state") != "off"
            ):
                state_obj["state"] = "off"
                modified = True
        if modified:
            _save_json(path_restore, data)


def update_core_config(
    config_dir: Path,
    instance_name: str = "",
    external_url: str = "",
    internal_url: str = "",
) -> None:
    """Update .storage/core.config identity and URLs for the dev instance."""
    path = config_dir / ".storage" / "core.config"
    data = _load_json(path)
    if not data or not isinstance(data.get("data"), dict):
        return
    cfg = data["data"]
    changed = False
    if instance_name and cfg.get("location_name") != instance_name:
        cfg["location_name"] = instance_name
        changed = True
    if external_url and cfg.get("external_url") != external_url:
        cfg["external_url"] = external_url
        changed = True
    if internal_url and cfg.get("internal_url") != internal_url:
        cfg["internal_url"] = internal_url
        changed = True
    if changed:
        _save_json(path, data)


def ensure_unique_dev_uuid(config_dir: Path) -> str:
    """Persist a dedicated instance UUID in dev so Zeroconf never collides with prod."""
    uuid_backup = config_dir.parent / ".dev_uuid"
    if uuid_backup.is_file():
        dev_uuid = uuid_backup.read_text(encoding="utf-8").strip()
    else:
        dev_uuid = ""
    if not re.fullmatch(r"[0-9a-f]{32}", dev_uuid):
        dev_uuid = uuid.uuid4().hex
        uuid_backup.parent.mkdir(parents=True, exist_ok=True)
        uuid_backup.write_text(dev_uuid, encoding="utf-8")
    core_uuid_path = config_dir / ".storage" / "core.uuid"
    _save_json(
        core_uuid_path,
        {"version": 1, "minor_version": 1, "key": "core.uuid", "data": {"uuid": dev_uuid}},
    )
    return dev_uuid


def _merge_unique(existing: Any, additions: list[str]) -> list[str]:
    result: list[str] = []
    seen: set[str] = set()
    for item in (existing if isinstance(existing, list) else []) + additions:
        s = str(item).strip()
        if s and s not in seen:
            seen.add(s)
            result.append(s)
    return result


def update_http_storage(
    config_dir: Path,
    trusted_proxies: list[str],
    ip_ban_enabled: bool = True,
    login_attempts_threshold: int = 5,
    cors_origins: list[str] | None = None,
) -> None:
    """Update .storage/http with proxy, CORS, and security hardening settings (v1 & v3)."""
    path = config_dir / ".storage" / "http"
    data = _load_json(path) or {"version": 1, "minor_version": 1, "key": "http", "data": {}}
    http_cfg = data.setdefault("data", {})
    target = http_cfg["stable"] if isinstance(http_cfg.get("stable"), dict) else http_cfg
    target["use_x_forwarded_for"] = True
    target["trusted_proxies"] = _merge_unique(target.get("trusted_proxies"), trusted_proxies)
    target["ip_ban_enabled"] = ip_ban_enabled
    target["login_attempts_threshold"] = login_attempts_threshold
    if cors_origins:
        target["cors_allowed_origins"] = _merge_unique(target.get("cors_allowed_origins"), cors_origins)
    _save_json(path, data)


EXTRA_CONFIG_BEGIN = "# --- BEGIN HA-DEV EXTRA CONFIG ---"
EXTRA_CONFIG_END = "# --- END HA-DEV EXTRA CONFIG ---"
GITHUB_REPO_RE = re.compile(r"^[A-Za-z0-9._-]+/[A-Za-z0-9._-]+$")
DOMAIN_RE = re.compile(r"^[a-z0-9_]+$")


def _resolve_github_release(repo: str, ref: str) -> tuple[str, str | None]:
    """Resolve ref to (resolved_ref, optional_zip_asset_url) supporting HACS zip_release."""
    clean = (ref or "latest").strip()
    api_url = (
        f"https://api.github.com/repos/{repo}/releases/latest"
        if clean.lower() == "latest"
        else f"https://api.github.com/repos/{repo}/releases/tags/{clean}"
    )
    try:
        req = urllib.request.Request(api_url, headers={"User-Agent": "ha-dev-sync"})
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            tag = str(data.get("tag_name") or clean).strip() or "main"
            zip_url = next(
                (
                    str(a.get("browser_download_url"))
                    for a in data.get("assets", [])
                    if isinstance(a, dict)
                    and str(a.get("name", "")).lower().endswith(".zip")
                    and a.get("browser_download_url")
                ),
                None,
            )
            return tag, zip_url
    except Exception as exc:
        print(f"WARNING: Could not query release metadata for {repo}@{clean}: {exc}", flush=True)
    return ("main" if clean.lower() == "latest" else clean), None


def _extract_custom_component_zip(zip_bytes: bytes, domain: str, dest_dir: Path) -> bool:
    """Extract a HACS zip_release asset (either custom_components/<domain>/ or flat root)."""
    marker = f"custom_components/{domain}/"
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_path = Path(tmpdir)
        with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
            names = [n for n in zf.namelist() if ".." not in n and not n.startswith("/")]
            if not names:
                return False
            has_cc_prefix = any(marker in n for n in names)
            extracted_any = False
            for info in zf.infolist():
                name = info.filename
                if ".." in name or name.startswith("/"):
                    continue
                if has_cc_prefix:
                    if marker not in name:
                        continue
                    rel = name.split(marker, 1)[1]
                else:
                    rel = name
                if not rel:
                    continue
                target = (tmp_path / rel).resolve()
                if not str(target).startswith(str(tmp_path.resolve())):
                    continue
                if info.is_dir():
                    target.mkdir(parents=True, exist_ok=True)
                else:
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_bytes(zf.read(info))
                    extracted_any = True
            if not extracted_any:
                return False
        dest_dir.parent.mkdir(parents=True, exist_ok=True)
        if dest_dir.exists():
            shutil.rmtree(dest_dir)
        shutil.copytree(tmp_path, dest_dir)
    return True


def _extract_custom_component(tar_bytes: bytes, domain: str, dest_dir: Path) -> bool:
    marker = f"/custom_components/{domain}/"
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_path = Path(tmpdir)
        with tarfile.open(fileobj=io.BytesIO(tar_bytes), mode="r:gz") as tf:
            members = [m for m in tf.getmembers() if marker in m.name and ".." not in m.name]
            if not members:
                return False
            for member in members:
                rel = member.name.split(marker, 1)[1]
                if not rel:
                    continue
                target = (tmp_path / rel).resolve()
                if not str(target).startswith(str(tmp_path.resolve())):
                    continue
                if member.isdir():
                    target.mkdir(parents=True, exist_ok=True)
                elif member.isfile():
                    target.parent.mkdir(parents=True, exist_ok=True)
                    src = tf.extractfile(member)
                    if src is not None:
                        target.write_bytes(src.read())
        dest_dir.parent.mkdir(parents=True, exist_ok=True)
        if dest_dir.exists():
            shutil.rmtree(dest_dir)
        shutil.copytree(tmp_path, dest_dir)
    return True


def install_custom_integrations(config_dir: Path, items: list[dict[str, Any]]) -> int:
    """Download and install configured GitHub custom integrations declaratively."""
    installed = 0
    for item in items:
        if not isinstance(item, dict):
            continue
        repo = str(item.get("repo", "")).strip()
        domain = str(item.get("domain", "")).strip()
        ref = str(item.get("ref") or "latest").strip()
        if not GITHUB_REPO_RE.match(repo) or not DOMAIN_RE.match(domain):
            print(f"WARNING: Skipping invalid custom_integration entry: {item}", flush=True)
            continue
        resolved_ref, zip_asset_url = _resolve_github_release(repo, ref)
        dest_dir = config_dir / "custom_components" / domain
        stamp = dest_dir / ".ha_dev_installed_ref"
        expected_stamp = f"{repo}@{resolved_ref}{':zip' if zip_asset_url else ''}"
        if (
            dest_dir.is_dir()
            and stamp.is_file()
            and stamp.read_text(encoding="utf-8").strip() == expected_stamp
        ):
            continue
        url = zip_asset_url or f"https://github.com/{repo}/archive/{resolved_ref}.tar.gz"
        print(f"INFO: Installing custom integration {repo}@{resolved_ref} -> custom_components/{domain}", flush=True)
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "ha-dev-sync"})
            with urllib.request.urlopen(req, timeout=60) as resp:
                archive_bytes = resp.read()
            ok = (
                _extract_custom_component_zip(archive_bytes, domain, dest_dir)
                if zip_asset_url
                else _extract_custom_component(archive_bytes, domain, dest_dir)
            )
            if ok:
                stamp.write_text(f"{expected_stamp}\n", encoding="utf-8")
                installed += 1
            else:
                print(f"WARNING: custom_components/{domain} not found in {repo}@{resolved_ref}", flush=True)
        except Exception as exc:
            print(f"WARNING: Failed to install {repo}@{resolved_ref}: {exc}", flush=True)
    return installed


def apply_extra_configuration_yaml(config_yaml: Path, extra_yaml: str) -> bool:
    """Idempotently inject or replace an extra YAML block in configuration.yaml."""
    if not config_yaml.is_file():
        return False
    text = config_yaml.read_text(encoding="utf-8")
    pattern = re.compile(
        rf"\n?{re.escape(EXTRA_CONFIG_BEGIN)}.*?{re.escape(EXTRA_CONFIG_END)}\n?",
        re.DOTALL,
    )
    cleaned = pattern.sub("\n", text).rstrip() + "\n"
    payload = (extra_yaml or "").strip()
    if payload:
        cleaned = f"{cleaned}\n{EXTRA_CONFIG_BEGIN}\n{payload}\n{EXTRA_CONFIG_END}\n"
    config_yaml.write_text(cleaned, encoding="utf-8")
    return True


def enforce_disable_password_auth(config_yaml: Path) -> bool:
    """Set homeassistant.auth_providers to [] while preserving !secret/!include tags."""
    if not config_yaml.is_file():
        return False
    lines = config_yaml.read_text(encoding="utf-8").splitlines(keepends=True)
    out: list[str] = []
    in_ha = False
    found_ha = False
    replaced = False
    in_ap = False
    ha_indent = 0
    ap_indent = 0

    for line in lines:
        stripped = line.lstrip(" ")
        indent = len(line) - len(stripped)
        is_blank_or_comment = not stripped.strip() or stripped.startswith("#")

        if in_ap:
            if not is_blank_or_comment and indent <= ap_indent:
                in_ap = False
            else:
                continue

        if not in_ha:
            if re.match(r"^homeassistant\s*:", line):
                in_ha = True
                found_ha = True
                ha_indent = indent
            out.append(line)
            continue

        if not is_blank_or_comment and indent <= ha_indent:
            if not replaced:
                out.append(" " * (ha_indent + 2) + "auth_providers: []\n")
                replaced = True
            in_ha = False
            out.append(line)
            continue

        if re.match(r"^\s+auth_providers\s*:", line):
            ap_indent = indent
            out.append(" " * indent + "auth_providers: []\n")
            replaced = True
            in_ap = True
            continue

        out.append(line)

    if in_ha and not replaced:
        out.append(" " * (ha_indent + 2) + "auth_providers: []\n")
        replaced = True
    if not found_ha:
        out = ["homeassistant:\n", "  auth_providers: []\n", "\n"] + out
        replaced = True

    config_yaml.write_text("".join(out), encoding="utf-8")
    return replaced


def disable_domain_bound_mfa(config_dir: Path) -> bool:
    """Remove domain-bound WebAuthn/passkey MFA storage so dev logins are not blocked."""
    path = config_dir / ".storage" / "auth_module.webauthn"
    if path.is_file():
        path.unlink()
        return True
    return False


def ensure_dev_admin_user(config_dir: Path, username: str = "devadmin") -> str:
    """Create or rotate a dedicated Dev Admin user with a fresh random password."""
    import bcrypt  # type: ignore[import-untyped]

    uname = (username or "devadmin").strip().lower()
    password = secrets.token_urlsafe(18)
    pw_hash = base64.b64encode(bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(rounds=12))).decode("ascii")

    # 1. Upsert in .storage/auth_provider.homeassistant
    prov_path = config_dir / ".storage" / "auth_provider.homeassistant"
    prov = _load_json(prov_path) or {
        "version": 1,
        "minor_version": 1,
        "key": "auth_provider.homeassistant",
        "data": {"users": []},
    }
    prov_users = prov.setdefault("data", {}).setdefault("users", [])
    matched = False
    for entry in prov_users:
        if isinstance(entry, dict) and str(entry.get("username", "")).lower() == uname:
            entry["username"] = uname
            entry["password"] = pw_hash
            matched = True
            break
    if not matched:
        prov_users.append({"username": uname, "password": pw_hash})
    _save_json(prov_path, prov)

    # 2. Upsert admin user + homeassistant credential in .storage/auth
    auth_path = config_dir / ".storage" / "auth"
    auth = _load_json(auth_path) or {
        "version": 1,
        "minor_version": 1,
        "key": "auth",
        "data": {
            "users": [],
            "groups": [
                {"id": "system-admin", "name": "Administrators"},
                {"id": "system-users", "name": "Users"},
                {"id": "system-read-only", "name": "Read Only"},
            ],
            "credentials": [],
            "refresh_tokens": [],
        },
    }
    auth_data = auth.setdefault("data", {})
    creds = auth_data.setdefault("credentials", [])
    users = auth_data.setdefault("users", [])

    cred = next(
        (
            c
            for c in creds
            if isinstance(c, dict)
            and c.get("auth_provider_type") == "homeassistant"
            and isinstance(c.get("data"), dict)
            and str(c["data"].get("username", "")).lower() == uname
        ),
        None,
    )
    user_id = cred.get("user_id") if cred else None
    user = next((u for u in users if isinstance(u, dict) and u.get("id") == user_id), None)
    if user is None:
        user_id = uuid.uuid4().hex
        user = {
            "id": user_id,
            "group_ids": ["system-admin"],
            "is_owner": False,
            "is_active": True,
            "name": "Dev Admin",
            "system_generated": False,
            "local_only": False,
        }
        users.append(user)
    else:
        user["group_ids"] = ["system-admin"]
        user["is_active"] = True
        user["local_only"] = False

    if cred is None:
        creds.append(
            {
                "id": uuid.uuid4().hex,
                "user_id": user_id,
                "auth_provider_type": "homeassistant",
                "auth_provider_id": None,
                "data": {"username": uname},
            }
        )
    _save_json(auth_path, auth)
    return password


def disable_integrations(config_dir: Path, domains: list[str]) -> int:
    """Mark matching config entries as disabled_by='user' without deleting them."""
    if not domains:
        return 0
    path = config_dir / ".storage" / "core.config_entries"
    data = _load_json(path)
    if not data or not isinstance(data.get("data"), dict):
        return 0
    entries = data["data"].get("entries")
    if not isinstance(entries, list):
        return 0
    targets = {d.strip().lower() for d in domains if d.strip()}
    count = 0
    for entry in entries:
        if (
            isinstance(entry, dict)
            and str(entry.get("domain", "")).lower() in targets
            and entry.get("disabled_by") != "user"
        ):
            entry["disabled_by"] = "user"
            count += 1
    if count:
        _save_json(path, data)
    return count


def snapshot_dev_auth(config_dir: Path, backup_path: Path) -> None:
    """Persist dev LLAT tokens and mcp_server entries before rsync --delete."""
    auth_data = _load_json(config_dir / ".storage" / "auth")
    entries_data = _load_json(config_dir / ".storage" / "core.config_entries")
    dev_tokens: list[dict[str, Any]] = []
    if auth_data and isinstance(auth_data.get("data"), dict):
        for tok in auth_data["data"].get("refresh_tokens", []):
            name = str(tok.get("client_name") or "").lower()
            if tok.get("token_type") == "long_lived_access_token" and any(k in name for k in DEV_TOKEN_KEYWORDS):
                dev_tokens.append(tok)

    mcp_entries: list[dict[str, Any]] = []
    if entries_data and isinstance(entries_data.get("data"), dict):
        for entry in entries_data["data"].get("entries", []):
            if isinstance(entry, dict) and entry.get("domain") == "mcp_server":
                mcp_entries.append(entry)

    if dev_tokens or mcp_entries:
        _save_json(backup_path, {"refresh_tokens": dev_tokens, "mcp_entries": mcp_entries})


def restore_dev_auth(config_dir: Path, backup_path: Path) -> None:
    """Merge preserved dev LLAT tokens and mcp_server entries back into .storage."""
    backup = _load_json(backup_path)
    if not backup:
        return
    dev_tokens = backup.get("refresh_tokens", [])
    if dev_tokens:
        auth_path = config_dir / ".storage" / "auth"
        auth_data = _load_json(auth_path)
        if auth_data and isinstance(auth_data.get("data"), dict):
            users = [u for u in auth_data["data"].get("users", []) if isinstance(u, dict)]
            user_ids = {u.get("id") for u in users}
            fallback_owner = next(
                (u.get("id") for u in users if u.get("is_owner")),
                next(
                    (u.get("id") for u in users if "system-admin" in (u.get("group_ids") or [])),
                    None,
                ),
            )
            existing = auth_data["data"].setdefault("refresh_tokens", [])
            existing_ids = {t.get("id") for t in existing if isinstance(t, dict)}
            merged = False
            for tok in dev_tokens:
                if tok.get("id") not in existing_ids:
                    if tok.get("user_id") not in user_ids:
                        if fallback_owner is None:
                            continue
                        tok = dict(tok)
                        tok["user_id"] = fallback_owner
                    existing.append(tok)
                    merged = True
            if merged:
                _save_json(auth_path, auth_data)

    mcp_entries = backup.get("mcp_entries", [])
    if mcp_entries:
        entries_path = config_dir / ".storage" / "core.config_entries"
        entries_data = _load_json(entries_path)
        if entries_data and isinstance(entries_data.get("data"), dict):
            existing = entries_data["data"].setdefault("entries", [])
            existing_ids = {e.get("entry_id") for e in existing if isinstance(e, dict)}
            merged = False
            for entry in mcp_entries:
                if entry.get("entry_id") not in existing_ids:
                    existing.append(entry)
                    merged = True
            if merged:
                _save_json(entries_path, entries_data)


def run_rsync(source_dir: Path, target_dir: Path) -> None:
    """Sync prod /config into dev /data/homeassistant safely via rsync."""
    target_dir.mkdir(parents=True, exist_ok=True)
    cmd = ["rsync", "-a", "--delete"]
    for pattern in EXCLUDED_PATTERNS:
        cmd.extend(["--exclude", pattern])
    cmd.extend([f"{source_dir.as_posix().rstrip('/')}/", f"{target_dir.as_posix().rstrip('/')}/"])
    subprocess.run(cmd, check=True)


def _split_csv(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Sync & sanitize HA dev instance")
    parser.add_argument("--source", default=os.getenv("HA_PROD_CONFIG_DIR", "/config"))
    parser.add_argument("--target", default=os.getenv("HA_DEV_CONFIG_DIR", "/data/homeassistant"))
    parser.add_argument("--sync", action="store_true", help="Run rsync from prod before sanitizing")
    parser.add_argument("--sanitize-only", action="store_true", help="Only sanitize target dir")
    args = parser.parse_args(argv)

    source_dir = Path(args.source)
    target_dir = Path(args.target)
    preserve_auth = os.getenv("PRESERVE_DEV_AUTH", "true").lower() == "true"
    backup_path = target_dir.parent / DEV_AUTH_BACKUP_NAME

    if args.sync and source_dir.is_dir():
        if preserve_auth:
            snapshot_dev_auth(target_dir, backup_path)
        print(f"INFO: Syncing {source_dir} -> {target_dir}...", flush=True)
        run_rsync(source_dir, target_dir)
        rewritten = rewrite_config_symlinks(target_dir, "/config") + rewrite_config_symlinks(
            target_dir, "/homeassistant"
        )
        if rewritten:
            print(f"INFO: Rewrote {rewritten} symlink(s) in custom_components", flush=True)
        (target_dir.parent / ".last_sync").write_text(dt.datetime.now(dt.UTC).isoformat(), encoding="utf-8")

    if os.getenv("ISOLATE_RECORDER", "true").lower() == "true":
        db_url = build_recorder_db_url(
            database_type=os.getenv("DATABASE_TYPE", "sqlite"),
            config_dir=target_dir,
            mariadb_host=os.getenv("MARIADB_HOST", ""),
            mariadb_port=os.getenv("MARIADB_PORT", "3306"),
            mariadb_database=os.getenv("MARIADB_DATABASE", "homeassistant_dev"),
            mariadb_username=os.getenv("MARIADB_USERNAME", ""),
            mariadb_password=os.getenv("MARIADB_PASSWORD", ""),
            custom_db_url=os.getenv("CUSTOM_DB_URL", ""),
        )
        if patch_recorder_db_url(target_dir / "configuration.yaml", db_url):
            print("INFO: Isolated recorder db_url in configuration.yaml", flush=True)

    if os.getenv("ENABLE_AUTOMATIONS", "false").lower() != "true":
        disable_automations(target_dir)
        print("INFO: Ensured automations are disabled", flush=True)

    ext_url = os.getenv("EXTERNAL_URL", "")
    int_url = os.getenv("INTERNAL_URL", "")
    update_core_config(
        target_dir,
        instance_name=os.getenv("INSTANCE_NAME", ""),
        external_url=ext_url,
        internal_url=int_url,
    )

    ensure_unique_dev_uuid(target_dir)

    cors_origins = [u.rstrip("/") for u in (ext_url, int_url) if u.startswith(("http://", "https://"))]
    proxies = _split_csv(os.getenv("TRUSTED_PROXIES", "127.0.0.1,::1,172.30.32.0/23,100.64.0.0/10"))
    update_http_storage(
        target_dir,
        trusted_proxies=proxies,
        ip_ban_enabled=os.getenv("IP_BAN_ENABLED", "true").lower() == "true",
        login_attempts_threshold=int(os.getenv("LOGIN_ATTEMPTS_THRESHOLD", "5")),
        cors_origins=cors_origins,
    )

    disabled_domains = _split_csv(os.getenv("DISABLE_INTEGRATIONS", ""))
    disabled_count = disable_integrations(target_dir, disabled_domains)
    if disabled_count:
        print(f"INFO: Disabled {disabled_count} prod-colliding integration entry(ies)", flush=True)

    if preserve_auth:
        restore_dev_auth(target_dir, backup_path)

    if os.getenv("DISABLE_DOMAIN_BOUND_MFA", "true").lower() == "true":
        if disable_domain_bound_mfa(target_dir):
            print("INFO: Removed domain-bound WebAuthn MFA storage for dev access", flush=True)

    raw_ci = os.getenv("CUSTOM_INTEGRATIONS_JSON", "[]").strip()
    try:
        ci_items = json.loads(raw_ci) if raw_ci else []
    except json.JSONDecodeError as exc:
        print(f"WARNING: Invalid CUSTOM_INTEGRATIONS_JSON: {exc}", flush=True)
        ci_items = []
    if isinstance(ci_items, list) and ci_items:
        install_custom_integrations(target_dir, ci_items)

    extra_yaml = os.getenv("EXTRA_CONFIGURATION_YAML", "")
    if extra_yaml.strip() or (target_dir / "configuration.yaml").is_file():
        apply_extra_configuration_yaml(target_dir / "configuration.yaml", extra_yaml)

    disable_pw = os.getenv("DISABLE_PASSWORD_AUTH", "false").lower() == "true"
    if disable_pw:
        if enforce_disable_password_auth(target_dir / "configuration.yaml"):
            print("INFO: Disabled username/password login (auth_providers: [])", flush=True)

    if not disable_pw and os.getenv("DEV_ADMIN_ENABLED", "true").lower() == "true":
        dev_user = os.getenv("DEV_ADMIN_USERNAME", "devadmin").strip() or "devadmin"
        dev_pass = ensure_dev_admin_user(target_dir, dev_user)
        print("============================================================", flush=True)
        print("DEV ADMIN LOGIN (rotated on every restart):", flush=True)
        print(f"  Username: {dev_user}", flush=True)
        print(f"  Password: {dev_pass}", flush=True)
        print("============================================================", flush=True)

    print("INFO: HA dev sync/sanitization complete", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
