"""Lifecycle callbacks connecting Chromium CDP results to TokenState and Find My deployment."""

import logging
from typing import Any

from .findmy_service import deploy_secrets_to_homeassistant, generate_adm_token, validate_findmy_bundle
from .state import state

_LOGGER = logging.getLogger("googlehome-addon.callbacks")


def on_token_acquired(email: str, master_token: str) -> None:
    """Persist acquired Google Master Token and auto-mint Find My ADM token."""
    state.email = email.strip()
    state.master_token = "".join(master_token.split())
    state.status = "Google Account & 2FA successfully linked"
    state.last_error = None
    state.record_interaction("login", "Google Master Token acquired")
    state.save()

    try:
        adm_res = generate_adm_token(state.email, state.master_token)
        if adm_res.get("success") and adm_res.get("token"):
            state.findmy_adm_token = adm_res["token"]
            _LOGGER.info("Auto-generated Find My ADM Token on login for %s", state.email)
            state.save()
    except Exception as err:
        _LOGGER.debug("Auto-generating ADM Token on login failed: %s", err)


def on_shared_key_acquired(email: str, shared_key_hex: str) -> None:
    """Persist captured Find My E2EE shared_key and auto-deploy complete secrets.json."""
    if email:
        state.email = email.strip()
    state.findmy_shared_key = shared_key_hex
    state.record_interaction("findmy", "Find My Shared Key captured")
    state.save()

    validation = validate_findmy_bundle(
        email=state.email,
        master_token=state.master_token,
        shared_key=state.findmy_shared_key,
        adm_token=state.findmy_adm_token,
        owner_key=state.findmy_owner_key,
    )
    if validation["ready_for_import"]:
        bundle: dict[str, Any] = validation["bundle"]
        ok, path_or_msg = deploy_secrets_to_homeassistant(bundle, require_complete=True)
        if not ok:
            _LOGGER.debug("Auto-deploying secrets skipped: %s", path_or_msg)
