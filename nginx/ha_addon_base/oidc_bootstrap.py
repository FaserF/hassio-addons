"""CLI bootstrap for shell-based add-ons (nginx, apache2) to auto-configure OIDC via Supervisor."""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import sys

import aiohttp

from .addon_auth import SupervisorOidcAutoConfigurator


async def _run(client_name: str, redirect_uris: list[str], env_file: str) -> int:
    cfg = SupervisorOidcAutoConfigurator()
    async with aiohttp.ClientSession() as session:
        creds = await cfg.ensure_oidc_client(
            session,
            client_name=client_name,
            redirect_uris=redirect_uris,
        )
    if not creds:
        return 1
    env_vars = cfg.build_oauth2_proxy_env(creds)
    if env_file:
        lines = [f'{k}="{v}"\n' for k, v in env_vars.items()]
        if os.name != "nt":
            fd = os.open(env_file, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            with os.fdopen(fd, "w", encoding="utf-8") as handle:
                handle.writelines(lines)
        else:
            with open(env_file, "w", encoding="utf-8") as handle:
                handle.writelines(lines)
    else:
        redacted = {k: ("***" if "SECRET" in k or "TOKEN" in k or "PASSWORD" in k else v) for k, v in env_vars.items()}
        print(json.dumps(redacted))
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Auto-register OIDC client with hass-oidc-server")
    parser.add_argument("--client-name", required=True)
    parser.add_argument("--redirect-uri", action="append", required=True)
    parser.add_argument("--env-file", default="")
    args = parser.parse_args()
    return asyncio.run(_run(args.client_name, args.redirect_uri, args.env_file))


if __name__ == "__main__":
    sys.exit(main())
