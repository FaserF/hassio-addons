"""CHANGELOG.md parser (Keep-a-Changelog ## [x.y.z]) and summary helpers."""

from __future__ import annotations

import re

from .models import ReleaseInfo
from .version import normalize_version

_HEADING_RE = re.compile(
    r"^##\s+\[?v?([0-9][0-9A-Za-z._-]*)\]?(?:\s*[-–—]\s*(\d{4}-\d{2}-\d{2}))?.*$",
    re.MULTILINE,
)
_PRERELEASE_RE = re.compile(r"-(alpha|a|beta|b|rc|dev)([-.]?\d+)?", re.IGNORECASE)


def parse_changelog_sections(markdown_text: str) -> dict[str, tuple[str, str]]:
    """Return {normalized_version: (date_str, body_markdown)} from CHANGELOG.md."""
    if not markdown_text:
        return {}
    matches = list(_HEADING_RE.finditer(markdown_text))
    sections: dict[str, tuple[str, str]] = {}
    for idx, match in enumerate(matches):
        ver = normalize_version(match.group(1))
        if not ver or ver.lower() == "unreleased":
            continue
        date_str = (match.group(2) or "").strip()
        start = match.end()
        end = matches[idx + 1].start() if idx + 1 < len(matches) else len(markdown_text)
        body = markdown_text[start:end].strip()
        sections[ver] = (date_str, body)
    return sections


def releases_from_changelog(
    markdown_text: str,
    *,
    owner_repo: str = "",
) -> list[ReleaseInfo]:
    """Build synthetic ReleaseInfo records from a raw CHANGELOG.md file."""
    sections = parse_changelog_sections(markdown_text)
    releases: list[ReleaseInfo] = []
    for ver, (date_str, body) in sections.items():
        tag = f"v{ver}"
        published = f"{date_str}T00:00:00Z" if date_str else ""
        html_url = (
            f"https://github.com/{owner_repo}/releases/tag/{tag}" if owner_repo else ""
        )
        releases.append(
            ReleaseInfo(
                tag_name=tag,
                name=tag,
                prerelease=bool(_PRERELEASE_RE.search(ver)),
                draft=False,
                published_at=published,
                html_url=html_url,
                body=body,
                assets=[],
            )
        )
    return releases


def supplement_bodies_from_changelog(
    releases: list[ReleaseInfo],
    markdown_text: str,
) -> list[ReleaseInfo]:
    """Fill empty release bodies from matching CHANGELOG.md sections."""
    sections = parse_changelog_sections(markdown_text)
    if not sections:
        return releases
    for rel in releases:
        if rel.body.strip():
            continue
        key = normalize_version(rel.tag_name)
        entry = sections.get(key)
        if entry and entry[1]:
            rel.body = entry[1]
    return releases


def extract_release_summary(body: str | None, max_len: int = 255) -> str | None:
    """Extract first non-empty markdown paragraph as a concise summary."""
    if not body or not isinstance(body, str):
        return None
    for para in body.split("\n\n"):
        cleaned = para.strip()
        if cleaned:
            if len(cleaned) > max_len:
                return cleaned[: max_len - 3] + "..."
            return cleaned
    return None
