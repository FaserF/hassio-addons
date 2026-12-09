"""Google Find My Device (BSkando/GoogleFindMy-HA v1.9+) & Integration Manager routes."""

import asyncio
import json
import logging
from typing import Any

from fastapi import APIRouter, HTTPException, Response, Security
from pydantic import BaseModel

from ..core.browser_auth import browser_service
from ..core.constants import INTEGRATION_SPECS
from ..core.findmy_service import (
    deploy_secrets_to_homeassistant,
    generate_adm_token,
    get_security_domain_request_url,
    is_googlefindmy_installed,
    normalize_shared_key,
    validate_findmy_bundle,
)
from ..core.integrations_service import (
    compare_is_update_available,
    fetch_latest_github_release,
    get_installed_integration_manifest,
    get_pending_restart_state,
    install_integration_archive,
)
from ..core.state import state
from ..core.supervisor import get_auto_stop_timeout_minutes, require_auth, update_activity_timestamp

_LOGGER = logging.getLogger("googlehome-addon.findmy_router")

router = APIRouter(dependencies=[Security(require_auth)])


class FindMySharedKeyRequest(BaseModel):
    shared_key: str


class ExtractSharedKeyRequest(BaseModel):
    password: str | None = None
    background: bool = False


class InstallIntegrationRequest(BaseModel):
    integration: str


@router.get("/api/findmy/secrets")
@router.get("/api/v1/findmy/secrets")
async def get_findmy_secrets() -> dict[str, Any]:
    """Return validated GoogleFindMy-HA v1.9+ secrets bundle and readiness checklist."""
    validation = validate_findmy_bundle(
        email=state.email,
        master_token=state.master_token,
        shared_key=state.findmy_shared_key,
        adm_token=state.findmy_adm_token,
        owner_key=state.findmy_owner_key,
    )
    return {
        "email": state.email,
        **validation,
        "has_shared_key": validation["checks"]["shared_key_valid"],
        "has_adm_token": validation["checks"]["adm_token_present"],
        "googlefindmy_installed": is_googlefindmy_installed(),
    }


@router.get("/api/findmy/download")
@router.get("/api/v1/findmy/download")
async def download_findmy_secrets() -> Response:
    """Download validated secrets.json ready for GoogleFindMy-HA v1.9+."""
    validation = validate_findmy_bundle(
        email=state.email,
        master_token=state.master_token,
        shared_key=state.findmy_shared_key,
        adm_token=state.findmy_adm_token,
        owner_key=state.findmy_owner_key,
    )
    if not validation["ready_for_import"]:
        missing_str = ", ".join(validation["missing"])
        raise HTTPException(
            status_code=400,
            detail=f"Cannot download incomplete secrets.json (missing: {missing_str}).",
        )
    return Response(
        content=validation["bundle_json"],
        media_type="application/json",
        headers={"Content-Disposition": 'attachment; filename="secrets.json"'},
    )


@router.post("/api/findmy/generate-adm-token")
@router.post("/api/v1/findmy/generate-adm-token")
async def post_generate_adm_token() -> dict[str, Any]:
    """Mint an ADM (Android Device Manager) token using the existing Master Token."""
    if not state.master_token or not state.email:
        raise HTTPException(status_code=400, detail="Please connect your Google Account first to get a Master Token.")

    res = await asyncio.to_thread(generate_adm_token, state.email, state.master_token)
    if res.get("success") and res.get("token"):
        state.findmy_adm_token = res["token"]
        state.record_interaction("findmy", "Generated ADM Token")
        state.save()
        return {
            "success": True,
            "token": res["token"],
            "adm_token": res["token"],
            "message": "Find My ADM Token generated successfully",
        }
    state.last_error = "Find My ADM Token generation failed"
    raise HTTPException(status_code=400, detail="Failed to generate ADM Token. Check credentials and try again.")


@router.post("/api/findmy/set-shared-key")
@router.post("/api/v1/findmy/set-shared-key")
async def post_set_shared_key(req: FindMySharedKeyRequest) -> dict[str, Any]:
    """Validate and save a 64-char hex E2EE shared_key or full secrets.json bundle."""
    raw_val = req.shared_key.strip()
    if not raw_val:
        raise HTTPException(status_code=400, detail="Empty key or secrets input provided.")

    extracted_key = None
    if raw_val.startswith("{") and raw_val.endswith("}"):
        try:
            bundle_data = json.loads(raw_val)
            if isinstance(bundle_data, dict):
                extracted_key = (
                    bundle_data.get("shared_key") or bundle_data.get("sharedKey") or bundle_data.get("fmdn_shared_key")
                )
                if bundle_data.get("owner_key"):
                    state.findmy_owner_key = "".join(str(bundle_data["owner_key"]).split())
                if bundle_data.get("adm_token"):
                    state.findmy_adm_token = "".join(str(bundle_data["adm_token"]).split())
                imported_email = (
                    bundle_data.get("googleHomeUsername") or bundle_data.get("username") or bundle_data.get("email")
                )
                if imported_email and not state.email:
                    state.email = str(imported_email).strip()
                if bundle_data.get("aas_token") and not state.master_token:
                    state.master_token = "".join(str(bundle_data["aas_token"]).split())
        except Exception as err:
            _LOGGER.debug("Could not parse input as JSON bundle: %s", err)

    normalized_key = normalize_shared_key(extracted_key if extracted_key is not None else raw_val)
    if not normalized_key:
        raise HTTPException(
            status_code=400,
            detail="Invalid shared_key format. GoogleFindMy-HA v1.9+ strictly requires a 64-character hex shared_key (32 bytes).",
        )

    state.findmy_shared_key = normalized_key
    state.record_interaction("findmy", "Shared Key validated and saved")
    state.save()

    validation = validate_findmy_bundle(
        email=state.email,
        master_token=state.master_token,
        shared_key=state.findmy_shared_key,
        adm_token=state.findmy_adm_token,
        owner_key=state.findmy_owner_key,
    )
    if validation["ready_for_import"]:
        deploy_secrets_to_homeassistant(validation["bundle"], require_complete=True)

    return {"success": True, "shared_key": normalized_key, "ready_for_import": validation["ready_for_import"]}


@router.get("/api/findmy/security-url")
@router.get("/api/v1/findmy/security-url")
async def get_findmy_security_url() -> dict[str, str]:
    """Return the Google security domain unlock URL for E2EE keys."""
    return {"url": get_security_domain_request_url()}


@router.get("/api/findmy/extract-status")
@router.get("/api/v1/findmy/extract-status")
async def get_findmy_extract_status() -> dict[str, Any]:
    """Return live progress status of E2EE shared key extraction."""
    return {
        "in_progress": browser_service.extraction_in_progress,
        "step": browser_service.extraction_step,
        "error": browser_service.extraction_error,
        "interactive_needed": browser_service.interactive_needed,
        "interactive_reason": browser_service.interactive_reason,
        "has_shared_key": bool(normalize_shared_key(state.findmy_shared_key)),
        "shared_key": state.findmy_shared_key,
    }


@router.post("/api/findmy/extract-shared-key")
@router.post("/api/v1/findmy/extract-shared-key")
async def post_extract_shared_key(req: ExtractSharedKeyRequest | None = None) -> dict[str, Any]:
    """Trigger Chromium to extract the E2EE shared_key, supporting interactive Live Browser fallback."""
    if not state.master_token or not state.email:
        raise HTTPException(
            status_code=400,
            detail="No active Google session. Please connect your Google account first.",
        )

    pwd_override = req.password.strip() if req and req.password else None
    if pwd_override:
        browser_service._last_password = pwd_override

    task = await browser_service.start_interactive_unlock(
        email=state.email,
        master_token=state.master_token,
        password=pwd_override,
        poll_seconds=180.0,
    )
    if req and req.background:
        return {"success": False, "started": True, "step": browser_service.extraction_step}

    for _ in range(45):
        await asyncio.sleep(0.5)
        if state.findmy_shared_key and not browser_service.extraction_in_progress:
            return {
                "success": True,
                "shared_key": state.findmy_shared_key,
                "message": "E2EE Shared Key successfully extracted via headless browser.",
            }
        if browser_service.interactive_needed:
            return {
                "success": False,
                "interactive_required": True,
                "step": "interactive_required",
                "message": browser_service.interactive_reason
                or "Google requires interactive confirmation. Open the Interactive Live Browser.",
            }
        if task.done():
            break

    if state.findmy_shared_key:
        return {
            "success": True,
            "shared_key": state.findmy_shared_key,
            "message": "E2EE Shared Key captured via browser session.",
        }

    return {
        "success": False,
        "interactive_required": True,
        "step": browser_service.extraction_step,
        "message": browser_service.extraction_error
        or "Could not automatically extract E2EE Shared Key. Open the Interactive Live Browser or paste manually.",
    }


@router.post("/api/findmy/deploy")
@router.post("/api/v1/findmy/deploy")
async def post_findmy_deploy() -> dict[str, Any]:
    """Atomically deploy validated secrets.json into /config/custom_components/googlefindmy/Auth/secrets.json."""
    validation = validate_findmy_bundle(
        email=state.email,
        master_token=state.master_token,
        shared_key=state.findmy_shared_key,
        adm_token=state.findmy_adm_token,
        owner_key=state.findmy_owner_key,
    )
    if not validation["ready_for_import"]:
        missing_str = ", ".join(validation["missing"])
        raise HTTPException(
            status_code=400,
            detail=f"Cannot deploy incomplete secrets.json (missing: {missing_str}). Complete Steps 1 & 2 first.",
        )

    success, path_or_msg = deploy_secrets_to_homeassistant(validation["bundle"], require_complete=True)
    if success:
        state.record_interaction("findmy", "Secrets atomically deployed to HA")
        return {"success": True, "path": path_or_msg, "message": f"Successfully written to {path_or_msg}"}
    return {"success": False, "message": path_or_msg}


@router.get("/api/integrations/status")
@router.get("/api/v1/integrations/status")
async def get_integrations_status() -> dict[str, Any]:
    """Return status, versions, update checks, and restart states for supported integrations."""
    update_activity_timestamp()
    restart_state = get_pending_restart_state()
    integrations_list = []

    for slug, spec in INTEGRATION_SPECS.items():
        manifest = get_installed_integration_manifest(slug)
        is_installed = manifest is not None
        installed_version = manifest.get("version") if manifest else None
        latest_version = await fetch_latest_github_release(spec["repo"])
        update_available = compare_is_update_available(installed_version, latest_version) if is_installed else False
        is_pending_restart = slug in restart_state.get("pending_integrations", [])

        integrations_list.append(
            {
                "slug": slug,
                "name": spec["name"],
                "title": spec["title"],
                "category": spec["category"],
                "repo": spec["repo"],
                "is_installed": is_installed,
                "installed_version": installed_version,
                "latest_version": latest_version,
                "update_available": update_available,
                "is_pending_restart": is_pending_restart,
                "hacs_url": spec["hacs_url"],
                "github_url": spec["github_url"],
            }
        )

    return {
        "integrations": integrations_list,
        "restart_required": restart_state.get("restart_required", False),
        "pending_integrations": restart_state.get("pending_integrations", []),
        "auto_stop_timeout": get_auto_stop_timeout_minutes(),
    }


@router.post("/api/integrations/install")
@router.post("/api/v1/integrations/install")
async def post_install_integration(req: InstallIntegrationRequest) -> dict[str, Any]:
    """Download and install/update an integration directly into /config/custom_components/."""
    update_activity_timestamp()
    slug = req.integration.strip()
    if slug not in INTEGRATION_SPECS:
        raise HTTPException(status_code=400, detail=f"Unknown integration slug '{slug}'")

    try:
        result = await install_integration_archive(slug)
        state.record_interaction("install", f"Installed/Updated {INTEGRATION_SPECS[slug]['name']}")
        return result
    except Exception as err:
        _LOGGER.exception("Error installing integration %s: %s", slug, err)
        raise HTTPException(
            status_code=500, detail="Integration installation failed. Check add-on logs for details."
        ) from err
