"""Encrypted provider token/cookie vault and backup sanitizer (WS2)."""

from __future__ import annotations

import base64
import hashlib
import json
import os
import time
from pathlib import Path
from typing import Any

SUPPORTED_PROVIDERS = frozenset(
    {
        "spotify",
        "youtube_music",
        "lastfm",
        "listenbrainz",
        "maloja",
        "monochrome_flac",
        "qbdlx_flac",
        "jellyfin",
        "subsonic",
        "omniroute",
    }
)

_SENSITIVE_COOKIE_KEYS = ("sapisid", "__secure-", "sp_dc", "sp_key", "cookie", "token", "secret", "api_key")


def _xor_stream(data: bytes, key: bytes) -> bytes:
    """Deterministic keystream transform using SHA-256 counter blocks."""
    out = bytearray(len(data))
    block = b""
    idx = 0
    for i, b in enumerate(data):
        if idx >= len(block):
            counter = (i // 32).to_bytes(8, "big")
            block = hashlib.sha256(key + counter).digest()
            idx = 0
        out[i] = b ^ block[idx]
        idx += 1
    return bytes(out)


def sanitize_backup_payload(payload: dict[str, Any], *, now: float | None = None) -> tuple[dict[str, Any], list[str]]:
    """Strip expired tokens and stale cookies from imported backup JSON.

    Returns (sanitized_payload, removed_keys).
    """
    ts = time.time() if now is None else now
    removed: list[str] = []
    clean = dict(payload)

    vault_entries = clean.get("vault")
    if isinstance(vault_entries, dict):
        next_vault: dict[str, Any] = {}
        for prov, entry in vault_entries.items():
            if not isinstance(entry, dict):
                removed.append(f"vault.{prov}")
                continue
            exp = entry.get("expires_at")
            if isinstance(exp, (int, float)) and exp > 0 and exp <= ts:
                removed.append(f"vault.{prov} (expired)")
                continue
            next_entry = dict(entry)
            raw_val = str(next_entry.get("value") or "")
            if any(k in raw_val.lower() for k in _SENSITIVE_COOKIE_KEYS) and next_entry.get("stale") is True:
                removed.append(f"vault.{prov}.value (stale cookie)")
                next_entry.pop("value", None)
            next_vault[prov] = next_entry
        clean["vault"] = next_vault

    cookies = clean.get("cookies")
    if isinstance(cookies, list):
        kept_cookies: list[Any] = []
        for c in cookies:
            if isinstance(c, dict):
                exp = c.get("expires") or c.get("expirationDate")
                if isinstance(exp, (int, float)) and exp > 0 and exp <= ts:
                    removed.append(f"cookie:{c.get('name', 'unknown')}")
                    continue
            kept_cookies.append(c)
        clean["cookies"] = kept_cookies

    return clean, removed


def mask_secret(value: str) -> str:
    """Return a non-sensitive masked preview of a secret value."""
    if not value:
        return ""
    if len(value) <= 6:
        return "*" * len(value)
    return f"{value[:2]}{'*' * min(12, len(value) - 4)}{value[-2:]}"


class ProviderVault:
    """File-backed encrypted vault for external media/scrobbler provider tokens."""

    def __init__(self, vault_file: Path, secret: bytes) -> None:
        self.vault_file = vault_file
        self._key = hashlib.sha256(secret + b":media-hub-vault-v1").digest()

    def _load(self) -> dict[str, dict[str, Any]]:
        if not self.vault_file.is_file():
            return {}
        try:
            enc = base64.b64decode(self.vault_file.read_bytes())
            raw = _xor_stream(enc, self._key).decode("utf-8")
            data = json.loads(raw)
            return data if isinstance(data, dict) else {}
        except (OSError, ValueError):
            return {}

    def _save(self, data: dict[str, dict[str, Any]]) -> None:
        self.vault_file.parent.mkdir(parents=True, exist_ok=True)
        raw = json.dumps(data, separators=(",", ":"), sort_keys=True).encode("utf-8")
        enc = base64.b64encode(_xor_stream(raw, self._key))
        self.vault_file.write_bytes(enc)
        try:
            os.chmod(self.vault_file, 0o600)
        except OSError:
            return

    def set_secret(
        self, provider: str, value: str, *, expires_at: float | None = None, note: str = ""
    ) -> dict[str, Any]:
        prov = provider.strip().lower()
        if prov not in SUPPORTED_PROVIDERS:
            raise ValueError(f"Unsupported vault provider: {prov}")
        data = self._load()
        entry: dict[str, Any] = {
            "provider": prov,
            "value": value,
            "updated_at": int(time.time()),
            "note": note[:120],
        }
        if expires_at is not None:
            entry["expires_at"] = float(expires_at)
        data[prov] = entry
        self._save(data)
        return {"provider": prov, "configured": bool(value), "preview": mask_secret(value)}

    def get_secret(self, provider: str) -> str:
        """Return the raw stored secret for internal server-side outbound calls only."""
        prov = provider.strip().lower()
        entry = self._load().get(prov)
        if not isinstance(entry, dict):
            return ""
        return str(entry.get("value") or "")

    def delete_secret(self, provider: str) -> bool:
        prov = provider.strip().lower()
        data = self._load()
        if prov not in data:
            return False
        data.pop(prov, None)
        self._save(data)
        return True

    def list_masked(self) -> list[dict[str, Any]]:
        data = self._load()
        items: list[dict[str, Any]] = []
        for prov in sorted(SUPPORTED_PROVIDERS):
            entry = data.get(prov) or {}
            val = str(entry.get("value") or "")
            items.append(
                {
                    "provider": prov,
                    "configured": bool(val),
                    "preview": mask_secret(val),
                    "updated_at": entry.get("updated_at"),
                    "expires_at": entry.get("expires_at"),
                    "note": entry.get("note", ""),
                }
            )
        return items

    def export_encrypted(self) -> dict[str, Any]:
        return {"version": 1, "exported_at": int(time.time()), "vault": self._load()}

    def import_sanitized(self, payload: dict[str, Any]) -> dict[str, Any]:
        clean, removed = sanitize_backup_payload(payload)
        imported = clean.get("vault")
        count = 0
        if isinstance(imported, dict):
            current = self._load()
            for prov, entry in imported.items():
                if prov in SUPPORTED_PROVIDERS and isinstance(entry, dict) and entry.get("value"):
                    current[prov] = entry
                    count += 1
            self._save(current)
        return {"imported": count, "sanitized_removed": removed}
