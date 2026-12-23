"""Authentication, account allowlist verification, and public/private route isolation."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

from fastapi import HTTPException, Request

SESSION_COOKIE_NAME = "revera_session"
SESSION_TTL_SECONDS = 30 * 86400


def extract_account_handle(raw: str) -> str:
    """Normalize a Spotify or YouTube Music URL/handle into a lowercase identifier."""
    val = (raw or "").strip()
    if not val:
        return ""
    if val.startswith(("http://", "https://")):
        parsed = urlparse(val)
        parts = [p for p in parsed.path.split("/") if p]
        if not parts:
            return ""
        if parts[0] == "user" and len(parts) > 1:
            return parts[1].lstrip("@").lower()
        return parts[-1].lstrip("@").lower()
    return val.lstrip("@").lower()


def is_account_allowed(
    provider: str,
    account: str,
    allowed_spotify: list[str],
    allowed_youtube: list[str],
) -> bool:
    """Check whether a Spotify or YouTube Music account passes the configured allowlist."""
    handle = extract_account_handle(account)
    if not handle:
        return False
    prov = provider.lower().strip()
    if prov == "spotify":
        allow = [extract_account_handle(x) for x in allowed_spotify if str(x).strip()]
        return True if not allow else handle in allow
    if prov in ("youtube", "youtube_music", "ytm"):
        allow = [extract_account_handle(x) for x in allowed_youtube if str(x).strip()]
        return True if not allow else handle in allow
    return False


@dataclass
class AuthPrincipal:
    user_id: str
    role: str  # owner | user | guest
    provider: str = ""
    account_handle: str = ""
    display_name: str = ""
    avatar_url: str = ""
    via_ingress: bool = False

    @property
    def is_admin(self) -> bool:
        return self.role == "owner" or self.via_ingress

    @property
    def is_authenticated(self) -> bool:
        return self.role in ("owner", "user", "guest") or self.via_ingress


class AuthManager:
    """Issues and verifies HMAC-SHA256 session cookies and signed cast/session tokens."""

    def __init__(self, data_dir: Path) -> None:
        self.secret_file = data_dir / ".session_secret"
        self.devices_file = data_dir / "device_tokens.json"
        self._secret = self._load_or_create_secret()
        self._devices: dict[str, dict[str, Any]] = self._load_devices()

    def _load_devices(self) -> dict[str, dict[str, Any]]:
        if not self.devices_file.is_file():
            return {}
        try:
            raw = json.loads(self.devices_file.read_text(encoding="utf-8"))
            return raw if isinstance(raw, dict) else {}
        except (OSError, ValueError):
            return {}

    def _save_devices(self) -> None:
        self.devices_file.parent.mkdir(parents=True, exist_ok=True)
        self.devices_file.write_text(json.dumps(self._devices, indent=2), encoding="utf-8")

    def issue_device_token(self, principal: AuthPrincipal, device_name: str = "TV/Mobile") -> str:
        token_id = secrets.token_hex(12)
        self._devices[token_id] = {
            "token_id": token_id,
            "user_id": principal.user_id,
            "device_name": device_name[:64],
            "created_at": int(time.time()),
            "revoked": False,
        }
        self._save_devices()
        return self.sign_payload(
            {
                "kind": "device",
                "jti": token_id,
                "user_id": principal.user_id,
                "role": principal.role,
                "provider": principal.provider,
                "account_handle": principal.account_handle,
                "display_name": principal.display_name,
            },
            ttl_seconds=365 * 86400,
        )

    def revoke_device_token(self, token_id: str) -> bool:
        entry = self._devices.get(token_id)
        if not entry:
            return False
        entry["revoked"] = True
        self._save_devices()
        return True

    def list_device_tokens(self) -> list[dict[str, Any]]:
        return list(self._devices.values())

    def _load_or_create_secret(self) -> bytes:
        if self.secret_file.is_file():
            raw = self.secret_file.read_text(encoding="utf-8").strip()
            if len(raw) >= 32:
                return raw.encode("utf-8")
        self.secret_file.parent.mkdir(parents=True, exist_ok=True)
        generated = secrets.token_hex(32)
        self.secret_file.write_text(generated, encoding="utf-8")
        try:
            os.chmod(self.secret_file, 0o600)
        except OSError:
            pass
        return generated.encode("utf-8")

    def sign_payload(self, payload: dict[str, Any], ttl_seconds: int = SESSION_TTL_SECONDS) -> str:
        body = dict(payload)
        body["exp"] = int(time.time()) + ttl_seconds
        raw = json.dumps(body, separators=(",", ":"), sort_keys=True).encode("utf-8")
        b64 = base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")
        sig = hmac.new(self._secret, b64.encode("ascii"), hashlib.sha256).hexdigest()
        return f"{b64}.{sig}"

    def verify_token(self, token: str) -> dict[str, Any] | None:
        if not token or "." not in token:
            return None
        b64, sig = token.rsplit(".", 1)
        expected = hmac.new(self._secret, b64.encode("ascii"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected):
            return None
        padded = b64 + "=" * (-len(b64) % 4)
        try:
            data = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            return None
        if int(data.get("exp") or 0) < int(time.time()):
            return None
        if data.get("kind") == "device":
            jti = str(data.get("jti") or "")
            entry = self._devices.get(jti)
            if not entry or entry.get("revoked"):
                return None
        return data

    def issue_session_cookie(self, principal: AuthPrincipal) -> str:
        return self.sign_payload(
            {
                "user_id": principal.user_id,
                "role": principal.role,
                "provider": principal.provider,
                "account_handle": principal.account_handle,
                "display_name": principal.display_name,
                "avatar_url": principal.avatar_url,
            }
        )

    def resolve_request(self, request: Request, *, supervisor_token: str = "") -> AuthPrincipal | None:
        """Resolve caller from HA Ingress, internal Bearer token, or signed session cookie."""
        client_host = request.client.host if request.client else ""
        ingress_hdr = request.headers.get("X-Ingress-Path", "")
        if ingress_hdr and client_host in ("127.0.0.1", "::1", "172.30.32.2"):
            return AuthPrincipal(
                user_id="owner",
                role="owner",
                display_name="Home Assistant",
                via_ingress=True,
            )

        auth_hdr = request.headers.get("Authorization", "")
        if supervisor_token and auth_hdr == f"Bearer {supervisor_token}":
            return AuthPrincipal(
                user_id="owner",
                role="owner",
                display_name="Supervisor",
                via_ingress=True,
            )

        cookie_tok = request.cookies.get(SESSION_COOKIE_NAME, "")
        if not cookie_tok and auth_hdr.startswith("Bearer "):
            cookie_tok = auth_hdr[7:].strip()
        if cookie_tok:
            data = self.verify_token(cookie_tok)
            if data:
                return AuthPrincipal(
                    user_id=str(data.get("user_id") or "user"),
                    role=str(data.get("role") or "user"),
                    provider=str(data.get("provider") or ""),
                    account_handle=str(data.get("account_handle") or ""),
                    display_name=str(data.get("display_name") or ""),
                    avatar_url=str(data.get("avatar_url") or ""),
                )

        # Direct local LAN/test access without reverse-proxy forwarded headers
        forwarded_host = request.headers.get("X-Forwarded-Host", "")
        cf_ray = request.headers.get("CF-Ray", "")
        if not forwarded_host and not cf_ray and client_host in ("127.0.0.1", "::1", "testclient"):
            return AuthPrincipal(
                user_id="owner",
                role="owner",
                display_name="Local Owner",
                via_ingress=True,
            )
        return None


def require_principal(principal: AuthPrincipal | None, *, admin_only: bool = False) -> AuthPrincipal:
    if principal is None:
        raise HTTPException(status_code=401, detail="Authentication required")
    if admin_only and not principal.is_admin:
        raise HTTPException(status_code=403, detail="Admin or HA Ingress access required")
    return principal
