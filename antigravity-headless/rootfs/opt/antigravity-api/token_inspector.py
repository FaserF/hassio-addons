"""Local, zero-API OAuth token inspector and freshness comparator."""

from __future__ import annotations

import base64
import json
import time
from datetime import UTC, datetime
from typing import Any

EXPIRING_SOON_SECONDS = 900.0
NEWER_TOKEN_MARGIN_SECONDS = 60.0


def _parse_ts(val: Any) -> float | None:
    """Parse ISO-8601 string or epoch seconds/ms into UTC epoch seconds."""
    if val in (None, "", 0, False):
        return None
    if isinstance(val, (int, float)):
        f = float(val)
        return f / 1000.0 if f > 1e12 else f
    try:
        s = str(val).strip()
        if not s:
            return None
        try:
            f = float(s)
        except ValueError:
            dt = datetime.fromisoformat(s.replace("Z", "+00:00"))
            dt = dt if dt.tzinfo else dt.replace(tzinfo=UTC)
            return dt.timestamp()
        return f / 1000.0 if f > 1e12 else f
    except ValueError:
        return None


def _decode_jwt_payload(token: Any) -> dict[str, Any]:
    """Decode the payload segment of a JWT without external dependencies or verification."""
    if not isinstance(token, str) or token.count(".") < 2:
        return {}
    try:
        part = token.split(".", 2)[1]
        padded = part + "=" * (-len(part) % 4)
        raw = base64.urlsafe_b64decode(padded.encode("ascii"))
        parsed = json.loads(raw.decode("utf-8", errors="replace"))
        return parsed if isinstance(parsed, dict) else {}
    except (ValueError, UnicodeDecodeError, TypeError):
        return {}


def mask_email(email: str | None) -> str:
    """Mask an email address for safe logging (e.g. 'a***@example.com')."""
    raw = str(email or "").strip()
    if not raw:
        return "<empty>"
    if "@" not in raw:
        return "***"
    local, domain = raw.split("@", 1)
    prefix = local[0] if local else "*"
    return f"{prefix}***@{domain}"


def extract_account_email(oauth_data: dict[str, Any] | None, fallback_stem: str = "") -> str:
    """Extract Google account email from OAuth metadata, JWT id_token, or filename stem."""
    if isinstance(oauth_data, dict):
        for key in ("id_token_email", "email"):
            val = oauth_data.get(key)
            if isinstance(val, str) and "@" in val:
                return val.strip()
        tok = oauth_data.get("token") if isinstance(oauth_data.get("token"), dict) else {}
        for jwt_raw in (oauth_data.get("id_token"), tok.get("id_token")):
            claims = _decode_jwt_payload(jwt_raw)
            em = claims.get("email")
            if isinstance(em, str) and "@" in em:
                return em.strip()
        for key in ("id_token_email", "email"):
            val = tok.get(key)
            if isinstance(val, str) and "@" in val:
                return val.strip()
    stem = str(fallback_stem or "").strip()
    return stem


def _token_obj(oauth_data: dict[str, Any] | None) -> dict[str, Any]:
    if not isinstance(oauth_data, dict):
        return {}
    nested = oauth_data.get("token")
    return nested if isinstance(nested, dict) else oauth_data


def parse_expiry_epoch(oauth_data: dict[str, Any] | None) -> float | None:
    """Return access-token expiry as UTC epoch seconds if present."""
    if not isinstance(oauth_data, dict):
        return None
    tok = _token_obj(oauth_data)
    for container in (tok, oauth_data):
        for key in ("expiry", "expiry_date", "expires_at", "expiresAt"):
            ts = _parse_ts(container.get(key))
            if ts is not None:
                return ts
    return None


def _has_nonempty(obj: dict[str, Any], *keys: str) -> bool:
    for k in keys:
        val = obj.get(k)
        if isinstance(val, str) and val.strip():
            return True
    return False


def inspect_token_health(
    oauth_data: dict[str, Any] | None,
    *,
    now: float | None = None,
    file_mtime: float | None = None,
) -> dict[str, Any]:
    """Classify local OAuth token health without making external API calls."""
    cur = time.time() if now is None else float(now)
    if not isinstance(oauth_data, dict) or not oauth_data:
        return {
            "token_status": "corrupt",
            "token_expires_at": None,
            "token_expiry_ts": None,
            "has_refresh_token": False,
            "token_updated_at": float(file_mtime or 0.0),
        }

    tok = _token_obj(oauth_data)
    has_access = _has_nonempty(tok, "access_token", "accessToken") or _has_nonempty(
        oauth_data, "access_token", "accessToken"
    )
    has_refresh = _has_nonempty(tok, "refresh_token", "refreshToken") or _has_nonempty(
        oauth_data, "refresh_token", "refreshToken"
    )
    exp_ts = parse_expiry_epoch(oauth_data)
    exp_iso = datetime.fromtimestamp(exp_ts, UTC).isoformat().replace("+00:00", "Z") if exp_ts is not None else None
    updated_at = max(float(exp_ts or 0.0), float(file_mtime or 0.0))

    if not has_access and not has_refresh:
        status = "corrupt"
    elif exp_ts is not None and exp_ts <= cur:
        status = "expired_refreshable" if has_refresh else "expired_no_refresh"
    elif not has_access and has_refresh:
        status = "expired_refreshable"
    elif exp_ts is not None and (exp_ts - cur) < EXPIRING_SOON_SECONDS:
        status = "expiring_soon"
    else:
        status = "valid"

    return {
        "token_status": status,
        "token_expires_at": exp_iso,
        "token_expiry_ts": exp_ts,
        "has_refresh_token": has_refresh,
        "token_updated_at": updated_at,
    }


def is_incoming_token_newer(
    existing: dict[str, Any] | None,
    incoming: dict[str, Any] | None,
    *,
    now: float | None = None,
) -> bool:
    """Return True when incoming peer OAuth payload is valid and fresher than existing."""
    cur = time.time() if now is None else float(now)
    inc = inspect_token_health(incoming, now=cur)
    if inc["token_status"] == "corrupt":
        return False
    if not existing:
        return True
    cur_h = inspect_token_health(existing, now=cur)
    if cur_h["token_status"] == "corrupt":
        return True

    inc_valid = inc["token_status"] in ("valid", "expiring_soon")
    cur_expired = cur_h["token_status"] in ("expired_refreshable", "expired_no_refresh")
    if inc_valid and cur_expired:
        return True
    if not cur_h["has_refresh_token"] and inc["has_refresh_token"]:
        return True

    inc_exp = inc["token_expiry_ts"]
    cur_exp = cur_h["token_expiry_ts"]
    if inc_exp is not None and cur_exp is not None:
        return inc_exp > (cur_exp + NEWER_TOKEN_MARGIN_SECONDS)
    if inc_exp is not None and cur_exp is None:
        return inc_valid
    return False


def validate_and_normalize_oauth(
    raw: dict[str, Any] | str | None, fallback_stem: str = ""
) -> tuple[str, dict[str, Any]] | None:
    """Parse and validate an OAuth JSON payload, returning (email, normalized_dict) or None."""
    data: Any = raw
    if isinstance(raw, str):
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            return None
    if not isinstance(data, dict):
        return None
    health = inspect_token_health(data)
    if health["token_status"] == "corrupt":
        return None
    email = extract_account_email(data, fallback_stem=fallback_stem)
    if not email:
        return None
    normalized = dict(data)
    if not normalized.get("id_token_email") and "@" in email:
        normalized["id_token_email"] = email
    return email, normalized
