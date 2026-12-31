"""Metadata constants and repository detection helpers for scripts/readme_sections.py."""

from __future__ import annotations

import logging
import os
import re
from pathlib import Path
from typing import Any

import yaml

__version__ = "12.7.3"

_LOGGER = logging.getLogger(__name__)

HA_OVERVIEW_URL = "https://faserf.github.io/hassio-addons/store/"
HA_STORE_BASE_URL = HA_OVERVIEW_URL
SPONSOR_PAGE_URL = "https://github.com/sponsors/FaserF"
BOGUS_DOCS_URL_SUBSTRINGS: tuple[str, ...] = ("github.com/apps/faserf-hermes-agent",)

TYPE_ACCENTS: dict[str, str] = {
    "ha-integration": "03a9f4",
    "ha-addon": "41bdf5",
    "ha-config": "41bdf5",
    "python": "3b82f6",
    "go": "00add8",
    "flutter": "02569b",
    "android": "3ddc84",
    "jellyfin-plugin": "aa5cc3",
    "web-extension": "f97316",
    "astro": "ff5d01",
    "docker-stack": "2496ed",
    "generic": "03a9f4",
}

DOC_LABEL_MAP: dict[str, str] = {
    "faq": "❓ FAQ",
    "configuration": "⚙️ Configuration",
    "config": "⚙️ Configuration",
    "installation": "📦 Installation",
    "install": "📦 Installation",
    "getting-started": "🚀 Getting Started",
    "quickstart": "🚀 Quick Start",
    "troubleshooting": "🛠️ Troubleshooting",
    "features": "✨ Features",
    "usage": "💡 Usage",
    "api": "🔌 API",
    "development": "🧪 Development",
    "architecture": "🏗️ Architecture",
    "automations": "🤖 Automations",
    "scripts": "🧰 Scripts",
    "ci-and-sync": "🔄 CI & Sync",
    "changelog": "📋 Changelog",
    "security": "🛡️ Security",
    "privacy": "🔒 Privacy",
}

PRIORITY_DOC_KEYS = (
    "demo",
    "getting-started",
    "quickstart",
    "installation",
    "install",
    "configuration",
    "config",
    "faq",
    "troubleshooting",
    "usage",
    "features",
    "api",
    "architecture",
    "automations",
    "scripts",
    "ci-and-sync",
    "development",
    "changelog",
    "security",
)


def _load_website_config(repo_root: Path | None) -> dict[str, Any]:
    if repo_root is None:
        return {}
    cfg_path = repo_root / ".website.yml"
    if not cfg_path.is_file():
        return {}
    try:
        data = yaml.safe_load(cfg_path.read_text(encoding="utf-8-sig"))
        return data if isinstance(data, dict) else {}
    except (OSError, yaml.YAMLError) as exc:
        _LOGGER.warning("Failed to parse %s: %s", cfg_path, exc)
        return {}


def _is_website_demo_enabled(repo_root: Path | None) -> bool:
    demo_cfg = _load_website_config(repo_root).get("demo")
    return isinstance(demo_cfg, dict) and demo_cfg.get("enabled") is True


def _detect_ci_workflow(repo_root: Path | None) -> str | None:
    if repo_root is None:
        return "ci.yml"
    wf_dir = repo_root / ".github" / "workflows"
    if not wf_dir.is_dir():
        return None
    for cand in (
        "ci.yml",
        "ci.yaml",
        "ci_orchestrator.yml",
        "ha-config-test.yml",
        "test.yml",
        "tests.yml",
        "build.yml",
        "linter.yml",
    ):
        if (wf_dir / cand).is_file():
            return cand
    return None


def sanitize_docs_url(docs_url: str) -> str:
    """Return empty string when docs_url points to a non-documentation app link."""
    cleaned = str(docs_url or "").strip()
    if not cleaned:
        return ""
    lower = cleaned.lower()
    if any(sub in lower for sub in BOGUS_DOCS_URL_SUBSTRINGS):
        return ""
    return cleaned


def _is_private_repo(cfg: dict[str, Any], readme_cfg: dict[str, Any]) -> bool:
    """Return True when the repository is marked private via config or CI env."""
    if cfg.get("private") is True or readme_cfg.get("private") is True:
        return True
    if cfg.get("private") is False or readme_cfg.get("private") is False:
        return False
    return (
        os.environ.get("GITHUB_REPOSITORY_VISIBILITY", "").strip().lower() == "private"
    )


def _detect_license_label(repo_root: Path | None) -> str:
    """Best-effort offline license label for static private-repo badges."""
    if repo_root is None:
        return ""
    pkg_json = repo_root / "package.json"
    if pkg_json.is_file():
        m = re.search(
            r'"license"\s*:\s*"([^"]+)"',
            pkg_json.read_text(encoding="utf-8-sig", errors="ignore"),
        )
        if m:
            return m.group(1).strip()
    for name in ("LICENSE", "LICENSE.md", "LICENSE.txt"):
        lic = repo_root / name
        if not lic.is_file():
            continue
        head = lic.read_text(encoding="utf-8-sig", errors="ignore")[:800].lower()
        if (
            "mit license" in head
            or "permission is hereby granted, free of charge" in head
        ):
            return "MIT"
        if "apache license" in head and "version 2.0" in head:
            return "Apache-2.0"
        if "gnu affero general public license" in head:
            return "AGPL-3.0" if "version 3" in head else "AGPL"
        if "gnu lesser general public license" in head:
            return "LGPL-3.0" if "version 3" in head else "LGPL"
        if "gnu general public license" in head:
            return "GPL-3.0" if "version 3" in head else "GPL"
        if "mozilla public license" in head and "2.0" in head:
            return "MPL-2.0"
        if "bsd 3-clause" in head:
            return "BSD-3-Clause"
        if "bsd 2-clause" in head:
            return "BSD-2-Clause"
        if "isc license" in head:
            return "ISC"
    return ""


def _detect_license_display_name(repo_root: Path | None) -> str:
    """Return human-readable license display name matching LICENSE file."""
    label = _detect_license_label(repo_root)
    if not label:
        return "License"
    if label.endswith("License"):
        return label
    return f"{label} License"


def _build_installation(
    repo_slug: str, repo_name: str, repo_type: str, domain: str, readme_cfg: dict[str, Any],
) -> str:
    if readme_cfg.get("install_section") is False:
        return ""
    custom_install = str(readme_cfg.get("custom_install_markdown") or "").strip()
    if custom_install:
        return f"<!-- readme:install-start -->\n{custom_install}\n<!-- readme:install-end -->"
    ha_note = (
        f"\n> 💡 **Browse all FaserF Home Assistant integrations & add-ons:** [{HA_OVERVIEW_URL}]({HA_OVERVIEW_URL})\n"
        if repo_type in ("ha-integration", "ha-addon")
        else ""
    )
    if repo_type == "ha-integration":
        body = (
            "<!-- ha-marketplace:exclude-start -->\n## 📦 Installation\n\n"
            "### Home Assistant Marketplace (fka HACS) (Recommended)\n\n"
            "1. Open **Home Assistant Marketplace** (or **HACS**) in Home Assistant.\n"
            f"2. Search for **{repo_name}** (or add `https://github.com/{repo_slug}` as a custom repository).\n"
            "3. Download the integration and restart Home Assistant.\n"
            f"4. Add the integration via **Settings → Devices & Services → Add Integration** (`{domain or repo_name}`).\n"
            f"{ha_note}\n<!-- ha-marketplace:exclude-end -->"
        )
    elif repo_type == "ha-addon":
        encoded = repo_slug.replace("/", "%2F")
        body = (
            "## 📦 Installation\n\n### Stable Channel (Recommended)\n\n"
            f"[![Add Stable Repository](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2F{encoded})\n\n"
            f"Or add `https://github.com/{repo_slug}` under **Settings → Apps → App Store → ⋮ → Repositories**.\n\n"
            f"### Edge Channel (Beta / Dev)\n\nAdd `https://github.com/{repo_slug}#edge` for pre-release builds.\n{ha_note}"
        )
    elif repo_type == "jellyfin-plugin":
        body = (
            "## 📦 Installation\n\n1. Open your **Jellyfin Dashboard → Plugins → Repositories**.\n"
            f"2. Add the plugin repository or download the latest release from [GitHub Releases](https://github.com/{repo_slug}/releases).\n"
            "3. Install the plugin from the catalog and restart Jellyfin."
        )
    elif repo_type == "python":
        body = f"## 📦 Installation\n\n```bash\ngit clone https://github.com/{repo_slug}.git\ncd {repo_name}\npip install -e .\n```"
    elif repo_type == "go":
        body = (
            f"## 📦 Installation\n\nDownload a pre-built binary from [GitHub Releases](https://github.com/{repo_slug}/releases) or build from source:\n\n"
            f"```bash\ngit clone https://github.com/{repo_slug}.git\ncd {repo_name}\ngo build ./...\n```"
        )
    elif repo_type in ("flutter", "android"):
        body = f"## 📦 Installation\n\nDownload the latest release APK/build from [GitHub Releases](https://github.com/{repo_slug}/releases)."
    elif repo_type == "web-extension":
        body = (
            f"## 📦 Installation\n\nDownload the latest extension archive from [GitHub Releases](https://github.com/{repo_slug}/releases) "
            "and load it as an unpacked extension in your browser's extensions page."
        )
    elif repo_type == "docker-stack":
        body = f"## 📦 Installation\n\n```bash\ngit clone https://github.com/{repo_slug}.git\ncd {repo_name}\ndocker compose up -d\n```"
    elif repo_type == "astro":
        body = f"## 📦 Installation\n\n```bash\ngit clone https://github.com/{repo_slug}.git\ncd {repo_name}\nnpm ci\nnpm run build\n```"
    else:
        body = f"## 📦 Installation\n\n```bash\ngit clone https://github.com/{repo_slug}.git\ncd {repo_name}\n```"
    return f"<!-- readme:install-start -->\n{body}\n<!-- readme:install-end -->"
