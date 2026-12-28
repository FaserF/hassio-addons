"""Bootstrap companion discovery, OIDC auto-registration, MCP config, and terminal targets."""

from __future__ import annotations

import argparse
import asyncio
import json
import logging
import os
from dataclasses import asdict
from pathlib import Path
from typing import Any

import aiohttp

from .addon_auth import SupervisorOidcAutoConfigurator
from .addon_auth_config import is_android_native
from .ha_addon_discovery import SupervisorDiscoveryClient, build_mcp_config, default_addon_hostname
from .terminal_bridge import TerminalBridge

MIN_COMPANION_PROTOCOL_VERSION = 1


def _write_private_text(path: Path, content: str) -> None:
    """Write a potentially secret JSON config file with 0o600 permissions on POSIX."""
    path.parent.mkdir(parents=True, exist_ok=True)
    if os.name != "nt":
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            handle.write(content)
    else:
        path.write_text(content, encoding="utf-8")


async def verify_ha_agy_companion(
    ha_url: str,
    token: str,
    *,
    min_protocol: int = MIN_COMPANION_PROTOCOL_VERSION,
) -> dict[str, Any]:
    """Verify ``ha-agy-headless`` is installed on HA and protocol-compatible."""
    base = ha_url.strip().rstrip("/")
    if not base or not token:
        return {"ok": False, "reason": "missing_ha_credentials"}
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(
                f"{base}/api/agy_headless/health",
                headers=headers,
                timeout=aiohttp.ClientTimeout(total=8),
            ) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    proto = int(data.get("protocol_version") or 1) if isinstance(data, dict) else 1
                    return {
                        "ok": proto >= min_protocol,
                        "installed": True,
                        "protocol_version": proto,
                        "integration_version": data.get("version") if isinstance(data, dict) else None,
                    }
                if resp.status == 404:
                    return {"ok": False, "installed": False, "reason": "integration_not_found"}
                return {"ok": False, "installed": False, "reason": f"http_{resp.status}"}
    except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
        return {"ok": False, "installed": False, "reason": str(exc)}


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

    # Auto-register OIDC client if oidc_provider is present (HA oidc_provider requires HTTPS except localhost)
    if "oidc_provider" in companions:
        configured_redir = os.environ.get("OIDC_REDIRECT_URI", "").strip()
        host = default_addon_hostname(addon_slug)
        candidate_redir = configured_redir or f"http://{host}:{port}/auth/oidc/callback"
        if candidate_redir.startswith("https://") or candidate_redir.startswith(
            ("http://localhost", "http://127.0.0.1")
        ):
            async with aiohttp.ClientSession() as session:
                await SupervisorOidcAutoConfigurator().ensure_oidc_client(
                    session,
                    client_name=addon_slug,
                    redirect_uris=[candidate_redir],
                )
        else:
            logging.getLogger(__name__).info(
                "Skipping OIDC auto-registration for non-HTTPS redirect URI %s",
                candidate_redir,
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
        _write_private_text(mcp_path, json.dumps(merged_mcp, indent=2))

    # Resolve terminal targets (Paseo -> SSH -> VSCode)
    terminals = [asdict(t) for t in TerminalBridge(companions).discover_targets()]

    result: dict[str, Any] = {
        "companions": companions,
        "terminals": terminals,
    }
    if is_android_native():
        ha_url = os.environ.get("AGY_HA_URL", "")
        token = os.environ.get("AGY_HA_TOKEN", "") or os.environ.get("AGY_CLUSTER_TOKEN", "")
        result["companion_check"] = await verify_ha_agy_companion(ha_url, token)
    if out_file:
        out_path = Path(out_file)
        _write_private_text(out_path, json.dumps(result, indent=2))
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
