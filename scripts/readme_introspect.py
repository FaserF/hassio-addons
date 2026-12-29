#!/usr/bin/env python3
"""Introspect a repository's real source/config artifacts to build factual README sections."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

import yaml

__version__ = "12.6.5"

_ECOSYSTEM_CONNECTOR_HINTS: tuple[tuple[str, str, str], ...] = (
    (
        "mqtt",
        "MQTT Discovery",
        "Zero-touch MQTT retained announcements (`mqtt-discovery-spec.json`)",
    ),
    (
        "zeroconf",
        "mDNS / Zeroconf",
        "Local service auto-discovery (`mutual-discovery-spec.json`)",
    ),
    ("ssdp", "SSDP", "Local UPnP/SSDP discovery"),
    ("hermes", "Hermes Agent", "Autonomous triage, chat & webhook bridge"),
    ("omniroute", "OmniRoute", "Unified LLM routing upstream"),
    ("mcphub", "MCPHub", "Centralized MCP tool gateway"),
    ("sentinel", "HA Sentinel", "Automated issue diagnostics & redaction"),
    ("shielddns", "ShieldDNS", "DNS filtering & status integration"),
    ("paseo", "Paseo IDE", "Remote agent & workspace orchestration"),
    ("komodo", "Komodo Core", "Docker stack & container management"),
    ("jellyfin", "Jellyfin Suite", "Media playback, sessions & IssueReporter hooks"),
    ("issue_reporter", "Issue Reporter", "Redacted diagnostic error submission"),
)


def _read_json(path: Path) -> dict[str, Any]:
    if not path.is_file():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8-sig"))
        return data if isinstance(data, dict) else {}
    except (OSError, json.JSONDecodeError):
        return {}


def _read_yaml(path: Path) -> dict[str, Any]:
    if not path.is_file():
        return {}
    try:
        data = yaml.safe_load(path.read_text(encoding="utf-8-sig"))
        return data if isinstance(data, dict) else {}
    except (OSError, yaml.YAMLError):
        return {}


def detect_version(repo_root: Path) -> str:
    """Detect canonical project version from manifest/VERSION/package.json/pyproject.toml."""
    cc_dir = repo_root / "custom_components"
    if cc_dir.is_dir():
        for manifest in sorted(cc_dir.glob("*/manifest.json")):
            ver = str(_read_json(manifest).get("version") or "").strip()
            if ver:
                return ver
    version_file = repo_root / "VERSION"
    if version_file.is_file():
        ver = (
            version_file.read_text(encoding="utf-8-sig").strip().splitlines()[0].strip()
        )
        if ver:
            return ver
    addon_cfg = _read_yaml(repo_root / "config.yaml")
    if addon_cfg.get("version"):
        return str(addon_cfg["version"]).strip()
    pkg = _read_json(repo_root / "package.json")
    if pkg.get("version"):
        return str(pkg["version"]).strip()
    pyproj = repo_root / "pyproject.toml"
    if pyproj.is_file():
        m = re.search(
            r'(?m)^\s*version\s*=\s*"([^"]+)"', pyproj.read_text(encoding="utf-8-sig")
        )
        if m:
            return m.group(1).strip()
    return ""


def _extract_ha_metadata(repo_root: Path) -> dict[str, Any]:
    cc_dir = repo_root / "custom_components"
    if not cc_dir.is_dir():
        return {}
    manifests = sorted(cc_dir.glob("*/manifest.json"))
    if not manifests:
        return {}
    manifest_path = manifests[0]
    comp_dir = manifest_path.parent
    manifest = _read_json(manifest_path)
    strings = _read_json(comp_dir / "strings.json")
    if not strings:
        strings = _read_json(comp_dir / "translations" / "en.json")
    services = _read_yaml(comp_dir / "services.yaml")

    config_by_key: dict[str, dict[str, Any]] = {}

    def _add_cfg_row(key: str, scope: str, field_type: str, desc: str) -> None:
        if key in config_by_key:
            scopes: list[str] = config_by_key[key]["scopes"]
            if scope not in scopes:
                scopes.append(scope)
            if not config_by_key[key]["description"] and desc:
                config_by_key[key]["description"] = desc
            return
        config_by_key[key] = {
            "key": key,
            "scopes": [scope],
            "type": field_type,
            "description": desc,
        }

    cfg_steps = (strings.get("config") or {}).get("step") or {}
    for step_name, step_data in cfg_steps.items():
        if not isinstance(step_data, dict):
            continue
        data_labels = step_data.get("data") or {}
        if isinstance(data_labels, dict):
            for key, label in data_labels.items():
                _add_cfg_row(
                    str(key),
                    f"config:{step_name}",
                    "string/auto",
                    str(label).strip() or "Configuration field",
                )
    opt_steps = (strings.get("options") or {}).get("step") or {}
    for step_name, step_data in opt_steps.items():
        if not isinstance(step_data, dict):
            continue
        data_labels = step_data.get("data") or {}
        if isinstance(data_labels, dict):
            for key, label in data_labels.items():
                _add_cfg_row(
                    str(key),
                    f"options:{step_name}",
                    "option",
                    str(label).strip() or "Runtime option",
                )
    config_rows: list[dict[str, str]] = [
        {
            "key": item["key"],
            "scope": ", ".join(item["scopes"]),
            "type": item["type"],
            "description": item["description"],
        }
        for item in config_by_key.values()
    ]

    service_names = sorted(services.keys()) if isinstance(services, dict) else []
    errors_map = (strings.get("config") or {}).get("error") or {}
    error_notes = [
        f"`{k}`: {v}"
        for k, v in sorted(errors_map.items())
        if isinstance(v, str) and v.strip()
    ]
    return {
        "domain": str(manifest.get("domain") or comp_dir.name),
        "name": str(manifest.get("name") or comp_dir.name),
        "version": str(manifest.get("version") or ""),
        "iot_class": str(manifest.get("iot_class") or "local_polling"),
        "requirements": list(manifest.get("requirements") or []),
        "dependencies": list(manifest.get("dependencies") or []),
        "config_rows": config_rows[:40],
        "services": service_names,
        "errors": error_notes[:12],
    }


def _extract_addon_metadata(repo_root: Path) -> dict[str, Any]:
    cfg_path = repo_root / "config.yaml"
    cfg = _read_yaml(cfg_path)
    if not cfg or "slug" not in cfg:
        return {}
    raw_options = cfg.get("options")
    options: dict[str, Any] = raw_options if isinstance(raw_options, dict) else {}
    raw_schema = cfg.get("schema")
    schema: dict[str, Any] = raw_schema if isinstance(raw_schema, dict) else {}
    rows: list[dict[str, str]] = []
    for key in sorted(set(options.keys()) | set(schema.keys())):
        rows.append(
            {
                "key": str(key),
                "scope": "addon",
                "type": str(schema.get(key, "auto")),
                "description": f"Default: `{options[key]}`"
                if key in options
                else "Required add-on option",
            }
        )
    raw_ports = cfg.get("ports")
    ports: dict[str, Any] = raw_ports if isinstance(raw_ports, dict) else {}
    return {
        "slug": str(cfg.get("slug") or ""),
        "version": str(cfg.get("version") or ""),
        "ingress": bool(cfg.get("ingress", False)),
        "ports": {str(k): str(v) for k, v in ports.items()},
        "config_rows": rows[:40],
    }


def _extract_cli_and_routes(repo_root: Path) -> tuple[list[str], list[str]]:
    import os

    flags: set[str] = set()
    routes: set[str] = set()
    skip_dirs = {
        ".git",
        ".repo-template",
        ".venv",
        "venv",
        "node_modules",
        "tests",
        "__pycache__",
        "scratch",
        "dist",
        "build",
        ".mypy_cache",
        ".pytest_cache",
        ".ruff_cache",
    }
    py_files: list[Path] = []
    for dirpath, dirnames, filenames in os.walk(repo_root):
        dirnames[:] = sorted(d for d in dirnames if d not in skip_dirs)
        for fn in sorted(filenames):
            if fn.endswith(".py"):
                py_files.append(Path(dirpath) / fn)
                if len(py_files) >= 60:
                    break
        if len(py_files) >= 60:
            break
    for path in py_files:
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        for m in re.finditer(r'add_argument\(\s*["\'](--[a-zA-Z0-9_-]+)["\']', text):
            flags.add(m.group(1))
        for m in re.finditer(
            r'(?:web\.(?:get|post|put|delete|patch)|@(?:app|router)\.(?:get|post|put|delete|patch))\(\s*["\'](/[a-zA-Z0-9_/{}.:-]+)["\']',
            text,
        ):
            routes.add(m.group(1))
    return sorted(flags)[:20], sorted(routes)[:25]


def _detect_connectors(
    repo_root: Path, cfg: dict[str, Any], ha_meta: dict[str, Any]
) -> list[dict[str, str]]:
    explicit = cfg.get("connectors")
    if isinstance(explicit, list) and explicit:
        out: list[dict[str, str]] = []
        for item in explicit:
            if isinstance(item, dict) and item.get("name"):
                out.append(
                    {
                        "name": str(item["name"]),
                        "protocol": str(item.get("protocol") or "auto"),
                        "description": str(item.get("description") or ""),
                    }
                )
        if out:
            return out
    corpus_parts = [repo_root.name.lower(), str(cfg.get("type") or "").lower()]
    corpus_parts.extend(str(d).lower() for d in ha_meta.get("dependencies", []))
    corpus = " ".join(corpus_parts)
    found: list[dict[str, str]] = []
    for needle, label, desc in _ECOSYSTEM_CONNECTOR_HINTS:
        if needle in corpus:
            found.append(
                {"name": label, "protocol": "auto-discovery", "description": desc}
            )
    if not found and str(cfg.get("type") or "") in ("ha-integration", "ha-addon"):
        found.append(
            {
                "name": "Home Assistant Supervisor / Core",
                "protocol": "native",
                "description": "Standardized `faserf-ha-templates` / `faserf-addon-sdk` lifecycle & repairs",
            }
        )
    return found


def introspect_repo(repo_root: Path, cfg: dict[str, Any]) -> dict[str, Any]:
    """Return structured factual metadata extracted directly from repo source files."""
    ha_meta = _extract_ha_metadata(repo_root)
    addon_meta = _extract_addon_metadata(repo_root)
    cli_flags, api_routes = _extract_cli_and_routes(repo_root)
    version = detect_version(repo_root)
    connectors = _detect_connectors(repo_root, cfg, ha_meta)
    repo_type = str(cfg.get("type") or "generic")
    ha_config_meta: dict[str, Any] = {}
    if repo_type == "ha-config":
        try:
            from scripts.ha_config_docs import extract_ha_config_metadata
        except ImportError:
            from ha_config_docs import extract_ha_config_metadata  # type: ignore[import-not-found,no-redef]

        ha_config_meta = extract_ha_config_metadata(repo_root, cfg)

    prereqs: list[str] = []
    if isinstance(cfg.get("prerequisites"), list) and cfg["prerequisites"]:
        prereqs = [str(p) for p in cfg["prerequisites"]]
    elif repo_type == "ha-integration":
        min_ha = str(
            (cfg.get("ha_integration") or {}).get("min_ha_version") or "2025.1.0"
        )
        prereqs = [
            f"Home Assistant `{min_ha}+`",
            "HACS / Home Assistant Marketplace (recommended) or manual copy",
        ]
    elif repo_type == "ha-addon":
        prereqs = [
            "Home Assistant OS or Supervised installation",
            "Supervisor Add-on Repository access",
        ]
    elif repo_type == "jellyfin-plugin":
        prereqs = [
            "Jellyfin Server 10.9+ (or compatible fork)",
            ".NET 8 SDK (only when building from source)",
        ]
    elif repo_type == "go":
        prereqs = ["Go 1.22+ (when building from source)"]
    elif repo_type == "python":
        prereqs = ["Python 3.12+"]
    elif repo_type in ("flutter", "android"):
        prereqs = ["Android 10+ / target platform SDK (for source builds)"]
    else:
        prereqs = ["Git"]

    return {
        "version": version,
        "repo_type": repo_type,
        "ha": ha_meta,
        "ha_config": ha_config_meta,
        "addon": addon_meta,
        "cli_flags": cli_flags,
        "api_routes": api_routes,
        "connectors": connectors,
        "prerequisites": prereqs,
    }


__all__ = ["detect_version", "introspect_repo"]
