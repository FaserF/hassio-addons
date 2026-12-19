#!/usr/bin/env python3
"""Render standardized README.md from .github/hermes-repo.yml and repo-specific sections."""

from __future__ import annotations

import argparse
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

import yaml

__version__ = "1.5.0"


def _load_hermes_config(repo_root: Path) -> dict[str, Any]:
    for name in ("repo-config.yml", "hermes-repo.yml"):
        cfg_path = repo_root / ".github" / name
        if cfg_path.is_file():
            data = yaml.safe_load(cfg_path.read_text(encoding="utf-8"))
            return data if isinstance(data, dict) else {}
    return {}


def _extract_custom_block(readme_path: Path) -> str:
    if not readme_path.is_file():
        return ""
    text = readme_path.read_text(encoding="utf-8")
    m = re.search(
        r"<!--\s*readme:custom-start\s*-->\s*\n(.*?)\n<!--\s*readme:custom-end\s*-->",
        text,
        re.DOTALL,
    )
    if m:
        return m.group(1).strip()
    # Safe migration: preserve existing README body (strip leading title/badges) when markers are absent
    body = re.sub(r"^\s*<p[^>]*>.*?</p>\s*", "", text, flags=re.DOTALL)
    body = re.sub(r"^#\s+[^\n]+\n+", "", body)
    lines = [
        ln for ln in body.splitlines()
        if not ln.strip().startswith("[![")
    ]
    return "\n".join(lines).strip()


def _detect_ci_workflow(repo_root: Path | None) -> str | None:
    if repo_root is None:
        return "ci.yml"
    wf_dir = repo_root / ".github" / "workflows"
    if not wf_dir.is_dir():
        return None
    for cand in ("ci.yml", "ci.yaml", "test.yml", "tests.yml", "build.yml", "linter.yml"):
        if (wf_dir / cand).is_file():
            return cand
    return None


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
        badges.append(
            f"[![Documentation](https://img.shields.io/badge/docs-Astro_Starlight-blue.svg?style=flat-square)]({docs_url})"
        )
    return badges


def _build_quick_links(repo_slug: str, docs_url: str, has_support: bool) -> str:
    links = [
        f"[📖 Docs]({docs_url})" if docs_url else f"[📖 Repository](https://github.com/{repo_slug})",
        "[✨ Features](#-features)",
        "[📦 Installation](#-installation)",
        "[🐛 Issues](https://github.com/" + repo_slug + "/issues)",
        "[🛡️ Security](SECURITY.md)",
        "[🤝 Contributing](#-contributing)",
        "[❤️ Support](#-support-this-project)" if has_support else "[💬 Discussions](https://github.com/" + repo_slug + "/discussions)",
        "[📄 License](#-license)",
    ]
    row1 = " | ".join(links[:4])
    row2 = " | ".join(links[4:])
    return (
        "## 🧭 Quick Links\n\n"
        "| | | | |\n"
        "| :--- | :--- | :--- | :--- |\n"
        f"| {row1} |\n"
        f"| {row2} |"
    )


def _build_installation(
    repo_slug: str, repo_name: str, repo_type: str, domain: str
) -> str:
    if repo_type == "ha-integration":
        return (
            "<!-- readme:install-start -->\n"
            "<!-- ha-marketplace:exclude-start -->\n"
            "## 📦 Installation\n\n"
            "### Home Assistant Marketplace (fka HACS) (Recommended)\n\n"
            "1. Open **Home Assistant Marketplace** (or **HACS**) in Home Assistant.\n"
            f"2. Search for **{repo_name}** (or add `https://github.com/{repo_slug}` as a custom repository).\n"
            "3. Download the integration and restart Home Assistant.\n"
            f"4. Add the integration via **Settings → Devices & Services → Add Integration** (`{domain or repo_name}`).\n\n"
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


def _resolve_sponsors(cfg: dict[str, Any], readme_cfg: dict[str, Any], owner: str) -> dict[str, Any]:
    raw = cfg.get("sponsors") if isinstance(cfg.get("sponsors"), dict) else {}
    is_faserf = owner.lower() == "faserf"
    default_on = is_faserf and (
        bool(readme_cfg.get("show_support", True)) if "show_support" in readme_cfg else True
    )
    enabled = bool(raw.get("enabled", default_on))
    if readme_cfg.get("show_support") is False:
        enabled = False
    return {
        "enabled": enabled,
        "github": str(raw.get("github") or readme_cfg.get("sponsor_github") or ("FaserF" if is_faserf else "")),
        "paypal": str(raw.get("paypal") or readme_cfg.get("sponsor_paypal") or ("FaserF" if is_faserf else "")),
        "kofi": str(raw.get("kofi") or readme_cfg.get("sponsor_kofi") or ""),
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
    return (
        "<!-- readme:support-start -->\n"
        "## ❤️ Support This Project\n\n"
        "> I maintain this project in my **free time** — bug hunting, new features, and testing on real hardware. "
        "Every donation helps keep open-source projects independent and 100% free.\n\n"
        "<div align=\"center\">\n\n"
        + "&nbsp;&nbsp;\n".join(badges)
        + "\n\n</div>\n<!-- readme:support-end -->"
    )


def _detect_repo_slug(repo_root: Path, repo_name: str, readme_cfg: dict[str, Any]) -> str:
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
        return env_repo
    owner = str(os.environ.get("GITHUB_REPOSITORY_OWNER") or "FaserF")
    return f"{owner}/{explicit_repo or repo_name}"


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
    repo_type = str(cfg.get("type") or "generic")
    domain = str(ha_cfg.get("domain") or readme_cfg.get("domain") or "")
    title = str(readme_cfg.get("title") or slug_repo)
    tagline = str(readme_cfg.get("tagline") or "").strip()
    logo = str(readme_cfg.get("logo") or "").strip()
    pages_cfg = cfg.get("pages") if isinstance(cfg.get("pages"), dict) else {}
    docs_url = str(readme_cfg.get("docs_url") or pages_cfg.get("site_url") or "").strip()
    if not docs_url and pages_cfg.get("enabled"):
        docs_url = f"https://{owner.lower()}.github.io/{slug_repo}/"
    zip_name = str(readme_cfg.get("zip_name") or (f"{domain}.zip" if domain else ""))
    sponsors = _resolve_sponsors(cfg, readme_cfg, owner)
    show_support = bool(sponsors["enabled"])
    show_agent_commands = bool(readme_cfg.get("show_agent_commands", owner.lower() == "faserf"))
    show_quick_links = bool(readme_cfg.get("quick_links", True))

    header_parts: list[str] = [f"# {title}"]
    if logo:
        header_parts.append(
            f'<img src="{logo}" alt="{title} Logo" align="right" width="128" height="128">'
        )

    has_releases = bool(readme_cfg.get("has_releases", True))
    badges = _build_badges(repo_slug, repo_type, domain, docs_url, zip_name, repo_root=repo_root, has_releases=has_releases)
    header_parts.append(
        "<!-- ha-marketplace:exclude-start -->\n"
        + "\n".join(badges)
        + "\n<!-- ha-marketplace:exclude-end -->"
    )

    if tagline:
        header_parts.append(tagline)
    if show_quick_links:
        header_parts.append(_build_quick_links(repo_slug, docs_url, show_support))

    parts: list[str] = [
        "<!-- readme:header-start -->\n"
        + "\n\n".join(header_parts)
        + "\n<!-- readme:header-end -->"
    ]

    custom_file = str(
        readme_cfg.get("custom_sections_file") or ".github/readme-sections.md"
    )
    custom_path = repo_root / custom_file
    custom_body = ""
    if custom_path.is_file():
        custom_body = custom_path.read_text(encoding="utf-8").strip()
    else:
        custom_body = _extract_custom_block(repo_root / "README.md")

    if custom_body:
        parts.append(
            "<!-- readme:custom-start -->\n"
            + custom_body
            + "\n<!-- readme:custom-end -->"
        )
    else:
        parts.append(
            "<!-- readme:custom-start -->\n"
            "<!-- Add your project-specific Features, Architecture, Screenshots & FAQ here. Everything outside these markers is auto-managed by repo-template. -->\n"
            "## ✨ Features\n\n"
            f"- Built for **{repo_type}** with standardized CI, security scanning, and documentation.\n"
            "<!-- readme:custom-end -->"
        )

    parts.append(_build_installation(repo_slug, repo_name, repo_type, domain))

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
    """Return True unless .github/hermes-repo.yml explicitly sets readme.managed: false."""
    if repo_root.name == "repo-template":
        return False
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
                "README.md is out of sync with .github/hermes-repo.yml; run scripts/render_readme.py --write",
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
