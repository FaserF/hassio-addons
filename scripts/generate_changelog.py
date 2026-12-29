#!/usr/bin/env python3
"""Generates a structured, user-friendly changelog from git commit history."""

from __future__ import annotations

import argparse
import io
import os
import sys
import urllib.request
from pathlib import Path
from typing import Any

if __package__ == "scripts":
    from scripts.changelog_categorize import categorize_commits
    from scripts.changelog_format import (
        MAX_HASHES_PER_ITEM,
        MAX_PER_SECTION,
        NEVER_COLLAPSE,
        format_latest_commit,
        get_formatted_item,
        is_ignored_author,
        read_deprecation_caution,
        render_bucket_items,
        write_changelog_output,
    )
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
    _here = Path(__file__).resolve().parent
    if str(_here) not in sys.path:
        sys.path.insert(0, str(_here))
    try:
        from changelog_categorize import (  # type: ignore[import-not-found,no-redef]
            categorize_commits,
        )
        from changelog_format import (  # type: ignore[import-not-found,no-redef]  # noqa: F401
            MAX_HASHES_PER_ITEM,
            MAX_PER_SECTION,
            NEVER_COLLAPSE,
            format_latest_commit,
            get_formatted_item,
            is_ignored_author,
            read_deprecation_caution,
            render_bucket_items,
            write_changelog_output,
        )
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
    except ModuleNotFoundError:
        _ref = os.environ.get("TPL_REF") or "v11"
        for _mod in ("changelog_lib.py", "changelog_format.py", "changelog_categorize.py"):
            if not (_here / _mod).is_file():
                urllib.request.urlretrieve(
                    f"https://raw.githubusercontent.com/FaserF/repo-template/{_ref}/scripts/{_mod}",
                    _here / _mod,
                )
        from changelog_categorize import (  # type: ignore[import-not-found,no-redef]
            categorize_commits,
        )
        from changelog_format import (  # type: ignore[import-not-found,no-redef]  # noqa: F401
            MAX_HASHES_PER_ITEM,
            MAX_PER_SECTION,
            NEVER_COLLAPSE,
            format_latest_commit,
            get_formatted_item,
            is_ignored_author,
            read_deprecation_caution,
            render_bucket_items,
            write_changelog_output,
        )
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

__version__ = "12.6.5"

_is_ignored_author = is_ignored_author
_render_bucket_items = render_bucket_items
_read_deprecation_caution = read_deprecation_caution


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
    user_facing: bool = False,
) -> str:
    """Render categorized buckets into GitHub Release or CHANGELOG.md markdown."""
    out: list[str] = []
    if not caution:
        caution = read_deprecation_caution()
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
        render_bucket_items(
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
        md_extra = [] if user_facing else (["refactor", "chore", "other"] + ([] if has_user else ["ci", "test"]))
        for key in md_extra:
            items = buckets[key]
            if not items:
                continue
            has_user = True
            out.extend([f"### {CATEGORY_EMOJI[key]}", ""])
            render_bucket_items(
                out,
                items,
                repo=repo,
                commit_authors=commit_authors,
                contributors=contributors,
                collapse=False,
                limit=30,
            )
            out.append("")
    elif not user_facing:
        internal_total = sum(len(buckets[k]) for k in INTERNAL_CATEGORIES)
        if internal_total > 0:
            has_user = True
            out.extend(["<details>", f"<summary>🛠️ Developer & Maintenance Changes ({internal_total})</summary>", ""])
            for key in INTERNAL_CATEGORIES:
                items = buckets[key]
                if not items:
                    continue
                out.extend([f"#### {CATEGORY_EMOJI[key]}", ""])
                render_bucket_items(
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
            ["### 🙌 Contributors", f"Thank you to {', '.join(contributors)} for contributing to this release!", ""]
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


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate structured git changelog.")
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    parser.add_argument("--from-tag", default="", help="Git ref to diff against")
    parser.add_argument("--to-ref", default="HEAD", help="Git end ref (default HEAD)")
    parser.add_argument("--since", default="", help="Include commits after date/ref (git --since)")
    parser.add_argument("--until", default="", help="Include commits before date/ref (git --until)")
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
        "--user-facing",
        action="store_true",
        help="Filter internal commits and polish descriptions for user-facing release notes",
    )
    parser.add_argument("--output", default="", help="Write output markdown to file instead of stdout")
    parser.add_argument(
        "--prepend",
        action="store_true",
        help="When used with --output, prepend new entry under an existing # Changelog header",
    )
    parser.add_argument(
        "--highlight-latest",
        action="store_true",
        help="Highlight the newest trigger commit at the top (auto-enabled for -dev/edge headings)",
    )
    parser.add_argument("--no-api", action="store_true", help="Disable GitHub API author lookups")
    args = parser.parse_args()

    commit_lines = collect_commits(
        from_ref=args.from_tag,
        to_ref=args.to_ref,
        paths=args.paths,
        since=args.since,
        until=args.until,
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
        user_facing=args.user_facing,
    )
    is_edge_heading = "-dev" in args.heading.lower() or "edge" in args.heading.lower()
    latest_highlight = (
        format_latest_commit(commit_lines, repo=args.repo, commit_authors=commit_authors)
        if (args.highlight_latest or is_edge_heading)
        else ""
    )
    caution = read_deprecation_caution()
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
        user_facing=args.user_facing,
    )
    if args.output:
        write_changelog_output(rendered, Path(args.output), prepend=args.prepend)
        return 0
    if isinstance(sys.stdout, io.TextIOWrapper):
        sys.stdout.reconfigure(encoding="utf-8")
    print(rendered, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
