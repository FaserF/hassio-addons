# SPDX-License-Identifier: MIT
"""Synchronous GitHub release tag lookup with Token -> ETag REST -> gh CLI -> Atom -> Cache."""

from __future__ import annotations

import json
import logging
import os
import shutil
import subprocess
import time
import urllib.error
import urllib.request
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from .atom import parse_releases_atom
from .rate_limit import parse_rate_limit_headers

logger = logging.getLogger(__name__)

DEFAULT_USER_AGENT = "faserf-update-core/12.4"
DEFAULT_RATE_LIMIT_FALLBACK_S = 3600.0


@dataclass(frozen=True, slots=True)
class ReleaseLookupResult:
    """Normalized result of a synchronous GitHub release tag lookup."""

    tag: str = ""
    source: str = "cache"  # "rest" | "304" | "gh" | "atom" | "cache" | "error"
    etag: str = ""
    rate_limit_until: float = 0.0
    warning: str | None = None


def _github_headers(
    *, token: str | None = None, etag: str = "", user_agent: str = DEFAULT_USER_AGENT
) -> dict[str, str]:
    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": user_agent,
    }
    tok = (token if token is not None else os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN") or "").strip()
    if tok:
        headers["Authorization"] = f"Bearer {tok}"
    if etag:
        headers["If-None-Match"] = etag
    return headers


def _compute_rate_limit_until(headers: dict[str, str], now: float) -> float:
    snap = parse_rate_limit_headers(headers)
    if snap.retry_after_s is not None and snap.retry_after_s > 0:
        return now + snap.retry_after_s
    if snap.reset_at is not None and snap.reset_at > now:
        return snap.reset_at
    return now + DEFAULT_RATE_LIMIT_FALLBACK_S


def _fetch_via_gh_cli(
    repo: str,
    *,
    run_fn: Callable[..., Any] = subprocess.run,
    which_fn: Callable[[str], str | None] = shutil.which,
    timeout: float = 15.0,
) -> str:
    if not which_fn("gh"):
        return ""
    try:
        proc = run_fn(
            ["gh", "release", "view", "--repo", repo, "--json", "tagName"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            timeout=timeout,
            check=False,
        )
        if proc.returncode != 0 or not (proc.stdout or "").strip():
            return ""
        data = json.loads(proc.stdout)
        return str(data.get("tagName") or "").strip().lstrip("vV")
    except (OSError, subprocess.SubprocessError, ValueError) as exc:
        logger.debug("gh CLI fallback failed for %s: %s", repo, exc)
        return ""


def _fetch_via_atom(
    repo: str,
    *,
    urlopen_fn: Callable[..., Any] = urllib.request.urlopen,
    user_agent: str = DEFAULT_USER_AGENT,
    timeout: float = 15.0,
) -> str:
    url = f"https://github.com/{repo}/releases.atom"
    req = urllib.request.Request(url, headers={"User-Agent": user_agent})
    try:
        with urlopen_fn(req, timeout=timeout) as resp:
            xml_text = resp.read().decode("utf-8", errors="replace")
        for rel in parse_releases_atom(xml_text):
            if not rel.prerelease and rel.tag_name:
                return rel.tag_name.strip().lstrip("vV")
    except (urllib.error.URLError, TimeoutError, ValueError, OSError) as exc:
        logger.debug("releases.atom fallback failed for %s: %s", repo, exc)
    return ""


def fetch_latest_tag_sync(
    repo: str,
    *,
    cached_etag: str = "",
    cached_tag: str = "",
    rate_limit_until: float = 0.0,
    token: str | None = None,
    user_agent: str = DEFAULT_USER_AGENT,
    timeout: float = 15.0,
    now_fn: Callable[[], float] = time.time,
    urlopen_fn: Callable[..., Any] = urllib.request.urlopen,
    run_fn: Callable[..., Any] = subprocess.run,
    which_fn: Callable[[str], str | None] = shutil.which,
) -> ReleaseLookupResult:
    """Resolve latest stable release tag using resilient multi-tier fallback.

    Order: Local Token -> ETag REST (skipped while rate_limit_until is active)
           -> gh CLI (if available & authenticated) -> releases.atom -> cached_tag.
    """
    now = now_fn()
    clean_cached = (cached_tag or "").strip().lstrip("vV")
    new_rl_until = float(rate_limit_until or 0.0)
    rest_warning: str | None = None

    if new_rl_until <= now:
        url = f"https://api.github.com/repos/{repo}/releases/latest"
        headers = _github_headers(token=token, etag=cached_etag, user_agent=user_agent)
        req = urllib.request.Request(url, headers=headers)
        try:
            with urlopen_fn(req, timeout=timeout) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
                etag = str(resp.headers.get("ETag") or cached_etag)
                tag = str(data.get("tag_name") or "").strip().lstrip("vV")
                if tag:
                    return ReleaseLookupResult(
                        tag=tag, source="rest", etag=etag, rate_limit_until=0.0
                    )
        except urllib.error.HTTPError as exc:
            if exc.code == 304:
                return ReleaseLookupResult(
                    tag=clean_cached,
                    source="304",
                    etag=cached_etag,
                    rate_limit_until=0.0,
                )
            if exc.code in (403, 429):
                hdrs = dict(exc.headers.items()) if exc.headers else {}
                new_rl_until = _compute_rate_limit_until(hdrs, now)
                rest_warning = f"GitHub REST rate-limited (HTTP {exc.code})"
            else:
                rest_warning = f"GitHub REST HTTP {exc.code} for {repo}"
        except (urllib.error.URLError, TimeoutError, ValueError, OSError) as exc:
            rest_warning = f"GitHub REST error for {repo}: {exc}"

    gh_tag = _fetch_via_gh_cli(repo, run_fn=run_fn, which_fn=which_fn, timeout=timeout)
    if gh_tag:
        return ReleaseLookupResult(
            tag=gh_tag, source="gh", etag=cached_etag, rate_limit_until=new_rl_until
        )

    atom_tag = _fetch_via_atom(
        repo, urlopen_fn=urlopen_fn, user_agent=user_agent, timeout=timeout
    )
    if atom_tag:
        return ReleaseLookupResult(
            tag=atom_tag, source="atom", etag=cached_etag, rate_limit_until=new_rl_until
        )

    if clean_cached:
        return ReleaseLookupResult(
            tag=clean_cached,
            source="cache",
            etag=cached_etag,
            rate_limit_until=new_rl_until,
            warning=None,
        )
    return ReleaseLookupResult(
        tag="",
        source="error",
        etag=cached_etag,
        rate_limit_until=new_rl_until,
        warning=rest_warning or f"Unable to resolve latest release for {repo}",
    )


__all__ = [
    "DEFAULT_RATE_LIMIT_FALLBACK_S",
    "DEFAULT_USER_AGENT",
    "ReleaseLookupResult",
    "fetch_latest_tag_sync",
]
