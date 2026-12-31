"""Multi-account usage & quota bridge between agy-status-server (:8091) and Web UI."""

from __future__ import annotations

import json
import logging
import os
from pathlib import Path
from typing import Any

import aiohttp

logger = logging.getLogger("antigravity.accounts")

STATUS_SERVER_URL = os.environ.get("AGY_STATUS_URL", "http://127.0.0.1:7681").rstrip("/")
OAUTH_FILE = Path(os.environ.get("AGY_OAUTH_FILE", "/root/.gemini/antigravity-cli/antigravity-oauth-token"))
ACCOUNTS_DIR = Path(os.environ.get("AGY_ACCOUNTS_DIR", "/root/.gemini/antigravity-cli/accounts"))


def sync_current_oauth_to_accounts() -> str | None:
    """Return active account email (no longer duplicates plaintext token when agy-auth is present)."""
    try:
        if not OAUTH_FILE.is_file():
            return None
        data = json.loads(OAUTH_FILE.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            return None
        email = str(data.get("id_token_email") or "").strip()
        if not email:
            return None
        import shutil

        if shutil.which("agy-auth"):
            return email
        ACCOUNTS_DIR.mkdir(parents=True, exist_ok=True)
        target = ACCOUNTS_DIR / f"{email}.json"
        target.write_text(json.dumps(data), encoding="utf-8")
        os.chmod(target, 0o600)
        return email
    except (OSError, json.JSONDecodeError) as exc:
        logger.debug("Failed to sync OAuth token to accounts dir: %s", exc)
        return None


async def fetch_accounts_quota(
    http_client: aiohttp.ClientSession,
    *,
    force: bool = False,
) -> dict[str, Any]:
    """Fetch multi-account quota & status from agy-status-server (:8091)."""
    suffix = "?force=1" if force else ""
    url = f"{STATUS_SERVER_URL}/accounts/quotas{suffix}"
    try:
        async with http_client.get(url, timeout=aiohttp.ClientTimeout(total=30)) as resp:
            if resp.status == 200:
                data = await resp.json()
                if isinstance(data, dict):
                    return data
    except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
        logger.debug("Failed querying %s: %s", url, exc)

    # Fallback to /status if /accounts/quotas is unavailable
    try:
        async with http_client.get(
            f"{STATUS_SERVER_URL}/status{suffix}",
            timeout=aiohttp.ClientTimeout(total=20),
        ) as resp:
            if resp.status == 200:
                data = await resp.json()
                if isinstance(data, dict):
                    return data
    except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
        logger.warning("Status server unreachable: %s", exc)

    return {
        "ok": False,
        "error": "Status server unreachable",
        "active_account": None,
        "accounts": [],
        "account_quotas": {},
    }


async def switch_account(
    http_client: aiohttp.ClientSession,
    account: str,
    acp_client: Any = None,
    *,
    reason: str = "mobile_quota_recovery",
    force: bool = False,
) -> dict[str, Any]:
    """Switch active Google account via status server and restart ACP."""
    payload = {"account": account, "auto_resume": False, "reason": reason, "force": force}
    async with http_client.post(
        f"{STATUS_SERVER_URL}/switch",
        json=payload,
        timeout=aiohttp.ClientTimeout(total=20),
    ) as resp:
        data = await resp.json()
        if resp.status == 409:
            return {
                "ok": False,
                "status_code": 409,
                "error": data.get("error") or "account_in_use_on_peer",
                "peer_nodes": data.get("peer_nodes") or [],
            }
        if resp.status != 200 or not data.get("ok"):
            return {"ok": False, "error": data.get("detail") or data.get("error") or "Switch failed"}

    if acp_client is not None:
        try:
            acp_client.auth_required = False
            await acp_client.restart()
            await acp_client.new_session()
        except Exception as exc:
            logger.warning("ACP restart after account switch failed: %s", exc)
    return data


async def logout_account(
    http_client: aiohttp.ClientSession,
    account: str,
    acp_client: Any = None,
) -> dict[str, Any]:
    """Log out a Google account via status server and restart ACP if needed."""
    async with http_client.post(
        f"{STATUS_SERVER_URL}/accounts/logout",
        json={"account": account},
        timeout=aiohttp.ClientTimeout(total=15),
    ) as resp:
        data = await resp.json()
        if resp.status != 200 or not data.get("ok"):
            return {"ok": False, "error": data.get("detail") or data.get("error") or "Logout failed"}

    if acp_client is not None:
        try:
            await acp_client.restart()
            await acp_client.new_session()
        except Exception as exc:
            logger.debug("ACP restart after logout: %s", exc)
    return data
