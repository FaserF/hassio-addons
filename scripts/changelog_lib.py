#!/usr/bin/env python3
"""Shared commit collection, filtering, linkification, and classification helpers."""

from __future__ import annotations

import json
import logging
import os
import re
import subprocess
import urllib.error
import urllib.request
from typing import Any

__version__ = "12.6.5"

NOISE_PATTERNS = [
    r"^\s*$",
    r"^(Update|Aktualisier[et]?|Add|Adds|Adde|Delete|Deletes|Remove|Removes|Rename|Renames|Move|Moves|Fix|Edit|Change|Modify)\s+[\w\-\.\/]+\.\w{1,10}\s*$",
    r"^Merge (pull request|branch|remote-tracking branch)\b",
    r"^Merge from\b",
    r"^(chore|build|ci|release)(\([^)]*\))?:\s*(bump|release|version|v?\d+\.\d+)",
    r"^chore:\s*bump versions for all addons\b",
    r"^(bump|release)(\s+version)?\s+v?\d",
    r"^v?\d+\.\d+\.\d+(?:\.\d+)?(?:[-+.\w]+)?\s*$",
    r"^\[skip[- ]ci\]",
    r"^chore: regenerate (manifest|connections|changelog)\b",
    r"^chore: prepare edge branch for local builds\b",
    r"^chore: remove unsupported Apps from edge\b",
    r"^docs: auto-update documentation standards\b",
    r"^style:\s*auto-fix\b",
    r"standardize workflows,\s*issue triage",
    r"auto-remediate exposed credentials",
    r'^Revert "fix\(security\): auto-remediate',
    r"^(?:apply|fix)\s+(?:ruff|black|isort|prettier|flake8|mypy|e\d+)\b",
    r"^restore\s+\S+\s+mangled by security-scanner",
    r"^(auto.?generated?|automated?|bot:)\b",
    r'^Revert "Revert',
    r"^Initial commit\s*$",
    r"^WIP\b",
    r"^(?:small|minor)\s+fix(?:es)?\s*$",
    r"^.{1,3}$",
    r"\[skip[- ]ci\]\s*$",
]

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

CATEGORY_ORDER = [
    "breaking",
    "feat",
    "fix",
    "security",
    "perf",
    "ui",
    "docs",
    "refactor",
    "test",
    "ci",
    "chore",
    "other",
]
USER_CATEGORIES = ["feat", "fix", "security", "perf", "ui", "docs"]
INTERNAL_CATEGORIES = ["refactor", "test", "ci", "chore", "other"]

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

SCOPE_MAP = {
    "ui": "ui",
    "translation": "ui",
    "translations": "ui",
    "translate": "ui",
    "i18n": "ui",
    "locale": "ui",
    "l10n": "ui",
    "docs": "docs",
    "readme": "docs",
    "test": "test",
    "tests": "test",
    "ci": "ci",
    "lint": "ci",
    "linter": "ci",
    "workflow": "ci",
    "actions": "ci",
    "release": "ci",
    "version_manager": "ci",
    "openhands": "ci",
    "renovate": "chore",
    "deps": "chore",
    "dependencies": "chore",
    "mcp": "feat",
    "mcphub": "feat",
    "connector": "feat",
    "connectors": "feat",
    "plugin": "feat",
    "plugins": "feat",
}
INTERNAL_SCOPES = {
    "ci",
    "lint",
    "linter",
    "release",
    "workflow",
    "actions",
    "tests",
    "test",
    "version_manager",
    "openhands",
    "renovate",
    "deps",
    "dependencies",
}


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


def linkify_references(text: str, repo: str) -> str:
    """Linkify standalone #123 PR/issue references when repo is known."""
    if not repo:
        return text
    return re.sub(r"(?<![/\w\[])#(\d+)\b", rf"[#\1](https://github.com/{repo}/issues/\1)", text)


def extract_resolved_issues(text: str) -> list[int]:
    """Extract issue numbers referenced with Fixes/Closes/Resolves #N."""
    matches = re.findall(
        r"\b(?:fix(?:e[sd])?|close[sd]?|resolve[sd]?)\s+(?<![/\w])#(\d+)\b",
        text,
        re.IGNORECASE,
    )
    return sorted({int(m) for m in matches})


_INTERNAL_BLOCKED_PREFIXES = frozenset(
    {
        "UTF",
        "ISO",
        "SHA",
        "MD",
        "HTTP",
        "HTTPS",
        "TLS",
        "SSL",
        "AES",
        "RSA",
        "CVE",
        "CWE",
        "RFC",
        "PEP",
        "PSR",
        "IEEE",
        "HDMI",
        "USB",
        "API",
        "SDK",
        "CPU",
        "GPU",
        "RAM",
        "SSD",
        "NVME",
        "ARM",
        "WIN",
        "MAC",
        "IOS",
        "PR",
        "GH",
    }
)
_INTERNAL_PAREN_RE = re.compile(
    r"\s*\(\s*(?:fix(?:e[sd])?|close[sd]?|resolve[sd]?|refs?|see|part\s+of)\s*:?\s+([A-Z]{2,6}-\d+)(?:\s*,\s*[A-Z]{2,6}-\d+)*\s*\)",
    re.IGNORECASE,
)
_INTERNAL_BRACKET_RE = re.compile(r"\s*\[\s*([A-Z]{2,6}-\d+)\s*\]")
_INTERNAL_KEY_RE = re.compile(r"(?<![A-Za-z0-9#/_-])([A-Z]{2,6}-\d+)(?![A-Za-z0-9_-])")


def extract_internal_issue_refs(text: str) -> list[str]:
    """Extract non-blocked internal Scrum keys (e.g. CEV-42, SEN-12) from commit text."""
    out: list[str] = []
    for m in _INTERNAL_KEY_RE.finditer(str(text or "")):
        key = m.group(1)
        prefix, num = key.split("-", 1)
        if prefix in _INTERNAL_BLOCKED_PREFIXES or int(num) <= 0:
            continue
        if key not in out:
            out.append(key)
    return out


def strip_internal_issue_refs(text: str) -> str:
    """Remove internal Scrum keys from public GitHub release notes and CHANGELOG.md."""
    out = str(text or "")
    if not out:
        return ""

    def _allowed(k: str) -> bool:
        p, n = k.split("-", 1)
        return p not in _INTERNAL_BLOCKED_PREFIXES and int(n) > 0

    out = _INTERNAL_PAREN_RE.sub(
        lambda m: "" if all(_allowed(k) for k in re.findall(r"[A-Z]{2,6}-\d+", m.group(0))) else m.group(0),
        out,
    )
    out = _INTERNAL_BRACKET_RE.sub(lambda m: "" if _allowed(m.group(1)) else m.group(0), out)
    out = re.sub(
        r"(?:^|\s)(?:fix(?:e[sd])?|close[sd]?|resolve[sd]?|refs?|see|part\s+of)\s*:?\s+([A-Z]{2,6}-\d+)(?=\s|$|[,.;:])",
        lambda m: (" " if m.group(0).startswith(" ") else "") if _allowed(m.group(1)) else m.group(0),
        out,
        flags=re.IGNORECASE,
    )
    out = _INTERNAL_KEY_RE.sub(lambda m: "" if _allowed(m.group(1)) else m.group(0), out)
    out = re.sub(r"[ \t]{2,}", " ", out)
    out = re.sub(r"\s+([,.;:!?])", r"\1", out)
    return out.strip()


try:
    from scripts.github_api import GitHubScriptError, github_request
except ImportError:
    from github_api import GitHubScriptError, github_request  # type: ignore[no-redef]


def _github_api_json(url: str) -> Any:
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN") or ""
    return github_request(
        url,
        token=token,
        timeout=8.0,
        cache_ttl=3600.0,
        user_agent="generate-changelog",
    )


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
        try:
            data = _github_api_json(f"https://api.github.com/repos/{repo}/commits/{commit_hash}")
            if isinstance(data, dict) and isinstance(data.get("author"), dict):
                login = data["author"].get("login")
            if not login:
                pulls = _github_api_json(f"https://api.github.com/repos/{repo}/commits/{commit_hash}/pulls")
                if isinstance(pulls, list) and pulls:
                    user = pulls[0].get("user") or {}
                    if isinstance(user, dict) and user.get("login"):
                        login = user["login"]
        except (
            GitHubScriptError,
            urllib.error.URLError,
            TimeoutError,
            json.JSONDecodeError,
            ValueError,
        ) as err:
            logging.getLogger(__name__).debug("GitHub author lookup failed for %s: %s", commit_hash, err)

    cache[cache_key] = login
    return login, author_name


def humanize_display(text: str) -> str:
    """Clean commit formatting remnants for user-facing changelog entries."""
    cleaned = re.sub(r"\s*\[skip[\s-][^\]]+\]\s*", " ", text, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    cleaned = re.sub(r"(?<!\.)\.$", "", cleaned).strip()
    return cleaned


def collect_commits(
    from_ref: str = "",
    to_ref: str = "HEAD",
    paths: list[str] | None = None,
    max_count: int = 2000,
    cwd: str | None = None,
    since: str = "",
    until: str = "",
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
    if since:
        git_args.append(f"--since={since}")
    if until:
        git_args.append(f"--until={until}")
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
        ]
        if since:
            follow_args.append(f"--since={since}")
        if until:
            follow_args.append(f"--until={until}")
        follow_args.extend(["--", clean_paths[0]])
        try:
            follow_out = subprocess.check_output(follow_args, stderr=subprocess.DEVNULL, cwd=cwd).decode(
                "utf-8", errors="ignore"
            )
            lines = [line.strip() for line in follow_out.splitlines() if line.strip()]
        except subprocess.CalledProcessError as err:
            logging.getLogger(__name__).debug("git log --follow failed for %s: %s", clean_paths[0], err)
    return lines


def classify_unconventional(msg: str) -> str:
    """Classify non-conventional commit subjects accurately."""
    msg_lower = msg.lower()
    if any(
        w in msg_lower
        for w in [
            "ci",
            "linter",
            "lint",
            "ruff",
            "prettier",
            "black",
            "isort",
            "flake8",
            "mypy",
            "pipeline",
            "workflow",
            "github action",
            "generate_changelog",
            "changelog",
        ]
    ):
        return "ci"
    if any(w in msg_lower for w in ["test", "spec", "unit test", "pytest"]):
        return "test"
    if any(w in msg_lower for w in ["general fix", "small fix", "bug fix", "fixes", "fixed"]) or re.search(
        r"\bfix(es|ed)?\b", msg_lower
    ):
        return "fix"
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
    ) or (
        msg_lower.startswith(("add ", "adds ", "expose ", "exposed "))
        and not any(w in msg_lower for w in ("exception", "missing", "noqa"))
    ):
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
    if any(w in msg_lower for w in ["ui", "ux", "layout", "theme", "translation", "strings", "lang"]):
        return "ui"
    return "other"
