#!/usr/bin/env python3
"""
Bump add-on version with unified auto-generated changelog.

Delegates commit parsing, deduplication, and categorization to
scripts/generate_changelog.py (synced from FaserF/repo-template).
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = REPO_ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import generate_changelog as gc  # noqa: E402

if sys.platform == "win32":
    try:
        import io

        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
        sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8")
    except (AttributeError, OSError):
        pass

GITHUB_REPO = "https://github.com/FaserF/hassio-addons"


def get_git_remote_url() -> str:
    """Resolve owner/repo and base GitHub URL from git remote origin."""
    try:
        res = subprocess.run(
            ["git", "remote", "get-url", "origin"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=False,
        )
        if res.returncode == 0 and res.stdout.strip():
            url = res.stdout.strip()
            if url.startswith("git@github.com:"):
                url = url.replace("git@github.com:", "https://github.com/")
            if url.endswith(".git"):
                url = url[:-4]
            return url
    except (OSError, subprocess.SubprocessError):
        pass
    return GITHUB_REPO


def _repo_slug_from_url(url: str) -> str:
    from urllib.parse import urlparse

    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    if (host == "github.com" or host.endswith(".github.com")) and parsed.path:
        slug = parsed.path.strip("/")
        if slug:
            return slug
    return "FaserF/hassio-addons"


def _candidate_addon_paths(addon_path: str) -> list[str]:
    clean = addon_path.rstrip("/\\")
    name = os.path.basename(clean)
    paths = [clean, f".dev/{name}", f".unsupported/{name}"]
    sp_file = Path("/tmp/edge_source_paths.json")
    if sp_file.is_file():
        try:
            sp_map = json.loads(sp_file.read_text(encoding="utf-8"))
            if isinstance(sp_map, dict) and isinstance(sp_map.get(name), list):
                paths.extend(str(p) for p in sp_map[name])
        except (OSError, json.JSONDecodeError):
            pass
    return list(dict.fromkeys(p for p in paths if p))


def _read_addon_slug(addon_path: str) -> str:
    name = os.path.basename(addon_path.rstrip("/\\"))
    cfg = Path(addon_path) / "config.yaml"
    if cfg.is_file():
        for line in cfg.read_text(encoding="utf-8", errors="ignore").splitlines():
            if line.startswith("slug:"):
                return line.split(":", 1)[1].strip().strip("\"'")
    return name


def _read_addon_deprecation_meta(addon_path: str) -> tuple[bool, str]:
    """Return (is_deprecated, replacement_url) from config.yaml or path."""
    is_deprecated = ".unsupported" in addon_path.replace("\\", "/")
    replacement_url = ""
    cfg = Path(addon_path) / "config.yaml"
    if cfg.is_file():
        for line in cfg.read_text(encoding="utf-8", errors="ignore").splitlines():
            stripped = line.strip()
            low = stripped.lower()
            if (
                (low.startswith("stage:") and "deprecated" in low)
                or (low.startswith("description:") and "[deprecated]" in low)
                or (low.startswith("name:") and "(deprecated)" in low)
            ):
                is_deprecated = True
            elif stripped.startswith("url:"):
                replacement_url = stripped.split(":", 1)[1].strip().strip("\"'")
    return is_deprecated, replacement_url


def find_baseline_ref(
    addon_path: str,
    *,
    is_dev: bool = False,
    changelog_only: bool = False,
    since_ref: str = "",
) -> str:
    """Locate the previous release ref for an add-on across root, .dev/, and .unsupported/."""
    if since_ref:
        return since_ref

    addon_name = os.path.basename(addon_path.rstrip("/\\"))
    addon_slug = _read_addon_slug(addon_path)
    candidate_paths = _candidate_addon_paths(addon_path)
    config_paths = [f"{p}/config.yaml" for p in candidate_paths]

    try:
        tags_out = subprocess.check_output(
            ["git", "tag", "--sort=-creatordate"],
            stderr=subprocess.DEVNULL,
            text=True,
        ).splitlines()
        addon_tags = [
            t.strip() for t in tags_out if t.strip().startswith((f"{addon_name}-", f"{addon_slug}-", f"v{addon_name}-"))
        ]
        if addon_tags:
            return addon_tags[0]
    except (OSError, subprocess.SubprocessError):
        pass

    if is_dev:
        # On edge, baseline is the latest stable version commit on master (HEAD)
        for pattern in [f"release({addon_name})", f"release({addon_slug})"]:
            res = subprocess.run(
                [
                    "git",
                    "log",
                    "-n",
                    "1",
                    "--fixed-strings",
                    f"--grep={pattern}",
                    "--pretty=format:%H",
                ],
                capture_output=True,
                text=True,
                check=False,
            )
            if res.returncode == 0 and res.stdout.strip():
                return res.stdout.strip()
        res = subprocess.run(
            ["git", "log", "-n", "1", "--pretty=format:%H", "--", *config_paths],
            capture_output=True,
            text=True,
            check=False,
        )
        if res.returncode == 0 and res.stdout.strip():
            return res.stdout.strip()
        return ""

    skip_count = "1" if changelog_only else "0"
    for pattern in [f"release({addon_name})", f"release({addon_slug})"]:
        res = subprocess.run(
            [
                "git",
                "log",
                "-n",
                "1",
                f"--skip={skip_count}",
                "--fixed-strings",
                f"--grep={pattern}",
                "--pretty=format:%H",
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        if res.returncode == 0 and res.stdout.strip():
            return res.stdout.strip()

    res = subprocess.run(
        [
            "git",
            "log",
            "-n",
            "1",
            f"--skip={skip_count}",
            "--pretty=format:%H",
            "--",
            *config_paths,
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    return res.stdout.strip() if res.returncode == 0 else ""


def parse_version(version_str: str) -> tuple[int, int, int, int, bool]:
    """Parse X.Y.Z[.H][-dev...] into (major, minor, patch, hotfix, is_dev)."""
    version_base = version_str.split("+")[0]
    is_dev = "-dev" in version_base
    clean = version_base.split("-dev")[0].strip().lstrip("vV")
    parts = clean.split(".")
    if len(parts) not in (3, 4):
        raise ValueError(f"Invalid version format: {version_str}")
    hf = int(parts[3]) if len(parts) == 4 else 0
    return int(parts[0]), int(parts[1]), int(parts[2]), hf, is_dev


def update_image_tag(content: str, addon_path: str, is_dev: bool) -> str:
    """Toggle image tag in config.yaml based on dev status."""
    slug_match = re.search(r"^slug:\s*([\w-]+)", content, re.MULTILINE)
    slug = slug_match.group(1) if slug_match else os.path.basename(addon_path.rstrip("/\\"))
    if "sap-abap-cloud-dev" in addon_path:
        return content

    if is_dev:
        content = re.sub(r"^(\s*)image:.*$\n?", "", content, flags=re.MULTILINE)
        content = re.sub(r"^(\s*)#\s*image:.*$\n?", "", content, flags=re.MULTILINE)
        return content

    correct_image = f"image: ghcr.io/faserf/hassio-addons-{slug.lower()}-{{arch}}"
    image_match = re.search(r"^image:\s*(.+)$", content, re.MULTILINE)
    if image_match:
        existing = image_match.group(1).strip().strip("\"'")
        if existing != correct_image.replace("image: ", ""):
            content = re.sub(r"^image:\s*.+$", correct_image, content, flags=re.MULTILINE)
    elif "# image: local build only" in content:
        content = content.replace("# image: local build only", correct_image)
    else:
        content = re.sub(r"^(slug: .*)$", f"\\1\n{correct_image}", content, flags=re.MULTILINE)
    return content


def generate_changelog_entry(
    version: str,
    addon_path: str,
    changelog_message: str | None = None,
    *,
    is_dev: bool = False,
    changelog_only: bool = False,
    since_ref: str = "",
    to_ref: str = "HEAD",
    allow_api: bool = True,
) -> str:
    """Generate a structured changelog section using scripts/generate_changelog.py."""
    entry_date = datetime.now().strftime("%Y-%m-%d")
    addon_slug = _read_addon_slug(addon_path)
    candidate_paths = _candidate_addon_paths(addon_path)
    heading = f"## {version} ({entry_date})"
    caution = ""
    is_deprecated, replacement_url = _read_addon_deprecation_meta(addon_path)
    if is_deprecated:
        caution = (
            "> [!CAUTION]\n"
            "> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.\n"
            "> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on."
        )
        if replacement_url and "hassio-addons" not in replacement_url:
            caution += f"\n> Replacement repository: [{replacement_url}]({replacement_url})"
    elif "traderepublic" in addon_path:
        caution = (
            "> [!CAUTION]\n"
            "> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, "
            "you MUST re-authenticate in the Trade Republic Web UI to sync your session."
        )

    repo_url = get_git_remote_url()
    repo_slug = _repo_slug_from_url(repo_url)
    baseline = find_baseline_ref(
        addon_path,
        is_dev=is_dev,
        changelog_only=changelog_only,
        since_ref=since_ref,
    )
    commit_lines = gc.collect_commits(
        from_ref=baseline,
        to_ref=to_ref,
        paths=candidate_paths,
        max_count=400 if not baseline else 2000,
    )
    buckets, authors = gc.categorize_commits(
        commit_lines,
        repo=repo_slug,
        addon_slug=addon_slug,
        allow_api=allow_api,
    )
    # Drop entries explicitly scoped to sibling add-ons in the monorepo
    sibling_dirs = {
        d.name.lower()
        for parent in (REPO_ROOT, REPO_ROOT / ".dev", REPO_ROOT / ".unsupported")
        if parent.is_dir()
        for d in parent.iterdir()
        if d.is_dir() and not d.name.startswith(".") and (d / "config.yaml").is_file()
    } - {addon_slug.lower(), os.path.basename(addon_path.rstrip("/\\")).lower()}
    for cat_items in buckets.values():
        cat_items[:] = [
            it
            for it in cat_items
            if not (
                (m_sc := re.match(r"^\*\*([^*:]+):\*\*", it["display"]))
                and any(s.strip().lower() in sibling_dirs for s in m_sc.group(1).split(","))
            )
        ]

    has_items = any(bool(buckets[k]) for k in gc.CATEGORY_ORDER)
    latest_highlight = gc.format_latest_commit(commit_lines, repo=repo_slug, commit_authors=authors) if is_dev else ""
    if not has_items and is_dev:
        head_sha = subprocess.run(
            ["git", "log", "-1", "--format=%h", "--", *candidate_paths],
            capture_output=True,
            text=True,
            check=False,
        ).stdout.strip()
        sha_link = f"[`{head_sha}`]({repo_url}/commit/{head_sha})" if head_sha else "`HEAD`"
        base_ver = version.split("-dev")[0]
        parts = [heading, ""]
        if caution:
            parts.extend([caution, ""])
        if latest_highlight:
            parts.extend([f"> 🚀 **Latest Edge Update Trigger:** {latest_highlight}", ""])
        parts.append(f"- Edge development build tracking `master` toward `{base_ver}` ({sha_link})")
        return "\n".join(parts) + "\n\n"

    return (
        gc.render_changelog(
            buckets,
            authors,
            repo=repo_slug,
            from_tag=baseline,
            total_raw=len(commit_lines),
            output_format="changelog-md",
            heading=heading,
            caution=caution,
            custom_note=changelog_message or "",
            latest_highlight=latest_highlight,
        ).rstrip()
        + "\n\n"
    )


def _upsert_changelog_section(
    existing_changelog: str,
    new_version: str,
    new_entry: str,
    *,
    is_dev: bool,
) -> str:
    """Insert or replace a version section cleanly inside CHANGELOG.md."""
    base_ver = new_version.split("-dev")[0]
    if is_dev:
        dev_pat = re.compile(
            rf"^## {re.escape(base_ver)}-dev[^\n]*\n.*?(?=\n## |\Z)",
            re.MULTILINE | re.DOTALL,
        )
        if dev_pat.search(existing_changelog):
            updated = dev_pat.sub(new_entry.rstrip(), existing_changelog, count=1)
            return re.sub(r"\n{3,}", "\n\n", updated).rstrip() + "\n"

    exact_pat = re.compile(
        rf"^## {re.escape(new_version)}(?:\s+\([^)]*\))?\n.*?(?=\n## |\Z)",
        re.MULTILINE | re.DOTALL,
    )
    if exact_pat.search(existing_changelog):
        updated = exact_pat.sub(new_entry.rstrip(), existing_changelog, count=1)
        return re.sub(r"\n{3,}", "\n\n", updated).rstrip() + "\n"

    if existing_changelog.startswith("# Changelog"):
        body = existing_changelog[len("# Changelog") :].lstrip("\n")
        updated = f"# Changelog\n\n{new_entry.rstrip()}\n\n{body}"
    else:
        updated = f"# Changelog\n\n{new_entry.rstrip()}\n\n{existing_changelog.lstrip()}"
    return re.sub(r"\n{3,}", "\n\n", updated).rstrip() + "\n"


def bump_version(
    addon_path: str,
    increment: str,
    changelog_message: str | None = None,
    set_dev: bool = False,
    force_changelog: bool = False,
    changelog_only: bool = False,
    target_version: str | None = None,
    since_ref: str = "",
    to_ref: str = "HEAD",
    allow_api: bool = True,
) -> str:
    """Bump add-on version in config.yaml and update CHANGELOG.md."""
    config_path = os.path.join(addon_path, "config.yaml")
    if not os.path.exists(config_path):
        config_path = os.path.join(addon_path, "config.json")
    if not os.path.exists(config_path):
        print(f"❌ Error: Config file not found in {addon_path}")
        sys.exit(1)

    content = Path(config_path).read_text(encoding="utf-8")
    version_pattern = r"""^(version:\s*["']?)([0-9]+\.[0-9]+\.[0-9]+(?:\.[0-9]+)?(?:-dev(?:-[^"'\s]+)?)?)(["']?)"""
    match = re.search(version_pattern, content, re.MULTILINE)
    if not match:
        print("❌ Error: Could not find version in config file")
        sys.exit(1)

    current_version = match.group(2)
    major, minor, patch, hotfix, is_dev = parse_version(current_version)

    if target_version:
        new_version = target_version
    elif changelog_only:
        new_version = current_version
    elif is_dev and not set_dev:
        new_version = f"{major}.{minor}.{patch}"
    else:
        if increment == "hotfix":
            new_base = f"{major}.{minor}.{patch}.{hotfix + 1}"
        elif increment == "major":
            new_base = f"{major + 1}.0.0"
        elif increment == "minor":
            new_base = f"{major}.{minor + 1}.0"
        elif increment == "patch":
            new_base = f"{major}.{minor}.{patch + 1}"
        else:
            print(f"❌ Error: Unknown increment type {increment}")
            sys.exit(1)

        if set_dev:
            candidate_paths = _candidate_addon_paths(addon_path)
            sha = subprocess.run(
                ["git", "log", "-1", "--format=%h", "--", *candidate_paths],
                capture_output=True,
                text=True,
                check=False,
            ).stdout.strip()[:7]
            ts = datetime.now().strftime("%Y%m%d-%H%M")
            new_version = f"{new_base}-dev-{ts}-{sha}" if sha else f"{new_base}-dev-{ts}"
        else:
            new_version = new_base

    if not changelog_only:
        new_content = content.replace(match.group(0), f"{match.group(1)}{new_version}{match.group(3)}", 1)
        new_content = update_image_tag(new_content, addon_path, is_dev=set_dev)
        Path(config_path).write_text(new_content, encoding="utf-8")

    if not set_dev or force_changelog:
        cl_path = Path(addon_path) / "CHANGELOG.md"
        new_entry = generate_changelog_entry(
            new_version,
            addon_path,
            changelog_message,
            is_dev=set_dev,
            changelog_only=changelog_only,
            since_ref=since_ref,
            to_ref=to_ref,
            allow_api=allow_api,
        )
        if cl_path.is_file():
            existing = cl_path.read_text(encoding="utf-8")
            updated = _upsert_changelog_section(existing, new_version, new_entry, is_dev=set_dev)
            cl_path.write_text(updated, encoding="utf-8")
        else:
            cl_path.write_text(f"# Changelog\n\n{new_entry.rstrip()}\n", encoding="utf-8")

    print(f"✅ {'Dev bump' if set_dev else 'Bumped'} {addon_path} to {new_version}")
    return new_version


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Bump add-on version with auto-generated changelog")
    parser.add_argument("addon", help="Path to add-on directory")
    parser.add_argument(
        "increment",
        choices=["major", "minor", "patch", "hotfix"],
        help="Version increment type",
    )
    parser.add_argument("--message", help="Additional changelog message", default=None)
    parser.add_argument("--dev", action="store_true", help="Set version to dev (e.g., 1.2.3-dev)")
    parser.add_argument(
        "--changelog",
        action="store_true",
        help="Force changelog generation (even for dev)",
    )
    parser.add_argument(
        "--changelog-only",
        action="store_true",
        help="Only update Changelog (do not modify config.yaml)",
    )
    parser.add_argument(
        "--target-version",
        help="Specify exact version (bypass increment logic)",
        default=None,
    )
    parser.add_argument("--since-ref", help="Explicit baseline git ref", default="")
    parser.add_argument("--to-ref", help="Explicit end git ref", default="HEAD")
    parser.add_argument(
        "--no-api",
        action="store_true",
        help="Disable GitHub API lookups during changelog generation",
    )

    args = parser.parse_args()
    bump_version(
        args.addon,
        args.increment,
        args.message,
        args.dev,
        args.changelog,
        args.changelog_only,
        args.target_version,
        since_ref=args.since_ref,
        to_ref=args.to_ref,
        allow_api=not args.no_api,
    )
