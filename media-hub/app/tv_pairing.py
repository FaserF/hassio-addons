"""Unauthenticated TV QR Device-Auth pairing store (300s TTL, one-time consumption)."""

from __future__ import annotations

import base64
import io
import secrets
import time
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

import qrcode

if TYPE_CHECKING:
    from .auth import AuthPrincipal

PAIR_TTL_SECONDS = 300
MAX_PENDING_SESSIONS = 256
_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"


@dataclass(slots=True)
class TvPairingSession:
    token: str
    user_code: str
    created_at: float
    expires_at: float
    status: str = "pending"
    principal: AuthPrincipal | None = None


def _render_qr_base64(payload: str) -> str:
    img = qrcode.make(payload)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode("ascii")


def _generate_user_code() -> str:
    raw = "".join(secrets.choice(_CODE_ALPHABET) for _ in range(6))
    return f"{raw[:4]}-{raw[4:]}"


class TvPairingStore:
    """In-memory store for TV QR sign-in sessions."""

    def __init__(self, ttl_seconds: int = PAIR_TTL_SECONDS) -> None:
        self.ttl_seconds = ttl_seconds
        self._by_token: dict[str, TvPairingSession] = {}
        self._by_code: dict[str, str] = {}

    def _prune(self, now: float) -> None:
        expired = [tok for tok, sess in self._by_token.items() if sess.expires_at <= now]
        for tok in expired:
            sess = self._by_token.pop(tok, None)
            if sess:
                self._by_code.pop(sess.user_code, None)

    def create(self, base_url: str) -> dict[str, Any]:
        now = time.time()
        self._prune(now)
        if len(self._by_token) >= MAX_PENDING_SESSIONS:
            oldest = min(self._by_token.values(), key=lambda s: s.created_at)
            self._by_token.pop(oldest.token, None)
            self._by_code.pop(oldest.user_code, None)
        token = secrets.token_urlsafe(18)
        user_code = _generate_user_code()
        while user_code in self._by_code:
            user_code = _generate_user_code()
        sess = TvPairingSession(
            token=token,
            user_code=user_code,
            created_at=now,
            expires_at=now + self.ttl_seconds,
        )
        self._by_token[token] = sess
        self._by_code[user_code] = token
        clean_base = base_url.strip().rstrip("/")
        approve_url = f"{clean_base}/?tv_pair={token}"
        return {
            "token": token,
            "user_code": user_code,
            "approve_url": approve_url,
            "qr_png_base64": _render_qr_base64(approve_url),
            "expires_in": self.ttl_seconds,
        }

    def approve(
        self,
        principal: AuthPrincipal,
        *,
        token: str = "",
        user_code: str = "",
    ) -> TvPairingSession | None:
        now = time.time()
        self._prune(now)
        resolved_token = token.strip()
        if not resolved_token and user_code:
            norm_code = user_code.strip().upper().replace(" ", "")
            if len(norm_code) == 6 and "-" not in norm_code:
                norm_code = f"{norm_code[:4]}-{norm_code[4:]}"
            resolved_token = self._by_code.get(norm_code, "")
        sess = self._by_token.get(resolved_token)
        if not sess or sess.expires_at <= now or sess.status != "pending":
            return None
        sess.principal = principal
        sess.status = "approved"
        return sess

    def poll(self, token: str) -> tuple[str, AuthPrincipal | None]:
        now = time.time()
        self._prune(now)
        sess = self._by_token.get(token.strip())
        if not sess or sess.expires_at <= now:
            return "expired", None
        if sess.status != "approved" or sess.principal is None:
            return "pending", None
        self._by_token.pop(sess.token, None)
        self._by_code.pop(sess.user_code, None)
        return "approved", sess.principal


class NativeAuthHandoffStore:
    """Short-lived (120s) single-use code store for RFC 8252 external-browser -> APK handoff."""

    def __init__(self, ttl_seconds: int = 120) -> None:
        self.ttl_seconds = ttl_seconds
        self._entries: dict[str, tuple[float, AuthPrincipal, str]] = {}

    def _prune(self, now: float) -> None:
        expired = [k for k, (exp, _, _) in self._entries.items() if exp <= now]
        for k in expired:
            self._entries.pop(k, None)

    def create(self, principal: AuthPrincipal, next_path: str = "/") -> str:
        now = time.time()
        self._prune(now)
        code = secrets.token_urlsafe(24)
        self._entries[code] = (now + self.ttl_seconds, principal, next_path or "/")
        return code

    def consume(self, code: str) -> tuple[AuthPrincipal, str] | None:
        now = time.time()
        self._prune(now)
        entry = self._entries.pop(code.strip(), None)
        if not entry or entry[0] <= now:
            return None
        return entry[1], entry[2]
