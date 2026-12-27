"""Async GitHub Releases check pipeline with ETag, backoff, single-flight, and fallbacks."""

from __future__ import annotations

import asyncio
import json
import logging
import random
import time
from collections.abc import Callable
from email.utils import parsedate_to_datetime
from typing import Any

from .assets import select_asset
from .atom import parse_releases_atom
from .cache import RepoCacheEntry, UpdateCacheStore
from .changelog import releases_from_changelog, supplement_bodies_from_changelog
from .channel import select_candidate
from .github_api import GitHubApiClient, SentinelProxyFn
from .models import Channel, CheckResult, ReleaseInfo
from .transport import HttpResponse, HttpTransport

_LOGGER = logging.getLogger(__name__)

DEFAULT_TTL_SECONDS = 86400.0
DEFAULT_MANUAL_COOLDOWN_SECONDS = 900.0
DEFAULT_TIMEOUT_SECONDS = 10.0
RATE_LIMIT_MIN_SECONDS = 60.0
RATE_LIMIT_MAX_SECONDS = 86400.0
ERROR_BACKOFF_BASE_SECONDS = 300.0
ERROR_BACKOFF_MAX_SECONDS = 21600.0
GITHUB_API_VERSION = "2022-11-28"
LIB_VERSION = "8.4.0"


def _parse_retry_after(headers: dict[str, str], now: float) -> float | None:
    raw = headers.get("retry-after")
    if not raw:
        return None
    raw = raw.strip()
    if raw.isdigit():
        return max(RATE_LIMIT_MIN_SECONDS, min(float(int(raw)), RATE_LIMIT_MAX_SECONDS))
    try:
        target = parsedate_to_datetime(raw).timestamp()
        return max(RATE_LIMIT_MIN_SECONDS, min(target - now, RATE_LIMIT_MAX_SECONDS))
    except (TypeError, ValueError):
        return None


def compute_rate_limit_wait(headers: dict[str, str], now: float) -> float:
    """Compute wait duration in seconds from Retry-After / X-RateLimit-Reset."""
    retry_after = _parse_retry_after(headers, now)
    if retry_after is not None:
        return retry_after
    reset = headers.get("x-ratelimit-reset")
    if reset and reset.strip().isdigit():
        wait = float(int(reset.strip()) - int(now))
        return max(RATE_LIMIT_MIN_SECONDS, min(wait, RATE_LIMIT_MAX_SECONDS))
    return 3600.0


def compute_error_backoff(step: int) -> float:
    """Exponential backoff 5m -> 10m -> 20m -> ... capped at 6h."""
    return min(
        ERROR_BACKOFF_BASE_SECONDS * (2 ** max(0, step - 1)),
        ERROR_BACKOFF_MAX_SECONDS,
    )


def _is_rate_limited(status: int, headers: dict[str, str]) -> bool:
    if status == 429:
        return True
    if status == 403:
        rem = headers.get("x-ratelimit-remaining")
        return rem is None or rem.strip() == "0"
    return False


class UpdateChecker:
    """Single-flight GitHub Releases checker conforming to update-check-spec.md."""

    def __init__(
        self,
        transport: HttpTransport,
        cache: UpdateCacheStore | None = None,
        *,
        app_name: str = "app",
        app_version: str = "0.0.0",
        ttl_seconds: float = DEFAULT_TTL_SECONDS,
        manual_cooldown_seconds: float = DEFAULT_MANUAL_COOLDOWN_SECONDS,
        timeout_seconds: float = DEFAULT_TIMEOUT_SECONDS,
        jitter_ratio: float = 0.1,
        default_branch: str = "main",
        clock: Callable[[], float] | None = None,
        github_token: str | None = None,
        sentinel_proxy: SentinelProxyFn | None = None,
    ) -> None:
        self._transport = transport
        self._cache = cache or UpdateCacheStore()
        self._app_name = app_name
        self._app_version = app_version
        self._ttl = ttl_seconds
        self._manual_cooldown = manual_cooldown_seconds
        self._timeout = timeout_seconds
        self._jitter_ratio = jitter_ratio
        self._default_branch = default_branch
        self._clock = clock or time.time
        self._github = GitHubApiClient(
            transport,
            github_token=github_token,
            sentinel_proxy=sentinel_proxy,
            user_agent=f"faserf-update/{LIB_VERSION} ({self._app_name}/{self._app_version})",
            timeout_seconds=timeout_seconds,
        )
        self._inflight: dict[tuple[str, Channel], asyncio.Task[CheckResult]] = {}

    def _headers(self, etag: str = "") -> dict[str, str]:
        hdrs = {
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": GITHUB_API_VERSION,
            "User-Agent": f"faserf-update/{LIB_VERSION} ({self._app_name}/{self._app_version})",
        }
        if etag:
            hdrs["If-None-Match"] = etag
        return hdrs

    def _effective_ttl(self) -> float:
        if self._jitter_ratio <= 0:
            return self._ttl
        factor = 1.0 + random.uniform(-self._jitter_ratio, self._jitter_ratio)
        return max(60.0, self._ttl * factor)

    async def check(
        self,
        owner_repo: str,
        *,
        installed_version: str,
        channel: Channel = "stable",
        force: bool = False,
        require_asset: bool = False,
        exact_asset: str | None = None,
        asset_patterns: list[str] | None = None,
        skip_version: str | None = None,
    ) -> CheckResult:
        """Run a single-flight update check for owner_repo and channel."""
        key = (owner_repo, channel)
        existing = self._inflight.get(key)
        if existing is not None:
            return await existing
        task = asyncio.create_task(
            self._check_impl(
                owner_repo,
                installed_version=installed_version,
                channel=channel,
                force=force,
                require_asset=require_asset,
                exact_asset=exact_asset,
                asset_patterns=asset_patterns,
                skip_version=skip_version,
            )
        )
        self._inflight[key] = task
        try:
            return await task
        finally:
            self._inflight.pop(key, None)

    def _build_result(
        self,
        entry: RepoCacheEntry,
        *,
        installed_version: str,
        channel: Channel,
        require_asset: bool,
        exact_asset: str | None,
        asset_patterns: list[str] | None,
        skip_version: str | None,
        stale: bool,
        now: float,
    ) -> CheckResult:
        def _matcher(rel: ReleaseInfo) -> bool:
            return (
                select_asset(
                    rel,
                    exact_name=exact_asset,
                    patterns=asset_patterns,
                ).asset
                is not None
            )

        target, between, skipped = select_candidate(
            entry.releases,
            channel=channel,
            installed_version=installed_version,
            require_asset=require_asset,
            asset_matcher=_matcher if (exact_asset or asset_patterns) else None,
            skip_version=skip_version,
        )
        if target is None:
            return CheckResult(
                status="up_to_date",
                installed_version=installed_version,
                source=entry.source,
                stale=stale,
                checked_at=entry.fetched_at or now,
                next_allowed_at=entry.next_allowed_at,
                skipped_version=skipped,
            )
        sel = (
            select_asset(target, exact_name=exact_asset, patterns=asset_patterns)
            if (exact_asset or asset_patterns)
            else None
        )
        return CheckResult(
            status="available",
            installed_version=installed_version,
            source=entry.source,
            stale=stale,
            checked_at=entry.fetched_at or now,
            next_allowed_at=entry.next_allowed_at,
            target=target,
            between=between,
            asset=sel.asset if sel else None,
            sha256=sel.sha256 if sel else None,
        )

    async def _resolve_asset_sha256(
        self,
        result: CheckResult,
        *,
        exact_asset: str | None,
        asset_patterns: list[str] | None,
    ) -> CheckResult:
        if result.target is None or not (exact_asset or asset_patterns):
            return result
        sel = select_asset(
            result.target,
            exact_name=exact_asset,
            patterns=asset_patterns,
        )
        if sel.asset is not None and sel.sha256 is None and sel.checksum_url:
            resp = await self._fetch_with_single_retry(
                sel.checksum_url, self._headers()
            )
            if resp is not None and resp.status == 200 and resp.text:
                sel = select_asset(
                    result.target,
                    exact_name=exact_asset,
                    patterns=asset_patterns,
                    sha256sums_text=resp.text,
                )
        result.asset = sel.asset
        result.sha256 = sel.sha256
        return result

    async def _fetch_with_single_retry(
        self, url: str, headers: dict[str, str]
    ) -> HttpResponse | None:
        for attempt in range(2):
            try:
                resp = await self._transport.get(url, headers, self._timeout)
                if resp.status >= 500 and attempt == 0:
                    await asyncio.sleep(random.uniform(0.5, 2.0))
                    continue
                return resp
            except Exception as exc:  # noqa: BLE001
                _LOGGER.debug(
                    "HTTP error fetching %s (attempt %d): %s", url, attempt, exc
                )
                if attempt == 0:
                    await asyncio.sleep(random.uniform(0.5, 2.0))
        return None

    async def _try_fallbacks(
        self,
        owner_repo: str,
        *,
        existing_releases: list[ReleaseInfo] | None = None,
    ) -> tuple[list[ReleaseInfo], str] | None:
        if existing_releases and any(r.assets for r in existing_releases):
            return None
        atom_url = f"https://github.com/{owner_repo}/releases.atom"
        raw_url = f"https://raw.githubusercontent.com/{owner_repo}/{self._default_branch}/CHANGELOG.md"

        atom_resp = await self._fetch_with_single_retry(atom_url, self._headers())
        atom_releases: list[ReleaseInfo] = []
        if atom_resp is not None and atom_resp.status == 200:
            atom_releases = parse_releases_atom(atom_resp.text)

        raw_text = ""
        if not atom_releases or any(not r.body.strip() for r in atom_releases):
            raw_resp = await self._fetch_with_single_retry(raw_url, self._headers())
            if raw_resp is not None and raw_resp.status == 200:
                raw_text = raw_resp.text

        if atom_releases:
            if raw_text:
                supplement_bodies_from_changelog(atom_releases, raw_text)
            return atom_releases, "atom"

        if raw_text:
            raw_releases = releases_from_changelog(raw_text, owner_repo=owner_repo)
            if raw_releases:
                return raw_releases, "raw"
        return None

    async def _check_impl(
        self,
        owner_repo: str,
        *,
        installed_version: str,
        channel: Channel,
        force: bool,
        require_asset: bool,
        exact_asset: str | None,
        asset_patterns: list[str] | None,
        skip_version: str | None,
    ) -> CheckResult:
        now = self._clock()
        entry = await asyncio.to_thread(self._cache.get, owner_repo)
        age = (now - entry.fetched_at) if entry.fetched_at > 0 else float("inf")

        blocked = False
        if entry.next_allowed_at > now:
            blocked = True
        elif force and entry.releases and age < self._manual_cooldown:
            blocked = True
        elif not force and entry.releases and age < self._ttl:
            blocked = True

        if blocked:
            stale = age >= self._ttl
            return await self._resolve_asset_sha256(
                self._build_result(
                    entry,
                    installed_version=installed_version,
                    channel=channel,
                    require_asset=require_asset,
                    exact_asset=exact_asset,
                    asset_patterns=asset_patterns,
                    skip_version=skip_version,
                    stale=stale,
                    now=now,
                ),
                exact_asset=exact_asset,
                asset_patterns=asset_patterns,
            )

        api_path = f"/repos/{owner_repo}/releases?per_page=30"
        resp = await self._github.get(api_path, etag=entry.etag)
        if resp is None:
            resp = await self._github.get(api_path, etag=entry.etag)

        if resp is not None and resp.status == 304 and entry.releases:
            entry.fetched_at = now
            entry.next_allowed_at = 0.0
            entry.backoff_step = 0
            entry.source = "api"
            entry.last_error = None
            await asyncio.to_thread(self._cache.set, owner_repo, entry)
            return await self._resolve_asset_sha256(
                self._build_result(
                    entry,
                    installed_version=installed_version,
                    channel=channel,
                    require_asset=require_asset,
                    exact_asset=exact_asset,
                    asset_patterns=asset_patterns,
                    skip_version=skip_version,
                    stale=False,
                    now=now,
                ),
                exact_asset=exact_asset,
                asset_patterns=asset_patterns,
            )

        if resp is not None and resp.status == 200:
            try:
                raw_data: Any = json.loads(resp.text)
                if isinstance(raw_data, list):
                    releases = [
                        ReleaseInfo.from_dict(item)
                        for item in raw_data
                        if isinstance(item, dict)
                    ]
                    new_etag = resp.headers.get("etag") or entry.etag
                    entry = RepoCacheEntry(
                        etag=new_etag,
                        fetched_at=now,
                        next_allowed_at=0.0,
                        backoff_step=0,
                        source="api",
                        last_error=None,
                        releases=releases,
                    )
                    await asyncio.to_thread(self._cache.set, owner_repo, entry)
                    return await self._resolve_asset_sha256(
                        self._build_result(
                            entry,
                            installed_version=installed_version,
                            channel=channel,
                            require_asset=require_asset,
                            exact_asset=exact_asset,
                            asset_patterns=asset_patterns,
                            skip_version=skip_version,
                            stale=False,
                            now=now,
                        ),
                        exact_asset=exact_asset,
                        asset_patterns=asset_patterns,
                    )
            except ValueError as exc:
                _LOGGER.debug(
                    "Invalid JSON from GitHub API for %s: %s", owner_repo, exc
                )

        # Compute backoff WITHOUT overwriting last known good releases/etag
        if resp is not None and _is_rate_limited(resp.status, resp.headers):
            wait = compute_rate_limit_wait(resp.headers, now)
            entry.next_allowed_at = now + wait
            reason = f"rate_limited_{resp.status}"
        else:
            entry.backoff_step += 1
            entry.next_allowed_at = now + compute_error_backoff(entry.backoff_step)
            reason = f"http_{resp.status}" if resp is not None else "network_error"
        entry.last_error = reason

        fb = await self._try_fallbacks(owner_repo, existing_releases=entry.releases)
        if fb is not None:
            fb_releases, fb_source = fb
            if not (
                entry.releases
                and any(r.assets for r in entry.releases)
                and not any(r.assets for r in fb_releases)
            ):
                entry.releases = fb_releases
                entry.source = fb_source  # type: ignore[assignment]
                entry.fetched_at = now
                await asyncio.to_thread(self._cache.set, owner_repo, entry)
                return await self._resolve_asset_sha256(
                    self._build_result(
                        entry,
                        installed_version=installed_version,
                        channel=channel,
                        require_asset=require_asset,
                        exact_asset=exact_asset,
                        asset_patterns=asset_patterns,
                        skip_version=skip_version,
                        stale=False,
                        now=now,
                    ),
                    exact_asset=exact_asset,
                    asset_patterns=asset_patterns,
                )

        await asyncio.to_thread(self._cache.set, owner_repo, entry)
        if entry.releases:
            stale_entry = RepoCacheEntry.from_dict(entry.to_dict())
            stale_entry.source = "cache"
            return await self._resolve_asset_sha256(
                self._build_result(
                    stale_entry,
                    installed_version=installed_version,
                    channel=channel,
                    require_asset=require_asset,
                    exact_asset=exact_asset,
                    asset_patterns=asset_patterns,
                    skip_version=skip_version,
                    stale=True,
                    now=now,
                ),
                exact_asset=exact_asset,
                asset_patterns=asset_patterns,
            )

        return CheckResult(
            status="failed",
            installed_version=installed_version,
            source="cache",
            stale=True,
            checked_at=now,
            next_allowed_at=entry.next_allowed_at,
            reason=reason,
            retryable=True,
        )
