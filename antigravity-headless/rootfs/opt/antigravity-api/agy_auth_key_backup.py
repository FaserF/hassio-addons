"""Automatic Infisical backup & restore for `agy-auth` encryption.key."""

from __future__ import annotations

import hashlib
import json
import logging
import os
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.agy_auth_key_backup")

_KEY_FILE = "encryption.key"
_SHA_FILE = ".encryption_key.sha256"
_DEFAULT_SECRET_NAME = "AGY_AUTH_ENCRYPTION_KEY"


def _auth_home(auth_home: Path | None = None) -> Path:
    return auth_home or Path(os.environ.get("AGY_AUTH_HOME", "/data/agy-auth"))


def _infisical_config() -> dict[str, str] | None:
    url = os.environ.get("INFISICAL_URL", "").strip().rstrip("/")
    token = os.environ.get("INFISICAL_TOKEN", "").strip()
    project_id = os.environ.get("INFISICAL_PROJECT_ID", "").strip()
    env_slug = os.environ.get("INFISICAL_ENV", "prod").strip() or "prod"
    secret_name = os.environ.get("INFISICAL_AGY_KEY_SECRET_NAME", "").strip() or _DEFAULT_SECRET_NAME
    if not (url and token and project_id):
        return None
    return {
        "url": url,
        "token": token,
        "project_id": project_id,
        "env": env_slug,
        "secret_name": secret_name,
    }


def _sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _write_key_atomic(key_path: Path, content: bytes) -> None:
    key_path.parent.mkdir(parents=True, exist_ok=True)
    os.chmod(key_path.parent, 0o700)
    with tempfile.NamedTemporaryFile("wb", dir=str(key_path.parent), delete=False) as tmp:
        tmp.write(content)
        tmp_path = Path(tmp.name)
    os.chmod(tmp_path, 0o600)
    os.replace(str(tmp_path), str(key_path))


def _infisical_request(
    method: str,
    url: str,
    token: str,
    body: dict[str, Any] | None = None,
    timeout: int = 15,
) -> tuple[int, dict[str, Any] | None]:
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/json",
    }
    data: bytes | None = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(body).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:  # noqa: S310
            raw = resp.read().decode("utf-8")
            parsed = json.loads(raw) if raw.strip() else {}
            return resp.status, parsed if isinstance(parsed, dict) else None
    except urllib.error.HTTPError as exc:
        return exc.code, None
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError) as exc:
        logger.debug("Infisical request failed (%s %s): %s", method, urllib.parse.urlsplit(url).path, type(exc).__name__)
        return 0, None


def restore_encryption_key_if_missing(auth_home: Path | None = None) -> dict[str, Any]:
    """Restore encryption.key from Infisical if absent locally."""
    home = _auth_home(auth_home)
    key_path = home / _KEY_FILE
    if key_path.is_file():
        return {"ok": True, "action": "local_present", "configured": _infisical_config() is not None}

    cfg = _infisical_config()
    if cfg is None:
        return {"ok": True, "action": "skipped_unconfigured", "configured": False}

    query = urllib.parse.urlencode({"workspaceId": cfg["project_id"], "environment": cfg["env"]})
    endpoint = f"{cfg['url']}/api/v3/secrets/raw/{urllib.parse.quote(cfg['secret_name'], safe='')}?{query}"
    code, payload = _infisical_request("GET", endpoint, cfg["token"])
    if code == 404:
        return {"ok": True, "action": "remote_missing", "configured": True}
    if code != 200 or not payload:
        return {"ok": False, "action": "restore_failed", "configured": True, "error": f"http_{code}"}

    secret_obj = payload.get("secret")
    value = str((secret_obj or {}).get("secretValue") or "").strip() if isinstance(secret_obj, dict) else ""
    if not value:
        return {"ok": False, "action": "restore_empty", "configured": True, "error": "empty_secret"}

    raw_bytes = value.encode("utf-8")
    _write_key_atomic(key_path, raw_bytes)
    (home / _SHA_FILE).write_text(_sha256(raw_bytes), encoding="utf-8")
    logger.info("Restored agy-auth encryption.key from Infisical")
    return {"ok": True, "action": "restored", "configured": True}


def backup_encryption_key(auth_home: Path | None = None) -> dict[str, Any]:
    """Sync local encryption.key to Infisical if changed since last successful sync."""
    home = _auth_home(auth_home)
    key_path = home / _KEY_FILE
    cfg = _infisical_config()
    if cfg is None:
        return {
            "ok": True,
            "configured": False,
            "synced": False,
            "action": "skipped_unconfigured",
        }
    if not key_path.is_file():
        return {
            "ok": True,
            "configured": True,
            "synced": False,
            "action": "local_key_missing",
        }

    raw_bytes = key_path.read_bytes()
    digest = _sha256(raw_bytes)
    sha_path = home / _SHA_FILE
    if sha_path.is_file() and sha_path.read_text(encoding="utf-8").strip() == digest:
        return {
            "ok": True,
            "configured": True,
            "synced": True,
            "action": "already_synced",
        }

    endpoint = f"{cfg['url']}/api/v3/secrets/raw/{urllib.parse.quote(cfg['secret_name'], safe='')}"
    body = {
        "workspaceId": cfg["project_id"],
        "environment": cfg["env"],
        "secretValue": raw_bytes.decode("utf-8"),
        "type": "shared",
    }
    code, _ = _infisical_request("PATCH", endpoint, cfg["token"], body)
    if code == 404:
        code, _ = _infisical_request("POST", endpoint, cfg["token"], body)

    if code not in (200, 201):
        logger.warning("Failed syncing agy-auth encryption.key to Infisical (http_%s)", code)
        return {
            "ok": False,
            "configured": True,
            "synced": False,
            "action": "backup_failed",
            "error": f"http_{code}",
        }

    now_iso = datetime.now(tz=UTC).isoformat()
    sha_path.write_text(digest, encoding="utf-8")
    os.chmod(sha_path, 0o600)
    logger.info("Backed up agy-auth encryption.key to Infisical")
    return {
        "ok": True,
        "configured": True,
        "synced": True,
        "action": "backed_up",
        "last_sync": now_iso,
    }


def get_key_backup_status(auth_home: Path | None = None) -> dict[str, Any]:
    """Return non-sensitive backup status metadata for diagnostics and /status."""
    home = _auth_home(auth_home)
    key_path = home / _KEY_FILE
    sha_path = home / _SHA_FILE
    configured = _infisical_config() is not None
    key_exists = key_path.is_file()
    synced = False
    if configured and key_exists and sha_path.is_file():
        try:
            synced = _sha256(key_path.read_bytes()) == sha_path.read_text(encoding="utf-8").strip()
        except OSError as exc:
            logger.debug("Could not verify encryption.key digest: %s", exc)
    return {
        "configured": configured,
        "key_present": key_exists,
        "synced": synced,
    }
