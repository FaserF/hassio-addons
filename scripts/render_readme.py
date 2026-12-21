#!/usr/bin/env python3
"""Render standardized README.md from .github/repo-config.yml (or hermes-repo.yml) and repo-specific sections."""

from __future__ import annotations

import argparse
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import Any
from urllib.parse import quote

import yaml

__version__ = "2.0.0"

HA_OVERVIEW_URL = "https://fabiseitz.de/ha"
SPONSOR_PAGE_URL = "https://github.com/sponsors/FaserF"

TYPE_ACCENTS: dict[str, str] = {
    "ha-integration": "03a9f4",
    "ha-addon": "41bdf5",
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
    "changelog": "📋 Changelog",
    "security": "🛡️ Security",
    "privacy": "🔒 Privacy",
}

PRIORITY_DOC_KEYS = (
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
    "development",
    "changelog",
    "security",
)


def _load_hermes_config(repo_root: Path) -> dict[str, Any]:
    for name in ("repo-config.yml", "hermes-repo.yml"):
        cfg_path = repo_root / ".github" / name
        if cfg_path.is_file():
            data = yaml.safe_load(cfg_path.read_text(encoding="utf-8-sig"))
            return data if isinstance(data, dict) else {}
    return {}


def _strip_bom(text: str) -> str:
    return text.lstrip("\ufeff")


def _extract_custom_block(readme_path: Path) -> str:
    if not readme_path.is_file():
        return ""
    text = _strip_bom(readme_path.read_text(encoding="utf-8-sig"))
    m = re.search(
        r"<!--\s*readme:custom-start\s*-->\s*\n(.*?)\n<!--\s*readme:custom-end\s*-->",
        text,
        re.DOTALL,
    )
    if m:
        return _clean_migrated_body(m.group(1))
    # Safe migration: preserve existing README body (strip leading title/banner/badges) when markers are absent
    body = text
    body = re.sub(r"^\s*<p[^>]*>.*?</p>\s*", "", body, flags=re.DOTALL | re.IGNORECASE)
    body = re.sub(
        r"^\s*<div[^>]*>.*?</div>\s*", "", body, flags=re.DOTALL | re.IGNORECASE
    )
    body = re.sub(r"^\s*<img[^>]*>\s*", "", body, flags=re.IGNORECASE)
    body = re.sub(
        r"^\s*<h1[^>]*>.*?</h1>\s*", "", body, flags=re.DOTALL | re.IGNORECASE
    )
    body = re.sub(r"^#\s+[^\n]+\n+", "", body)
    return _clean_migrated_body(body)


def _clean_migrated_body(body: str) -> str:
    """Remove BOMs, duplicate leading banners/titles/badges, and trailing managed boilerplate."""
    text = _strip_bom(body).replace("\r\n", "\n").strip()
    # Remove duplicate leading standalone logo/banner/H1 left behind by older migrations
    for _ in range(4):
        prev = text
        text = re.sub(
            r"^\s*<!--\s*ha-marketplace:exclude-(?:start|end)\s*-->\s*\n?", "", text
        )
        text = re.sub(
            r"^\s*<p[^>]*>\s*(?:<a[^>]*>\s*)?<img[^>]*>(?:\s*</a>)?\s*</p>\s*",
            "",
            text,
            flags=re.DOTALL | re.IGNORECASE,
        )
        text = re.sub(r"^\s*<img[^>]*>\s*", "", text, flags=re.IGNORECASE)
        text = re.sub(
            r"^\s*<h1[^>]*>.*?</h1>\s*", "", text, flags=re.DOTALL | re.IGNORECASE
        )
        text = re.sub(r"^\s*#\s+[^\n]+\n+", "", text)
        if text == prev:
            break
    # Strip standalone badge lines
    lines = [
        ln
        for ln in text.splitlines()
        if not re.match(r"^\s*\[!\[[^\]]*\]\([^)]+\)\]\([^)]+\)\s*$", ln)
    ]
    text = "\n".join(lines).strip()
    # Strip duplicate managed sections left inside custom block from older migrations
    for pattern in (
        r"(?mis)^##\s+(?:🧭\s*)?Quick Links\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:📖\s*)?Documentation\s*&\s*Guides\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:📦\s*)?Installation\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:❤️?\s*|☕\s*)?Support(?:\s+This\s+Project)?\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:🤖\s*)?Autonomous Agent Commands\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:🤝\s*)?Contributing\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:📄\s*)?License\b.*?(?=^##\s|\Z)",
    ):
        text = re.sub(pattern, "", text)
    # Collapse 3+ consecutive newlines to 2 (markdownlint MD012)
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    return text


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
        "test.yml",
        "tests.yml",
        "build.yml",
        "linter.yml",
    ):
        if (wf_dir / cand).is_file():
            return cand
    return None


def _build_banner(
    repo_slug: str,
    title: str,
    tagline: str,
    repo_type: str,
    readme_cfg: dict[str, Any],
) -> str:
    raw = readme_cfg.get("banner")
    if raw is False:
        return ""
    cfg = raw if isinstance(raw, dict) else {}
    mode = (
        str(cfg.get("mode") or ("github" if "/" in repo_slug else "capsule"))
        .strip()
        .lower()
    )
    if mode == "none":
        return ""
    if mode == "custom":
        url = str(cfg.get("url") or "").strip()
        if not url:
            return ""
        return f'<p align="center">\n  <img src="{url}" alt="{title} Banner" width="100%">\n</p>'
    if mode == "capsule":
        accent = str(cfg.get("color") or TYPE_ACCENTS.get(repo_type, "03a9f4")).lstrip(
            "#"
        )
        b_type = str(cfg.get("type") or "waving")
        height = int(cfg.get("height") or 200)
        desc = str(cfg.get("subtitle") or tagline or "").strip()
        if len(desc) > 90:
            desc = desc[:87].rstrip() + "..."
        params = [
            f"type={quote(b_type)}",
            f"color={quote(accent)}",
            f"height={height}",
            "section=header",
            f"text={quote(title)}",
            "fontSize=44",
            "fontColor=ffffff",
            "fontAlignY=40" if desc else "fontAlignY=50",
        ]
        if desc:
            params.extend([f"desc={quote(desc)}", "descAlignY=68", "descSize=18"])
        url = "https://capsule-render.vercel.app/api?" + "&".join(params)
        return f'<p align="center">\n  <img src="{url}" alt="{title} Banner" width="100%">\n</p>'
    # Default: official GitHub OpenGraph dynamic banner
    url = f"https://opengraph.githubassets.com/1/{repo_slug}"
    return f'<p align="center">\n  <img src="{url}" alt="{title} Banner" width="100%">\n</p>'


def _build_badges(
    repo_slug: str,
    repo_type: str,
    domain: str,
    docs_url: str,
    zip_name: str,
    repo_root: Path | None = None,
    has_releases: bool = True,
) -> list[str]:
    badges: list[str] = []
    ci_wf = _detect_ci_workflow(repo_root)
    if ci_wf:
        badges.append(
            f"[![CI](https://github.com/{repo_slug}/actions/workflows/{ci_wf}/badge.svg)](https://github.com/{repo_slug}/actions/workflows/{ci_wf})"
        )
    if has_releases:
        badges.append(
            f"[![GitHub Release](https://img.shields.io/github/v/release/{repo_slug}?style=flat-square)](https://github.com/{repo_slug}/releases)"
        )
    else:
        badges.append(
            f"[![Last Commit](https://img.shields.io/github/last-commit/{repo_slug}?style=flat-square)](https://github.com/{repo_slug}/commits)"
        )
    badges.append(
        f"[![License](https://img.shields.io/github/license/{repo_slug}.svg?style=flat-square)](LICENSE)"
    )
    if repo_type == "ha-integration" and domain:
        if zip_name:
            badges.insert(
                1,
                f"[![Downloads (Current release)](https://img.shields.io/github/downloads/{repo_slug}/latest/{zip_name}?label=Downloads%20(Current%20release)&style=flat-square)](https://github.com/{repo_slug}/releases)",
            )
        badges.append(
            f"[![Home Assistant Marketplace (fka HACS)](https://img.shields.io/badge/HA-Marketplace-blue.svg?style=flat-square)](https://my.home-assistant.io/redirect/marketplace_repository/?repository={repo_slug}&category=integration)"
        )
        badges.append(
            f"[![Add to Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain={domain})"
        )
    else:
        badges.append(
            "[![Hermes Agent](https://img.shields.io/badge/managed_by-Hermes_Fleet_AI-blue.svg)](https://github.com/apps/faserf-hermes-agent)"
        )
    if docs_url:
        label = (
            "All_HA_Projects"
            if docs_url.rstrip("/") == HA_OVERVIEW_URL
            else "Astro_Starlight"
        )
        badges.append(
            f"[![Documentation](https://img.shields.io/badge/docs-{label}-blue.svg?style=flat-square)]({docs_url})"
        )
    return badges


def _detect_docs_links(repo_root: Path, docs_url: str) -> list[tuple[str, str]]:
    """Dynamically detect Starlight GitHub Pages subpage links from docs/ and root files."""
    if not docs_url or "github.io" not in docs_url:
        return []
    base = docs_url.rstrip("/") + "/"
    found: dict[str, tuple[str, str]] = {}

    docs_dir = repo_root / "docs"
    if docs_dir.is_dir():
        for entry in sorted(docs_dir.iterdir()):
            if not entry.is_file() or entry.suffix.lower() not in (".md", ".mdx"):
                continue
            stem = entry.stem.lower()
            if stem == "index":
                continue
            slug = stem
            label = (
                DOC_LABEL_MAP.get(slug)
                or DOC_LABEL_MAP.get(stem)
                or f"📄 {entry.stem.replace('-', ' ').replace('_', ' ').title()}"
            )
            found[slug] = (label, f"{base}{slug}/")

    if (repo_root / "CHANGELOG.md").is_file() and "changelog" not in found:
        found["changelog"] = (DOC_LABEL_MAP["changelog"], f"{base}changelog/")
    if (repo_root / "SECURITY.md").is_file() and "security" not in found:
        found["security"] = (DOC_LABEL_MAP["security"], f"{base}security/")

    ordered: list[tuple[str, str]] = []
    for key in PRIORITY_DOC_KEYS:
        if key in found:
            ordered.append(found.pop(key))
    for key in sorted(found):
        ordered.append(found[key])
    return ordered


def _build_quick_links(
    repo_slug: str,
    repo_type: str,
    docs_url: str,
    has_support: bool,
    doc_links: list[tuple[str, str]],
) -> str:
    faq_url = next((u for lbl, u in doc_links if "FAQ" in lbl), "")
    links = [
        f"[📖 Docs]({docs_url})"
        if docs_url
        else f"[📖 Repository](https://github.com/{repo_slug})",
        "[✨ Features](#-features)",
        "[📦 Installation](#-installation)",
        f"[❓ FAQ]({faq_url})"
        if faq_url
        else f"[🐛 Issues](https://github.com/{repo_slug}/issues)",
    ]
    if repo_type in ("ha-integration", "ha-addon"):
        links.append(f"[🏠 All HA Projects]({HA_OVERVIEW_URL})")
    else:
        links.append("[🛡️ Security](SECURITY.md)")
    links.extend(
        [
            "[🤝 Contributing](#-contributing)",
            "[❤️ Support](#-support-this-project)"
            if has_support
            else f"[💬 Discussions](https://github.com/{repo_slug}/discussions)",
            "[📄 License](#-license)",
        ]
    )
    row1 = " | ".join(links[:4])
    row2 = " | ".join(links[4:])
    return (
        "## 🧭 Quick Links\n\n"
        "| | | | |\n"
        "| :--- | :--- | :--- | :--- |\n"
        f"| {row1} |\n"
        f"| {row2} |"
    )


def _build_docs_callout(docs_url: str, doc_links: list[tuple[str, str]]) -> str:
    if not docs_url or "github.io" not in docs_url:
        return ""
    lines = [
        "<!-- readme:docs-start -->",
        "## 📖 Documentation & Guides",
        "",
        f"> Browse the interactive documentation UI at **[{docs_url}]({docs_url})** — featuring full-text search, dark/light mode, configuration guides, and FAQ.",
    ]
    if doc_links:
        lines.append("")
        lines.append(" · ".join(f"[{lbl}]({url})" for lbl, url in doc_links[:8]))
    lines.append("<!-- readme:docs-end -->")
    return "\n".join(lines)


def _build_installation(
    repo_slug: str,
    repo_name: str,
    repo_type: str,
    domain: str,
    readme_cfg: dict[str, Any],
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
        return (
            "<!-- readme:install-start -->\n"
            "<!-- ha-marketplace:exclude-start -->\n"
            "## 📦 Installation\n\n"
            "### Home Assistant Marketplace (fka HACS) (Recommended)\n\n"
            "1. Open **Home Assistant Marketplace** (or **HACS**) in Home Assistant.\n"
            f"2. Search for **{repo_name}** (or add `https://github.com/{repo_slug}` as a custom repository).\n"
            "3. Download the integration and restart Home Assistant.\n"
            f"4. Add the integration via **Settings → Devices & Services → Add Integration** (`{domain or repo_name}`).\n"
            f"{ha_note}\n"
            "<!-- ha-marketplace:exclude-end -->\n"
            "<!-- readme:install-end -->"
        )
    if repo_type == "ha-addon":
        encoded = repo_slug.replace("/", "%2F")
        return (
            "<!-- readme:install-start -->\n"
            "## 📦 Installation\n\n"
            "### Stable Channel (Recommended)\n\n"
            f"[![Add Stable Repository](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2F{encoded})\n\n"
            f"Or add `https://github.com/{repo_slug}` under **Settings → Apps → App Store → ⋮ → Repositories**.\n\n"
            "### Edge Channel (Beta / Dev)\n\n"
            f"Add `https://github.com/{repo_slug}#edge` for pre-release builds.\n"
            f"{ha_note}"
            "<!-- readme:install-end -->"
        )
    if repo_type == "jellyfin-plugin":
        return (
            "<!-- readme:install-start -->\n"
            "## 📦 Installation\n\n"
            "1. Open your **Jellyfin Dashboard → Plugins → Repositories**.\n"
            f"2. Add the plugin repository or download the latest release from [GitHub Releases](https://github.com/{repo_slug}/releases).\n"
            "3. Install the plugin from the catalog and restart Jellyfin.\n"
            "<!-- readme:install-end -->"
        )
    if repo_type == "python":
        return (
            "<!-- readme:install-start -->\n"
            "## 📦 Installation\n\n"
            "```bash\n"
            f"git clone https://github.com/{repo_slug}.git\n"
            f"cd {repo_name}\n"
            "pip install -e .\n"
            "```\n"
            "<!-- readme:install-end -->"
        )
    if repo_type == "go":
        return (
            "<!-- readme:install-start -->\n"
            "## 📦 Installation\n\n"
            "Download a pre-built binary from [GitHub Releases](https://github.com/"
            f"{repo_slug}/releases) or build from source:\n\n"
            "```bash\n"
            f"git clone https://github.com/{repo_slug}.git\n"
            f"cd {repo_name}\n"
            "go build ./...\n"
            "```\n"
            "<!-- readme:install-end -->"
        )
    if repo_type in ("flutter", "android"):
        return (
            "<!-- readme:install-start -->\n"
            "## 📦 Installation\n\n"
            f"Download the latest release APK/build from [GitHub Releases](https://github.com/{repo_slug}/releases).\n"
            "<!-- readme:install-end -->"
        )
    if repo_type == "web-extension":
        return (
            "<!-- readme:install-start -->\n"
            "## 📦 Installation\n\n"
            f"Download the latest extension archive from [GitHub Releases](https://github.com/{repo_slug}/releases) "
            "and load it as an unpacked extension in your browser's extensions page.\n"
            "<!-- readme:install-end -->"
        )
    if repo_type == "docker-stack":
        return (
            "<!-- readme:install-start -->\n"
            "## 📦 Installation\n\n"
            "```bash\n"
            f"git clone https://github.com/{repo_slug}.git\n"
            f"cd {repo_name}\n"
            "docker compose up -d\n"
            "```\n"
            "<!-- readme:install-end -->"
        )
    if repo_type == "astro":
        return (
            "<!-- readme:install-start -->\n"
            "## 📦 Installation\n\n"
            "```bash\n"
            f"git clone https://github.com/{repo_slug}.git\n"
            f"cd {repo_name}\n"
            "npm ci\n"
            "npm run build\n"
            "```\n"
            "<!-- readme:install-end -->"
        )
    return (
        "<!-- readme:install-start -->\n"
        "## 📦 Installation\n\n"
        "```bash\n"
        f"git clone https://github.com/{repo_slug}.git\n"
        f"cd {repo_name}\n"
        "```\n"
        "<!-- readme:install-end -->"
    )


def _resolve_sponsors(
    cfg: dict[str, Any], readme_cfg: dict[str, Any], owner: str
) -> dict[str, Any]:
    raw_sponsors = cfg.get("sponsors")
    raw: dict[str, Any] = raw_sponsors if isinstance(raw_sponsors, dict) else {}
    is_faserf = owner.lower() == "faserf"
    default_on = is_faserf and (
        bool(readme_cfg.get("show_support", True))
        if "show_support" in readme_cfg
        else True
    )
    enabled = bool(raw.get("enabled", default_on))
    if readme_cfg.get("show_support") is False:
        enabled = False
    return {
        "enabled": enabled,
        "github": str(
            raw.get("github")
            or readme_cfg.get("sponsor_github")
            or ("FaserF" if is_faserf else "")
        ),
        "paypal": str(
            raw.get("paypal")
            or readme_cfg.get("sponsor_paypal")
            or ("FaserF" if is_faserf else "")
        ),
        "kofi": str(raw.get("kofi") or readme_cfg.get("sponsor_kofi") or ""),
        "sponsor_url": str(raw.get("url") or (SPONSOR_PAGE_URL if is_faserf else "")),
        "custom_markdown": str(raw.get("custom_markdown") or ""),
    }


def _build_support_section(sp: dict[str, Any]) -> str:
    if sp.get("custom_markdown"):
        return f"<!-- readme:support-start -->\n{sp['custom_markdown'].strip()}\n<!-- readme:support-end -->"
    badges: list[str] = []
    if sp.get("github"):
        badges.append(
            f"[![GitHub Sponsors](https://img.shields.io/badge/Sponsor%20on-GitHub-%23EA4AAA?style=for-the-badge&logo=github-sponsors&logoColor=white)](https://github.com/sponsors/{sp['github']})"
        )
    if sp.get("paypal"):
        badges.append(
            f"[![PayPal](https://img.shields.io/badge/Donate%20via-PayPal-%2300457C?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/{sp['paypal']})"
        )
    if sp.get("kofi"):
        badges.append(
            f"[![Ko-fi](https://img.shields.io/badge/Support%20on-Ko--fi-%23FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/{sp['kofi']})"
        )
    if not badges:
        return ""
    extra = (
        f"\n\nMore sponsorship options: [{sp['sponsor_url']}]({sp['sponsor_url']})"
        if sp.get("sponsor_url")
        else ""
    )
    return (
        "<!-- readme:support-start -->\n"
        "## ❤️ Support This Project\n\n"
        "> I maintain this project in my **free time** — bug hunting, new features, and testing on real hardware. "
        "Every donation helps keep open-source projects independent and 100% free.\n\n"
        '<div align="center">\n\n'
        + "&nbsp;&nbsp;\n".join(badges)
        + "\n\n</div>"
        + extra
        + "\n<!-- readme:support-end -->"
    )


def _detect_repo_slug(
    repo_root: Path, repo_name: str, readme_cfg: dict[str, Any]
) -> str:
    if readme_cfg.get("repo_slug"):
        return str(readme_cfg["repo_slug"])
    try:
        res = subprocess.run(
            ["git", "-C", str(repo_root), "remote", "get-url", "origin"],
            capture_output=True,
            text=True,
            timeout=3,
            check=False,
        )
        m = re.search(r"github\.com[:/]([^/]+/[^/.\s]+)", res.stdout or "")
        if m:
            return m.group(1).removesuffix(".git")
    except (OSError, subprocess.SubprocessError):
        pass
    explicit_owner = str(readme_cfg.get("owner") or "").strip()
    explicit_repo = str(readme_cfg.get("repo_name") or "").strip()
    if explicit_owner:
        return f"{explicit_owner}/{explicit_repo or repo_name}"
    env_repo = os.environ.get("GITHUB_REPOSITORY", "").strip()
    if env_repo and "/" in env_repo:
        # Guard against fleet-sync running inside a repo-template workflow against a different temp checkout
        env_name = env_repo.split("/", 1)[1]
        if not (
            env_name == "repo-template" and repo_name not in ("repo-template", "repo")
        ):
            return env_repo
    owner = str(os.environ.get("GITHUB_REPOSITORY_OWNER") or "FaserF")
    safe_name = (
        explicit_repo
        or ("" if repo_name == "repo" else repo_name)
        or repo_root.resolve().name
    )
    return f"{owner}/{safe_name}"


def render_readme(repo_root: Path) -> str:
    """Render standardized README.md content from repository configuration."""
    cfg = _load_hermes_config(repo_root)
    readme_cfg = cfg.get("readme", {}) if isinstance(cfg.get("readme"), dict) else {}
    ha_cfg = (
        cfg.get("ha_integration", {})
        if isinstance(cfg.get("ha_integration"), dict)
        else {}
    )

    repo_name = str(readme_cfg.get("repo_name") or repo_root.resolve().name)
    repo_slug = _detect_repo_slug(repo_root, repo_name, readme_cfg)
    owner = repo_slug.split("/", 1)[0]
    slug_repo = repo_slug.split("/", 1)[1] if "/" in repo_slug else repo_name
    if repo_name == "repo" and slug_repo != "repo":
        repo_name = slug_repo
    repo_type = str(cfg.get("type") or "generic")
    domain = str(ha_cfg.get("domain") or readme_cfg.get("domain") or "")
    title = str(readme_cfg.get("title") or slug_repo)
    tagline = str(readme_cfg.get("tagline") or "").strip()
    logo = str(readme_cfg.get("logo") or "").strip()
    raw_pages = cfg.get("pages")
    pages_cfg: dict[str, Any] = raw_pages if isinstance(raw_pages, dict) else {}
    docs_url = str(
        readme_cfg.get("docs_url") or pages_cfg.get("site_url") or ""
    ).strip()
    if not docs_url and pages_cfg.get("enabled"):
        docs_url = f"https://{owner.lower()}.github.io/{slug_repo}/"
    zip_name = str(readme_cfg.get("zip_name") or (f"{domain}.zip" if domain else ""))
    sponsors = _resolve_sponsors(cfg, readme_cfg, owner)
    show_support = bool(sponsors["enabled"])
    show_agent_commands = bool(
        readme_cfg.get("show_agent_commands", owner.lower() == "faserf")
    )
    show_quick_links = bool(readme_cfg.get("quick_links", True))
    doc_links = _detect_docs_links(repo_root, docs_url)

    header_parts: list[str] = []
    banner_md = _build_banner(repo_slug, title, tagline, repo_type, readme_cfg)
    if banner_md:
        header_parts.append(
            f"<!-- ha-marketplace:exclude-start -->\n{banner_md}\n<!-- ha-marketplace:exclude-end -->"
        )

    header_parts.append(f"# {title}")
    if logo:
        header_parts.append(
            f'<img src="{logo}" alt="{title} Logo" align="right" width="128" height="128">'
        )

    has_releases = bool(readme_cfg.get("has_releases", True))
    badges = _build_badges(
        repo_slug,
        repo_type,
        domain,
        docs_url,
        zip_name,
        repo_root=repo_root,
        has_releases=has_releases,
    )
    header_parts.append(
        "<!-- ha-marketplace:exclude-start -->\n"
        + "\n".join(badges)
        + "\n<!-- ha-marketplace:exclude-end -->"
    )

    if tagline:
        header_parts.append(tagline)
    if show_quick_links:
        header_parts.append(
            _build_quick_links(repo_slug, repo_type, docs_url, show_support, doc_links)
        )

    parts: list[str] = [
        "<!-- readme:header-start -->\n"
        + "\n\n".join(header_parts)
        + "\n<!-- readme:header-end -->"
    ]

    docs_callout = _build_docs_callout(docs_url, doc_links)
    if docs_callout:
        parts.append(docs_callout)

    custom_file = str(
        readme_cfg.get("custom_sections_file") or ".github/readme-sections.md"
    )
    custom_path = repo_root / custom_file
    if custom_path.is_file():
        custom_body = _clean_migrated_body(custom_path.read_text(encoding="utf-8-sig"))
    else:
        custom_body = _extract_custom_block(repo_root / "README.md")

    if custom_body:
        parts.append(
            f"<!-- readme:custom-start -->\n{custom_body}\n<!-- readme:custom-end -->"
        )
    else:
        parts.append(
            "<!-- readme:custom-start -->\n"
            "<!-- Add your project-specific Features, Architecture, Screenshots & FAQ here. Everything outside these markers is auto-managed by repo-template. -->\n"
            "## ✨ Features\n\n"
            f"- Built for **{repo_type}** with standardized CI, security scanning, and documentation.\n"
            "<!-- readme:custom-end -->"
        )

    install_md = _build_installation(
        repo_slug, repo_name, repo_type, domain, readme_cfg
    )
    if install_md:
        parts.append(install_md)

    if show_support:
        support_md = _build_support_section(sponsors)
        if support_md:
            parts.append(support_md)

    footer_parts: list[str] = []
    if show_agent_commands:
        footer_parts.append(
            "## 🤖 Autonomous Agent Commands\n\n"
            "Interact with `faserf-hermes-agent[bot]` in issues and pull requests:\n\n"
            "- `@faserf-hermes-agent review` — Request an on-demand automated code review.\n"
            "- `@faserf-hermes-agent resolve` — Request autonomous investigation and bugfix PR generation.\n"
            "- `@faserf-hermes-agent help` — Display supported commands and capabilities."
        )

    footer_parts.append(
        "## 🤝 Contributing\n\n"
        f"Contributions, issues, and feature requests are welcome via the [issues page](https://github.com/{repo_slug}/issues).\n\n"
        "## 📄 License\n\n"
        "Distributed under the [MIT License](LICENSE)."
    )
    parts.append(
        "<!-- readme:footer-start -->\n"
        + "\n\n".join(footer_parts)
        + "\n<!-- readme:footer-end -->"
    )

    return "\n\n".join(parts) + "\n"


def is_readme_managed(repo_root: Path) -> bool:
    """Return True unless .github/repo-config.yml explicitly sets readme.managed: false."""
    cfg = _load_hermes_config(repo_root)
    if not cfg or cfg.get("deprecated"):
        return False
    readme_cfg = cfg.get("readme")
    if isinstance(readme_cfg, dict) and "managed" in readme_cfg:
        return bool(readme_cfg["managed"])
    return True


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path("."), help="Repository root")
    parser.add_argument(
        "--check",
        action="store_true",
        help="Exit 1 if README.md differs from rendered output",
    )
    parser.add_argument(
        "--write", action="store_true", help="Write rendered output to README.md"
    )
    args = parser.parse_args(argv)

    root = args.root.resolve()
    rendered = render_readme(root)
    readme_path = root / "README.md"

    if args.check:
        if not is_readme_managed(root):
            return 0
        current = (
            readme_path.read_text(encoding="utf-8") if readme_path.is_file() else ""
        )
        if current != rendered:
            print(
                "README.md is out of sync with .github/repo-config.yml; run scripts/render_readme.py --write",
                file=sys.stderr,
            )
            return 1
        return 0

    if args.write:
        readme_path.write_text(rendered, encoding="utf-8", newline="\n")
        return 0

    print(rendered, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
