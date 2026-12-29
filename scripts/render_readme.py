#!/usr/bin/env python3
"""Render standardized README.md from .github/repo-config.yml (or hermes-repo.yml) and repo-specific sections."""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path
from typing import Any

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

if __package__:
    from .readme_sections import (
        DOC_LABEL_MAP,
        HA_OVERVIEW_URL,
        PRIORITY_DOC_KEYS,
        SPONSOR_PAGE_URL,
        TYPE_ACCENTS,
        _build_badges,
        _build_banner,
        _build_docs_callout,
        _build_installation,
        _build_quick_links,
        _build_support_section,
        _detect_ci_workflow,
        _detect_docs_links,
        _detect_license_display_name,
        _detect_repo_slug,
        _is_private_repo,
        _resolve_sponsors,
        sanitize_docs_url,
    )
else:
    try:
        from readme_sections import (  # type: ignore[no-redef]
            DOC_LABEL_MAP,
            HA_OVERVIEW_URL,
            PRIORITY_DOC_KEYS,
            SPONSOR_PAGE_URL,
            TYPE_ACCENTS,
            _build_badges,
            _build_banner,
            _build_docs_callout,
            _build_installation,
            _build_quick_links,
            _build_support_section,
            _detect_ci_workflow,
            _detect_docs_links,
            _detect_license_display_name,
            _detect_repo_slug,
            _is_private_repo,
            _resolve_sponsors,
            sanitize_docs_url,
        )
    except ModuleNotFoundError:
        import os
        import urllib.request

        _dest = _HERE / "readme_sections.py"
        if not _dest.is_file():
            urllib.request.urlretrieve(
                f"https://raw.githubusercontent.com/FaserF/repo-template/{os.environ.get('TPL_REF') or 'v12'}/scripts/readme_sections.py",
                _dest,
            )
        from readme_sections import (  # type: ignore[no-redef]
            DOC_LABEL_MAP,
            HA_OVERVIEW_URL,
            PRIORITY_DOC_KEYS,
            SPONSOR_PAGE_URL,
            TYPE_ACCENTS,
            _build_badges,
            _build_banner,
            _build_docs_callout,
            _build_installation,
            _build_quick_links,
            _build_support_section,
            _detect_ci_workflow,
            _detect_docs_links,
            _detect_license_display_name,
            _detect_repo_slug,
            _is_private_repo,
            _resolve_sponsors,
            sanitize_docs_url,
        )

__version__ = "12.6.5"

__all__ = [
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
    "_detect_repo_slug",
    "_resolve_sponsors",
    "is_readme_managed",
    "main",
    "render_readme",
]


def _load_hermes_config(repo_root: Path) -> dict[str, Any]:
    try:
        from scripts.repo_config import load_repo_config
    except ImportError:
        from repo_config import load_repo_config  # type: ignore[import-not-found,no-redef]

    return load_repo_config(repo_root)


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
    lines = [
        ln
        for ln in text.splitlines()
        if not re.match(r"^\s*\[!\[[^\]]*\]\([^)]+\)\]\([^)]+\)\s*$", ln)
    ]
    text = "\n".join(lines).strip()
    for pattern in (
        r"(?mis)^##\s+(?:🧭\s*)?Quick Links\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:📖\s*)?(?:Website,\s*Live\s*Demo\s*&\s*Documentation|Documentation\s*&\s*Guides)\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:📦\s*)?Installation\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:🌐\s*)?FaserF\s+Ecosystem\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:❤️?\s*|☕\s*)?Support(?:\s+This\s+Project)?\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:🤖\s*)?Autonomous Agent Commands\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:🤝\s*)?Contributing\b.*?(?=^##\s|\Z)",
        r"(?mis)^##\s+(?:📄\s*)?License\b.*?(?=^##\s|\Z)",
    ):
        text = re.sub(pattern, "", text)
    return re.sub(r"\n{3,}", "\n\n", text).strip()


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
    docs_mode = str(readme_cfg.get("docs_mode") or "").strip().lower()
    docs_url = sanitize_docs_url(
        str(readme_cfg.get("docs_url") or pages_cfg.get("site_url") or "")
    )
    if docs_mode == "repo" or (
        not docs_url
        and not pages_cfg.get("enabled")
        and (repo_root / "docs" / "index.md").is_file()
    ):
        docs_url = "docs/index.md"
    elif not docs_url and pages_cfg.get("enabled"):
        docs_url = f"https://{owner.lower()}.github.io/{slug_repo}/"
    is_private = _is_private_repo(cfg, readme_cfg)
    zip_name = str(readme_cfg.get("zip_name") or (f"{domain}.zip" if domain else ""))
    sponsors = _resolve_sponsors(cfg, readme_cfg, owner)
    show_support = bool(sponsors["enabled"])
    show_agent_commands = bool(readme_cfg.get("show_agent_commands", False))
    show_quick_links = bool(readme_cfg.get("quick_links", True))
    doc_links = _detect_docs_links(repo_root, docs_url)

    readme_mode = str(readme_cfg.get("mode") or "custom").strip().lower()
    body_section = ""
    if readme_mode == "auto":
        from readme_auto_body import build_auto_body

        body_section = build_auto_body(
            repo_root,
            cfg,
            repo_slug=repo_slug,
            repo_name=repo_name,
            repo_type=repo_type,
            tagline=tagline,
        )
    else:
        custom_file = str(
            readme_cfg.get("custom_sections_file") or ".github/readme-sections.md"
        )
        custom_path = repo_root / custom_file
        custom_body = (
            _clean_migrated_body(custom_path.read_text(encoding="utf-8-sig"))
            if custom_path.is_file()
            else _extract_custom_block(repo_root / "README.md")
        )
        if custom_body:
            body_section = (
                f"<!-- readme:custom-start -->\n{custom_body}\n<!-- readme:custom-end -->"
            )
        else:
            body_section = (
                "<!-- readme:custom-start -->\n"
                "<!-- Add your project-specific Features, Architecture, Screenshots & FAQ here. Everything outside these markers is auto-managed by repo-template. -->\n"
                f"## ✨ Features\n\n- Built for **{repo_type}** with standardized CI, security scanning, and documentation.\n<!-- readme:custom-end -->"
            )

    install_md = _build_installation(
        repo_slug, repo_name, repo_type, domain, readme_cfg
    )
    has_features = bool(re.search(r"(?m)^##\s+(?:\S+\s+)?Features\b", body_section))
    has_quickstart = bool(re.search(r"(?m)^##\s+(?:\S+\s+)?Quickstart\b", body_section))
    has_install = bool(install_md) or bool(
        re.search(r"(?m)^##\s+(?:\S+\s+)?Installation\b", body_section)
    )

    header_parts: list[str] = []
    banner_md = _build_banner(
        repo_slug,
        title,
        tagline,
        repo_type,
        readme_cfg,
        is_private=is_private,
    )
    if banner_md:
        header_parts.append(
            f"<!-- ha-marketplace:exclude-start -->\n{banner_md}\n<!-- ha-marketplace:exclude-end -->"
        )
    header_parts.append(f"# {title}")
    if logo:
        header_parts.append(
            f'<img src="{logo}" alt="{title} Logo" align="right" width="128" height="128">'
        )
    badges = _build_badges(
        repo_slug,
        repo_type,
        domain,
        docs_url,
        zip_name,
        repo_root=repo_root,
        has_releases=bool(readme_cfg.get("has_releases", True)),
        is_private=is_private,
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
            _build_quick_links(
                repo_slug,
                repo_type,
                docs_url,
                show_support,
                doc_links,
                has_features=has_features,
                has_install=has_install,
                has_quickstart=has_quickstart,
            )
        )

    parts: list[str] = [
        "<!-- readme:header-start -->\n"
        + "\n\n".join(header_parts)
        + "\n<!-- readme:header-end -->"
    ]
    docs_callout = _build_docs_callout(docs_url, doc_links)
    if docs_callout:
        parts.append(docs_callout)
    parts.append(body_section)
    if install_md:
        parts.append(install_md)
    try:
        from scripts.readme_ecosystem import build_ecosystem_section
    except ImportError:
        try:
            from readme_ecosystem import build_ecosystem_section  # type: ignore[import-not-found,no-redef]
        except ImportError:
            build_ecosystem_section = None  # type: ignore[assignment]
    if build_ecosystem_section is not None:
        ecosystem_md = build_ecosystem_section(
            repo_slug,
            repo_name,
            repo_type,
            is_private=is_private,
            repo_root=repo_root,
        )
        if ecosystem_md:
            parts.append(ecosystem_md)
    if show_support and (support_md := _build_support_section(sponsors)):
        parts.append(support_md)

    footer_parts: list[str] = []
    if show_agent_commands:
        footer_parts.append(
            "## 🤖 Autonomous Agent Commands\n\nInteract with `faserf-hermes-agent[bot]` in issues and pull requests:\n\n"
            "- `@faserf-hermes-agent review` — Request an on-demand automated code review.\n"
            "- `@faserf-hermes-agent resolve` — Request autonomous investigation and bugfix PR generation.\n"
            "- `@faserf-hermes-agent help` — Display supported commands and capabilities."
        )
    license_name = _detect_license_display_name(repo_root)
    footer_parts.append(
        f"## 🤝 Contributing\n\nContributions, issues, and feature requests are welcome via the [issues page](https://github.com/{repo_slug}/issues).\n\n"
        f"## 📄 License\n\nDistributed under the [{license_name}](LICENSE)."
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
