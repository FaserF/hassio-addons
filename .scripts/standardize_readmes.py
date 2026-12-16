import argparse
import json
import os
import re
import sys

import yaml

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")


class IndentedYamlDumper(yaml.SafeDumper):
    def increase_indent(self, flow=False, indentless=False):
        return super().increase_indent(flow=flow, indentless=False)


# Repo Parameters
REPO_URL = "https://github.com/FaserF/hassio-addons"
REPO_HASH = "605cee21"  # Hash for FaserF/hassio-addons
MAINTAINER = "FaserF"


def check_domain(s, domains):
    """Check if any of the domains exist in the string with proper boundaries."""
    for domain in domains:
        # Escaping dots for regex and checking for word boundaries or non-domain chars
        # This prevents matches like trusted.com.attacker.com
        pattern = r"(?:^|[\s\"'\(])(?:https?://)?(?:[^/\s@]+\.)?" + re.escape(domain) + r"(?:/|\s|$|[\"' \)])"
        if re.search(pattern, s, re.IGNORECASE):
            return True
    return False


# Import single source of truth for add-ons
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from addons_config import (  # noqa: E402
    BETA_NOTICE,
    DEV_ADDONS,
    DEV_NOTICE,
    check_dev_addons_version_warnings,
)

WEBSERVER_INTEGRATION_NOTICE = """
## 🏠 Home Assistant Integration

This Home Assistant App supports the **Webserver App** integration for Home Assistant.
The integration is automatically installed/updated when the App starts.

For more information and configuration details, please refer to the [Integration README](https://github.com/FaserF/ha-webserver).
"""

WEBSERVER_ADDONS = ["apache2", "apache2-minimal", "apache2-minimal-mariadb", "nginx"]


def load_addon_config(addon_path):
    """Load config.yaml or config.json."""
    config_yaml = os.path.join(addon_path, "config.yaml")
    config_json = os.path.join(addon_path, "config.json")

    if os.path.exists(config_yaml):
        with open(config_yaml, encoding="utf-8") as f:
            return yaml.safe_load(f), "yaml"
    elif os.path.exists(config_json):
        with open(config_json, encoding="utf-8") as f:
            return json.load(f), "json"
    return None, None


def is_beta(version_str):
    """Check if version is < 1.0.0. Returns True if Beta."""
    if not version_str:
        return True  # Default to beta if no version

    # Simple semantic split
    try:
        ver = str(version_str).lower()
        # constant "dev" or "edge" -> Beta
        if "dev" in ver or "edge" in ver or "beta" in ver or "rc" in ver:
            return True

        parts = ver.split(".")
        major = int(parts[0])
        if major < 1:
            return True
        return False
    except Exception:
        return True


def generate_badges(addon_slug, addon_name, addon_path=None):
    """Generate standard badges."""
    # Extract package name from config.yaml if available
    package_name = None
    version = None
    if addon_path:
        config, _ = load_addon_config(addon_path)
        if config:
            version = config.get("version", "latest")
            # Get image field to determine package name
            image = config.get("image", "")
            if image:
                # Extract package name from image: ghcr.io/faserf/hassio-addons-{slug}-{arch}
                # Remove ghcr.io/faserf/ prefix and -{arch} suffix
                package_name = (
                    image.replace("ghcr.io/faserf/", "")
                    .replace("-{arch}", "")
                    .replace("-amd64", "")
                    .replace("-aarch64", "")
                    .replace("-armhf", "")
                    .replace("-armv7", "")
                    .replace("-i386", "")
                )
            else:
                # Fallback: derive from slug
                addon_dirname = os.path.basename(addon_path)
                package_name = f"hassio-addons-{addon_dirname}"

    # Generate Docker image badge - shows version from config.yaml and links to GHCR packages
    if package_name and version:
        # Link to GHCR package page
        ghcr_url = f"https://github.com/{MAINTAINER}/hassio-addons/pkgs/container/{package_name}"
        docker_badge = f"[![Docker Image](https://img.shields.io/badge/docker-{version}-blue.svg?logo=docker&style=flat-square)]({ghcr_url})"
    else:
        # Fallback badge
        docker_badge = f"[![Docker Image](https://img.shields.io/badge/docker-available-blue.svg?logo=docker&style=flat-square)](https://github.com/{MAINTAINER}/hassio-addons/pkgs/container)"

    return f"""[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon={addon_slug})
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
{docker_badge}
![Project Maintenance](https://img.shields.io/badge/maintainer-{MAINTAINER}-blue?style=flat-square)"""


def clean_existing_content(content):
    """Clean existing content by stripping headers, badges, alerts, conflict markers, and stopping at Configuration."""
    # Pre-strip git conflict markers and artifacts
    content = re.sub(r"<<<<<<<[^\n]*\n[\s\S]*?>>>>>>>[^\n]*\n?", "", content)
    content = re.sub(r"^(?:<{7}|={7}|>{7})[^\n]*$", "", content, flags=re.MULTILINE)

    # Pre-strip existing DEPRECATION_NOTICE blocks and stray marker tags
    content = re.sub(
        r"<!--\s*DEPRECATION_NOTICE\s*-->[\s\S]*?<!--\s*/DEPRECATION_NOTICE\s*-->\s*",
        "",
        content,
        flags=re.IGNORECASE,
    )
    content = re.sub(
        r"^\s*<!--\s*/?DEPRECATION_NOTICE\s*-->\s*$",
        "",
        content,
        flags=re.MULTILINE | re.IGNORECASE,
    )
    content = re.sub(
        r"^\s*>?\s*Unsupported\s*-\s*.*\(Unsupported\)\s*$",
        "",
        content,
        flags=re.MULTILINE | re.IGNORECASE,
    )

    # Pre-strip all alert/notice blocks (> [!CAUTION], > [!WARNING], etc.)
    content = re.sub(
        r">\s*\[!(?:CAUTION|WARNING|NOTE|TIP|IMPORTANT)\][\s\S]*?(?=\n\n\S|\n##|\Z)", "", content, flags=re.IGNORECASE
    )
    content = re.sub(
        r">\s*\*\*.*?(?:Beta|Experimental|Development|UNSUPPORTED).*?\*\*[\s\S]*?(?=\n\n\S|\n##|\Z)",
        "",
        content,
        flags=re.IGNORECASE,
    )
    content = re.sub(r"^##\s*(?:📖\s*)?About\s*$", "", content, flags=re.MULTILINE | re.IGNORECASE)

    HEADERS_TO_SKIP = [
        "## ❤️ Support This Project",
        "## 🏠 Home Assistant Integration",
        "## 🐛 Report a Bug",
        "## 💡 Feature Request",
        "## 🛠️ Usage & Integration",
        "## ⚠️ IMPORTANT DISCLAIMERS",
        "## 🧰 Hardware Requirements",
        "## Hardware Requirements",
        "## Requirements",
        "## 🧰 Versions",
        "## Versions",
        "## 📚 Documentation",
        "## 👨‍💻 Credits & License",
        "## Credits",
        "## License",
        "## ⚙️ Configuration",
        "## Configuration",
        "### Options",
    ]

    lines = content.splitlines()
    cleaned_lines = []
    skip_mode = True
    skip_block = False

    for line in lines:
        sline = line.strip()

        # Always skip conflict markers, alert lines or duplicated notice fragments
        if (
            sline.startswith("<<<<<<<")
            or sline.startswith("=======")
            or sline.startswith(">>>>>>>")
            or "Updated upstream" in sline
            or "Stashed changes" in sline
            or sline.startswith("> [!")
            or sline.startswith("[!")
            or "Experimental / Beta Status" in sline
            or "primarily developed for personal use" in sline
            or "In-Development Add-on" in sline
            or "Development / Edge Channel Only" in sline
            or "UNSUPPORTED ADD-ON" in sline
            or "hosted within a private repository" in sline
            or "excluded from the stable repository" in sline
        ):
            continue

        # --- TOP LEVEL SKIPPING (Header info) ---
        if skip_mode:
            if not sline:
                continue

            # Detect Badges
            if "]" in sline and (
                "badge" in sline
                or check_domain(
                    sline,
                    ["shields.io", "my.home-assistant.io", "github.com", "ko-fi.com"],
                )
            ):
                continue

            # Detect Title
            if sline.startswith("# "):
                continue

            # Detect Logo
            if "![Logo]" in sline or "logo.png" in sline or "icon.png" in sline or "<img src=" in sline:
                continue

            # Detect Quotes/Description (Common at top)
            if sline.startswith(">"):
                continue

            # Detect HR
            if sline == "---" or sline == "***":
                continue

            # Check for header start that indicates content
            # If we see "## About", skip the header line but start content mode
            if sline.startswith("## About") or sline.startswith("## 📖 About"):
                skip_mode = False
                continue

            # If we see any other header, check if it should be skipped before entering content mode
            if sline.startswith("##"):
                skip_mode = False
                if any(sline.startswith(h) for h in HEADERS_TO_SKIP):
                    skip_block = True
                    continue
                cleaned_lines.append(line)
                continue

            # Filter old top navigation / doc link line to avoid duplicates
            if "DOCS.md)" in sline and "CHANGELOG.md)" in sline:
                continue

            # Normal text -> Content (e.g. usage instructions)
            skip_mode = False
            cleaned_lines.append(line)

        else:
            # --- CONTENT PROCESSING (AGGRESSIVE) ---
            if any(sline.startswith(h) for h in HEADERS_TO_SKIP):
                skip_block = True
                continue

            # If we were skipping a block and hit a NEW header NOT in HEADERS_TO_SKIP, stop skipping
            if skip_block:
                if sline.startswith("##"):
                    if not any(sline.startswith(h) for h in HEADERS_TO_SKIP):
                        skip_block = False
                    else:
                        continue  # Still in a skippable header
                else:
                    continue  # Still in content of a skippable header

            # Filter H1 titles inside body (Artifacts)
            if sline.startswith("# "):
                continue

            # Filter Badges/Logos inside content body
            if "]" in sline and ("badge" in sline or check_domain(sline, ["shields.io", "my.home-assistant.io"])):
                continue
            if "![Logo]" in sline or "logo.png" in sline or "<img src=" in sline:
                continue

            # Filter HRs in content to avoid stacking separators
            if sline == "---" or sline == "***":
                continue

            # Fix duplicates: If line matches our standard Badge line exactly, remove it.
            if "my.home-assistant.io/badges/supervisor_addon.svg" in sline:
                continue

            # Filter legacy markdown reference badges (e.g. ![...][...-shield])
            if re.search(r"!\[.*\]\[.*-shield\]", sline, re.IGNORECASE):
                continue

            # Filter old top navigation / doc link line to avoid duplicates
            if "DOCS.md)" in sline and "CHANGELOG.md)" in sline:
                continue

            cleaned_lines.append(line)

    # Remove leading/trailing empty lines
    while cleaned_lines and not cleaned_lines[0].strip():
        cleaned_lines.pop(0)
    while cleaned_lines and not cleaned_lines[-1].strip():
        cleaned_lines.pop()

    return "\n".join(cleaned_lines)


def maximize_config_example(config, config_type):
    """Generate a clean configuration example."""
    if not config or "options" not in config:
        return ""

    options = config["options"]

    if config_type == "json":
        return f"```json\n{json.dumps(options, indent=2)}\n```"
    else:
        # Simple YAML dump for options
        return f"```yaml\n{yaml.dump(options, Dumper=IndentedYamlDumper, default_flow_style=False)}```"


def find_addons(base_path):
    """Recursively find add-ons (directories with config.yaml/json)."""
    addons = []

    # Root level check
    for item in os.listdir(base_path):
        item_path = os.path.join(base_path, item)
        if os.path.isdir(item_path) and not item.startswith("."):
            if os.path.exists(os.path.join(item_path, "config.yaml")) or os.path.exists(
                os.path.join(item_path, "config.json")
            ):
                addons.append(item_path)

    # Unsupported folder check
    unsupported_path = os.path.join(base_path, ".unsupported")
    if os.path.exists(unsupported_path):
        for item in os.listdir(unsupported_path):
            item_path = os.path.join(unsupported_path, item)
            if os.path.isdir(item_path):
                if os.path.exists(os.path.join(item_path, "config.yaml")) or os.path.exists(
                    os.path.join(item_path, "config.json")
                ):
                    addons.append(item_path)

    # In-development folder check (.dev)
    dev_path = os.path.join(base_path, ".dev")
    if os.path.exists(dev_path):
        for item in os.listdir(dev_path):
            item_path = os.path.join(dev_path, item)
            if os.path.isdir(item_path):
                if os.path.exists(os.path.join(item_path, "config.yaml")) or os.path.exists(
                    os.path.join(item_path, "config.json")
                ):
                    addons.append(item_path)

    # Also check if cwd is an addon
    if os.path.exists(os.path.join(base_path, "config.yaml")) or os.path.exists(os.path.join(base_path, "config.json")):
        pass

    return addons


def process_addon(addon_path):
    print(f"Processing {addon_path}...")
    readme_path = os.path.join(addon_path, "README.md")

    if not os.path.exists(readme_path):
        print(f"Skipping {addon_path}: No README.")
        return

    # 1. Read Content
    with open(readme_path, encoding="utf-8") as f:
        content = f.read()

    # 2. Extract description (simple heuristic or use clean_existing_content)
    config, config_type = load_addon_config(addon_path)
    if not config:
        print(f"Warning: No config for {addon_path}")
        return

    addon_dirname = os.path.basename(addon_path)
    name = config.get("name", addon_dirname)
    description = config.get("description", "Home Assistant App")
    version = config.get("version", "0.0.0")
    slug = f"{REPO_HASH}_{addon_dirname}"  # e.g. c1e285b7_whatsapp

    # 3. Clean Content
    body_content = clean_existing_content(content)

    # 4. Construct New README

    # Detect relative path for absolute raw URL
    rel_path = os.path.relpath(addon_path, base_path).replace("\\", "/")
    raw_logo_url = f"https://raw.githubusercontent.com/{MAINTAINER}/hassio-addons/master/{rel_path}/logo.png"
    has_docs_md = os.path.exists(os.path.join(addon_path, "DOCS.md"))
    has_changelog_md = os.path.exists(os.path.join(addon_path, "CHANGELOG.md"))

    # Header
    new_content = f"# {name}\n\n"
    if (
        str(config.get("stage", "")).strip().lower() == "deprecated"
        or "[deprecated]" in str(config.get("description", "")).lower()
        or "(deprecated)" in str(config.get("name", "")).lower()
        or ".unsupported" in rel_path
    ):
        suc_url = str(config.get("url", "")).strip()
        suc_line = ""
        if suc_url and "hassio-addons" not in suc_url:
            lbl = suc_url.removeprefix("https://github.com/").rstrip("/")
            suc_line = f"\n> All functionality has been replaced natively by **[{lbl}]({suc_url})**."
        new_content += (
            "<!-- DEPRECATION_NOTICE -->\n"
            "> [!CAUTION]\n"
            "> **DEPRECATED — NO FURTHER UPDATES**\n"
            ">\n"
            "> This add-on is deprecated and will no longer receive any updates or bug fixes."
            f"{suc_line}\n"
            "<!-- /DEPRECATION_NOTICE -->\n\n"
        )
    new_content += f'<img src="{raw_logo_url}" width="100" alt="Logo" />\n\n'
    new_content += generate_badges(slug, name, addon_path) + "\n\n"
    new_content += f"> {description}\n\n"

    doc_links = []
    if has_docs_md:
        doc_links.append(f"📖 [Documentation]({REPO_URL}/blob/master/{rel_path}/DOCS.md)")
    if has_changelog_md:
        doc_links.append(f"📝 [Changelog]({REPO_URL}/blob/master/{rel_path}/CHANGELOG.md)")
    doc_links.append(f"🐛 [Report Issue]({REPO_URL}/issues)")
    new_content += " | ".join(doc_links) + "\n\n"
    new_content += "---\n\n"

    # Development / Beta Warning
    if addon_dirname.lower() in DEV_ADDONS:
        new_content += DEV_NOTICE.strip() + "\n\n"
        new_content += "---\n\n"
    elif is_beta(version):
        new_content += BETA_NOTICE.strip() + "\n\n"
        new_content += "---\n\n"

    # About
    new_content += "## 📖 About\n\n"

    # Special Handling for Webserver Apps About Section
    if addon_dirname in WEBSERVER_ADDONS:
        if addon_dirname == "apache2":
            new_content += "Apache HTTP Server is a powerful, flexible, and robust open-source web server. This App provides a pre-configured Apache2 environment with full PHP support and MariaDB client integration, making it ideal for hosting dynamic websites and PHP-based applications (like WordPress or custom dashboards) directly within Home Assistant.\n\n"
        elif addon_dirname == "apache2-minimal":
            new_content += "A lightweight, security-focused version of the Apache HTTP Server. This App provides a bare-bones web server optimized for static content and performance. It excludes PHP and extra modules to minimize the footprint and attack surface, making it perfect for simple HTML sites, documentation, or serving assets.\n\n"
        elif addon_dirname == "apache2-minimal-mariadb":
            new_content += "This version of the Apache web server strikes a balance between performance and functionality. It includes the MariaDB client and essential PHP modules needed for database communication, while remaining more lightweight than the full Apache2 App. Recommended for database-driven applications that don't require the full suite of Apache modules.\n\n"
        elif addon_dirname == "nginx":
            new_content += (
                "NGINX is a high-performance HTTP server and reverse proxy renowned for its stability, rich feature set, and low resource consumption. "
                "This Home Assistant App provides NGINX with PHP-FPM 8.5, MariaDB client support, and an optional **Media Stream Gateway** with Rclone VFS proxy and hardware-accelerated (`VAAPI`) / `libx264` live transcoding.\n\n"
                "### ✨ Key Features\n\n"
                "- **⚡ High-Performance Webserver**: NGINX 1.30 with HTTP/HTTPS (`80`/`8324`), Home Assistant Ingress, and full PHP 8.5 + MariaDB client support.\n"
                "- **🎬 Media Stream Gateway (`stream_gateway`)**: Optional high-throughput proxy on port `8097` with disk chunk caching and Rclone VFS cloud remote streaming.\n"
                "- **🔄 Live On-the-Fly Transcoder**: Built-in `/transcode/` FFmpeg H.264 + AAC transcoding endpoint (`VAAPI` hardware acceleration with automatic `libx264` CPU fallback).\n"
                "- **🏠 Webserver App Integration**: Automatic Home Assistant discovery and configuration sync.\n\n"
            )

        # Add Comparison Table for Apache2 variants
        if addon_dirname.startswith("apache2"):
            new_content += "### Apache2 Variant Comparison\n\n"
            new_content += "| Feature | Apache2 (Full) | Apache2 Minimal | Apache2 Minimal + MariaDB |\n"
            new_content += "| :--- | :--- | :--- | :--- |\n"
            new_content += "| **PHP Support** | ✅ Yes (Full) | ❌ No | ✅ Yes (Basic) |\n"
            new_content += "| **MariaDB Client** | ✅ Yes | ❌ No | ✅ Yes |\n"
            new_content += "| **Footprint** | 🖥️ Large | ⚡ Smallest | ⚖️ Medium |\n"
            new_content += "| **Best For** | WordPress, Full CMS | Static Sites | Simple PHP Apps |\n\n"

    # Use body content if available, otherwise specific about text, otherwise fallback to description
    specific_about = {
        "imapsync": "Imapsync is the industry-standard utility designed for heavy-duty mail migration, backup, and mailbox synchronization between any two IMAP servers.\n\n### ✨ Features\n\n* **Incremental Sync**: Only transfers new and modified messages on subsequent runs.\n* **Multi-Account Support**: Configure and sync multiple independent account pairs in a single schedule.\n* **Modern OAuth2 Support**: Full OAuth2 support for Google (Gmail) and Microsoft (Outlook/Office 365).\n* **Flexible Filtering**: Granular inclusion/exclusion of folders, max age, and size limits.",
        "komodo": "Komodo is an intuitive software build, deployment, and server orchestration management tool.\n\n### ✨ Features\n\n* **Multi-Server Management**: Connect and manage deployments across multiple servers and nodes.\n* **Automated Builds & Sync**: Trigger builds, manage containerized services, and monitor deployment health.\n* **Modern Web Interface**: Built-in responsive UI directly accessible via Home Assistant Ingress.",
        "wordpress": "WordPress is the world's most popular open-source content management and blogging platform.\n\n### ✨ Features\n\n* **Pre-configured Environment**: Built on Apache with PHP and MariaDB database connectivity.\n* **Extensible & Customizable**: Full access to themes, plugins, and custom PHP scripts.\n* **Ingress & Direct Access**: Accessible through Home Assistant Ingress and dedicated web ports.",
        "tuya-convert": "Tuya-Convert is a specialized firmware flashing utility for Tuya-based IoT devices without opening the device.\n\n### ⚠️ Important Notice\n\n* Many newer Tuya devices manufactured after 2020 have patched bootloaders that block OTA flashing.\n* Use with compatible legacy devices or hardware UART flashing if OTA fails.",
        "sap-abap-cloud-dev": "SAP ABAP Platform Developer Edition provides a local development and learning environment for ABAP and ABAP Cloud.\n\n### ⚠️ Important Notice\n\n* This add-on requires high CPU and RAM resources (minimum 16 GB RAM recommended).\n* Free developer license must be obtained from SAP.",
        "antigravity-headless": (
            "Headless Google Antigravity CLI (`agy`) running inside a persistent `tmux` session on a Debian Trixie base, "
            "complete with Home Assistant Ingress (`ttyd`), optional integrated HA dev test instance, and multi-account quota/ToS monitoring.\n\n"
            "### ✨ Features\n\n"
            "* **Persistent Remote Control**: Runs `agy --remote-control` inside `tmux` with web terminal Ingress and automatic OAuth sign-in wizard.\n"
            "* **Multi-Account & Cluster Sync**: Manages multiple Google accounts, Google Family quota/ToS reconciliation, and ToS-safe cluster peer syncing.\n"
            "* **Local Telemetry & Token Guard**: Integrates `AGY-Context-Plugin` and `antigravity-token-guard` for local context/cost tracking and instant `429` exhaustion detection.\n"
            "* **Pre-installed Dev CLI Tools**: Includes `ripgrep` (`rg`), `fd-find` (`fd`), GitHub CLI (`gh`), `uv`/`uvx`, and optional HA MCP + Paseo integration."
        ),
    }

    if body_content.strip() and len(body_content.strip()) > 30 and addon_dirname not in specific_about:
        # Avoid duplicating the text if we already injected it for webserver addons
        if addon_dirname not in WEBSERVER_ADDONS:
            if body_content.lstrip().startswith("##"):
                new_content += f"{description}\n\n{body_content}\n\n"
            else:
                new_content += body_content + "\n\n"
    elif addon_dirname in specific_about:
        new_content += specific_about[addon_dirname] + "\n\n"
    else:
        # Fallback to description if About was empty (and not a webserver addon where we just injected text)
        if addon_dirname not in WEBSERVER_ADDONS:
            new_content += f"{description}\n\n"

    new_content += "---\n\n"

    # Home Assistant Integration (Specific to Webserver addons)
    if addon_dirname in WEBSERVER_ADDONS:
        new_content += WEBSERVER_INTEGRATION_NOTICE.strip() + "\n\n"
        new_content += "---\n\n"

    # Configuration
    new_content += "## ⚙️ Configuration\n\n"
    new_content += "Configure the app via the **Configuration** tab in the Home Assistant App page.\n\n"
    new_content += "### Options\n\n"
    new_content += maximize_config_example(config, config_type) + "\n\n"
    new_content += "---\n\n"

    # Credits & License
    new_content += "## 👨‍💻 Credits & License\n\n"
    new_content += "This project is open-source and available under the MIT License.\n"
    new_content += f"Maintained by **{MAINTAINER}**.\n"

    # 5. Write
    with open(readme_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(new_content)

    print(f"✅ {addon_dirname} Standardized (Beta={is_beta(version)}).")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--addon", help="Run for specific addon directory")
    args = parser.parse_args()

    base_path = os.getcwd()

    if args.addon:
        # Handle specific path
        path = os.path.abspath(args.addon)
        if os.path.exists(path):
            process_addon(path)
        else:
            print(f"Addon path not found: {path}")
    else:
        found_addons = find_addons(base_path)
        print(f"Found {len(found_addons)} add-ons.")
        for addon in found_addons:
            process_addon(addon)

    warnings = check_dev_addons_version_warnings(base_path)
    if warnings:
        print("\n" + "=" * 80)
        for w in warnings:
            print(w)
        print("=" * 80 + "\n")
