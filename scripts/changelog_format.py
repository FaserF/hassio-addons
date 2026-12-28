#!/usr/bin/env python3
"""Markdown formatting helpers for scripts/generate_changelog.py."""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any

if __package__ == "scripts":
    from scripts.changelog_lib import linkify_references
else:
    from changelog_lib import linkify_references  # type: ignore[import-not-found,no-redef]

__version__ = "12.5.3"

MAX_PER_SECTION = 15
MAX_HASHES_PER_ITEM = 3
NEVER_COLLAPSE = ["breaking", "security"]


def is_ignored_author(login: str | None, author_name: str) -> bool:
    """Return True for repository owner or automation/bot authors excluded from credits."""
    check_str = f"{login or ''} {author_name}".lower()
    if not check_str.strip():
        return True
    return any(
        k in check_str
        for k in ("faserf", "action", "bot", "dependabot", "fabian", "seitz")
    )


def get_formatted_item(
    display: str,
    hashes: list[str],
    repo: str,
    commit_authors: dict[str, tuple[str | None, str]],
    contributors: list[str] | None = None,
) -> str:
    """Format a changelog bullet with capped commit links, PR links, and compact credit."""
    linked_display = linkify_references(display, repo)
    if not hashes:
        return linked_display

    shown = hashes[:MAX_HASHES_PER_ITEM]
    links = [
        f"[{h}](https://github.com/{repo}/commit/{h})" if repo else f"`{h}`"
        for h in shown
    ]
    if len(hashes) > MAX_HASHES_PER_ITEM:
        links.append(f"+{len(hashes) - MAX_HASHES_PER_ITEM} more")

    credits: list[str] = []
    seen_credits: set[str] = set()
    for h in hashes:
        login, author_name = commit_authors.get(h, (None, ""))
        if is_ignored_author(login, author_name):
            continue
        if login:
            credit = f"@{login}"
        elif re.match(r"^[a-zA-Z0-9-]+$", author_name):
            credit = f"@{author_name}"
        else:
            credit = author_name
        if credit and credit not in seen_credits:
            seen_credits.add(credit)
            credits.append(credit)
            if contributors is not None and credit not in contributors:
                contributors.append(credit)

    hash_str = ", ".join(links)
    credit_str = f" ({', '.join(credits)})" if credits else ""
    return f"{linked_display} ({hash_str}){credit_str}"


def format_latest_commit(
    commit_lines: list[str],
    repo: str = "",
    commit_authors: dict[str, tuple[str | None, str]] | None = None,
) -> str:
    """Return formatted highlight for the newest commit that triggered an edge update."""
    fallback: tuple[str, str] | None = None
    for line in commit_lines:
        if " || " in line:
            meta, msg = (p.strip() for p in line.split(" || ", 1))
            commit_hash = meta.split(" ", 1)[0]
        else:
            m = re.match(r"^([0-9a-fA-F]+)\s+(.*)$", line)
            commit_hash, msg = (
                (m.group(1), m.group(2).strip()) if m else ("", line.strip())
            )
        msg_clean = re.sub(
            r"\s*\[skip[\s-][^\]]+\]\s*", " ", msg, flags=re.IGNORECASE
        ).strip()
        if not msg_clean:
            continue
        if fallback is None:
            fallback = (commit_hash, msg_clean)
        if re.search(
            r"^(?:chore:\s*(?:prepare edge branch|remove unsupported Apps from edge|regenerate)|Merge (?:pull request|branch))",
            msg_clean,
            re.IGNORECASE,
        ):
            continue
        chosen = (commit_hash, msg_clean)
        break
    else:
        if fallback is None:
            return ""
        chosen = fallback

    sha, raw_msg = chosen
    conv = re.match(r"^([A-Za-z][A-Za-z0-9_-]*)(\([^)]*\))?(!)?:\s*(.+)$", raw_msg)
    if conv:
        scope = re.sub(r"[()]", "", conv.group(2)).strip() if conv.group(2) else ""
        desc = conv.group(4).strip()
        desc = desc[0].upper() + desc[1:] if desc else desc
        subject = f"{scope}: {desc}" if scope else desc
    else:
        subject = raw_msg[0].upper() + raw_msg[1:] if raw_msg else raw_msg
    linked = linkify_references(subject, repo)
    sha_ref = (
        f"[`{sha}`](https://github.com/{repo}/commit/{sha})"
        if (repo and sha)
        else (f"`{sha}`" if sha else "")
    )
    author_note = ""
    if commit_authors and sha in commit_authors:
        login, author_name = commit_authors[sha]
        if not is_ignored_author(login, author_name):
            credit = f"@{login}" if login else author_name
            if credit:
                author_note = f" by {credit}"
    return (
        f"**{linked}** ({sha_ref}{author_note})"
        if sha_ref
        else f"**{linked}**{author_note}"
    )


def render_bucket_items(
    out: list[str],
    items: list[dict[str, Any]],
    *,
    repo: str,
    commit_authors: dict[str, tuple[str | None, str]],
    contributors: list[str],
    collapse: bool,
    limit: int | None = None,
) -> None:
    """Append rendered markdown bullets for a changelog bucket with optional folding."""
    visible = items[:limit] if limit else items
    if collapse and len(visible) > MAX_PER_SECTION:
        for entry in visible[:MAX_PER_SECTION]:
            out.append(
                f"- {get_formatted_item(entry['display'], entry['hashes'], repo, commit_authors, contributors)}"
            )
        remaining = len(visible) - MAX_PER_SECTION
        out.extend(
            ["", "<details>", f"<summary>Show {remaining} more changes…</summary>", ""]
        )
        for entry in visible[MAX_PER_SECTION:]:
            out.append(
                f"- {get_formatted_item(entry['display'], entry['hashes'], repo, commit_authors, contributors)}"
            )
        out.extend(["", "</details>"])
    else:
        for entry in visible:
            out.append(
                f"- {get_formatted_item(entry['display'], entry['hashes'], repo, commit_authors, contributors)}"
            )


def read_deprecation_caution() -> str:
    """Return a [!CAUTION] block if .github/repo-config.yml (or legacy hermes-repo.yml) marks this repo deprecated."""
    try:
        from scripts.repo_config import resolve_repo_config_path
    except ImportError:
        from repo_config import resolve_repo_config_path  # type: ignore[import-not-found,no-redef]

    meta_path = resolve_repo_config_path(Path("."))
    if meta_path is None:
        return ""
    try:
        text = meta_path.read_text(encoding="utf-8-sig")
    except OSError:
        return ""
    if not re.search(
        r"^\s*(?:deprecated\s*:\s*true|stage\s*:\s*deprecated)\b",
        text,
        re.MULTILINE | re.IGNORECASE,
    ):
        return ""
    repl_m = re.search(
        r'^\s*replacement\s*:\s*["\']?([^"\'\n]+?)["\']?\s*$', text, re.MULTILINE
    )
    repl = repl_m.group(1).strip() if repl_m else ""
    caution = (
        "> [!CAUTION]\n"
        "> **DEPRECATED / END OF LIFE:** This integration is no longer maintained and will receive no further updates.\n"
        "> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** migrate your configuration to the replacement integration and register it in **Home Assistant Marketplace**."
    )
    if repl:
        url = repl if repl.startswith("http") else f"https://github.com/{repl}"
        caution += f"\n> Replacement repository: [{repl}]({url})"
    return caution


def write_changelog_output(
    rendered: str,
    output_path: Path,
    *,
    prepend: bool = False,
) -> None:
    """Write rendered changelog markdown to disk, optionally prepending under a title header."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    if not prepend or not output_path.is_file():
        output_path.write_text(rendered, encoding="utf-8")
        return

    existing = output_path.read_text(encoding="utf-8")
    new_block = rendered.strip() + "\n"
    match = re.match(r"^(# .*(?:\r?\n){1,2}(?:[^\n#].*\r?\n)*\r?\n?)", existing)
    if match:
        header = match.group(1).rstrip("\r\n") + "\n\n"
        rest = existing[match.end():].lstrip("\r\n")
        combined = f"{header}{new_block}\n{rest}" if rest else f"{header}{new_block}"
    else:
        rest = existing.lstrip("\r\n")
        combined = f"{new_block}\n{rest}" if rest else new_block
    output_path.write_text(combined, encoding="utf-8")
