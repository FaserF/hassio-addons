#!/usr/bin/env python3
"""Unified Release Metadata, Changelog, and Impact Calculator for @FaserF Fleet."""

from __future__ import annotations

import datetime
import glob
import json
import os
import re
import subprocess
import tempfile
import urllib.error
import urllib.request
import uuid
from pathlib import Path

from generate_changelog import categorize_commits, collect_commits, render_changelog
from version_manager import (
    VER_RE,
    _read_hermes_release_config,
    _version_sort_key,
    calculate_version,
    get_current_version,
    is_hotfix_version,
)

__version__ = "12.5.3"

TAG_RE = VER_RE


def run_git(args: list[str]) -> str:
    """Run git command safely and return stripped stdout."""
    res = subprocess.run(["git", *args], capture_output=True, text=True, check=False)
    return res.stdout.strip() if res.returncode == 0 else ""


def detect_project_title(repo: str) -> str:
    """Resolve human-friendly project display name."""
    manifests = sorted(glob.glob("custom_components/*/manifest.json"))
    if manifests:
        return str(
            json.loads(Path(manifests[0]).read_text(encoding="utf-8")).get("name")
            or Path(manifests[0]).parent.name
        )
    if Path("pyproject.toml").is_file():
        m = re.search(
            r'^name\s*=\s*"([^"]+)"',
            Path("pyproject.toml").read_text(encoding="utf-8"),
            re.MULTILINE,
        )
        if m:
            return m.group(1)
    if Path("Cargo.toml").is_file():
        m = re.search(
            r'^name\s*=\s*"([^"]+)"',
            Path("Cargo.toml").read_text(encoding="utf-8"),
            re.MULTILINE,
        )
        if m:
            return m.group(1)
    if Path("package.json").is_file():
        pkg = json.loads(Path("package.json").read_text(encoding="utf-8"))
        if pkg.get("name"):
            return str(pkg["name"])
    return repo.split("/")[-1] if "/" in repo else Path.cwd().name


def is_tag_prerelease(tag: str, channel: str, override_flag: str) -> bool:
    """Determine GitHub prerelease boolean from explicit flag, channel, or tag suffix."""
    if override_flag in ("true", "false"):
        return override_flag == "true"
    if channel in ("rc", "beta", "nightly", "dev"):
        return True
    return bool(
        re.search(
            r"(?:\d(?:b|a|rc)\d*$|[-.](?:beta|alpha|rc|dev|nightly))",
            tag,
            re.IGNORECASE,
        )
    )


def choose_changelog_base(
    tags: list[str], target_tag: str, channel: str, re_release: bool
) -> tuple[str, str]:
    """Select meaningful previous tag baseline based on release channel."""
    if target_tag in tags:
        idx = tags.index(target_tag)
        older_tags = tags[idx + 1 :]
    else:
        older_tags = [t for t in tags if t != target_tag]

    if not older_tags:
        return "", "initial release — full history"

    stable_tags = [t for t in older_tags if re.match(r"^v?\d+\.\d+\.\d+(?:\.\d+)?$", t)]

    if re_release:
        if is_hotfix_version(target_tag):
            return older_tags[0], f"hotfix changes vs `{older_tags[0]}`"
        if not is_tag_prerelease(target_tag, channel, "auto") and stable_tags:
            return stable_tags[0], f"re-release changes vs `{stable_tags[0]}`"
        return older_tags[0], f"re-release changes vs `{older_tags[0]}`"

    if is_hotfix_version(target_tag):
        return older_tags[0], f"hotfix since `{older_tags[0]}`"

    base_m = re.match(r"^v?(\d+\.\d+\.\d+)", target_tag)
    base_ver = base_m.group(1) if base_m else target_tag.lstrip("v")

    if channel == "stable":
        return (
            (stable_tags[0], f"since last stable (`{stable_tags[0]}`)")
            if stable_tags
            else ("", "initial stable release")
        )
    if channel == "rc":
        same_rcs = [
            t
            for t in older_tags
            if re.match(rf"^v?{re.escape(base_ver)}-?rc\.?\d+$", t, re.IGNORECASE)
        ]
        if same_rcs:
            return same_rcs[0], f"since previous RC (`{same_rcs[0]}`)"
        return (
            (stable_tags[0], f"since `{stable_tags[0]}` (first RC of {base_ver})")
            if stable_tags
            else (older_tags[0], f"since `{older_tags[0]}`")
        )
    if channel == "beta":
        same_betas = [
            t
            for t in older_tags
            if re.match(
                rf"^v?{re.escape(base_ver)}(?:b|-beta\.?)\d+$", t, re.IGNORECASE
            )
        ]
        if same_betas:
            return same_betas[0], f"since previous beta (`{same_betas[0]}`)"
        return (
            (stable_tags[0], f"since `{stable_tags[0]}` (first beta of {base_ver})")
            if stable_tags
            else (older_tags[0], f"since `{older_tags[0]}`")
        )
    return older_tags[0], f"since `{older_tags[0]}`"


def build_impact_banner(
    changelog_from: str, channel: str, target_ref: str, *, is_hotfix: bool = False
) -> tuple[str, int]:
    """Analyze changed file categories & breaking change risk level."""
    diff_range = f"{changelog_from}..{target_ref}" if changelog_from else target_ref
    commits = int(run_git(["rev-list", "--count", diff_range]) or "0")
    changed = [
        f
        for f in run_git(
            ["diff", "--name-only", changelog_from, target_ref]
            if changelog_from
            else ["ls-files"]
        ).splitlines()
        if f.strip()
    ]

    core_cnt = sum(
        1
        for f in changed
        if f.startswith(("custom_components/", "app/", "src/", "crates/"))
        and "/translations/" not in f
    )
    trans_cnt = sum(
        1 for f in changed if "/translations/" in f or f.endswith("strings.json")
    )
    test_cnt = sum(1 for f in changed if f.startswith("tests/"))
    ci_cnt = sum(1 for f in changed if f.startswith((".github/", "scripts/")))
    docs_cnt = sum(1 for f in changed if f.startswith("docs/") or f.endswith(".md"))

    log_msgs = run_git(["log", "--format=%B", diff_range])
    breaking_cnt = len(
        re.findall(
            r"\bBREAKING CHANGE\b|\bBREAKING:\b|^[a-zA-Z]+!:", log_msgs, re.MULTILINE
        )
    )

    severity, alert_type, preamble = (
        "Low",
        "NOTE",
        "Minor updates and code improvements.",
    )
    if breaking_cnt > 0:
        severity, alert_type = "Critical", "CAUTION"
        preamble = f"Contains **{breaking_cnt} breaking change(s)** — review carefully and back up before updating."
    elif core_cnt > 8:
        severity, alert_type = "High", "WARNING"
        preamble = "Contains substantial core codebase changes — verify backups before updating."
    elif core_cnt > 2 or trans_cnt > 5:
        severity, alert_type = "Medium", "TIP"
        preamble = "Contains feature updates and enhancements."

    if is_hotfix:
        preamble = f"🩹 **One-sided critical hotfix release.**  \n> {preamble}"
    elif channel == "rc":
        preamble = f"ℹ️ **Release Candidate (`rc`) build** for final verification.  \n> {preamble}"
    elif channel != "stable":
        preamble = (
            f"ℹ️ **Pre-release `{channel}` build** intended for testing.  \n> {preamble}"
        )

    areas = []
    for icon, label, cnt in (
        ("⚙️", "Core", core_cnt),
        ("🗣️", "Translations", trans_cnt),
        ("🧪", "Tests", test_cnt),
        ("🚀", "CI/CD", ci_cnt),
        ("📖", "Docs", docs_cnt),
    ):
        if cnt:
            pct = round((cnt / max(len(changed), 1)) * 100)
            unit = "file" if cnt == 1 else "files"
            areas.append(f"{icon} {label} ({cnt} {unit} · {pct}%)")

    banner = f"> [!{alert_type}]\n> **Release Risk: {severity}**  \n> {preamble}  \n> **Affected areas:** {' · '.join(areas) if areas else 'Metadata/maintenance only.'}\n"
    return banner, commits


def update_changelog_file(
    version: str,
    from_tag: str,
    target_ref: str,
    repo: str,
    custom_note: str = "",
) -> bool:
    """Prepend or replace the current version section in CHANGELOG.md."""
    cl_path = Path("CHANGELOG.md")
    today = datetime.datetime.now(datetime.UTC).strftime("%Y-%m-%d")
    heading = f"## {version} ({today})"
    commit_lines = collect_commits(from_ref=from_tag, to_ref=target_ref)
    buckets, authors = categorize_commits(commit_lines, repo=repo)
    section = render_changelog(
        buckets,
        authors,
        repo=repo,
        from_tag=from_tag,
        total_raw=len(commit_lines),
        output_format="changelog-md",
        heading=heading,
        custom_note=custom_note,
    )

    existing = (
        cl_path.read_text(encoding="utf-8") if cl_path.is_file() else "# Changelog\n\n"
    )
    ver_pat = re.compile(
        rf"^## {re.escape(version)}(?:\s+\([^)]*\))?\n.*?(?=\n## |\Z)",
        re.MULTILINE | re.DOTALL,
    )
    if ver_pat.search(existing):
        updated = ver_pat.sub(section.rstrip(), existing, count=1)
    elif "# Changelog" in existing:
        updated = existing.replace("# Changelog\n", f"# Changelog\n\n{section}", 1)
    else:
        updated = f"# Changelog\n\n{section}{existing}"

    updated = re.sub(r"\n{3,}", "\n\n", updated).rstrip() + "\n"
    if updated != existing:
        cl_path.write_text(updated, encoding="utf-8")
        return True
    return False


def _fetch_release_stats(repo: str, token: str = "") -> dict[str, int] | None:
    """Fetch total release count and asset download counts from GitHub API."""
    if not repo or "/" not in repo:
        return None
    headers = {"Accept": "application/vnd.github+json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(
        f"https://api.github.com/repos/{repo}/releases?per_page=30",
        headers=headers,
    )
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            releases = json.loads(resp.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError):
        return None
    if not isinstance(releases, list) or not releases:
        return None
    total_downloads = sum(
        int(asset.get("download_count") or 0)
        for rel in releases
        if isinstance(rel, dict)
        for asset in (rel.get("assets") or [])
        if isinstance(asset, dict)
    )
    latest_assets = (
        releases[0].get("assets") or [] if isinstance(releases[0], dict) else []
    )
    latest_downloads = sum(
        int(a.get("download_count") or 0) for a in latest_assets if isinstance(a, dict)
    )
    return {
        "release_count": len(releases),
        "total_downloads": total_downloads,
        "latest_downloads": latest_downloads,
    }


def main() -> int:
    """Compute target version/tag, changelog body, and emit GITHUB_OUTPUT variables."""
    repo = os.environ.get("GITHUB_REPOSITORY", "")
    explicit_tag = os.environ.get("INPUT_TAG_NAME", "").strip()
    if (
        not explicit_tag
        and os.environ.get("GITHUB_EVENT_NAME") == "push"
        and os.environ.get("GITHUB_REF", "").startswith("refs/tags/")
    ):
        explicit_tag = os.environ.get("GITHUB_REF_NAME", "").strip()
    if explicit_tag and re.fullmatch(r"v\d+", explicit_tag):
        gh_out = os.environ.get("GITHUB_OUTPUT")
        if gh_out:
            with open(gh_out, "a", encoding="utf-8") as fh:
                fh.write("skip_release=true\nskip_reason=floating_major_tag\n")
        print(f"Skipping floating major alias tag {explicit_tag}")
        return 0
    channel = (os.environ.get("CHANNEL") or "stable").strip().lower()
    bump_level = (os.environ.get("BUMP_LEVEL") or "patch").strip().lower()
    version_override = os.environ.get("VERSION_OVERRIDE", "").strip()
    re_release = os.environ.get("RE_RELEASE", "false").lower() == "true"
    custom_msg = os.environ.get("CUSTOM_MESSAGE", "").strip()
    pre_flag = os.environ.get("PRERELEASE_FLAG", "auto").strip().lower()

    if explicit_tag:
        version = explicit_tag.lstrip("vV")
        tag = explicit_tag if explicit_tag.startswith("v") else f"v{explicit_tag}"
    elif re_release:
        version = (
            version_override.lstrip("vV") if version_override else get_current_version()
        )
        tag = f"v{version}"
    else:
        version = calculate_version(channel, bump_level, override=version_override)
        tag = f"v{version}"

    is_pre = is_tag_prerelease(tag, channel, pre_flag)
    is_hotfix = is_hotfix_version(version) or bump_level == "hotfix"
    all_tags = sorted(
        {
            t.strip()
            for t in run_git(["tag", "-l"]).splitlines()
            if TAG_RE.match(t.strip())
        },
        key=_version_sort_key,
        reverse=True,
    )
    from_tag, cl_label = choose_changelog_base(all_tags, tag, channel, re_release)
    target_ref = (
        tag
        if (re_release and run_git(["rev-parse", "-q", "--verify", f"refs/tags/{tag}"]))
        else "HEAD"
    )

    commit_lines = collect_commits(from_ref=from_tag, to_ref=target_ref)
    if (
        not re_release
        and not version_override
        and not explicit_tag
        and from_tag
        and len(commit_lines) == 0
    ):
        raw_commits = int(
            run_git(["rev-list", "--count", f"{from_tag}..{target_ref}"]) or "0"
        )
        if raw_commits == 0:
            gh_out = os.environ.get("GITHUB_OUTPUT")
            if gh_out:
                with open(gh_out, "a", encoding="utf-8") as fh:
                    fh.write("skip_release=true\nskip_reason=no_commits\n")
            print(f"Skipping release: 0 commits since {from_tag}")
            return 0
    buckets, authors = categorize_commits(commit_lines, repo=repo)
    changelog_md = render_changelog(
        buckets,
        authors,
        repo=repo,
        from_tag=from_tag,
        to_ref=target_ref,
        total_raw=len(commit_lines),
        output_format="github",
        custom_note=custom_msg,
    ).strip()

    rel_cfg = _read_hermes_release_config()
    want_cl_file = os.environ.get(
        "UPDATE_CHANGELOG_FILE", ""
    ).lower() == "true" or bool(rel_cfg.get("changelog_file"))
    if want_cl_file and not re_release:
        update_changelog_file(version, from_tag, target_ref, repo, custom_msg)

    banner, commit_count = build_impact_banner(
        from_tag, channel, target_ref, is_hotfix=is_hotfix
    )
    title_name = detect_project_title(repo)
    badge = {
        "stable": "![Stable](https://img.shields.io/badge/channel-stable-brightgreen?style=flat-square)",
        "rc": "![RC](https://img.shields.io/badge/channel-rc-yellow?style=flat-square)",
        "beta": "![Beta](https://img.shields.io/badge/channel-beta-orange?style=flat-square)",
    }.get(
        channel,
        "![Nightly](https://img.shields.io/badge/channel-nightly-blue?style=flat-square)",
    )
    if is_hotfix:
        badge += (
            " ![Hotfix](https://img.shields.io/badge/type-hotfix-red?style=flat-square)"
        )

    released_at = datetime.datetime.now(datetime.UTC).strftime("%Y-%m-%d %H:%M UTC")
    parts = [f"# {title_name} {tag}  {badge}", ""]
    if custom_msg:
        parts.extend([f"> {custom_msg}", ""])
    parts.extend(
        [
            banner,
            changelog_md,
            "",
            "| Detail | Value |",
            "|---|---|",
            f"| **Version** | `{version}` |",
            f"| **Channel** | `{channel}`{' (hotfix)' if is_hotfix else ''}{' (re-release)' if re_release else ''} |",
            f"| **Released** | `{released_at}` |",
            f"| **Commits** | `{commit_count}` ({cl_label}) |",
        ]
    )
    if from_tag and repo:
        parts.append(
            f"| **Full Changelog** | [`{from_tag}...{tag}`](https://github.com/{repo}/compare/{from_tag}...{tag}) |"
        )
    stats = _fetch_release_stats(repo, os.environ.get("GH_TOKEN", ""))
    if stats:
        parts.extend(
            [
                "",
                "### 📊 Release & Download Statistics",
                "| Metric | Value |",
                "|---|---|",
                f"| **Published Releases (recent)** | `{stats['release_count']}` |",
                f"| **Total Asset Downloads** | `{stats['total_downloads']:,}` |",
                f"| **Previous Release Downloads** | `{stats['latest_downloads']:,}` |",
            ]
        )
    body = "\n".join(parts) + "\n"
    body_path = (
        Path("/tmp/gh_release_body.md")
        if Path("/tmp").is_dir()
        else Path(tempfile.gettempdir()) / "gh_release_body.md"
    )
    body_path.write_text(body, encoding="utf-8")

    resolved_gh_issues = sorted(
        {num for items in buckets.values() for entry in items for num in entry.get("issues", [])}
    )
    internal_issue_keys = sorted(
        {k for items in buckets.values() for entry in items for k in entry.get("internal_issues", [])}
    )
    gh_out = os.environ.get("GITHUB_OUTPUT")
    if gh_out:
        delim = f"EOF_{uuid.uuid4().hex}"
        with open(gh_out, "a", encoding="utf-8") as fh:
            fh.write(
                f"skip_release=false\nversion={version}\ntag={tag}\nis_prerelease={'true' if is_pre else 'false'}\n"
            )
            fh.write(f"is_hotfix={'true' if is_hotfix else 'false'}\n")
            fh.write(f"channel={channel}\n")
            fh.write(f"resolved_github_issues={','.join(str(n) for n in resolved_gh_issues)}\n")
            fh.write(f"internal_issue_keys={','.join(internal_issue_keys)}\n")
            fh.write(f"from_tag={from_tag}\nbody<<{delim}\n{body}\n{delim}\n")
    print(
        f"Release resolved: tag={tag}, version={version}, prerelease={is_pre}, hotfix={is_hotfix}, re_release={re_release}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
