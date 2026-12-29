"""Pure markdown section builders for scripts/render_readme.py."""

from __future__ import annotations

from pathlib import Path
from typing import Any
from urllib.parse import quote

try:
    from scripts.readme_reconcile import _detect_repo_slug, reconcile_readme_config
    from scripts.readme_sections_meta import (
        BOGUS_DOCS_URL_SUBSTRINGS,
        DOC_LABEL_MAP,
        HA_OVERVIEW_URL,
        PRIORITY_DOC_KEYS,
        SPONSOR_PAGE_URL,
        TYPE_ACCENTS,
        _build_installation,
        _detect_ci_workflow,
        _detect_license_display_name,
        _detect_license_label,
        _is_private_repo,
        _is_website_demo_enabled,
        _load_website_config,
        sanitize_docs_url,
    )
except ImportError:
    from readme_reconcile import (  # type: ignore[import-not-found,no-redef]
        _detect_repo_slug,
        reconcile_readme_config,
    )
    from readme_sections_meta import (  # type: ignore[import-not-found,no-redef]
        BOGUS_DOCS_URL_SUBSTRINGS,
        DOC_LABEL_MAP,
        HA_OVERVIEW_URL,
        PRIORITY_DOC_KEYS,
        SPONSOR_PAGE_URL,
        TYPE_ACCENTS,
        _build_installation,
        _detect_ci_workflow,
        _detect_license_display_name,
        _detect_license_label,
        _is_private_repo,
        _is_website_demo_enabled,
        _load_website_config,
        sanitize_docs_url,
    )

__version__ = "12.6.5"

__all__ = [
    "BOGUS_DOCS_URL_SUBSTRINGS",
    "DOC_LABEL_MAP",
    "HA_OVERVIEW_URL",
    "PRIORITY_DOC_KEYS",
    "SPONSOR_PAGE_URL",
    "TYPE_ACCENTS",
    "_build_badges",
    "_build_banner",
    "_build_docs_callout",
    "_build_installation",
    "_build_quick_links",
    "_build_support_section",
    "_detect_ci_workflow",
    "_detect_docs_links",
    "_detect_license_display_name",
    "_detect_license_label",
    "_detect_repo_slug",
    "_is_private_repo",
    "_is_website_demo_enabled",
    "_load_website_config",
    "_resolve_sponsors",
    "reconcile_readme_config",
    "sanitize_docs_url",
]


def _build_banner(
    repo_slug: str,
    title: str,
    tagline: str,
    repo_type: str,
    readme_cfg: dict[str, Any],
    *,
    is_private: bool = False,
) -> str:
    del tagline, repo_type
    raw = readme_cfg.get("banner")
    if raw is False or is_private:
        return ""
    cfg = raw if isinstance(raw, dict) else {}
    mode = str(cfg.get("mode") or "github").strip().lower()
    if mode == "none":
        return ""
    if mode == "custom":
        url = str(cfg.get("url") or "").strip()
        return (
            f'<p align="center">\n  <img src="{url}" alt="{title} Banner" width="100%">\n</p>'
            if url
            else ""
        )
    if "/" not in repo_slug:
        return ""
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
    *,
    is_private: bool = False,
) -> list[str]:
    badges: list[str] = []
    docs_url = sanitize_docs_url(docs_url)
    if is_private:
        badges.append(
            "![Private](https://img.shields.io/badge/visibility-private-6b7280?style=flat-square)"
        )
        lic_label = _detect_license_label(repo_root)
        if lic_label:
            encoded_lic = quote(lic_label, safe="")
            badges.append(
                f"[![License](https://img.shields.io/badge/license-{encoded_lic}-blue?style=flat-square)](LICENSE)"
            )
    else:
        ci_wf = _detect_ci_workflow(repo_root)
        if ci_wf:
            badges.append(
                f"[![CI](https://img.shields.io/github/actions/workflow/status/{repo_slug}/{ci_wf}?label=CI&style=flat-square)](https://github.com/{repo_slug}/actions/workflows/{ci_wf})"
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
            f"[![License](https://img.shields.io/github/license/{repo_slug}?style=flat-square)](LICENSE)"
        )
    if repo_type == "ha-integration" and domain:
        if zip_name and not is_private and has_releases:
            badges.insert(
                1,
                f"[![Downloads](https://img.shields.io/github/downloads/{repo_slug}/latest/{zip_name}?label=Downloads&style=flat-square)](https://github.com/{repo_slug}/releases)",
            )
        if not is_private:
            badges.append(
                f"[![Home Assistant Marketplace](https://img.shields.io/badge/HA-Marketplace-blue?style=flat-square)](https://my.home-assistant.io/redirect/marketplace_repository/?repository={repo_slug}&category=integration)"
            )
        badges.append(
            f"[![Add to Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain={domain})"
        )
    if docs_url:
        label = "All_HA_Projects" if docs_url.rstrip("/") == HA_OVERVIEW_URL.rstrip("/") else "Documentation"
        badges.append(
            f"[![Documentation](https://img.shields.io/badge/docs-{label}-blue?style=flat-square)]({docs_url})"
        )
        if _is_website_demo_enabled(repo_root):
            badges.append(
                f"[![Live Demo](https://img.shields.io/badge/demo-Live_Demo-10b981?style=flat-square)]({docs_url.rstrip('/')}/demo/)"
            )
    return badges


def _detect_docs_links(repo_root: Path, docs_url: str) -> list[tuple[str, str]]:
    if docs_url and docs_url.rstrip("/") == HA_OVERVIEW_URL:
        return []
    is_repo_relative = (not docs_url) or docs_url.strip().lower() == "repo" or not docs_url.startswith(("http://", "https://"))
    found: dict[str, tuple[str, str]] = {}
    if is_repo_relative:
        docs_dir = repo_root / "docs"
        if not docs_dir.is_dir():
            return []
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
            found[stem] = (label, f"docs/{entry.name}")
        if (repo_root / "SECURITY.md").is_file() and "security" not in found:
            found["security"] = (DOC_LABEL_MAP["security"], "SECURITY.md")
        ordered = [found.pop(key) for key in PRIORITY_DOC_KEYS if key in found]
        ordered.extend(found[key] for key in sorted(found))
        return ordered
    base = docs_url.rstrip("/") + "/"
    has_website_yml = (repo_root / ".website.yml").is_file()
    doc_prefix = f"{base}docs/" if has_website_yml else base
    if _is_website_demo_enabled(repo_root) or (repo_root / "docs" / "demo").is_dir():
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
            found[stem] = (label, f"{doc_prefix}{stem}/")
    if (repo_root / "CHANGELOG.md").is_file() and "changelog" not in found:
        found["changelog"] = (DOC_LABEL_MAP["changelog"], f"{doc_prefix}changelog/")
    if (repo_root / "SECURITY.md").is_file() and "security" not in found:
        found["security"] = (DOC_LABEL_MAP["security"], f"{doc_prefix}security/")
    ordered = [found.pop(key) for key in PRIORITY_DOC_KEYS if key in found]
    ordered.extend(found[key] for key in sorted(found))
    return ordered


def _build_quick_links(
    repo_slug: str,
    repo_type: str,
    docs_url: str,
    has_support: bool,
    doc_links: list[tuple[str, str]],
    *,
    has_features: bool = True,
    has_install: bool = True,
    has_quickstart: bool = False,
) -> str:
    faq_url = next((u for lbl, u in doc_links if "FAQ" in lbl), "")
    links = [
        f"[📖 Docs]({docs_url})" if docs_url else f"[📖 Repository](https://github.com/{repo_slug})",
    ]
    if has_features:
        links.append("[✨ Features](#-features)")
    elif has_quickstart:
        links.append("[🚀 Quickstart](#-quickstart)")
    if has_install:
        links.append("[📦 Installation](#-installation)")
    links.extend(
        [
            f"[❓ FAQ]({faq_url})" if faq_url else f"[🐛 Issues](https://github.com/{repo_slug}/issues)",
            f"[🏠 All HA Projects]({HA_OVERVIEW_URL})"
            if repo_type in ("ha-integration", "ha-addon")
            else "[🛡️ Security](SECURITY.md)",
            "[🤝 Contributing](#-contributing)",
            "[❤️ Support](#-support-this-project)"
            if has_support
            else f"[💬 Discussions](https://github.com/{repo_slug}/discussions)",
            "[📄 License](#-license)",
        ]
    )
    return "## 🧭 Quick Links\n\n" + " · ".join(links)


def _build_docs_callout(docs_url: str, doc_links: list[tuple[str, str]]) -> str:
    if docs_url and docs_url.rstrip("/") == HA_OVERVIEW_URL.rstrip("/"):
        return ""
    is_repo_relative = (not docs_url) or docs_url.strip().lower() == "repo" or not docs_url.startswith(("http://", "https://"))
    if is_repo_relative:
        if not doc_links and not docs_url:
            return ""
        hub = docs_url if docs_url and docs_url.strip().lower() != "repo" else "docs/index.md"
        lines = [
            "<!-- readme:docs-start -->",
            "## 📖 Documentation",
            "",
            f"> Browse the structured documentation inside this repository at **[{hub}]({hub})** (GitHub-Pages-ready, linked directly within GitHub).",
        ]
        if doc_links:
            lines.extend(["", " · ".join(f"[{lbl}]({url})" for lbl, url in doc_links[:8])])
        lines.append("<!-- readme:docs-end -->")
        return "\n".join(lines)
    lines = [
        "<!-- readme:docs-start -->",
        "## 📖 Website, Live Demo & Documentation",
        "",
        f"> Explore the documentation at **[{docs_url}]({docs_url})** — configuration guides, usage examples, and troubleshooting.",
    ]
    if doc_links:
        lines.extend(["", " · ".join(f"[{lbl}]({url})" for lbl, url in doc_links[:8])])
    lines.append("<!-- readme:docs-end -->")
    return "\n".join(lines)


def _resolve_sponsors(cfg: dict[str, Any], readme_cfg: dict[str, Any], owner: str) -> dict[str, Any]:
    raw_sponsors = cfg.get("sponsors")
    raw: dict[str, Any] = raw_sponsors if isinstance(raw_sponsors, dict) else {}
    is_faserf = owner.lower() == "faserf"
    default_on = is_faserf and (
        bool(readme_cfg.get("show_support", True)) if "show_support" in readme_cfg else True
    )
    enabled = False if readme_cfg.get("show_support") is False else bool(raw.get("enabled", default_on))
    return {
        "enabled": enabled,
        "github": str(raw.get("github") or readme_cfg.get("sponsor_github") or ("FaserF" if is_faserf else "")),
        "paypal": str(raw.get("paypal") or readme_cfg.get("sponsor_paypal") or ("FaserF" if is_faserf else "")),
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
