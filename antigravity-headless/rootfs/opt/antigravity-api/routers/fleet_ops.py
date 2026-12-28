"""FastAPI router exposing Fleet GitHub Sync and Runner Lifecycle ops."""

from __future__ import annotations

import asyncio
from typing import Any

from fastapi import APIRouter, Query
from fleet_github_sync import get_fleet_github_sync_status, run_fleet_github_sync
from github_runner_ops import (
    get_runner_ops_status,
    prune_runner_caches,
    reap_idle_runners,
    reconcile_runners,
)

router = APIRouter(prefix="/api/fleet-ops", tags=["fleet-ops"])


@router.get("/status")
async def fleet_ops_status() -> dict[str, Any]:
    """Return combined status of Fleet GitHub Sync and Runner Ops."""
    sync_status, runner_status = await asyncio.gather(
        asyncio.to_thread(get_fleet_github_sync_status),
        asyncio.to_thread(get_runner_ops_status),
    )
    return {"github_sync": sync_status, "runners": runner_status}


@router.post("/github-sync")
async def trigger_fleet_github_sync(
    dry_run: bool = Query(default=False),
    repo: str = Query(default=""),
) -> dict[str, Any]:
    """Run Infisical -> GitHub webhooks, secrets, and variables reconciliation."""
    return await asyncio.to_thread(run_fleet_github_sync, apply=not dry_run, target_repo=repo)


@router.post("/runners/reconcile")
async def trigger_runner_reconcile(
    dry_run: bool = Query(default=False),
    repo: str = Query(default=""),
) -> dict[str, Any]:
    """Scan queued self-hosted workflow jobs and dispatch ephemeral runners."""
    return await asyncio.to_thread(reconcile_runners, target_repo=repo, dry_run=dry_run)


@router.post("/runners/reap")
async def trigger_runner_reap() -> dict[str, Any]:
    """Prune exited and idle runner containers."""
    return await asyncio.to_thread(reap_idle_runners)


@router.post("/runners/prune")
async def trigger_runner_prune() -> dict[str, Any]:
    """Prune old runner images, build cache, and stale cache files."""
    return await asyncio.to_thread(prune_runner_caches)
