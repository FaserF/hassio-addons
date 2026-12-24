"""Pure markdown section builders for scripts/render_readme.py."""

from __future__ import annotations

import os
import re
import subprocess
from pathlib import Path
from typing import Any
from urllib.parse import quote

__version__ = "8.10.0"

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
    repo_slug: str, title: str, tagline: str, repo_type: str, readme_cfg: dict[str, Any]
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
        return (
            f'<p align="center">\n  <img src="{url}" alt="{title} Banner" width="100%">\n</p>'
            if url
            else ""
        )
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
    if not docs_url or docs_url.rstrip("/") == HA_OVERVIEW_URL:
        return []
    base = docs_url.rstrip("/") + "/"
    found: dict[str, tuple[str, str]] = {}
    if (repo_root / ".website.yml").is_file() or (repo_root / "docs" / "demo").is_dir():
        found["demo"] = ("🚀 Live Demo", f"{base}demo/")
    docs_dir = repo_root / "docs"
    if docs_dir.is_dir():
        for entry in sorted(docs_dir.iterdir()):
            if not entry.is_file() or entry.suffix.lower() not in (".md", ".mdx"):
                continue
            stem = entry.stem.lower()
            if stem == "index":
                continue
            label = (
                DOC_LABEL_MAP.get(stem)
                or f"📄 {entry.stem.replace('-', ' ').replace('_', ' ').title()}"
            )
            found[stem] = (label, f"{base}{stem}/")
    if (repo_root / "CHANGELOG.md").is_file() and "changelog" not in found:
        found["changelog"] = (DOC_LABEL_MAP["changelog"], f"{base}changelog/")
    if (repo_root / "SECURITY.md").is_file() and "security" not in found:
        found["security"] = (DOC_LABEL_MAP["security"], f"{base}security/")
    ordered = [found.pop(key) for key in PRIORITY_DOC_KEYS if key in found]
    ordered.extend(found[key] for key in sorted(found))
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
        f"[🏠 All HA Projects]({HA_OVERVIEW_URL})"
        if repo_type in ("ha-integration", "ha-addon")
        else "[🛡️ Security](SECURITY.md)",
        "[🤝 Contributing](#-contributing)",
        "[❤️ Support](#-support-this-project)"
        if has_support
        else f"[💬 Discussions](https://github.com/{repo_slug}/discussions)",
        "[📄 License](#-license)",
    ]
    return (
        "## 🧭 Quick Links\n\n"
        "| | | | |\n"
        "| :--- | :--- | :--- | :--- |\n"
        f"| {' | '.join(links[:4])} |\n"
        f"| {' | '.join(links[4:])} |"
    )


def _build_docs_callout(docs_url: str, doc_links: list[tuple[str, str]]) -> str:
    if not docs_url or docs_url.rstrip("/") == HA_OVERVIEW_URL:
        return ""
    lines = [
        "<!-- readme:docs-start -->",
        "## 📖 Website, Live Demo & Documentation",
        "",
        f"> Explore the website & interactive documentation at **[{docs_url}]({docs_url})** — featuring full-text search, dark/light mode, configuration guides, and FAQ.",
    ]
    if doc_links:
        lines.extend(["", " · ".join(f"[{lbl}]({url})" for lbl, url in doc_links[:8])])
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
    enabled = (
        False
        if readme_cfg.get("show_support") is False
        else bool(raw.get("enabled", default_on))
    )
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
        "<!-- readme:support-start -->\n## ❤️ Support This Project\n\n"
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
