"""Google Find My Device (Spot & Nova API) authentication, validation & atomic export.

Compatible with BSkando/GoogleFindMy-HA v1.9+:
- Enforces non-empty email, aas_et/... master token, and exact 64-char hex (32-byte) shared_key.
- Strips whitespace on credential fields matching GoogleFindMy-HA shared_helpers.py.
- Atomically writes /config/custom_components/googlefindmy/Auth/secrets.json so
  SecretsJSONWatcher never reads a partially written file.
"""

import binascii
import json
import logging
import os
import re
import urllib.parse
import uuid
from typing import Any

_LOGGER = logging.getLogger("googlehome-addon.findmy")

ADM_CLIENT_SIG = "38918a453d07199354f8b19af05ec6562ced5788"
ADM_APP_ID = "com.google.android.apps.adm"
ADM_SERVICE = "oauth2:https://www.googleapis.com/auth/android_device_manager"
GMS_APP_ID = "com.google.android.gms"
OAUTHLOGIN_SERVICE = "oauth2:https://www.google.com/accounts/OAuthLogin"

_HEX_64_RE = re.compile(r"^[0-9a-f]{64}$")


def normalize_shared_key(raw: str | None) -> str | None:
    """Normalize and validate a 32-byte (64-hex-char) Find My shared_key."""
    if not isinstance(raw, str):
        return None
    cleaned = "".join(raw.split()).lower()
    if cleaned.startswith("0x"):
        cleaned = cleaned[2:]
    if _HEX_64_RE.fullmatch(cleaned):
        return cleaned
    return None


def _strip_secret(value: str | None) -> str:
    """Remove all whitespace from token/key fields (mirrors GoogleFindMy-HA)."""
    if not isinstance(value, str):
        return ""
    return "".join(value.split())


def validate_findmy_bundle(
    email: str | None,
    master_token: str | None,
    shared_key: str | None,
    adm_token: str | None = None,
    owner_key: str | None = None,
) -> dict[str, Any]:
    """Validate credentials against BSkando/GoogleFindMy-HA v1.9+ requirements."""
    clean_email = (email or "").strip()
    clean_aas = _strip_secret(master_token)
    clean_shared = normalize_shared_key(shared_key)
    clean_adm = _strip_secret(adm_token)
    clean_owner = _strip_secret(owner_key)

    email_valid = bool(clean_email and "@" in clean_email and "." in clean_email)
    aas_valid = bool(clean_aas and clean_aas.startswith("aas_et/"))
    shared_valid = clean_shared is not None
    adm_present = bool(clean_adm)

    missing: list[str] = []
    if not email_valid:
        missing.append("email")
    if not aas_valid:
        missing.append("aas_token")
    if not shared_valid:
        missing.append("shared_key")

    bundle: dict[str, Any] = {
        "googleHomeUsername": clean_email,
        "username": clean_email,
        "aas_token": clean_aas,
    }
    if clean_shared:
        bundle["shared_key"] = clean_shared
    if clean_adm:
        bundle["adm_token"] = clean_adm
    if clean_owner:
        bundle["owner_key"] = clean_owner

    ready = email_valid and aas_valid and shared_valid

    return {
        "ready_for_import": ready,
        "checks": {
            "email_valid": email_valid,
            "aas_token_valid": aas_valid,
            "shared_key_valid": shared_valid,
            "adm_token_present": adm_present,
            "owner_key_present": bool(clean_owner),
        },
        "missing": missing,
        "bundle": bundle,
        "bundle_json": json.dumps(bundle, indent=2),
    }


def get_security_domain_request_url() -> str:
    """Generate the Google Accounts security domain unlock request URL for E2EE keys."""
    session_id = str(uuid.uuid4())
    session_id_bytes = session_id.encode("utf-8")

    domain_sub = b"\x0a\x09finder_hw\x10\x00"
    domain_field = b"\x12" + bytes([len(domain_sub)]) + domain_sub
    session_field = b"\x1a" + bytes([len(session_id_bytes)]) + session_id_bytes

    payload = b"\x08\x01" + domain_field + session_field
    b64_payload = binascii.b2a_base64(payload).decode("utf-8").strip()

    return f"https://accounts.google.com/encryption/unlock/android?kdi={urllib.parse.quote(b64_payload, safe='')}"


def get_browser_session_url(
    email: str,
    master_token: str,
    continue_url: str,
    android_id: str = "android-701ab861a7be",
) -> str | None:
    """Build a MergeSession URL that signs the headless browser in using the master token."""
    try:
        import gpsoauth
        import requests

        res = gpsoauth.perform_oauth(
            email,
            master_token,
            android_id,
            service=OAUTHLOGIN_SERVICE,
            app=GMS_APP_ID,
            client_sig=ADM_CLIENT_SIG,
        )
        access_token = res.get("Auth")
        if not access_token:
            _LOGGER.warning("OAuthLogin token request rejected: %s", res.get("Error", "unknown"))
            return None

        resp = requests.get(
            "https://accounts.google.com/OAuthLogin",
            params={"source": "ChromiumBrowser", "issueuberauth": "1"},
            headers={"Authorization": f"Bearer {access_token}"},
            timeout=15,
        )
        if resp.status_code != 200 or not resp.text.strip():
            _LOGGER.warning("Uberauth request failed with HTTP %s", resp.status_code)
            return None

        uberauth = resp.text.strip()
        query = urllib.parse.urlencode({"uberauth": uberauth, "continue": continue_url, "source": "ChromiumBrowser"})
        return f"https://accounts.google.com/MergeSession?{query}"
    except Exception as err:
        _LOGGER.warning("Failed to build browser session URL: %s", err)
        return None


def parse_vault_shared_keys(vault_keys_raw: Any) -> str | None:
    """Parse vaultKeys JSON returned by the JavaScript interface into a 64-char hex shared_key."""
    try:
        data = json.loads(vault_keys_raw) if isinstance(vault_keys_raw, str) else vault_keys_raw
        finder_hw = data.get("finder_hw") if isinstance(data, dict) else None
        if isinstance(finder_hw, list) and finder_hw:
            key_dict = finder_hw[0].get("key", {})
            raw_hex: str | None = None
            if isinstance(key_dict, dict):
                byte_arr = bytearray(key_dict[str(i)] for i in range(len(key_dict)))
                raw_hex = byte_arr.hex()
            elif isinstance(key_dict, (bytes, bytearray)):
                raw_hex = bytes(key_dict).hex()
            elif isinstance(key_dict, str):
                raw_hex = key_dict
            return normalize_shared_key(raw_hex) or (raw_hex.strip().lower() if raw_hex else None)
    except Exception as err:
        _LOGGER.error("Failed to parse vault keys: %s", err)
    return None


def generate_adm_token(
    email: str,
    master_token: str,
    android_id: str = "android-701ab861a7be",
) -> dict[str, Any]:
    """Use gpsoauth to mint an ADM token for Google Find My Device."""
    try:
        import gpsoauth

        res = gpsoauth.perform_oauth(
            email=email,
            master_token=master_token,
            android_id=android_id,
            service=ADM_SERVICE,
            app=ADM_APP_ID,
            client_sig=ADM_CLIENT_SIG,
        )
        if "Auth" in res:
            return {"success": True, "token": res["Auth"], "expiry": res.get("Expiry")}
        return {"success": False, "error": res.get("Error", "Unknown OAuth error")}
    except Exception as err:
        _LOGGER.exception("ADM token generation failed: %s", err)
        return {"success": False, "error": "ADM token generation failed"}


def is_googlefindmy_installed(ha_config_root: str | None = None) -> bool:
    """Return True if GoogleFindMy-HA is installed in Home Assistant custom_components."""
    roots = (
        [ha_config_root] if ha_config_root else [os.getenv("HA_CONFIG_ROOT", "/config"), "/config", "/homeassistant"]
    )
    for root in roots:
        if root and os.path.isdir(os.path.join(root, "custom_components", "googlefindmy")):
            return True
    return False


def deploy_secrets_to_homeassistant(
    secrets_data: dict[str, Any],
    *,
    require_complete: bool = True,
    ha_config_root: str | None = None,
) -> tuple[bool, str]:
    """Atomically deploy secrets.json to /config/custom_components/googlefindmy/Auth/secrets.json."""
    validation = validate_findmy_bundle(
        email=secrets_data.get("googleHomeUsername") or secrets_data.get("username"),
        master_token=secrets_data.get("aas_token"),
        shared_key=secrets_data.get("shared_key"),
        adm_token=secrets_data.get("adm_token"),
        owner_key=secrets_data.get("owner_key"),
    )
    if require_complete and not validation["ready_for_import"]:
        missing_str = ", ".join(validation["missing"])
        return (
            False,
            f"Cannot deploy incomplete secrets.json (missing/invalid: {missing_str}). "
            "GoogleFindMy-HA v1.9+ requires email, aas_et/... token, and a 64-character hex shared_key.",
        )

    payload_to_write = validation["bundle"] if validation["ready_for_import"] else secrets_data

    roots = (
        [ha_config_root] if ha_config_root else [os.getenv("HA_CONFIG_ROOT", "/config"), "/config", "/homeassistant"]
    )
    candidates = [
        os.path.join(root, "custom_components", "googlefindmy", "Auth", "secrets.json") for root in roots if root
    ]

    for path in candidates:
        auth_dir = os.path.dirname(path)
        component_dir = os.path.dirname(auth_dir)
        if os.path.isdir(component_dir):
            tmp_path = os.path.join(auth_dir, ".secrets.json.tmp")
            try:
                os.makedirs(auth_dir, exist_ok=True)
                with open(tmp_path, "w", encoding="utf-8") as f:
                    json.dump(payload_to_write, f, indent=2)
                    f.flush()
                    os.fsync(f.fileno())
                os.replace(tmp_path, path)
                _LOGGER.info("Successfully deployed Find My secrets atomically to %s", path)
                return True, path
            except Exception as err:
                _LOGGER.warning("Could not write to %s: %s", path, err)
                if os.path.exists(tmp_path):
                    try:
                        os.remove(tmp_path)
                    except Exception as cleanup_err:
                        _LOGGER.debug("Could not remove temp file %s: %s", tmp_path, cleanup_err)

    return False, "Google Find My integration directory not found in /config/custom_components/googlefindmy"
