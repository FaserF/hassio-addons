#!/usr/bin/env python3
"""Synchronize companion add-on <-> HA integration links from docs/companion_pairs.yml."""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path
from typing import Any

import yaml

REPO_ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = REPO_ROOT / "docs" / "companion_pairs.yml"
MATRIX_PATH = REPO_ROOT / "docs" / "companion-matrix.md"
INDEX_PATH = REPO_ROOT / "docs" / "index.md"

COMPANION_START = "<!-- companion:start -->"
COMPANION_END = "<!-- companion:end -->"
MATRIX_LINK_START = "<!-- companion-matrix:start -->"
MATRIX_LINK_END = "<!-- companion-matrix:end -->"
MAX_LINES = 500

COMPANION_RE = re.compile(rf"{re.escape(COMPANION_START)}.*?{re.escape(COMPANION_END)}", re.DOTALL)
MATRIX_LINK_RE = re.compile(rf"{re.escape(MATRIX_LINK_START)}.*?{re.escape(MATRIX_LINK_END)}", re.DOTALL)


def load_pairs(path: Path) -> list[dict[str, Any]]:
    data = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    pairs = data.get("pairs")
    if not isinstance(pairs, list):
        raise ValueError(f"{path}: expected top-level 'pairs' list")
    return [dict(item) for item in pairs if isinstance(item, dict)]


def _rel_label(pair: dict[str, Any]) -> str:
    rel = str(pair.get("relationship") or "companion").strip().lower()
    if rel == "migration":
        return "Migration target"
    if rel == "dev_tool":
        return "CI / Dev tooling"
    return "Auto-installed companion" if pair.get("auto_install") else "Companion integration"


def render_companion_block(pair: dict[str, Any]) -> str:
    repo = str(pair["integration_repo"])
    docs_url = str(pair["integration_docs"])
    domain = str(pair.get("domain") or "").strip()
    issues_url = f"https://github.com/{repo}/issues"
    repo_url = f"https://github.com/{repo}"
    domain_note = f" (domain `{domain}`)" if domain else ""
    auto_note = " · Auto-installed on startup." if pair.get("auto_install") else ""
    label = _rel_label(pair)
    return "\n".join(
        [
            COMPANION_START,
            f"> **Paired Integration ({label}):** [`{repo}`]({docs_url}){domain_note} — "
            f"[Docs]({docs_url}) · [Issues]({issues_url}) · [Repository]({repo_url}) <!-- eco:keep -->{auto_note}",
            COMPANION_END,
        ]
    )


def _format_table_row(pair: dict[str, Any]) -> str:
    slug = str(pair["slug"])
    name = str(pair["name"])
    repo = str(pair["integration_repo"])
    docs_url = str(pair["integration_docs"])
    domain = f"`{pair['domain']}`" if pair.get("domain") else "—"
    auto_txt = "Yes" if pair.get("auto_install") else "No"
    desc = str(pair.get("description") or "").strip()
    addon_links = (
        f"[Docs](addons/{slug}.md) · "
        f"[Store](https://faserf.github.io/hassio-addons/store/{slug}/) · "
        f"[Configure](/hassio-addons/demo/?addon={slug})"
    )
    int_link = f"[`{repo}`]({docs_url}) ([Issues](https://github.com/{repo}/issues))"
    return f"| **{name}** (`{slug}`) | {int_link} | {domain} | {auto_txt} | {addon_links} | {desc} |"


def render_matrix(pairs: list[dict[str, Any]]) -> str:
    active = [p for p in pairs if str(p.get("status", "active")) == "active"]
    deprecated = [p for p in pairs if str(p.get("status")) == "deprecated"]
    dev = [p for p in pairs if str(p.get("status")) == "dev"]

    header = [
        "| Home Assistant App (Add-on) | Paired Integration | Domain | Auto-Install | Add-on Links | Notes |",
        "| :--- | :--- | :--- | :--- | :--- | :--- |",
    ]
    lines = [
        "---",
        "title: 'Paired Integrations & Add-ons'",
        "description: 'Bidirectional matrix linking Home Assistant Apps (Add-ons) with their companion HACS integrations and CI tooling.'",
        "---",
        "",
        "# Paired Integrations & Add-ons",
        "",
        "Generated from [`docs/companion_pairs.yml`](https://github.com/FaserF/hassio-addons/blob/master/docs/companion_pairs.yml) by `.scripts/sync_companion_pairs.py`. "
        "Each paired add-on's `DOCS.md`, `README.md`, and `docs/addons/<slug>.md` page carries a synchronized companion callout block.",
        "",
        "## Active Pairs",
        "",
        *header,
        *[_format_table_row(p) for p in active],
        "",
        "## Migration / Deprecated Pairs",
        "",
        *header,
        *[_format_table_row(p) for p in deprecated],
        "",
        "## Dev Tooling",
        "",
        *header,
        *[_format_table_row(p) for p in dev],
        "",
        "## Maintenance",
        "",
        "```bash",
        "python3 .scripts/sync_companion_pairs.py --apply   # Update matrix, index & callout blocks",
        "python3 .scripts/sync_companion_pairs.py --check   # Verify zero drift in CI",
        "```",
        "",
    ]
    return "\n".join(lines)


def _strip_frontmatter_end(lines: list[str]) -> int:
    if not lines or lines[0].strip() != "---":
        return 0
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            return idx + 1
    return 0


def upsert_companion_block(content: str, block: str, mode: str) -> str:
    if COMPANION_RE.search(content):
        return COMPANION_RE.sub(lambda _m: block, content, count=1)

    lines = content.splitlines()
    start_idx = _strip_frontmatter_end(lines)
    insert_at = start_idx

    if mode == "addons_doc":
        for idx in range(start_idx, len(lines)):
            if lines[idx].lstrip().startswith("[Store Page]("):
                insert_at = idx + 1
                break
        else:
            for idx in range(start_idx, len(lines)):
                if lines[idx].startswith("# "):
                    insert_at = idx + 1
                    break
    elif mode == "readme":
        for idx in range(start_idx, len(lines)):
            if lines[idx].startswith("## "):
                insert_at = idx
                break
        else:
            insert_at = len(lines)
    else:
        for idx in range(start_idx, len(lines)):
            if lines[idx].startswith("# "):
                insert_at = idx + 1
                break

    before = "\n".join(lines[:insert_at]).rstrip("\n")
    after = "\n".join(lines[insert_at:]).lstrip("\n")
    parts = [p for p in (before, block, after) if p]
    return "\n\n".join(parts) + "\n"


def upsert_index_link(content: str) -> str:
    snippet = "\n".join(
        [
            MATRIX_LINK_START,
            "- [Paired Integrations & Add-ons Matrix](companion-matrix.md)",
            MATRIX_LINK_END,
        ]
    )
    if MATRIX_LINK_RE.search(content):
        return MATRIX_LINK_RE.sub(lambda _m: snippet, content, count=1)
    anchor = "- [Support & Sponsors](support.md)"
    if anchor in content:
        return content.replace(anchor, f"{snippet}\n{anchor}", 1)
    return content.rstrip("\n") + f"\n\n{snippet}\n"


def sync_file(path: Path, expected: str, *, apply: bool, drift: list[str]) -> None:
    line_count = len(expected.splitlines())
    if line_count > MAX_LINES:
        raise RuntimeError(f"{path.relative_to(REPO_ROOT)} would exceed {MAX_LINES} lines ({line_count})")
    current = path.read_text(encoding="utf-8") if path.exists() else ""
    if current == expected:
        return
    drift.append(str(path.relative_to(REPO_ROOT)))
    if apply:
        path.write_text(expected, encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--apply", action="store_true", help="Write updated companion files.")
    group.add_argument("--check", action="store_true", help="Fail with exit code 1 if drift exists.")
    args = parser.parse_args()

    pairs = load_pairs(MANIFEST_PATH)
    drift: list[str] = []

    sync_file(MATRIX_PATH, render_matrix(pairs), apply=args.apply, drift=drift)
    if INDEX_PATH.exists():
        sync_file(INDEX_PATH, upsert_index_link(INDEX_PATH.read_text(encoding="utf-8")), apply=args.apply, drift=drift)

    for pair in pairs:
        slug = str(pair["slug"])
        addon_dir = REPO_ROOT / str(pair["dir"])
        block = render_companion_block(pair)
        targets = [
            (addon_dir / "DOCS.md", "docs"),
            (addon_dir / "README.md", "readme"),
            (REPO_ROOT / "docs" / "addons" / f"{slug}.md", "addons_doc"),
        ]
        for target, mode in targets:
            if not target.exists():
                continue
            updated = upsert_companion_block(target.read_text(encoding="utf-8"), block, mode)
            sync_file(target, updated, apply=args.apply, drift=drift)

    if args.check and drift:
        print("Companion pairing drift detected:", file=sys.stderr)
        for item in drift:
            print(f"  - {item}", file=sys.stderr)
        return 1

    action = "Updated" if args.apply else "Checked"
    print(f"{action} companion pairings ({len(pairs)} pairs, {len(drift)} file(s) changed).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
