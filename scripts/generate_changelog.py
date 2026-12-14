#!/usr/bin/env python3
"""Generates a structured, user-friendly changelog from git commit history."""

from __future__ import annotations

import argparse
import io
import re
import sys
from pathlib import Path
from typing import Any

if __package__ == "scripts":
    from scripts.changelog_lib import (
        CATEGORY_EMOJI,
        CATEGORY_ORDER,
        DEPENDENCY_URLS,
        INTERNAL_CATEGORIES,
        INTERNAL_SCOPES,
        NOISE_PATTERNS,
        SCOPE_MAP,
        TYPE_MAP,
        USER_CATEGORIES,
        classify_unconventional,
        collect_commits,
        extract_resolved_issues,
        get_norm_key,
        linkify_references,
        make_version_link,
        resolve_github_login,
    )
else:
    from changelog_lib import (  # type: ignore[import-not-found,no-redef]  # noqa: F401
        CATEGORY_EMOJI,
        CATEGORY_ORDER,
        DEPENDENCY_URLS,
        INTERNAL_CATEGORIES,
        INTERNAL_SCOPES,
        NOISE_PATTERNS,
        SCOPE_MAP,
        TYPE_MAP,
        USER_CATEGORIES,
        classify_unconventional,
        collect_commits,
        extract_resolved_issues,
        get_norm_key,
        linkify_references,
        make_version_link,
        resolve_github_login,
    )

__version__ = "2.2.0"

MAX_PER_SECTION = 15
MAX_HASHES_PER_ITEM = 3
NEVER_COLLAPSE = ["breaking", "security"]


def _is_ignored_author(login: str | None, author_name: str) -> bool:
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
        if not _is_ignored_author(login, author_name):
            credit = f"@{login}" if login else author_name
            if credit:
                author_note = f" by {credit}"
    return (
        f"**{linked}** ({sha_ref}{author_note})"
        if sha_ref
        else f"**{linked}**{author_note}"
    )


def categorize_commits(
    commit_lines: list[str],
    repo: str = "",
    addon_slug: str = "",
    allow_api: bool = True,
) -> tuple[dict[str, list[dict[str, Any]]], dict[str, tuple[str | None, str]]]:
    """Parse, filter, deduplicate, and categorize raw git log lines."""
    commit_authors: dict[str, tuple[str | None, str]] = {}
    login_cache: dict[str, str | None] = {}
    buckets: dict[str, list[dict[str, Any]]] = {k: [] for k in CATEGORY_ORDER}
    seen_items: dict[str, dict[str, Any]] = {}

    for line in commit_lines:
        author = ""
        author_email = ""
        if " || " in line:
            meta, msg = (p.strip() for p in line.split(" || ", 1))
            meta_parts = meta.split(" ", 1)
            commit_hash = meta_parts[0]
            if len(meta_parts) > 1:
                author_raw = meta_parts[1].strip()
                m_email = re.match(r"^(.*)\s+<([^>]+)>$", author_raw)
                if m_email:
                    author, author_email = (
                        m_email.group(1).strip(),
                        m_email.group(2).strip(),
                    )
                else:
                    author = author_raw
        else:
            match = re.match(r"^([0-9a-fA-F]+)\s+(.*)$", line)
            commit_hash, msg = (
                (match.group(1), match.group(2).strip())
                if match
                else ("", line.strip())
            )

        if commit_hash and (author or author_email):
            commit_authors[commit_hash] = resolve_github_login(
                commit_hash,
                author,
                author_email,
                repo,
                login_cache,
                allow_api=allow_api,
            )
        if not msg:
            continue

        msg_clean = re.sub(
            r"\s*\[skip[\s-][^\]]+\]\s*", " ", msg, flags=re.IGNORECASE
        ).strip()
        if any(re.search(p, msg, re.IGNORECASE) for p in NOISE_PATTERNS) or any(
            re.search(p, msg_clean, re.IGNORECASE) for p in NOISE_PATTERNS
        ):
            continue
        if re.search(r"release\(([^)]+)\)", msg_clean, re.IGNORECASE):
            continue

        bucket = "other"
        display = msg_clean
        is_break = False

        conv_match = re.match(
            r"^([A-Za-z][A-Za-z0-9_-]*)(\([^)]*\))?(!)?:\s*(.+)$", msg_clean
        )
        if conv_match:
            raw_type = conv_match.group(1).lower()
            raw_scope = (
                re.sub(r"[()]", "", conv_match.group(2)).lower().strip()
                if conv_match.group(2)
                else ""
            )
            is_break = bool(conv_match.group(3))
            desc = conv_match.group(4).strip()

            if raw_scope and raw_scope in INTERNAL_SCOPES:
                bucket = SCOPE_MAP.get(raw_scope, "ci")
            elif raw_scope and raw_scope in SCOPE_MAP:
                bucket = SCOPE_MAP[raw_scope]
            elif raw_type in TYPE_MAP:
                bucket = TYPE_MAP[raw_type]

            desc_cap = desc[0].upper() + desc[1:] if desc else desc
            display = f"**{raw_scope}:** {desc_cap}" if raw_scope else desc_cap
        else:
            display = msg_clean[0].upper() + msg_clean[1:] if msg_clean else msg_clean
            bucket = classify_unconventional(msg_clean)

        ver_match = re.search(r"\bv?(\d+\.\d+\.\d+(?:\.\d+)?)\b", display)
        if ver_match:
            v_str = ver_match.group(1)
            v_link = make_version_link(display, v_str)
            if v_link != v_str:
                display = display.replace(v_str, v_link, 1)

        norm_key = get_norm_key(display)
        if not norm_key:
            continue

        issues = extract_resolved_issues(msg_clean)
        if is_break:
            break_key = f"breaking:{norm_key}"
            if break_key in seen_items:
                if commit_hash and commit_hash not in seen_items[break_key]["hashes"]:
                    seen_items[break_key]["hashes"].append(commit_hash)
            else:
                break_item = {
                    "display": f"**{display}**",
                    "hashes": [commit_hash] if commit_hash else [],
                    "issues": issues,
                }
                seen_items[break_key] = break_item
                buckets["breaking"].append(break_item)

        if norm_key in seen_items:
            if commit_hash and commit_hash not in seen_items[norm_key]["hashes"]:
                seen_items[norm_key]["hashes"].append(commit_hash)
            for num in issues:
                if num not in seen_items[norm_key].setdefault("issues", []):
                    seen_items[norm_key]["issues"].append(num)
            continue

        item = {
            "display": display,
            "hashes": [commit_hash] if commit_hash else [],
            "issues": issues,
        }
        seen_items[norm_key] = item
        buckets[bucket].append(item)

    return buckets, commit_authors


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
        {
            num
            for cat_items in buckets.values()
            for entry in cat_items
            for num in entry.get("issues", [])
        }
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
            formatted = get_formatted_item(
                entry["display"], entry["hashes"], repo, commit_authors, contributors
            )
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
        issue_links = [
            f"[#{n}](https://github.com/{repo}/issues/{n})" if repo else f"#{n}"
            for n in all_issues[:20]
        ]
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
            out.extend(
                [f"- {custom_note or 'Maintenance and dependency updates.'}", ""]
            )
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
            out.append(
                f"*{filtered_count} significant {chg_w} from {total_raw} {cmt_w}{since_part}.*"
            )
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


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate structured git changelog.")
    parser.add_argument(
        "--version", action="version", version=f"%(prog)s {__version__}"
    )
    parser.add_argument("--from-tag", default="", help="Git ref to diff against")
    parser.add_argument("--to-ref", default="HEAD", help="Git end ref (default HEAD)")
    parser.add_argument("--total-commits", default="", help="Total commit count input")
    parser.add_argument("--repo", default="", help="Repository identifier (owner/name)")
    parser.add_argument("--paths", nargs="*", default=[], help="Optional pathspecs")
    parser.add_argument("--addon-slug", default="", help="Optional monorepo app slug")
    parser.add_argument(
        "--format",
        dest="output_format",
        choices=["github", "changelog-md"],
        default="github",
        help="Output markdown format",
    )
    parser.add_argument("--heading", default="", help="Optional markdown heading")
    parser.add_argument("--custom-note", default="", help="Optional release note")
    parser.add_argument(
        "--highlight-latest",
        action="store_true",
        help="Highlight the newest trigger commit at the top (auto-enabled for -dev/edge headings)",
    )
    parser.add_argument(
        "--no-api", action="store_true", help="Disable GitHub API author lookups"
    )
    args = parser.parse_args()

    commit_lines = collect_commits(
        from_ref=args.from_tag, to_ref=args.to_ref, paths=args.paths
    )
    try:
        total_raw = int(args.total_commits) if args.total_commits else len(commit_lines)
    except ValueError:
        total_raw = len(commit_lines)

    buckets, commit_authors = categorize_commits(
        commit_lines,
        repo=args.repo,
        addon_slug=args.addon_slug,
        allow_api=not args.no_api,
    )
    is_edge_heading = "-dev" in args.heading.lower() or "edge" in args.heading.lower()
    latest_highlight = (
        format_latest_commit(
            commit_lines, repo=args.repo, commit_authors=commit_authors
        )
        if (args.highlight_latest or is_edge_heading)
        else ""
    )
    caution = _read_deprecation_caution()
    rendered = render_changelog(
        buckets,
        commit_authors,
        repo=args.repo,
        from_tag=args.from_tag,
        to_ref=args.to_ref,
        total_raw=total_raw,
        output_format=args.output_format,
        heading=args.heading,
        caution=caution,
        custom_note=args.custom_note,
        latest_highlight=latest_highlight,
    )
    if isinstance(sys.stdout, io.TextIOWrapper):
        sys.stdout.reconfigure(encoding="utf-8")
    print(rendered, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
