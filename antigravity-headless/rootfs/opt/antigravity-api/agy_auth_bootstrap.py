"""Startup bootstrap helper for `agy-auth` key restore, migration, and backup."""

from __future__ import annotations

import asyncio
import logging

logger = logging.getLogger("antigravity.agy_auth_bootstrap")


async def run_agy_auth_bootstrap() -> None:
    """Restore encryption.key, auto-migrate legacy accounts, and back up key."""
    try:
        import agy_auth_client
        from agy_auth_key_backup import backup_encryption_key, restore_encryption_key_if_missing
        from config import ACCOUNTS_DIR, OAUTH_FILE

        await asyncio.to_thread(restore_encryption_key_if_missing)
        if agy_auth_client.is_available():
            mig = await asyncio.to_thread(
                agy_auth_client.auto_migrate_legacy_accounts,
                ACCOUNTS_DIR,
                oauth_file=OAUTH_FILE,
            )
            if mig.get("imported"):
                logger.info("Auto-migrated %d legacy account(s) into agy-auth", len(mig["imported"]))
            await asyncio.to_thread(backup_encryption_key)
    except Exception as exc:
        logger.debug("agy-auth bootstrap deferred: %s", exc)
    try:
        from boot_account_guard import reconcile_boot_account

        res = await asyncio.to_thread(reconcile_boot_account)
        if res.get("action") in ("restored", "drift_reported"):
            logger.info("Boot account reconciliation result: %s", res)
    except Exception as exc:
        logger.warning("Boot account reconciliation skipped: %s", exc)


def import_synced_peer_accounts(accounts_dir: object) -> None:
    """Import newly synced peer account JSON files into `agy-auth` automatically."""
    from pathlib import Path

    try:
        import agy_auth_client

        if not agy_auth_client.is_available():
            return
        path = Path(str(accounts_dir))
        if path.is_dir() and any(path.glob("*.json")):
            agy_auth_client.import_path(path)
    except Exception as exc:
        logger.debug("agy-auth peer account import skipped: %s", exc)
