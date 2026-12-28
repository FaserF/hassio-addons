"""MCP tool registrations for Fleet GitHub Sync and Runner Lifecycle ops."""

from __future__ import annotations

import asyncio
from typing import Any

from fleet_github_sync import get_fleet_github_sync_status, run_fleet_github_sync
from github_runner_ops import get_runner_ops_status, reap_idle_runners, reconcile_runners


def register_fleet_ops_mcp_tools(core: Any) -> None:
    """Register fleet-ops MCP tools onto an McpServerCore instance."""

    @core.tool(
        "fleet_ops_status",
        "Get combined status for Fleet GitHub Sync and self-hosted GitHub Runner ops.",
        read_only=True,
        category="fleet_ops",
    )
    async def _fleet_ops_status(_args: dict[str, Any]) -> dict[str, Any]:
        sync_status, runner_status = await asyncio.gather(
            asyncio.to_thread(get_fleet_github_sync_status),
            asyncio.to_thread(get_runner_ops_status),
        )
        return {"github_sync": sync_status, "runners": runner_status}

    @core.tool(
        "fleet_github_sync",
        "Reconcile GitHub webhooks, secrets, and variables from Infisical across fleet repos.",
        {
            "type": "object",
            "properties": {
                "dry_run": {"type": "boolean"},
                "repo": {"type": "string"},
            },
        },
        read_only=False,
        category="fleet_ops",
    )
    async def _fleet_github_sync(args: dict[str, Any]) -> dict[str, Any]:
        return await asyncio.to_thread(
            run_fleet_github_sync,
            apply=not bool(args.get("dry_run", False)),
            target_repo=str(args.get("repo") or ""),
        )

    @core.tool(
        "github_runner_reconcile",
        "Scan queued self-hosted workflow jobs and spawn ephemeral runners.",
        {
            "type": "object",
            "properties": {
                "dry_run": {"type": "boolean"},
                "repo": {"type": "string"},
            },
        },
        read_only=False,
        category="fleet_ops",
    )
    async def _github_runner_reconcile(args: dict[str, Any]) -> dict[str, Any]:
        return await asyncio.to_thread(
            reconcile_runners,
            target_repo=str(args.get("repo") or ""),
            dry_run=bool(args.get("dry_run", False)),
        )

    @core.tool(
        "github_runner_reap",
        "Prune exited and idle ephemeral GitHub runner containers.",
        read_only=False,
        category="fleet_ops",
    )
    async def _github_runner_reap(_args: dict[str, Any]) -> dict[str, Any]:
        return await asyncio.to_thread(reap_idle_runners)
