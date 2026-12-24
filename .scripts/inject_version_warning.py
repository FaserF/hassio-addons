#!/usr/bin/env python3
"""
Inject app startup banner into Dockerfiles and run scripts during CI build.

This script creates a comprehensive startup banner with:
- Version and status information
- Smart update check (works for stable, beta, dev)
- Link to GitHub issues
- Maintainer information
- Appropriate warnings for dev/beta/unsupported

Usage:
    python3 inject_version_warning.py <app_path>
"""

import os
import re
import sys

import yaml

# Configuration
GITHUB_REPO = "FaserF/hassio-addons"
MAINTAINER = "FaserF"


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _inject_banner_template import generate_startup_banner_code  # noqa: E402, F401


def get_addon_info(addon_path: str) -> dict:
    """Read addon info from config.yaml."""
    config_path = os.path.join(addon_path, "config.yaml")
    if not os.path.exists(config_path):
        config_path = os.path.join(addon_path, "config.json")

    info = {
        "version": "unknown",
        "name": os.path.basename(addon_path.rstrip("/\\")),
        "slug": os.path.basename(addon_path.rstrip("/\\")),
        "folder": os.path.basename(addon_path.rstrip("/\\")),
        "url": "",
        "stage": "",
    }

    if not os.path.exists(config_path):
        return info

    try:
        with open(config_path, encoding="utf-8") as f:
            if config_path.endswith(".yaml"):
                config = yaml.safe_load(f)
            else:
                import json

                config = json.load(f)

            info["version"] = str(config.get("version", "unknown"))
            info["name"] = config.get("name", info["name"])
            info["slug"] = config.get("slug", info["slug"])
            info["url"] = str(config.get("url", ""))
            info["stage"] = str(config.get("stage", ""))
    except (yaml.YAMLError, OSError, ValueError) as e:
        print(f"⚠️ Could not read config: {e}")

    return info


def is_unsupported(addon_path: str) -> bool:
    """Check if addon is in .unsupported directory or marked stage: deprecated."""
    normalized = addon_path.replace("\\", "/")
    if ".unsupported/" in normalized or normalized.startswith(".unsupported"):
        return True
    config_path = os.path.join(addon_path, "config.yaml")
    if os.path.exists(config_path):
        try:
            with open(config_path, encoding="utf-8") as f:
                cfg = yaml.safe_load(f) or {}
                if (
                    str(cfg.get("stage", "")).strip().lower() == "deprecated"
                    or "[deprecated]" in str(cfg.get("description", "")).lower()
                    or "(deprecated)" in str(cfg.get("name", "")).lower()
                ):
                    return True
        except (yaml.YAMLError, OSError):
            pass
    return False


def inject_dockerfile_env(addon_path: str, addon_info: dict, unsupported: bool) -> bool:
    """Inject ENV variables into Dockerfile."""
    dockerfile_path = os.path.join(addon_path, "Dockerfile")
    if not os.path.exists(dockerfile_path):
        print(f"⚠️ No Dockerfile found in {addon_path}")
        return False

    with open(dockerfile_path, encoding="utf-8") as f:
        content = f.read()

    version = addon_info["version"]
    name = addon_info["name"]
    slug = addon_info["slug"]

    def escape_env(val):
        return val.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n")

    # Generate ENV block (no internal leading/trailing newlines)
    env_block = f"""# App metadata (injected by CI)
ENV APP_VERSION="{escape_env(version)}"
ENV APP_NAME="{escape_env(name)}"
ENV APP_SLUG="{escape_env(slug)}"
ENV APP_UNSUPPORTED="{str(unsupported).lower()}" """

    # Remove existing injection if present (Both App and legacy Addon)
    # This now captures surrounding optional whitespace
    content = re.sub(
        r'\n?\n?# (App|Addon) metadata \(injected by CI\)\nENV (APP|ADDON)_VERSION="[^"]*"\nENV (APP|ADDON)_NAME="[^"]*"\nENV (APP|ADDON)_SLUG="[^"]*"\nENV (APP|ADDON)_UNSUPPORTED="[^"]*"\n\n?',
        "\n",
        content,
    )

    # Collapse multiple blank lines (handles lines with only whitespace)
    content = re.sub(r"\n\s*\n\s*\n+", "\n\n", content)

    # Find place to insert (after FROM/ARG but before RUN)
    lines = content.split("\n")
    insert_idx = len(lines)

    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped.startswith(
            ("RUN ", "COPY ", "ADD ", "WORKDIR ", "USER ", "EXPOSE ", "HEALTHCHECK ")
        ) and not stripped.startswith("# "):
            insert_idx = i
            break

    # Insert with surrounding newlines only if needed
    lines.insert(insert_idx, f"\n{env_block.strip()}\n")
    content = "\n".join(lines)

    # Final pass to ensure no triple newlines
    content = re.sub(r"\n\s*\n\s*\n+", "\n\n", content)

    with open(dockerfile_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(content.replace("\r\n", "\n").strip() + "\n")

    print("✅ Injected ENV vars into Dockerfile")
    return True


def find_run_script(addon_path: str) -> str | None:
    """Find the main run script for the addon."""
    addon_name = os.path.basename(addon_path.rstrip("/\\"))
    candidates = [
        os.path.join(addon_path, "run.sh"),
        os.path.join(addon_path, "rootfs", "run.sh"),
        os.path.join(addon_path, "rootfs", "etc", "s6-overlay", "s6-rc.d", addon_name, "run"),
        os.path.join(addon_path, "rootfs", "etc", "services.d", "addon", "run"),
        os.path.join(addon_path, "rootfs", "etc", "services.d", addon_name, "run"),
    ]

    for candidate in candidates:
        if os.path.exists(candidate):
            return candidate

    # Search run scripts deterministically, preferring one that already carries banner markers
    for base_dir in (
        os.path.join(addon_path, "rootfs", "etc", "services.d"),
        os.path.join(addon_path, "rootfs", "etc", "s6-overlay", "s6-rc.d"),
    ):
        if not os.path.isdir(base_dir):
            continue
        run_paths = []
        for service in sorted(os.listdir(base_dir)):
            run_path = os.path.join(base_dir, service, "run")
            if os.path.exists(run_path):
                run_paths.append(run_path)
        for run_path in run_paths:
            with open(run_path, encoding="utf-8", errors="ignore") as f:
                if "<App_BANNER_INJECTION>" in f.read():
                    return run_path
        if run_paths:
            return run_paths[0]

    return None


def inject_run_script(addon_path: str, addon_info: dict, unsupported: bool) -> bool:
    """Inject startup banner into the main run script."""
    run_script = find_run_script(addon_path)

    if not run_script:
        print("[INFO] No run script found, skipping banner injection")
        return False

    with open(run_script, encoding="utf-8") as f:
        content = f.read()

    # Robust cleanup of any existing markers (App or Addon, with or without #)
    # This now captures surrounding optional whitespace to prevent accumulation
    banner_patterns = [
        r"\n?\n?(#\s*)?<App_BANNER_INJECTION>.*?(#\s*)?</App_BANNER_INJECTION>\n?\n?",
        r"\n?\n?(#\s*)?<ADDON_BANNER_INJECTION>.*?(#\s*)?</ADDON_BANNER_INJECTION>\n?\n?",
    ]

    for pattern in banner_patterns:
        content = re.sub(pattern, "\n", content, flags=re.DOTALL)

    # Specific cleanup for stray/malformed markers
    stray_markers = [
        "# <App_BANNER_INJECTION>",
        "# </App_BANNER_INJECTION>",
        "<App_BANNER_INJECTION>",
        "</App_BANNER_INJECTION>",
        "# <ADDON_BANNER_INJECTION>",
        "# </ADDON_BANNER_INJECTION>",
        "<ADDON_BANNER_INJECTION>",
        "</ADDON_BANNER_INJECTION>",
    ]
    for marker in stray_markers:
        content = content.replace(marker, "")

    # Legacy function cleanup
    if "_show_startup_banner" in content or "_show_app_banner" in content:
        print("[INFO] Legacy startup banner function found, cleaning up...")
        content = re.sub(
            r"\n?\n?# =+\n# (App|Addon) Startup Banner.*?_show_(startup|app)_banner\nfi\n\n?",
            "\n",
            content,
            flags=re.DOTALL | re.IGNORECASE,
        )

    # Collapse multiple blank lines (handles lines with only whitespace)
    content = re.sub(r"\n\s*\n\s*\n+", "\n\n", content)

    # Generate banner code with markers (no internal leading/trailing newlines)
    banner_body = generate_startup_banner_code(addon_info, unsupported)
    banner_code = f"# <App_BANNER_INJECTION>\n{banner_body}\n# </App_BANNER_INJECTION>"

    # Insert after shebang
    lines = content.split("\n")
    insert_idx = 0

    for i, line in enumerate(lines):
        if line.startswith("#!"):
            insert_idx = i + 1
            break

    # Also skip any initial comment blocks (but not the banner if it somehow stayed)
    while (
        insert_idx < len(lines)
        and lines[insert_idx].strip().startswith("#")
        and "<App_BANNER_INJECTION>" not in lines[insert_idx]
    ):
        insert_idx += 1

    # Insert with surrounding newlines only if needed
    lines.insert(insert_idx, f"\n{banner_code}\n")
    content = "\n".join(lines)

    # Final pass to ensure no triple newlines
    content = re.sub(r"\n\s*\n\s*\n+", "\n\n", content)

    with open(run_script, "w", encoding="utf-8", newline="\n") as f:
        f.write(content.replace("\r\n", "\n").strip() + "\n")

    print(f"✅ Injected startup banner into {run_script}")
    return True


def ensure_deprecation_readme_notice(addon_path: str, addon_info: dict, unsupported: bool) -> bool:
    """Prepend standardized deprecation notice at the top of README.md if missing."""
    if not unsupported:
        return False
    readme_path = os.path.join(addon_path, "README.md")
    if not os.path.exists(readme_path):
        return False

    with open(readme_path, encoding="utf-8") as f:
        content = f.read()

    if "<!-- DEPRECATION_NOTICE -->" in content or "DEPRECATED — NO FURTHER UPDATES" in content:
        return False

    suc_url = str(addon_info.get("url", "")).strip()
    successor_line = ""
    if suc_url and "hassio-addons" not in suc_url:
        label = suc_url.removeprefix("https://github.com/").rstrip("/")
        successor_line = f"\n> All functionality has been replaced natively by **[{label}]({suc_url})**."

    notice = (
        "<!-- DEPRECATION_NOTICE -->\n"
        "> [!CAUTION]\n"
        "> **DEPRECATED — NO FURTHER UPDATES**\n"
        ">\n"
        "> This add-on is deprecated and will no longer receive any updates or bug fixes."
        f"{successor_line}\n"
        "<!-- /DEPRECATION_NOTICE -->\n"
    )

    lines = content.splitlines(keepends=True)
    if lines and lines[0].lstrip().startswith("#"):
        updated = lines[0] + "\n" + notice + "\n" + "".join(lines[1:]).lstrip("\r\n")
    else:
        updated = notice + "\n" + content.lstrip("\r\n")

    with open(readme_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(updated)
    print(f"✅ Added standardized deprecation notice to {readme_path}")
    return True


def sync_standalone_dockerfile_version(addon_path: str, addon_info: dict) -> bool:
    """Keep ARG/ENV APP_VERSION in Dockerfile-standalone synchronized with config.yaml."""
    standalone_path = os.path.join(addon_path, "Dockerfile-standalone")
    if not os.path.exists(standalone_path):
        return False

    version = str(addon_info["version"]).strip()
    if not version or version == "unknown":
        return False

    with open(standalone_path, encoding="utf-8") as f:
        content = f.read()

    escaped = version.replace("\\", "\\\\").replace('"', '\\"')
    updated = re.sub(
        r'^(ARG APP_VERSION=)"[^"]*"',
        rf'\1"{escaped}"',
        content,
        flags=re.MULTILINE,
    )
    updated = re.sub(
        r'^(ENV APP_VERSION=)"[^"]*"',
        rf'\1"{escaped}"',
        updated,
        flags=re.MULTILINE,
    )
    if updated == content:
        return False

    with open(standalone_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(updated.replace("\r\n", "\n"))
    print(f"✅ Synced APP_VERSION={version} into Dockerfile-standalone")
    return True


def main():
    if len(sys.argv) < 2:
        print("Usage: inject_version_warning.py <addon_path>")
        sys.exit(1)

    addon_path = sys.argv[1]

    if not os.path.isdir(addon_path):
        print(f"❌ Addon path not found: {addon_path}")
        sys.exit(1)

    print(f"🔧 Processing addon: {addon_path}")

    # Get addon info
    addon_info = get_addon_info(addon_path)
    unsupported = is_unsupported(addon_path)

    print(f"   Name: {addon_info['name']}")
    print(f"   Version: {addon_info['version']}")
    print(f"   Unsupported: {unsupported}")

    # Inject into Dockerfile (ENV vars)
    success_env = inject_dockerfile_env(addon_path, addon_info, unsupported)
    sync_standalone_dockerfile_version(addon_path, addon_info)

    # Inject into run script (banner code)
    success_run = inject_run_script(addon_path, addon_info, unsupported)

    # Ensure standardized deprecation notice at top of README.md
    ensure_deprecation_readme_notice(addon_path, addon_info, unsupported)

    if not success_env and not success_run:
        print("⚠️ No changes made (no Dockerfile or run script found).")
        sys.exit(1)

    print("✅ Injection complete!")


if __name__ == "__main__":
    main()
