"""Auth, MFA, extra YAML, and dev admin sanitization helpers for HA dev sync."""

from __future__ import annotations

import base64
import re
import secrets
import uuid
from pathlib import Path
from typing import Any

from sync_common import (
    DEV_TOKEN_KEYWORDS,
    EXTRA_CONFIG_BEGIN,
    EXTRA_CONFIG_END,
    _load_json,
    _save_json,
)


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
