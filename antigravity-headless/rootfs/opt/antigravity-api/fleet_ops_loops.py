"""Supervised background loop helpers for Fleet GitHub Sync and Runner Lifecycle ops."""

from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable, Coroutine
from typing import Any

from fleet_github_sync import resolve_sync_config, run_fleet_github_sync
from github_runner_ops import (
    prune_runner_caches,
    reap_idle_runners,
    reconcile_runners,
    resolve_runner_config,
)


def create_fleet_ops_tasks(
    supervised_loop: Callable[[str, float, Callable[[], Awaitable[None]], asyncio.Event], Coroutine[Any, Any, None]],
    stop_event: asyncio.Event,
) -> list[asyncio.Task[Any]]:
    """Create opt-in supervised background tasks for fleet GitHub sync and runner ops."""

    async def _fleet_sync_tick() -> None:
        if not resolve_sync_config()["enabled"]:
            return
        await asyncio.to_thread(run_fleet_github_sync, apply=True)

    async def _runner_reconcile_tick() -> None:
        if not resolve_runner_config()["enabled"]:
            return
        await asyncio.to_thread(reconcile_runners, dry_run=False)

    async def _runner_reap_tick() -> None:
        if not resolve_runner_config()["enabled"]:
            return
        await asyncio.to_thread(reap_idle_runners)

    async def _runner_prune_tick() -> None:
        if not resolve_runner_config()["enabled"]:
            return
        await asyncio.to_thread(prune_runner_caches)

    return [
        asyncio.create_task(supervised_loop("fleet_github_sync", 86400.0, _fleet_sync_tick, stop_event)),
        asyncio.create_task(supervised_loop("github_runner_reconcile", 60.0, _runner_reconcile_tick, stop_event)),
        asyncio.create_task(supervised_loop("github_runner_reap", 900.0, _runner_reap_tick, stop_event)),
        asyncio.create_task(supervised_loop("github_runner_prune", 86400.0, _runner_prune_tick, stop_event)),
    ]
