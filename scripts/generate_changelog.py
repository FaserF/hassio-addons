#!/usr/bin/env python3
"""Generates a structured, deduplicated, user-friendly changelog from git commit history."""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
from typing import Any

__version__ = "2.0.0"

# Noise filter — commits matching ANY pattern are silently dropped
NOISE_PATTERNS = [
    r"^\s*$",
    r"^(Update|Aktualisier[et]?|Add|Adds|Adde|Delete|Deletes|Remove|Removes|Rename|Renames|Move|Moves|Fix|Edit|Change|Modify)\s+[\w\-\.\/]+\.\w{1,10}\s*$",
    r"^Merge (pull request|branch|remote-tracking branch)\b",
    r"^Merge from\b",
    r"^(chore|build)(\([^)]*\))?:\s*(bump|release|version)\b",
    r"^chore:\s*bump versions for all addons\b",
    r"^(bump|release)(\s+version)?\s+v?\d",
    r"^v?\d+\.\d+\.\d+(?:\.\d+)?\s*$",
    r"^\[skip[- ]ci\]",
    r"^chore: regenerate (manifest|connections|changelog)\b",
    r"^chore: prepare edge branch for local builds\b",
    r"^chore: remove unsupported Apps from edge\b",
    r"^docs: auto-update documentation standards\b",
    r"^style: auto-fix\b",
    r"^(auto.?generated?|automated?|bot:)\b",
    r'^Revert "Revert',
    r"^Initial commit\s*$",
    r"^WIP\b",
    r"^wip\b",
    r"^.{1,3}$",
    r"\[skip[- ]ci\]\s*$",
]

# Known upstream dependency release URLs for clickable version links
DEPENDENCY_URLS = {
    "ghcr.io/hassio-addons/base": "https://github.com/hassio-addons/addon-base/releases/tag",
    "ghcr.io/hassio-addons/debian-base": "https://github.com/hassio-addons/addon-debian-base/releases/tag",
    "ghcr.io/home-assistant/home-assistant": "https://github.com/home-assistant/core/releases/tag",
    "42wim/matterbridge": "https://github.com/42wim/matterbridge/releases/tag",
    "pterodactyl/wings": "https://github.com/pterodactyl/wings/releases/tag",
    "pterodactyl/panel": "https://github.com/pterodactyl/panel/releases/tag",
    "requarks/wiki": "https://github.com/requarks/wiki/releases/tag",
    "netbootxyz/webapp": "https://github.com/netbootxyz/webapp/releases/tag",
}

# Category order & display labels
CATEGORY_ORDER = [
    "breaking",
    "feat",
    "fix",
    "security",
    "perf",
    "refactor",
    "ui",
    "docs",
    "test",
    "ci",
    "chore",
    "other",
]
CATEGORY_EMOJI = {
    "breaking": "💥 Breaking Changes",
    "feat": "✨ New Features",
    "fix": "🐛 Bug Fixes",
    "security": "🔒 Security",
    "perf": "⚡ Performance",
    "refactor": "♻️ Code Improvements",
    "ui": "🎨 UI / Translations",
    "docs": "📚 Documentation",
    "test": "🧪 Tests",
    "ci": "🔄 CI / CD",
    "chore": "🔧 Maintenance",
    "other": "📦 Other Changes",
}

# Conventional commit type -> bucket mapping
TYPE_MAP = {
    "feat": "feat",
    "feature": "feat",
    "fix": "fix",
    "bugfix": "fix",
    "hotfix": "fix",
    "security": "security",
    "sec": "security",
    "perf": "perf",
    "optim": "perf",
    "refactor": "refactor",
    "refact": "refactor",
    "ui": "ui",
    "style": "ui",
    "ux": "ui",
    "docs": "docs",
    "doc": "docs",
    "test": "test",
    "tests": "test",
    "ci": "ci",
    "cd": "ci",
    "build": "ci",
    "chore": "chore",
    "maint": "chore",
    "deps": "chore",
    "bump": "chore",
    "revert": "fix",
}

# Scope overrides
SCOPE_MAP = {
    "ui": "ui",
    "translation": "ui",
    "translate": "ui",
    "docs": "docs",
    "readme": "docs",
    "test": "test",
    "tests": "test",
    "ci": "ci",
    "workflow": "ci",
    "actions": "ci",
}

MAX_PER_SECTION = 15
NEVER_COLLAPSE = ["breaking", "security"]


def get_norm_key(msg: str) -> str:
    """Normalize commit summary for deduplication."""
    n = msg.lower()
    n = re.sub(
        r"^(feat|fix|docs|style|refactor|perf|test|chore|ci|security|build|ui|ux|revert)(\([^)]*\))?(!)?:\s*",
        "",
        n,
    )
    n = re.sub(r"[\.\!\?\,\;\:\"\'`]", "", n)
    n = re.sub(r"\b(the|a|an|for|of|in|to|with|from|on|at|by)\b", "", n)
    n = re.sub(r"\s+", " ", n)
    return n.strip()


def make_version_link(text: str, version: str) -> str:
    """Convert known dependency versions into clickable release links."""
    for dep_name, base_url in DEPENDENCY_URLS.items():
        if dep_name.lower() in text.lower():
            return f"[{version}]({base_url}/{version})"
    return version


def resolve_github_login(
    commit_hash: str,
    author_name: str,
    author_email: str,
    repo: str,
    cache: dict[str, str | None],
    allow_api: bool = True,
) -> tuple[str | None, str]:
    """Resolve a commit author to a GitHub username (login) if possible."""
    cache_key = author_email or author_name
    if cache_key in cache:
        return cache[cache_key], author_name

    login: str | None = None
    m_noreply = re.match(
        r"^(?:\d+\+)?([a-zA-Z0-9-]+(?:\[bot\])?)@users\.noreply\.github\.com$",
        author_email,
        re.IGNORECASE,
    )
    if m_noreply:
        login = m_noreply.group(1)

    if not login and allow_api and repo and commit_hash:
        token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN") or ""
        url = f"https://api.github.com/repos/{repo}/commits/{commit_hash}"
        headers = {
            "Accept": "application/vnd.github+json",
            "User-Agent": "generate-changelog",
        }
        if token:
            headers["Authorization"] = f"Bearer {token}"
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=5) as resp:
                data = json.loads(resp.read().decode("utf-8", "ignore"))
                if isinstance(data.get("author"), dict) and data["author"].get("login"):
                    login = data["author"]["login"]
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, ValueError):
            pass

    cache[cache_key] = login
    return login, author_name


def get_formatted_item(
    display: str,
    hashes: list[str],
    repo: str,
    commit_authors: dict[str, tuple[str | None, str]],
) -> str:
    """Format a changelog bullet line with clickable commit hashes and attributions."""
    if not hashes:
        return display
    links = []
    attributions = []
    seen_authors = set()
    for h in hashes:
        if repo:
            links.append(f"[{h}](https://github.com/{repo}/commit/{h})")
        else:
            links.append(f"`{h}`")
        login, author_name = commit_authors.get(h, (None, ""))
        check_str = f"{login or ''} {author_name}".lower()
        if check_str.strip():
            is_ignored = (
                "faserf" in check_str
                or "action" in check_str
                or "bot" in check_str
                or "dependabot" in check_str
                or "fabian" in check_str
                or "seitz" in check_str
            )
            if not is_ignored:
                if login:
                    mention = f"@{login}"
                elif re.match(r"^[a-zA-Z0-9-]+$", author_name):
                    mention = f"@{author_name}"
                else:
                    mention = author_name
                if mention and mention not in seen_authors:
                    seen_authors.add(mention)
                    attributions.append(f"thanks to {mention} for this contribution!")

    hash_str = ", ".join(links)
    attr_str = f" — {', '.join(attributions)}" if attributions else ""
    return f"{display} ({hash_str}){attr_str}"


def collect_commits(
    from_ref: str = "",
    to_ref: str = "HEAD",
    paths: list[str] | None = None,
    max_count: int = 2000,
    cwd: str | None = None,
) -> list[str]:
    """Collect raw git log lines for a revision range and optional pathspecs."""
    clean_paths = [p.strip() for p in (paths or []) if p and p.strip()]
    rev_spec = f"{from_ref}..{to_ref}" if from_ref else to_ref
    git_args = [
        "git",
        "log",
        rev_spec,
        "--pretty=format:%h %an <%ae> || %s",
        f"--max-count={max_count}",
    ]
    if clean_paths:
        git_args.append("--")
        git_args.extend(clean_paths)

    try:
        raw_output = subprocess.check_output(git_args, stderr=subprocess.DEVNULL, cwd=cwd).decode(
            "utf-8", errors="ignore"
        )
    except subprocess.CalledProcessError:
        raw_output = ""

    lines = [line.strip() for line in raw_output.splitlines() if line.strip()]
    if not lines and len(clean_paths) == 1:
        follow_args = [
            "git",
            "log",
            "--follow",
            rev_spec,
            "--pretty=format:%h %an <%ae> || %s",
            f"--max-count={max_count}",
            "--",
            clean_paths[0],
        ]
        try:
            follow_out = subprocess.check_output(follow_args, stderr=subprocess.DEVNULL, cwd=cwd).decode(
                "utf-8", errors="ignore"
            )
            lines = [line.strip() for line in follow_out.splitlines() if line.strip()]
        except subprocess.CalledProcessError:
            pass
    return lines


def _classify_unconventional(msg: str) -> str:
    msg_lower = msg.lower()
    if any(w in msg_lower for w in ["general fix", "small fix", "bug fix", "fixes", "fixed"]) or re.search(
        r"\bfix(es|ed)?\b", msg_lower
    ):
        return "fix"
    if any(
        w in msg_lower
        for w in [
            "ci",
            "linter",
            "lint fix",
            "pipeline",
            "workflow",
            "github action",
            "generate_changelog",
            "changelog",
        ]
    ):
        return "ci"
    if any(
        w in msg_lower
        for w in [
            "update depend",
            "bump depend",
            "renovate",
            "dependency update",
            "upgrade dep",
            "update ghcr.io/",
            "update dependency",
        ]
    ) or msg_lower.startswith("⬆️"):
        return "chore"
    if any(
        w in msg_lower
        for w in [
            "add feature",
            "added feature",
            "adds feature",
            "new feature",
            "add support",
            "introduce",
        ]
    ) or msg_lower.startswith(("add ", "adds ", "expose ", "exposed ")):
        return "feat"
    if any(w in msg_lower for w in ["security", "vulnerability", "cve", "auth"]):
        return "security"
    if any(w in msg_lower for w in ["perf", "speed", "faster", "optim"]):
        return "perf"
    if (
        "refactor" in msg_lower
        or "cleanup" in msg_lower
        or "clean up" in msg_lower
        or "improve" in msg_lower
        or msg_lower.startswith(("filter ", "use ", "remove ", "avoid ", "robust "))
    ):
        return "refactor"
    if any(w in msg_lower for w in ["doc", "readme", "wiki", "guide"]):
        return "docs"
    if any(w in msg_lower for w in ["test", "spec", "unit test"]):
        return "test"
    if any(
        w in msg_lower
        for w in [
            "ui",
            "ux",
            "layout",
            "style",
            "theme",
            "translation",
            "strings",
            "lang",
        ]
    ):
        return "ui"
    return "other"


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
            parts = line.split(" || ", 1)
            meta, msg = parts[0], parts[1].strip()
            meta_parts = meta.split(" ", 1)
            commit_hash = meta_parts[0]
            if len(meta_parts) > 1:
                author_raw = meta_parts[1].strip()
                m_email = re.match(r"^(.*)\s+<([^>]+)>$", author_raw)
                if m_email:
                    author = m_email.group(1).strip()
                    author_email = m_email.group(2).strip()
                else:
                    author = author_raw
        else:
            match = re.match(r"^([0-9a-fA-F]+)\s+(.*)$", line)
            if match:
                commit_hash = match.group(1)
                msg = match.group(2).strip()
            else:
                commit_hash = ""
                msg = line.strip()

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

        msg_clean = re.sub(r"\s*\[skip[\s-][^\]]+\]\s*", " ", msg, flags=re.IGNORECASE).strip()
        if any(re.search(p, msg) for p in NOISE_PATTERNS) or any(re.search(p, msg_clean) for p in NOISE_PATTERNS):
            continue

        rel_match = re.search(r"release\(([^)]+)\)", msg_clean, re.IGNORECASE)
        if rel_match:
            if not addon_slug or rel_match.group(1).lower() in (
                addon_slug.lower(),
                "all",
            ):
                continue
            continue

        bucket = "other"
        display = msg_clean
        is_break = False

        conv_match = re.match(r"^([A-Za-z][A-Za-z0-9_-]*)(\([^)]*\))?(!)?:\s*(.+)$", msg_clean)
        if conv_match:
            raw_type = conv_match.group(1).lower()
            raw_scope = conv_match.group(2)
            raw_scope = re.sub(r"[()]", "", raw_scope).lower().strip() if raw_scope else ""
            is_break = bool(conv_match.group(3))
            desc = conv_match.group(4).strip()

            if raw_scope and raw_scope in SCOPE_MAP:
                bucket = SCOPE_MAP[raw_scope]
            elif raw_type in TYPE_MAP:
                bucket = TYPE_MAP[raw_type]

            desc_cap = desc[0].upper() + desc[1:] if desc else desc
            display = f"**{raw_scope}:** {desc_cap}" if raw_scope else desc_cap
        else:
            display = msg_clean[0].upper() + msg_clean[1:] if msg_clean else msg_clean
            bucket = _classify_unconventional(msg_clean)

        ver_match = re.search(r"\bv?(\d+\.\d+\.\d+(?:\.\d+)?)\b", display)
        if ver_match:
            v_str = ver_match.group(1)
            v_link = make_version_link(display, v_str)
            if v_link != v_str:
                display = display.replace(v_str, v_link, 1)

        norm_key = get_norm_key(display)
        if not norm_key:
            continue

        if is_break:
            break_display = f"**{display}**"
            break_key = f"breaking:{norm_key}"
            if break_key in seen_items:
                existing_break = seen_items[break_key]
                if commit_hash and commit_hash not in existing_break["hashes"]:
                    existing_break["hashes"].append(commit_hash)
            else:
                break_item = {
                    "display": break_display,
                    "hashes": [commit_hash] if commit_hash else [],
                }
                seen_items[break_key] = break_item
                buckets["breaking"].append(break_item)

        if norm_key in seen_items:
            existing_item = seen_items[norm_key]
            if commit_hash and commit_hash not in existing_item["hashes"]:
                existing_item["hashes"].append(commit_hash)
            continue

        item = {"display": display, "hashes": [commit_hash] if commit_hash else []}
        seen_items[norm_key] = item
        buckets[bucket].append(item)

    return buckets, commit_authors


def render_changelog(
    buckets: dict[str, list[dict[str, Any]]],
    commit_authors: dict[str, tuple[str | None, str]],
    *,
    repo: str = "",
    from_tag: str = "",
    total_raw: int = 0,
    output_format: str = "github",
    heading: str = "",
    caution: str = "",
    custom_note: str = "",
) -> str:
    """Render categorized buckets into GitHub Release or CHANGELOG.md markdown."""
    out: list[str] = []
    if heading:
        out.append(heading)
        out.append("")
    if caution:
        out.append(caution.strip())
        out.append("")

    has_any = False
    filtered_count = sum(len(buckets[k]) for k in CATEGORY_ORDER)

    if buckets["breaking"]:
        has_any = True
        out.append("> [!CAUTION]")
        out.append("> **This release contains breaking changes. Please review before updating.**")
        out.append(">")
        for item in buckets["breaking"]:
            formatted = get_formatted_item(item["display"], item["hashes"], repo, commit_authors)
            out.append(f"> - {formatted}")
        out.append("")

    for key in CATEGORY_ORDER:
        if key == "breaking":
            continue
        bucket = buckets[key]
        if not bucket:
            continue
        has_any = True

        out.append(f"### {CATEGORY_EMOJI[key]}")
        out.append("")

        collapse = output_format == "github" and (len(bucket) > MAX_PER_SECTION) and (key not in NEVER_COLLAPSE)

        if collapse:
            for i in range(MAX_PER_SECTION):
                formatted = get_formatted_item(bucket[i]["display"], bucket[i]["hashes"], repo, commit_authors)
                out.append(f"- {formatted}")
            remaining = len(bucket) - MAX_PER_SECTION
            out.append("")
            out.append("<details>")
            out.append(f"<summary>Show {remaining} more changes…</summary>")
            out.append("")
            for i in range(MAX_PER_SECTION, len(bucket)):
                formatted = get_formatted_item(bucket[i]["display"], bucket[i]["hashes"], repo, commit_authors)
                out.append(f"- {formatted}")
            out.append("")
            out.append("</details>")
        else:
            limit = 30 if output_format == "changelog-md" else len(bucket)
            for item in bucket[:limit]:
                formatted = get_formatted_item(item["display"], item["hashes"], repo, commit_authors)
                out.append(f"- {formatted}")
        out.append("")

    if custom_note and custom_note not in (
        "Manual release via Orchestrator",
        "Automatic release after dependency update",
    ):
        has_any = True
        out.append("### 📌 Release Note")
        out.append(f"- {custom_note}")
        out.append("")

    if not has_any:
        if output_format == "changelog-md":
            out.append(f"- {custom_note or 'Maintenance and dependency updates.'}")
            out.append("")
        else:
            out.append("> *No categorised changes found in this release.*")
            out.append("> Most commits were maintenance, dependency updates, or automated changes.")
            out.append("")

    if output_format == "github":
        range_str = f"{from_tag}..HEAD" if from_tag else "all history"
        out.append("---")
        if total_raw > 0:
            out.append(f"*{filtered_count} significant changes from {total_raw} total commits since `{from_tag}`.*")
        else:
            out.append(f"*Changelog generated from `{range_str}`.*")

    return "\n".join(out).rstrip() + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate structured git changelog.")
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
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
    parser.add_argument("--no-api", action="store_true", help="Disable GitHub API author lookups")
    args = parser.parse_args()

    commit_lines = collect_commits(from_ref=args.from_tag, to_ref=args.to_ref, paths=args.paths)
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
    rendered = render_changelog(
        buckets,
        commit_authors,
        repo=args.repo,
        from_tag=args.from_tag,
        total_raw=total_raw,
        output_format=args.output_format,
        heading=args.heading,
        custom_note=args.custom_note,
    )
    import io

    if isinstance(sys.stdout, io.TextIOWrapper):
        sys.stdout.reconfigure(encoding="utf-8")
    print(rendered, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
