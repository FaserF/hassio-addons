"""Bootstrap companion discovery, OIDC auto-registration, MCP config, and terminal targets."""

from __future__ import annotations

import argparse
import asyncio
import json
import os
from dataclasses import asdict
from pathlib import Path
from typing import Any

import aiohttp

from .addon_auth import SupervisorOidcAutoConfigurator
from .ha_addon_discovery import SupervisorDiscoveryClient, build_mcp_config, default_addon_hostname
from .terminal_bridge import TerminalBridge


async def _bootstrap(
    *,
    addon_slug: str,
    service_name: str,
    port: int,
    mcp_config_path: str,
    out_file: str,
    publish: bool,
) -> dict[str, Any]:
    client = SupervisorDiscoveryClient()
    if publish:
        host = default_addon_hostname(addon_slug)
        await client.publish_service(
            service_name,
            {
                "host": host,
                "port": port,
                "slug": addon_slug,
                "url": f"http://{host}:{port}",
            },
        )

    companions = await client.discover_companions()

    # Auto-register OIDC client if oidc_provider is present
    if "oidc_provider" in companions:
        host = default_addon_hostname(addon_slug)
        async with aiohttp.ClientSession() as session:
            await SupervisorOidcAutoConfigurator().ensure_oidc_client(
                session,
                client_name=addon_slug,
                redirect_uris=[f"http://{host}:{port}/auth/oidc/callback"],
            )

    # Auto-populate MCP config if requested
    if mcp_config_path:
        mcp_path = Path(mcp_config_path)
        existing: dict[str, Any] = {}
        if mcp_path.is_file():
            try:
                existing = json.loads(mcp_path.read_text(encoding="utf-8"))
            except (OSError, ValueError):
                existing = {}
        merged_mcp = build_mcp_config(
            companions,
            existing,
            ha_mcp_url=os.environ.get("HA_MCP_URL", ""),
            ha_mcp_token=os.environ.get("HA_MCP_TOKEN", ""),
        )
        mcp_path.parent.mkdir(parents=True, exist_ok=True)
        mcp_path.write_text(json.dumps(merged_mcp, indent=2), encoding="utf-8")

    # Resolve terminal targets (Paseo -> SSH -> VSCode)
    terminals = [asdict(t) for t in TerminalBridge(companions).discover_targets()]

    result = {
        "companions": companions,
        "terminals": terminals,
    }
    if out_file:
        out_path = Path(out_file)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(result, indent=2), encoding="utf-8")
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description="Bootstrap HA add-on companion links")
    parser.add_argument("--addon-slug", required=True)
    parser.add_argument("--service-name", required=True)
    parser.add_argument("--port", type=int, required=True)
    parser.add_argument("--mcp-config", default="")
    parser.add_argument("--out-file", default="/data/discovered_companions.json")
    parser.add_argument("--publish", action="store_true")
    args = parser.parse_args()
    asyncio.run(
        _bootstrap(
            addon_slug=args.addon_slug,
            service_name=args.service_name,
            port=args.port,
            mcp_config_path=args.mcp_config,
            out_file=args.out_file,
            publish=args.publish,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
