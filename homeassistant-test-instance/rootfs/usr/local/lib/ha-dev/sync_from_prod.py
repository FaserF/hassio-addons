#!/usr/bin/env python3
"""Sync and sanitize a production Home Assistant /config snapshot for a dev instance."""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import subprocess
import sys
import uuid
from pathlib import Path
from urllib.parse import quote_plus

import yaml

_HERE = str(Path(__file__).resolve().parent)
if _HERE not in sys.path:
    sys.path.insert(0, _HERE)

from dev_branding import apply_dev_branding  # noqa: E402, F401
from sync_auth_config import (  # noqa: E402, F401
    apply_extra_configuration_yaml,
    disable_domain_bound_mfa,
    enforce_disable_password_auth,
    ensure_dev_admin_user,
    restore_dev_auth,
    snapshot_dev_auth,
)
from sync_common import (  # noqa: E402, F401
    DEV_AUTH_BACKUP_NAME,
    DEV_TOKEN_KEYWORDS,
    DOMAIN_RE,
    EXCLUDED_PATTERNS,
    EXTRA_CONFIG_BEGIN,
    EXTRA_CONFIG_END,
    FORBIDDEN_DEV_DBS,
    GITHUB_REPO_RE,
    _load_json,
    _merge_unique,
    _save_json,
    _split_csv,
)
from sync_custom_integrations import (  # noqa: E402, F401
    _extract_custom_component,
    _extract_custom_component_zip,
    _resolve_github_release,
    install_custom_integrations,
)
from sync_sentinel import (  # noqa: E402
    bootstrap_sentinel,
    strip_sentinel_from_disabled,
)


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

    payload = "".join(new_lines)
    if "@" in db_url and "://" in db_url and os.name != "nt":
        tmp_path = config_yaml.with_name(f"{config_yaml.name}.{os.getpid()}.tmp")
        fd = os.open(tmp_path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            handle.write(payload)
        os.replace(tmp_path, config_yaml)
    else:
        config_yaml.write_text(payload, encoding="utf-8")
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


def _resolve_dev_location_name(current: str, instance_name: str, label: str = "Dev") -> str:
    """Resolve DEV location_name dynamically from synced backup or explicit override."""
    override = (instance_name or "").strip()
    if override:
        return override
    base = (current or "").strip()
    if not base:
        return f"Home Assistant ({label})"
    if re.search(rf"\b{re.escape(label)}\b", base, re.IGNORECASE):
        return base
    return f"{base} ({label})"


def update_core_config(
    config_dir: Path,
    instance_name: str = "",
    external_url: str = "",
    internal_url: str = "",
) -> str:
    """Update .storage/core.config identity and URLs for the dev instance."""
    path = config_dir / ".storage" / "core.config"
    data = _load_json(path)
    if not data or not isinstance(data.get("data"), dict):
        return (instance_name or "").strip() or "Home Assistant (Dev)"
    cfg = data["data"]
    changed = False
    resolved_name = _resolve_dev_location_name(str(cfg.get("location_name") or ""), instance_name)
    if cfg.get("location_name") != resolved_name:
        cfg["location_name"] = resolved_name
        changed = True
    if external_url and cfg.get("external_url") != external_url:
        cfg["external_url"] = external_url
        changed = True
    if internal_url and cfg.get("internal_url") != internal_url:
        cfg["internal_url"] = internal_url
        changed = True
    if changed:
        _save_json(path, data)
    return resolved_name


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


def run_rsync(source_dir: Path, target_dir: Path) -> None:
    """Sync prod /config into dev /data/homeassistant safely via rsync."""
    target_dir.mkdir(parents=True, exist_ok=True)
    cmd = ["rsync", "-a", "--delete"]
    for pattern in EXCLUDED_PATTERNS:
        cmd.extend(["--exclude", pattern])
    cmd.extend([f"{source_dir.as_posix().rstrip('/')}/", f"{target_dir.as_posix().rstrip('/')}/"])
    subprocess.run(cmd, check=True)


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
    instance_name = os.getenv("INSTANCE_NAME", "")
    resolved_name = update_core_config(
        target_dir,
        instance_name=instance_name,
        external_url=ext_url,
        internal_url=int_url,
    )

    branding_enabled = os.getenv("ENABLE_DEV_BRANDING", "true").lower() == "true"
    branding_label = os.getenv("DEV_BRANDING_LABEL", "DEV").strip() or "DEV"
    branding_color = os.getenv("DEV_BRANDING_COLOR", "#d97706").strip() or "#d97706"
    if apply_dev_branding(
        target_dir,
        enabled=branding_enabled,
        label=branding_label,
        instance_name=resolved_name,
        color=branding_color,
    ):
        state = f"enabled ({branding_label})" if branding_enabled else "disabled"
        print(f"INFO: Updated DEV visual branding: {state}", flush=True)

    ensure_unique_dev_uuid(target_dir)

    cors_origins = [u.rstrip("/") for u in (ext_url, int_url) if u.startswith(("http://", "https://"))]
    proxies = _split_csv(os.getenv("TRUSTED_PROXIES", "127.0.0.1,::1,172.30.32.0/23"))
    update_http_storage(
        target_dir,
        trusted_proxies=proxies,
        ip_ban_enabled=os.getenv("IP_BAN_ENABLED", "true").lower() == "true",
        login_attempts_threshold=int(os.getenv("LOGIN_ATTEMPTS_THRESHOLD", "5")),
        cors_origins=cors_origins,
    )

    auto_install_sentinel = os.getenv("AUTO_INSTALL_SENTINEL", "true").lower() == "true"
    disabled_domains = strip_sentinel_from_disabled(
        _split_csv(os.getenv("DISABLE_INTEGRATIONS", "")),
        auto_install=auto_install_sentinel,
    )
    disabled_count = disable_integrations(target_dir, disabled_domains)
    if disabled_count:
        print(f"INFO: Disabled {disabled_count} prod-colliding integration entry(ies)", flush=True)

    if auto_install_sentinel:
        raw_notify = os.getenv("SENTINEL_NOTIFY_SERVICES", "")
        bootstrap_sentinel(
            target_dir,
            enabled=True,
            ref=os.getenv("SENTINEL_REF", "latest"),
            issue_dry_run=os.getenv("SENTINEL_ISSUE_REPORTING_DRY_RUN", "true").lower() == "true",
            update_manager_enabled=os.getenv("SENTINEL_UPDATE_MANAGER_ENABLED", "true").lower() == "true",
            update_manager_preset=os.getenv("SENTINEL_UPDATE_MANAGER_PRESET", "smart_autonomous"),
            update_manager_dry_run=os.getenv("SENTINEL_UPDATE_MANAGER_DRY_RUN", "false").lower() == "true",
            notify_services=_split_csv(raw_notify),
            rclone_offload_enabled=os.getenv("SENTINEL_RCLONE_OFFLOAD_ENABLED", "false").lower() == "true",
        )
        print("INFO: Bootstrapped ha_sentinel for dev instance", flush=True)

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
