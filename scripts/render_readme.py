#!/usr/bin/env python3
"""Render standardized README.md from .github/repo-config.yml (or hermes-repo.yml) and repo-specific sections."""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path
from typing import Any

import yaml

__version__ = "2.0.0"

if __package__ == "scripts":
    from scripts.render_readme_sections import (
        DOC_LABEL_MAP,
        HA_OVERVIEW_URL,
        PRIORITY_DOC_KEYS,
        SPONSOR_PAGE_URL,
        TYPE_ACCENTS,
        _build_badges,
        _build_banner,
        _build_docs_callout,
        _build_quick_links,
        _build_support_section,
        _detect_ci_workflow,
        _detect_docs_links,
        _detect_repo_slug,
        _resolve_sponsors,
    )
else:
    from render_readme_sections import (  # type: ignore[import-not-found,no-redef]  # noqa: F401
        DOC_LABEL_MAP,
        HA_OVERVIEW_URL,
        PRIORITY_DOC_KEYS,
        SPONSOR_PAGE_URL,
        TYPE_ACCENTS,
        _build_badges,
        _build_banner,
        _build_docs_callout,
        _build_quick_links,
        _build_support_section,
        _detect_ci_workflow,
        _detect_docs_links,
        _detect_repo_slug,
        _resolve_sponsors,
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
    body = re.sub(r"^\s*<div[^>]*>.*?</div>\s*", "", body, flags=re.DOTALL | re.IGNORECASE)
    body = re.sub(r"^\s*<img[^>]*>\s*", "", body, flags=re.IGNORECASE)
    body = re.sub(r"^\s*<h1[^>]*>.*?</h1>\s*", "", body, flags=re.DOTALL | re.IGNORECASE)
    body = re.sub(r"^#\s+[^\n]+\n+", "", body)
    return _clean_migrated_body(body)


def _clean_migrated_body(body: str) -> str:
    """Remove BOMs, duplicate leading banners/titles/badges, and trailing managed boilerplate."""
    text = _strip_bom(body).replace("\r\n", "\n").strip()
    # Remove duplicate leading standalone logo/banner/H1 left behind by older migrations
    for _ in range(4):
        prev = text
        text = re.sub(r"^\s*<!--\s*ha-marketplace:exclude-(?:start|end)\s*-->\s*\n?", "", text)
        text = re.sub(
            r"^\s*<p[^>]*>\s*(?:<a[^>]*>\s*)?<img[^>]*>(?:\s*</a>)?\s*</p>\s*",
            "",
            text,
            flags=re.DOTALL | re.IGNORECASE,
        )
        text = re.sub(r"^\s*<img[^>]*>\s*", "", text, flags=re.IGNORECASE)
        text = re.sub(r"^\s*<h1[^>]*>.*?</h1>\s*", "", text, flags=re.DOTALL | re.IGNORECASE)
        text = re.sub(r"^\s*#\s+[^\n]+\n+", "", text)
        if text == prev:
            break
    # Strip standalone badge lines
    lines = [ln for ln in text.splitlines() if not re.match(r"^\s*\[!\[[^\]]*\]\([^)]+\)\]\([^)]+\)\s*$", ln)]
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


def render_readme(repo_root: Path) -> str:
    """Render standardized README.md content from repository configuration."""
    cfg = _load_hermes_config(repo_root)
    readme_cfg = cfg.get("readme", {}) if isinstance(cfg.get("readme"), dict) else {}
    ha_cfg = cfg.get("ha_integration", {}) if isinstance(cfg.get("ha_integration"), dict) else {}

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
    docs_url = str(readme_cfg.get("docs_url") or pages_cfg.get("site_url") or "").strip()
    if not docs_url and pages_cfg.get("enabled"):
        docs_url = f"https://{owner.lower()}.github.io/{slug_repo}/"
    zip_name = str(readme_cfg.get("zip_name") or (f"{domain}.zip" if domain else ""))
    sponsors = _resolve_sponsors(cfg, readme_cfg, owner)
    show_support = bool(sponsors["enabled"])
    show_agent_commands = bool(readme_cfg.get("show_agent_commands", owner.lower() == "faserf"))
    show_quick_links = bool(readme_cfg.get("quick_links", True))
    doc_links = _detect_docs_links(repo_root, docs_url)

    header_parts: list[str] = []
    banner_md = _build_banner(repo_slug, title, tagline, repo_type, readme_cfg)
    if banner_md:
        header_parts.append(f"<!-- ha-marketplace:exclude-start -->\n{banner_md}\n<!-- ha-marketplace:exclude-end -->")

    header_parts.append(f"# {title}")
    if logo:
        header_parts.append(f'<img src="{logo}" alt="{title} Logo" align="right" width="128" height="128">')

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
        "<!-- ha-marketplace:exclude-start -->\n" + "\n".join(badges) + "\n<!-- ha-marketplace:exclude-end -->"
    )

    if tagline:
        header_parts.append(tagline)
    if show_quick_links:
        header_parts.append(_build_quick_links(repo_slug, repo_type, docs_url, show_support, doc_links))

    parts: list[str] = ["<!-- readme:header-start -->\n" + "\n\n".join(header_parts) + "\n<!-- readme:header-end -->"]

    docs_callout = _build_docs_callout(docs_url, doc_links)
    if docs_callout:
        parts.append(docs_callout)

    custom_file = str(readme_cfg.get("custom_sections_file") or ".github/readme-sections.md")
    custom_path = repo_root / custom_file
    if custom_path.is_file():
        custom_body = _clean_migrated_body(custom_path.read_text(encoding="utf-8-sig"))
    else:
        custom_body = _extract_custom_block(repo_root / "README.md")

    if custom_body:
        parts.append(f"<!-- readme:custom-start -->\n{custom_body}\n<!-- readme:custom-end -->")
    else:
        parts.append(
            "<!-- readme:custom-start -->\n"
            "<!-- Add your project-specific Features, Architecture, Screenshots & FAQ here. Everything outside these markers is auto-managed by repo-template. -->\n"
            "## ✨ Features\n\n"
            f"- Built for **{repo_type}** with standardized CI, security scanning, and documentation.\n"
            "<!-- readme:custom-end -->"
        )

    install_md = _build_installation(repo_slug, repo_name, repo_type, domain, readme_cfg)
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
    parts.append("<!-- readme:footer-start -->\n" + "\n\n".join(footer_parts) + "\n<!-- readme:footer-end -->")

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
    parser.add_argument("--write", action="store_true", help="Write rendered output to README.md")
    args = parser.parse_args(argv)

    root = args.root.resolve()
    rendered = render_readme(root)
    readme_path = root / "README.md"

    if args.check:
        if not is_readme_managed(root):
            return 0
        current = readme_path.read_text(encoding="utf-8") if readme_path.is_file() else ""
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
