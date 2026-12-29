"""Commit parsing, filtering, deduplication, and categorization for generate_changelog.py."""

from __future__ import annotations

import re
from typing import Any

if __package__ == "scripts":
    from scripts.changelog_lib import (
        CATEGORY_ORDER,
        INTERNAL_CATEGORIES,
        INTERNAL_SCOPES,
        NOISE_PATTERNS,
        SCOPE_MAP,
        TYPE_MAP,
        classify_unconventional,
        extract_internal_issue_refs,
        extract_resolved_issues,
        get_norm_key,
        humanize_display,
        make_version_link,
        resolve_github_login,
        strip_internal_issue_refs,
    )
else:
    from changelog_lib import (  # type: ignore[import-not-found,no-redef]
        CATEGORY_ORDER,
        INTERNAL_CATEGORIES,
        INTERNAL_SCOPES,
        NOISE_PATTERNS,
        SCOPE_MAP,
        TYPE_MAP,
        classify_unconventional,
        extract_internal_issue_refs,
        extract_resolved_issues,
        get_norm_key,
        humanize_display,
        make_version_link,
        resolve_github_login,
        strip_internal_issue_refs,
    )

__version__ = "12.6.5"


def categorize_commits(
    commit_lines: list[str],
    repo: str = "",
    addon_slug: str = "",
    allow_api: bool = True,
    user_facing: bool = False,
) -> tuple[dict[str, list[dict[str, Any]]], dict[str, tuple[str | None, str]]]:
    """Parse, filter, deduplicate, and categorize raw git log lines."""
    del addon_slug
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
        is_break = bool(re.search(r"\bbreaking change:", msg_clean, re.IGNORECASE))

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
            is_break = is_break or bool(conv_match.group(3))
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

        if user_facing and not is_break and bucket in INTERNAL_CATEGORIES:
            continue
        if user_facing:
            display = humanize_display(display)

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
        internal_issues = extract_internal_issue_refs(msg_clean)
        display = strip_internal_issue_refs(display)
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
                    "internal_issues": internal_issues,
                }
                seen_items[break_key] = break_item
                buckets["breaking"].append(break_item)
            if user_facing and bucket in INTERNAL_CATEGORIES:
                continue

        if norm_key in seen_items:
            if commit_hash and commit_hash not in seen_items[norm_key]["hashes"]:
                seen_items[norm_key]["hashes"].append(commit_hash)
            for num in issues:
                if num not in seen_items[norm_key].setdefault("issues", []):
                    seen_items[norm_key]["issues"].append(num)
            for ik in internal_issues:
                if ik not in seen_items[norm_key].setdefault("internal_issues", []):
                    seen_items[norm_key]["internal_issues"].append(ik)
            continue

        item = {
            "display": display,
            "hashes": [commit_hash] if commit_hash else [],
            "issues": issues,
            "internal_issues": internal_issues,
        }
        seen_items[norm_key] = item
        buckets[bucket].append(item)

    return buckets, commit_authors
