"""Asset selection and SHA-256 checksum resolution (digest -> SHA256SUMS.txt)."""

from __future__ import annotations

import fnmatch
import re
from pathlib import PurePosixPath

from .models import AssetSelection, ReleaseAsset, ReleaseInfo

_HEX64_RE = re.compile(r"^[0-9a-fA-F]{64}$")


def parse_digest(raw: str | None) -> str | None:
    """Extract lowercase 64-char hex SHA-256 from GitHub asset digest field."""
    if not raw:
        return None
    text = raw.strip()
    if text.lower().startswith("sha256:"):
        text = text[7:].strip()
    if _HEX64_RE.match(text):
        return text.lower()
    return None


def parse_sha256sums(raw_text: str, asset_name: str) -> str | None:
    """Match asset_name by basename against a SHA256SUMS.txt file."""
    target_base = PurePosixPath(asset_name.replace("\\", "/")).name.lower()
    for line in raw_text.splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        parts = stripped.split(maxsplit=1)
        if len(parts) < 2:
            continue
        digest, raw_path = parts[0], parts[1].strip().lstrip("*")
        if not _HEX64_RE.match(digest):
            continue
        entry_base = PurePosixPath(raw_path.replace("\\", "/")).name.lower()
        if entry_base == target_base:
            return digest.lower()
    return None


def _matches_qualifier(name_low: str, value: str | None) -> bool:
    if not value:
        return True
    return value.strip().lower() in name_low


def select_asset(
    release: ReleaseInfo,
    *,
    exact_name: str | None = None,
    patterns: list[str] | None = None,
    abi: str | None = None,
    flavor: str | None = None,
    os_name: str | None = None,
    arch: str | None = None,
    sha256sums_text: str | None = None,
) -> AssetSelection:
    """Select the best matching release asset and resolve its expected SHA-256."""
    checksum_url: str | None = None
    for item in release.assets:
        if item.name.upper() == "SHA256SUMS.TXT":
            checksum_url = item.browser_download_url
            break

    chosen: ReleaseAsset | None = None
    if exact_name:
        target_low = exact_name.strip().lower()
        for item in release.assets:
            if item.name.lower() == target_low:
                chosen = item
                break
    else:
        pats = [p.lower() for p in (patterns or ["*"])]
        candidates: list[tuple[int, ReleaseAsset]] = []
        for item in release.assets:
            if item.name.upper() == "SHA256SUMS.TXT":
                continue
            low = item.name.lower()
            if not any(fnmatch.fnmatch(low, pat) for pat in pats):
                continue
            if not _matches_qualifier(low, abi):
                continue
            if not _matches_qualifier(low, flavor):
                continue
            if not _matches_qualifier(low, os_name):
                continue
            if not _matches_qualifier(low, arch):
                continue
            score = sum(
                1
                for q in (abi, flavor, os_name, arch)
                if q and q.strip().lower() in low
            )
            candidates.append((score, item))
        if candidates:
            candidates.sort(
                key=lambda pair: (-pair[0], len(pair[1].name), pair[1].name)
            )
            chosen = candidates[0][1]

    if chosen is None:
        return AssetSelection(asset=None, sha256=None, checksum_url=checksum_url)

    sha = parse_digest(chosen.digest)
    if sha is None and sha256sums_text:
        sha = parse_sha256sums(sha256sums_text, chosen.name)

    return AssetSelection(asset=chosen, sha256=sha, checksum_url=checksum_url)
