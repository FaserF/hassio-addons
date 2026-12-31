"""Generate project_manifest.json and project_connections.json for the hassio-addons repository.

Scans all addon directories (identified by config.yaml) and emits two JSON files:
  - project_manifest.json   — repo-wide overview (addons, file tree, metadata)
  - project_connections.json — per-addon file connection map

Run from the repository root:
    python .scripts/generate_manifest.py
"""

import datetime
import json
import os

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST_FILE = os.path.join(PROJECT_ROOT, "project_manifest.json")
CONNECTIONS_FILE = os.path.join(PROJECT_ROOT, "project_connections.json")

IGNORE_DIRS = {
    ".git",
    "__pycache__",
    "node_modules",
    ".pytest_cache",
    ".mypy_cache",
    ".ruff_cache",
    ".idea",
    ".vscode",
    ".system_generated",
    "scratch",
    ".github",
    "_images",
    "tmp",
    "homeassistant-test-instance",
}

IGNORE_FILES = {
    "package-lock.json",
    "yarn.lock",
    ".DS_Store",
    "project_manifest.json",
    "project_connections.json",
    "build_log.txt",
    "compliance.log",
    "compliance_report.txt",
    "compliance_final.txt",
    "report.json",
    "markdown_report.txt",
}

ALLOWED_EXTENSIONS = {
    ".py",
    ".sh",
    ".yml",
    ".yaml",
    ".md",
    ".json",
    ".toml",
    ".html",
    ".css",
    ".js",
    ".txt",
    ".conf",
    ".ini",
    ".cfg",
}

# Addon directories that are intentionally skipped (too large / not standard)
CI_EXCLUDED_ADDONS = {"sap-abap-cloud-dev"}


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def _read(path: str) -> str:
    """Return file content as string, empty string on any error."""
    try:
        with open(path, encoding="utf-8", errors="ignore") as fh:
            return fh.read()
    except Exception:
        return ""


def _parse_yaml_field(content: str, field: str) -> str:
    """Naive single-line YAML field extractor (avoids yaml dependency)."""
    for line in content.splitlines():
        stripped = line.strip()
        if stripped.startswith(f"{field}:"):
            value = stripped[len(f"{field}:") :].strip().strip('"').strip("'")
            return value
    return ""


def _parse_yaml_list_field(content: str, field: str) -> list:
    """Extract a simple YAML list field (e.g. arch:) as a Python list."""
    results = []
    in_block = False
    for line in content.splitlines():
        stripped = line.strip()
        if stripped.startswith(f"{field}:"):
            in_block = True
            # Inline list: arch: [amd64, aarch64]
            inline = stripped[len(f"{field}:") :].strip()
            if inline.startswith("["):
                results = [v.strip().strip('"') for v in inline.strip("[]").split(",")]
                break
            continue
        if in_block:
            if stripped.startswith("-"):
                results.append(stripped.lstrip("- ").strip().strip('"'))
            else:
                break
    return results


# ---------------------------------------------------------------------------
# Addon discovery
# ---------------------------------------------------------------------------


def discover_addons() -> list[dict]:
    """Return a list of addon metadata dicts, one per addon directory."""
    addons = []

    # 1. Root addons
    candidates = []
    for entry in sorted(os.listdir(PROJECT_ROOT)):
        if entry.startswith(".") or entry in IGNORE_DIRS or entry in CI_EXCLUDED_ADDONS:
            continue
        candidates.append((entry, entry))

    # 2. .dev addons
    dev_dir = os.path.join(PROJECT_ROOT, ".dev")
    if os.path.isdir(dev_dir):
        for entry in sorted(os.listdir(dev_dir)):
            if entry.startswith("."):
                continue
            candidates.append((entry, f".dev/{entry}"))

    for slug, rel_path in candidates:
        addon_dir = os.path.join(PROJECT_ROOT, rel_path)
        config_path = os.path.join(addon_dir, "config.yaml")
        if not os.path.isdir(addon_dir) or not os.path.isfile(config_path):
            continue

        content = _read(config_path)
        addon = {
            "slug": slug,
            "rel_path": rel_path,
            "name": _parse_yaml_field(content, "name") or slug,
            "version": _parse_yaml_field(content, "version"),
            "description": _parse_yaml_field(content, "description"),
            "arch": _parse_yaml_list_field(content, "arch"),
            "image": _parse_yaml_field(content, "image"),
            "has_dockerfile": os.path.isfile(os.path.join(addon_dir, "Dockerfile")),
            "has_run_sh": os.path.isfile(os.path.join(addon_dir, "run.sh")),
            "has_rootfs": os.path.isdir(os.path.join(addon_dir, "rootfs")),
            "has_translations": os.path.isdir(os.path.join(addon_dir, "translations")),
            "has_www": os.path.isdir(os.path.join(addon_dir, "www")),
            "has_admin": os.path.isdir(os.path.join(addon_dir, "admin")),
            "has_changelog": os.path.isfile(os.path.join(addon_dir, "CHANGELOG.md")),
        }
        addons.append(addon)
    return addons


# ---------------------------------------------------------------------------
# File tree
# ---------------------------------------------------------------------------


def generate_file_tree() -> dict:
    """Build a filtered file tree for the whole repo."""
    tree: dict[str, list[str]] = {}
    for root, dirs, files in os.walk(PROJECT_ROOT):
        # Prune ignored directories in-place
        dirs[:] = [d for d in dirs if d not in IGNORE_DIRS and not d.startswith(".")]
        rel_root = os.path.relpath(root, PROJECT_ROOT).replace(os.sep, "/")

        valid_files = []
        for f in files:
            if (
                f in IGNORE_FILES
                or f.startswith(".")
                or f.endswith(".log")
                or "log" in f.lower()
                and f.endswith(".txt")
            ):
                continue
            ext = os.path.splitext(f)[1].lower()
            if ext in ALLOWED_EXTENSIONS or f in {"Dockerfile", "Makefile", "VERSION"}:
                valid_files.append(f)

        if valid_files:
            tree[rel_root] = sorted(valid_files)
    return tree


# ---------------------------------------------------------------------------
# Manifest
# ---------------------------------------------------------------------------


def generate_manifest(addons: list[dict]) -> None:
    """Write project_manifest.json to the repository root."""
    print("Generating project_manifest.json …")

    manifest = {
        "project": "hassio-addons",
        "purpose": "Custom Home Assistant Add-on repository maintained by FaserF",
        "connections_map_reference": ("project_connections.json (per-addon file mapping for AI agents)"),
        "timestamp": datetime.datetime.now().isoformat(),
        "stack": {
            "runtime": "Home Assistant Supervisor (s6-overlay, Bashio)",
            "languages": "Shell (Bash), Python, YAML",
            "container": "Docker (multi-arch: aarch64, amd64)",
            "ci_cd": "GitHub Actions (orchestrator-*.yaml)",
        },
        "addons": addons,
        "addon_count": len(addons),
        "ai_instructions": {
            "navigation": [
                "Each addon lives in its own top-level directory named by its slug.",
                "Read project_connections.json to find files for a specific addon.",
                "config.yaml defines the addon schema, options, and image.",
                "Dockerfile and run.sh contain the build and runtime logic.",
                "rootfs/ mirrors the container filesystem (init scripts, config templates).",
                "translations/ holds Home Assistant UI translation strings.",
                "www/ holds any static web assets served via HA ingress.",
            ],
            "coding_rules": [
                "Use Bashio helpers (bashio::config, bashio::log.*) in shell scripts.",
                "All shell scripts must pass ShellCheck (severity: warning).",
                "Dockerfile must pass hadolint.",
                "config.yaml schema must be valid Home Assistant addon schema.",
                "Never hardcode secrets or tokens in any file.",
                "Keep CHANGELOG.md up to date when bumping versions.",
            ],
            "test_commands": [
                "hadolint <Addon>/Dockerfile",
                "shellcheck <Addon>/run.sh",
                "yamllint <Addon>/config.yaml",
            ],
        },
        "commands": {
            "lint_dockerfile": "hadolint <addon>/Dockerfile",
            "lint_shell": "shellcheck <addon>/run.sh",
            "lint_yaml": "yamllint .",
            "lint_markdown": "markdownlint '**/*.md'",
            "run_tests": "pytest tests/",
            "generate_manifest": "python .scripts/generate_manifest.py",
        },
        "file_tree": generate_file_tree(),
    }

    _write_json(MANIFEST_FILE, manifest, key_exclude="timestamp")
    print(f"  -> {MANIFEST_FILE} ({os.path.getsize(MANIFEST_FILE):,} bytes)")


# ---------------------------------------------------------------------------
# Connections
# ---------------------------------------------------------------------------


def generate_connections(addons: list[dict]) -> None:
    """Write project_connections.json to the repository root."""
    print("Generating project_connections.json …")

    connections: dict[str, dict] = {}
    for addon in addons:
        slug = addon["slug"]
        rel_path = addon.get("rel_path", slug)
        addon_dir = os.path.join(PROJECT_ROOT, rel_path)

        files: dict[str, list[str]] = {}

        def _collect(subdir: str, key: str) -> None:
            path = os.path.join(addon_dir, subdir)
            if not os.path.isdir(path):
                return
            found = []
            for root, dirs, flist in os.walk(path):
                dirs[:] = [d for d in dirs if not d.startswith(".")]
                for f in flist:
                    ext = os.path.splitext(f)[1].lower()
                    if ext in ALLOWED_EXTENSIONS or f in {"Dockerfile", "Makefile"}:
                        rel = os.path.relpath(os.path.join(root, f), PROJECT_ROOT).replace(os.sep, "/")
                        found.append(rel)
            if found:
                files[key] = sorted(found)

        # Top-level files
        toplevel = []
        for fname in ["config.yaml", "Dockerfile", "run.sh", "build.yaml", "CHANGELOG.md", "README.md", "DOCS.md"]:
            fpath = os.path.join(addon_dir, fname)
            if os.path.isfile(fpath):
                toplevel.append(f"{rel_path}/{fname}")
        if toplevel:
            files["core"] = toplevel

        _collect("rootfs", "rootfs")
        _collect("translations", "translations")
        _collect("www", "web_assets")
        _collect("admin", "admin_panel")

        connections[slug] = {
            "name": addon["name"],
            "version": addon["version"],
            "description": addon["description"],
            "arch": addon["arch"],
            "image": addon["image"],
            "files": files,
        }

    data = {
        "project": "hassio-addons",
        "description": "Per-addon file connection map for AI agents",
        "timestamp": datetime.datetime.now().isoformat(),
        "connections": connections,
    }

    _write_json(CONNECTIONS_FILE, data, key_exclude="timestamp", compact_addons=True)
    print(f"  -> {CONNECTIONS_FILE} ({os.path.getsize(CONNECTIONS_FILE):,} bytes)")


# ---------------------------------------------------------------------------
# JSON write (skip if unchanged except timestamp)
# ---------------------------------------------------------------------------


def _format_compact_connections(obj: object, indent: int = 0) -> str:
    """Serialize project_connections.json with one line per addon to stay <= 500 lines."""
    sp = "  " * indent
    if isinstance(obj, dict):
        if indent >= 2 and "name" in obj and "files" in obj:
            return json.dumps(obj, ensure_ascii=False)
        keys = list(obj.keys())
        if not keys:
            return "{}"
        lines = ["{"]
        for i, k in enumerate(keys):
            comma = "," if i < len(keys) - 1 else ""
            val_str = _format_compact_connections(obj[k], indent + 1)
            lines.append(f"{sp}  {json.dumps(k)}: {val_str}{comma}")
        lines.append(f"{sp}}}")
        return "\n".join(lines)
    return json.dumps(obj, ensure_ascii=False)


def _write_json(path: str, data: dict, key_exclude: str = "", *, compact_addons: bool = False) -> None:
    if os.path.isfile(path):
        try:
            with open(path, encoding="utf-8") as fh:
                existing = json.load(fh)
            existing_cmp = {k: v for k, v in existing.items() if k != key_exclude}
            new_cmp = {k: v for k, v in data.items() if k != key_exclude}
            if existing_cmp == new_cmp:
                print(f"  → {path}: no changes (skipping write).")
                return
        except Exception as err:
            print(f"  → {path}: could not read existing file ({err}); rewriting.")

    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        if compact_addons:
            fh.write(_format_compact_connections(data) + "\n")
            return
        json.dump(data, fh, indent=2, ensure_ascii=False)
        fh.write("\n")

    try:
        import subprocess

        subprocess.run(
            ["npx", "prettier", "--write", path],
            check=False,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    except Exception as err:
        print(f"  → {path}: prettier formatting skipped ({err}).")


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------


if __name__ == "__main__":
    discovered = discover_addons()
    print(f"Found {len(discovered)} addon(s): {[a['slug'] for a in discovered]}")
    generate_manifest(discovered)
    generate_connections(discovered)

    try:
        import subprocess
        import sys

        # Check if ruff is available
        res = subprocess.run([sys.executable, "-m", "ruff", "--version"], capture_output=True, text=True, check=False)
        if res.returncode == 0:
            print("Running ruff linting & formatting...")
            subprocess.run([sys.executable, "-m", "ruff", "check", "--fix", "."], check=False)
            subprocess.run([sys.executable, "-m", "ruff", "format", "."], check=False)
    except Exception as e:
        print(f"Warning: Could not run ruff autofixes: {e}")

    print("Done.")
