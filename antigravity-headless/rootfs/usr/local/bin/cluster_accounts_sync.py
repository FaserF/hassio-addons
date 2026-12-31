"""Cluster OAuth account export/import helpers (chmod 0600, freshest-token wins)."""

from __future__ import annotations

import json
import logging
import os
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

LOG = logging.getLogger("agy-cluster-sync")


def export_local_accounts(accounts_dir: Path) -> dict[str, dict[str, Any]]:
    """Export local OAuth JSON tokens keyed by account email for authenticated cluster peers."""
    exported: dict[str, dict[str, Any]] = {}
    if not accounts_dir.is_dir():
        return exported
    for p in sorted(accounts_dir.glob("*.json")):
        try:
            data = json.loads(p.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                em = str(data.get("id_token_email") or p.stem).strip()
                if em:
                    exported[em] = data
        except (OSError, json.JSONDecodeError) as exc:
            LOG.debug("Skipping unreadable account file %s: %s", p, exc)
    return exported


def _is_token_newer(existing: dict[str, Any] | None, incoming: dict[str, Any]) -> bool:
    try:
        from token_inspector import is_incoming_token_newer

        return is_incoming_token_newer(existing, incoming)
    except ImportError:
        return existing is None


def import_accounts_map(accounts_dir: Path, accounts_map: dict[str, Any], oauth_file: Path | None = None) -> list[str]:
    """Import missing or strictly fresher OAuth account JSONs from a peer (chmod 0600)."""
    imported: list[str] = []
    if not isinstance(accounts_map, dict):
        return imported
    accounts_dir.mkdir(parents=True, exist_ok=True)
    active_path = oauth_file or (accounts_dir.parent / "antigravity-oauth-token")
    active_data: dict[str, Any] | None = None
    active_email = ""
    if active_path.is_file():
        try:
            loaded = json.loads(active_path.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                active_data = loaded
                active_email = str(loaded.get("id_token_email") or "").strip()
        except (OSError, json.JSONDecodeError) as exc:
            LOG.debug("Active OAuth file unreadable during sync: %s", exc)

    for em, data in accounts_map.items():
        email = str(em or "").strip()
        if not email or not isinstance(data, dict):
            continue
        target = accounts_dir / f"{email}.json"
        existing: dict[str, Any] | None = None
        if target.is_file():
            try:
                loaded_ex = json.loads(target.read_text(encoding="utf-8"))
                if isinstance(loaded_ex, dict):
                    existing = loaded_ex
            except (OSError, json.JSONDecodeError) as exc:
                LOG.debug("Existing account file %s unreadable; replacing: %s", target, exc)
        if existing is not None and not _is_token_newer(existing, data):
            continue
        try:
            tmp_path = target.with_suffix(".json.tmp")
            tmp_path.write_text(json.dumps(data), encoding="utf-8")
            os.chmod(tmp_path, 0o600)
            os.replace(str(tmp_path), str(target))
            imported.append(email)
            if active_email and email.lower() == active_email.lower() and _is_token_newer(active_data, data):
                act_tmp = active_path.with_suffix(".tmp")
                act_tmp.write_text(json.dumps(data), encoding="utf-8")
                os.chmod(act_tmp, 0o600)
                os.replace(str(act_tmp), str(active_path))
                LOG.info("Updated active OAuth token from fresher peer copy for %s", email)
        except OSError as exc:
            LOG.debug("Failed writing synced account %s: %s", email, exc)
    return imported


def sync_accounts_from_peers_list(accounts_dir: Path, peers: list[dict[str, str]]) -> dict[str, Any]:
    """Pull missing OAuth account tokens from all configured cluster peers."""
    imported_all: list[str] = []
    errors: dict[str, str] = {}
    for peer in peers:
        headers = {"Accept": "application/json"}
        if peer.get("api_token"):
            headers["Authorization"] = f"Bearer {peer['api_token']}"
        req = urllib.request.Request(f"{peer['url']}/cluster/accounts-sync", headers=headers, method="GET")
        try:
            with urllib.request.urlopen(req, timeout=8) as resp:
                payload = json.loads(resp.read().decode("utf-8", errors="replace"))
                if isinstance(payload, dict) and isinstance(payload.get("accounts"), dict):
                    imported_all.extend(import_accounts_map(accounts_dir, payload["accounts"]))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError) as exc:
            errors[peer["id"]] = str(exc)
    return {"ok": True, "imported": imported_all, "errors": errors}
