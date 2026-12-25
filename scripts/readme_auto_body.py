"""Auto-generated standardized README body builder from repo introspection."""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from readme_introspect import introspect_repo

_BARE_URL_RE = re.compile(r"(?<![`(\[<])(https?://[^\s|`>)\]]+)")
_BARE_EMAIL_RE = re.compile(
    r"(?<![`\w.+\-])([A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})(?![`\w])"
)


_UNESCAPED_PIPE_RE = re.compile(r"(?<!\\)\|")


def _escape_md_cell(text: str) -> str:
    """Escape literal unescaped pipes and flatten newlines inside Markdown table cells."""
    return _UNESCAPED_PIPE_RE.sub(r"\|", str(text).replace("\n", " "))


def _sanitize_md_text(text: str) -> str:
    """Wrap bare HTTP(S) URLs and email addresses in backticks to satisfy MD034."""
    text = _BARE_URL_RE.sub(lambda m: f"`{m.group(1)}`", text)
    return _BARE_EMAIL_RE.sub(lambda m: f"`{m.group(1)}`", text)


__version__ = "11.1.0"


def build_auto_body(
    repo_root: Path,
    cfg: dict[str, Any],
    *,
    repo_slug: str,
    repo_name: str,
    repo_type: str,
    tagline: str,
) -> str:
    """Render standardized Wave 3 README sections directly from code and config schemas."""
    info = introspect_repo(repo_root, cfg)
    readme_cfg = cfg.get("readme") if isinstance(cfg.get("readme"), dict) else {}
    ha = info["ha"]
    addon = info["addon"]

    sections: list[str] = ["<!-- readme:auto-start -->"]

    # 1. Architecture Overview
    arch_override = str(readme_cfg.get("architecture") or "").strip()
    if arch_override:
        arch_text = arch_override
    else:
        ver_note = f" (`v{info['version']}`)" if info["version"] else ""
        summary = tagline or f"Standardized FaserF `{repo_type}` repository."
        arch_lines = [
            f"{summary}{ver_note}",
            "",
            f"- **Type:** `{repo_type}`",
            f"- **Repository:** `https://github.com/{repo_slug}`",
        ]
        if ha.get("domain"):
            arch_lines.append(
                f"- **HA Domain:** `{ha['domain']}` (`{ha['iot_class']}`)"
            )
        if addon.get("slug"):
            arch_lines.append(
                f"- **Add-on Slug:** `{addon['slug']}` (Ingress: `{addon['ingress']}`)"
            )
        if info["api_routes"]:
            arch_lines.append(
                f"- **Detected API Endpoints:** {len(info['api_routes'])} route(s)"
            )
        if info["cli_flags"]:
            arch_lines.append(
                f"- **Detected CLI Flags:** {len(info['cli_flags'])} option(s)"
            )
        arch_text = "\n".join(arch_lines)
    sections.append(f"## 🏗️ Architecture Overview\n\n{arch_text}")

    # 2. Prerequisites
    prereq_lines = [f"- {item}" for item in info["prerequisites"]]
    sections.append("## 📋 Prerequisites\n\n" + "\n".join(prereq_lines))

    # 3. Quickstart
    qs_override = str(readme_cfg.get("quickstart") or "").strip()
    if qs_override:
        qs_text = qs_override
    elif repo_type == "ha-integration" and ha.get("domain"):
        qs_text = (
            "1. Install via **Home Assistant Marketplace (fka HACS)** or copy "
            f"`custom_components/{ha['domain']}` into your HA `/config/custom_components/`.\n"
            "2. Restart Home Assistant.\n"
            f"3. Go to **Settings → Devices & Services → Add Integration** and select **{ha['name']}**."
        )
    elif repo_type == "ha-addon":
        qs_text = (
            f"1. Add `https://github.com/{repo_slug}` to **Settings → Apps → App Store → Repositories**.\n"
            "2. Install and start the add-on, then open the Web UI via Ingress or configured port."
        )
    else:
        qs_text = (
            "```bash\n"
            f"git clone https://github.com/{repo_slug}.git\n"
            f"cd {repo_name}\n"
            "```"
        )
    sections.append(f"## 🚀 Quickstart\n\n{qs_text}")

    # 4. Configuration Table
    rows: list[dict[str, str]] = []
    if ha.get("config_rows"):
        rows.extend(ha["config_rows"])
    if addon.get("config_rows"):
        rows.extend(addon["config_rows"])
    if rows:
        table = [
            "| Key | Scope | Type | Description |",
            "| :--- | :--- | :--- | :--- |",
        ]
        for row in rows:
            key = _escape_md_cell(row["key"])
            scope = _escape_md_cell(row["scope"])
            typ = _escape_md_cell(row["type"])
            desc = _escape_md_cell(_sanitize_md_text(row["description"]))
            table.append(f"| `{key}` | `{scope}` | `{typ}` | {desc} |")
        cfg_text = "\n".join(table)
    elif info["cli_flags"]:
        table = [
            "| Flag | Scope | Type | Description |",
            "| :--- | :--- | :--- | :--- |",
        ]
        for flag in info["cli_flags"]:
            table.append(
                f"| `{_escape_md_cell(flag)}` | `cli` | `option` | Detected CLI option |"
            )
        cfg_text = "\n".join(table)
    else:
        cfg_text = (
            "No extra runtime configuration keys detected — uses repository defaults."
        )
    sections.append(f"## ⚙️ Configuration\n\n{cfg_text}")

    # 5. Services / API Endpoints (when detected)
    if ha.get("services") or info["api_routes"]:
        extra_lines: list[str] = []
        if ha.get("services"):
            extra_lines.append(
                "**Home Assistant Services:** "
                + ", ".join(f"`{ha['domain']}.{s}`" for s in ha["services"])
            )
        if info["api_routes"]:
            extra_lines.append(
                "**HTTP Routes:** "
                + ", ".join(f"`{r}`" for r in info["api_routes"][:15])
            )
        sections.append("## 🔌 Services & Endpoints\n\n" + "\n\n".join(extra_lines))

    # 6. Automatic FaserF Ecosystem Connectors
    conn_lines = [
        "| Connector | Protocol | Integration |",
        "| :--- | :--- | :--- |",
    ]
    if info["connectors"]:
        for conn in info["connectors"]:
            cname = _escape_md_cell(conn["name"])
            cproto = _escape_md_cell(conn["protocol"])
            cdesc = _escape_md_cell(_sanitize_md_text(conn["description"]))
            conn_lines.append(f"| **{cname}** | `{cproto}` | {cdesc} |")
    else:
        conn_lines.append(
            "| **FaserF Repo Template** | `github-actions` | Standardized CI, releases, security scanning & parity checks |"
        )
    sections.append(
        "## 🔗 Automatic FaserF Ecosystem Connectors\n\n" + "\n".join(conn_lines)
    )

    # 7. Troubleshooting
    ts_override = readme_cfg.get("troubleshooting")
    ts_lines: list[str] = []
    if isinstance(ts_override, list) and ts_override:
        ts_lines.extend(f"- {item}" for item in ts_override)
    elif ha.get("errors"):
        ts_lines.extend(f"- {_sanitize_md_text(err)}" for err in ha["errors"])
    else:
        ts_lines.extend(
            [
                "- Check application / Home Assistant logs with `debug` logging enabled.",
                "- Verify `/api/health` returns `200 OK` (for services/add-ons with a web backend).",
                f"- Open an issue at `https://github.com/{repo_slug}/issues` with redacted diagnostics.",
            ]
        )
    sections.append("## 🛠️ Troubleshooting\n\n" + "\n".join(ts_lines))
    sections.append("<!-- readme:auto-end -->")
    return "\n\n".join(sections)


__all__ = ["build_auto_body"]
