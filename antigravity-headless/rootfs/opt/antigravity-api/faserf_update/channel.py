"""Channel classification, candidate selection, and changelog aggregation."""

from __future__ import annotations

import re
from collections.abc import Callable

from .models import Channel, ReleaseInfo
from .version import compare_versions, is_dev_sha, is_mutable_tag, normalize_version

_DEV_TAG_RE = re.compile(r"(^|[-.])dev([-.]|\d|$)", re.IGNORECASE)
_BETA_TAG_RE = re.compile(r"-(alpha|a|beta|b|rc)([-.]?\d+)?", re.IGNORECASE)


def classify_release(release: ReleaseInfo) -> Channel:
    """Classify a release into stable, beta, or dev."""
    norm = normalize_version(release.tag_name)
    if is_dev_sha(norm) or _DEV_TAG_RE.search(norm):
        return "dev"
    if release.prerelease or _BETA_TAG_RE.search(norm):
        return "beta"
    return "stable"


def channel_allows(channel: Channel, release_channel: Channel) -> bool:
    """Return True if a subscription channel accepts releases of release_channel."""
    if channel == "dev":
        return True
    if channel == "beta":
        return release_channel in ("stable", "beta")
    return release_channel == "stable"


def _release_sort_key_cmp(a: ReleaseInfo, b: ReleaseInfo) -> int:
    cmp_val = compare_versions(
        a.tag_name,
        b.tag_name,
        a_published=a.published_at,
        b_published=b.published_at,
    )
    if cmp_val is not None and cmp_val != 0:
        return cmp_val
    if a.published_at < b.published_at:
        return -1
    if a.published_at > b.published_at:
        return 1
    return 0


def filter_eligible(
    releases: list[ReleaseInfo],
    *,
    channel: Channel = "stable",
    installed_version: str = "",
    installed_published: str | None = None,
    require_asset: bool = False,
    asset_matcher: Callable[[ReleaseInfo], bool] | None = None,
) -> list[ReleaseInfo]:
    """Return all eligible releases strictly newer than installed, newest first."""
    from functools import cmp_to_key

    eligible: list[ReleaseInfo] = []
    for rel in releases:
        if rel.draft or is_mutable_tag(rel.tag_name):
            continue
        if not channel_allows(channel, classify_release(rel)):
            continue
        if require_asset:
            if asset_matcher is not None:
                if not asset_matcher(rel):
                    continue
            elif not rel.assets:
                continue
        if installed_version:
            cmp_val = compare_versions(
                rel.tag_name,
                installed_version,
                a_published=rel.published_at,
                b_published=installed_published,
            )
            if cmp_val is None or cmp_val <= 0:
                continue
        eligible.append(rel)

    eligible.sort(key=cmp_to_key(_release_sort_key_cmp), reverse=True)
    return eligible


def select_candidate(
    releases: list[ReleaseInfo],
    *,
    channel: Channel = "stable",
    installed_version: str = "",
    installed_published: str | None = None,
    require_asset: bool = False,
    asset_matcher: Callable[[ReleaseInfo], bool] | None = None,
    skip_version: str | None = None,
) -> tuple[ReleaseInfo | None, list[ReleaseInfo], str | None]:
    """Return (target, between_releases_newest_first, skipped_version)."""
    eligible = filter_eligible(
        releases,
        channel=channel,
        installed_version=installed_version,
        installed_published=installed_published,
        require_asset=require_asset,
        asset_matcher=asset_matcher,
    )
    if not eligible:
        return None, [], None

    target = eligible[0]
    if skip_version:
        norm_skip = normalize_version(skip_version).lower()
        norm_target = normalize_version(target.tag_name).lower()
        if norm_skip and norm_skip == norm_target:
            return None, [], target.tag_name
        skip_cmp = compare_versions(target.tag_name, skip_version)
        if skip_cmp == 0:
            return None, [], target.tag_name

    return target, eligible, None
