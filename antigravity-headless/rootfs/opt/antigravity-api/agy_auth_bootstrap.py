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
