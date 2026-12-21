"""Markdown rendering and formatting helpers for generate_changelog.py."""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any

if __package__ == "scripts":
    from scripts.changelog_lib import (
        CATEGORY_EMOJI,
        CATEGORY_ORDER,
        INTERNAL_CATEGORIES,
        USER_CATEGORIES,
        linkify_references,
    )
else:
    from changelog_lib import (  # type: ignore[import-not-found,no-redef]
        CATEGORY_EMOJI,
        CATEGORY_ORDER,
        INTERNAL_CATEGORIES,
        USER_CATEGORIES,
        linkify_references,
    )

MAX_PER_SECTION = 15
MAX_HASHES_PER_ITEM = 3
NEVER_COLLAPSE = ["breaking", "security"]


def _is_ignored_author(login: str | None, author_name: str) -> bool:
    check_str = f"{login or ''} {author_name}".lower()
    if not check_str.strip():
        return True
    return any(k in check_str for k in ("faserf", "action", "bot", "dependabot", "fabian", "seitz"))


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
    links = [f"[{h}](https://github.com/{repo}/commit/{h})" if repo else f"`{h}`" for h in shown]
    if len(hashes) > MAX_HASHES_PER_ITEM:
        links.append(f"+{len(hashes) - MAX_HASHES_PER_ITEM} more")

    credits: list[str] = []
    seen_credits: set[str] = set()
    for h in hashes:
        login, author_name = commit_authors.get(h, (None, ""))
        if _is_ignored_author(login, author_name):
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
            commit_hash, msg = (m.group(1), m.group(2).strip()) if m else ("", line.strip())
        msg_clean = re.sub(r"\s*\[skip[\s-][^\]]+\]\s*", " ", msg, flags=re.IGNORECASE).strip()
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
    sha_ref = f"[`{sha}`](https://github.com/{repo}/commit/{sha})" if (repo and sha) else (f"`{sha}`" if sha else "")
    author_note = ""
    if commit_authors and sha in commit_authors:
        login, author_name = commit_authors[sha]
        if not _is_ignored_author(login, author_name):
            credit = f"@{login}" if login else author_name
            if credit:
                author_note = f" by {credit}"
    return f"**{linked}** ({sha_ref}{author_note})" if sha_ref else f"**{linked}**{author_note}"


def _render_bucket_items(
    out: list[str],
    items: list[dict[str, Any]],
    *,
    repo: str,
    commit_authors: dict[str, tuple[str | None, str]],
    contributors: list[str],
    collapse: bool,
    limit: int | None = None,
) -> None:
    visible = items[:limit] if limit else items
    if collapse and len(visible) > MAX_PER_SECTION:
        for entry in visible[:MAX_PER_SECTION]:
            out.append(f"- {get_formatted_item(entry['display'], entry['hashes'], repo, commit_authors, contributors)}")
        remaining = len(visible) - MAX_PER_SECTION
        out.extend(["", "<details>", f"<summary>Show {remaining} more changes…</summary>", ""])
        for entry in visible[MAX_PER_SECTION:]:
            out.append(f"- {get_formatted_item(entry['display'], entry['hashes'], repo, commit_authors, contributors)}")
        out.extend(["", "</details>"])
    else:
        for entry in visible:
            out.append(f"- {get_formatted_item(entry['display'], entry['hashes'], repo, commit_authors, contributors)}")


def render_changelog(
    buckets: dict[str, list[dict[str, Any]]],
    commit_authors: dict[str, tuple[str | None, str]],
    *,
    repo: str = "",
    from_tag: str = "",
    to_ref: str = "HEAD",
    total_raw: int = 0,
    output_format: str = "github",
    heading: str = "",
    caution: str = "",
    custom_note: str = "",
    latest_highlight: str = "",
) -> str:
    """Render categorized buckets into GitHub Release or CHANGELOG.md markdown."""
    out: list[str] = []
    if not caution:
        caution = _read_deprecation_caution()
    if heading:
        out.extend([heading, ""])
    if caution:
        out.extend([caution.strip(), ""])
    if latest_highlight:
        out.extend([f"> 🚀 **Latest Edge Update Trigger:** {latest_highlight}", ""])

    contributors: list[str] = []
    all_issues = sorted(
        {num for cat_items in buckets.values() for entry in cat_items for num in entry.get("issues", [])}
    )

    if buckets["breaking"]:
        out.extend(
            [
                "> [!CAUTION]",
                "> **This release contains breaking changes. Please review before updating.**",
                ">",
            ]
        )
        for entry in buckets["breaking"]:
            formatted = get_formatted_item(entry["display"], entry["hashes"], repo, commit_authors, contributors)
            out.append(f"> - {formatted}")
        out.append("")

    has_user = False
    for key in USER_CATEGORIES:
        items = buckets[key]
        if not items:
            continue
        has_user = True
        out.extend([f"### {CATEGORY_EMOJI[key]}", ""])
        _render_bucket_items(
            out,
            items,
            repo=repo,
            commit_authors=commit_authors,
            contributors=contributors,
            collapse=(output_format == "github" and key not in NEVER_COLLAPSE),
            limit=30 if output_format == "changelog-md" else None,
        )
        out.append("")

    if output_format == "changelog-md":
        md_extra = ["refactor", "chore", "other"] + ([] if has_user else ["ci", "test"])
        for key in md_extra:
            items = buckets[key]
            if not items:
                continue
            has_user = True
            out.extend([f"### {CATEGORY_EMOJI[key]}", ""])
            _render_bucket_items(
                out,
                items,
                repo=repo,
                commit_authors=commit_authors,
                contributors=contributors,
                collapse=False,
                limit=30,
            )
            out.append("")
    else:
        internal_total = sum(len(buckets[k]) for k in INTERNAL_CATEGORIES)
        if internal_total > 0:
            has_user = True
            out.extend(
                [
                    "<details>",
                    f"<summary>🛠️ Developer & Maintenance Changes ({internal_total})</summary>",
                    "",
                ]
            )
            for key in INTERNAL_CATEGORIES:
                items = buckets[key]
                if not items:
                    continue
                out.extend([f"#### {CATEGORY_EMOJI[key]}", ""])
                _render_bucket_items(
                    out,
                    items,
                    repo=repo,
                    commit_authors=commit_authors,
                    contributors=contributors,
                    collapse=False,
                )
                out.append("")
            out.extend(["</details>", ""])

    if custom_note and custom_note not in (
        "Manual release via Orchestrator",
        "Automatic release after dependency update",
    ):
        has_user = True
        out.extend(["### 📌 Release Note", f"- {custom_note}", ""])

    if all_issues and output_format == "github":
        issue_links = [f"[#{n}](https://github.com/{repo}/issues/{n})" if repo else f"#{n}" for n in all_issues[:20]]
        out.extend(["### 🔗 Resolved Issues", f"- {', '.join(issue_links)}", ""])

    if contributors and output_format == "github":
        out.extend(
            [
                "### 🙌 Contributors",
                f"Thank you to {', '.join(contributors)} for contributing to this release!",
                "",
            ]
        )

    if not has_user and not buckets["breaking"]:
        if output_format == "changelog-md":
            out.extend([f"- {custom_note or 'Maintenance and dependency updates.'}", ""])
        else:
            out.extend(
                [
                    "> *No categorised changes found in this release.*",
                    "> Most commits were maintenance, dependency updates, or automated changes.",
                    "",
                ]
            )

    if output_format == "github":
        filtered_count = sum(len(buckets[k]) for k in CATEGORY_ORDER)
        range_str = f"{from_tag}..{to_ref}" if from_tag else "all history"
        out.append("---")
        if total_raw > 0:
            chg_w = "change" if filtered_count == 1 else "changes"
            cmt_w = "commit" if total_raw == 1 else "commits"
            since_part = f" since `{from_tag}`" if from_tag else " in initial release"
            out.append(f"*{filtered_count} significant {chg_w} from {total_raw} {cmt_w}{since_part}.*")
        else:
            out.append(f"*Changelog generated from `{range_str}`.*")

    return "\n".join(out).rstrip() + "\n"


def _read_deprecation_caution() -> str:
    """Return a [!CAUTION] block if .github/hermes-repo.yml marks this repo deprecated."""
    meta_path = Path(".github/hermes-repo.yml")
    if not meta_path.is_file():
        return ""
    try:
        text = meta_path.read_text(encoding="utf-8")
    except OSError:
        return ""
    if not re.search(
        r"^\s*(?:deprecated\s*:\s*true|stage\s*:\s*deprecated)\b",
        text,
        re.MULTILINE | re.IGNORECASE,
    ):
        return ""
    repl_m = re.search(r'^\s*replacement\s*:\s*["\']?([^"\'\n]+?)["\']?\s*$', text, re.MULTILINE)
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
