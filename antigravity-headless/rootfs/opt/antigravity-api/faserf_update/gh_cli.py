# SPDX-License-Identifier: MIT
"""GitHub CLI (`gh`) wrapper enforcing high-level commands and cache-first reads."""

from __future__ import annotations

import json
import logging
import subprocess
from dataclasses import dataclass
from typing import Any

from .http_cache import ConditionalHttpCache

logger = logging.getLogger(__name__)

_PREFERRED_SUBCOMMANDS = frozenset(
    {
        "run",
        "pr",
        "issue",
        "repo",
        "workflow",
        "release",
        "label",
        "project",
        "status",
        "search",
    }
)


class GhCliError(RuntimeError):
    """Raised when a `gh` CLI invocation fails."""

    def __init__(self, args: list[str], returncode: int, stderr: str) -> None:
        self.args_list = args
        self.returncode = returncode
        self.stderr = stderr
        super().__init__(
            f"gh {' '.join(args)} failed (exit {returncode}): {stderr.strip()}"
        )


@dataclass(frozen=True)
class GhCommandResult:
    """Result from running a `gh` CLI command."""

    returncode: int
    stdout: str
    stderr: str
    from_cache: bool = False


def run_gh(
    args: list[str],
    *,
    timeout_s: float = 30.0,
    allow_raw_api: bool = False,
    check: bool = True,
) -> GhCommandResult:
    """Run a `gh` CLI command, discouraging raw `gh api` unless explicitly justified."""
    if not args:
        raise ValueError("gh args must be non-empty")
    if args[0] == "api" and not allow_raw_api:
        raise ValueError(
            "Raw `gh api` is disabled by default; prefer high-level `gh` subcommands "
            f"({', '.join(sorted(_PREFERRED_SUBCOMMANDS))}) or pass allow_raw_api=True with justification."
        )
    proc = subprocess.run(
        ["gh", *args],
        capture_output=True,
        text=True,
        encoding="utf-8",
        timeout=timeout_s,
        check=False,
    )
    if check and proc.returncode != 0:
        raise GhCliError(args, proc.returncode, proc.stderr)
    return GhCommandResult(
        returncode=proc.returncode, stdout=proc.stdout, stderr=proc.stderr
    )


def run_gh_json(
    args: list[str],
    *,
    cache: ConditionalHttpCache | None = None,
    ttl_s: float = 120.0,
    timeout_s: float = 30.0,
    allow_raw_api: bool = False,
) -> Any:
    """Run a read-only `gh` CLI command returning JSON with optional TTL caching."""
    key = ConditionalHttpCache.build_key("GH", " ".join(args))
    if cache is not None:
        hit = cache.get(key)
        if hit is not None and hit.is_fresh:
            return hit.json()
    res = run_gh(args, timeout_s=timeout_s, allow_raw_api=allow_raw_api, check=True)
    payload = json.loads(res.stdout)
    if cache is not None:
        cache.put(key, f"gh://{' '.join(args)}", 200, res.stdout, {}, ttl_s=ttl_s)
    return payload
