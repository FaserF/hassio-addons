"""Configuration and option-loading helpers for add-on OIDC, Ingress, and local auth."""

from __future__ import annotations

import json
import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

INGRESS_ALLOWED_PEERS: frozenset[str] = frozenset(
    {
        "172.30.32.2",
        "::ffff:172.30.32.2",
        "172.30.32.1",
        "::ffff:172.30.32.1",
        "127.0.0.1",
        "::1",
        "::ffff:127.0.0.1",
    }
)


def load_addon_options(options_path: str = "/data/options.json") -> dict[str, Any]:
    """Load HA Supervisor /data/options.json safely."""
    p = Path(options_path)
    if not p.is_file():
        return {}
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def _parse_str_tuple(raw: Any) -> tuple[str, ...]:
    """Normalize a list, tuple, or comma-separated string into a stripped tuple."""
    if not raw:
        return ()
    if isinstance(raw, str):
        return tuple(p.strip() for p in raw.split(",") if p.strip())
    if isinstance(raw, (list, tuple, set)):
        return tuple(str(p).strip() for p in raw if str(p).strip())
    return ()


@dataclass(slots=True)
class AddonAuthConfig:
    """Configuration for add-on OIDC, Ingress, and local break-glass auth."""

    cookie_name: str = "addon_session"
    session_ttl_seconds: int = 86400
    secret_file: str = "/data/.addon_session_secret"
    options_file: str = "/data/options.json"
    oidc_enabled: bool = False
    oidc_force_sso: bool = False
    oidc_seamless_sso: bool = True
    oidc_provider_name: str = "SSO via OIDC"
    oidc_issuer_url: str = ""
    oidc_client_id: str = ""
    oidc_client_secret: str = ""
    oidc_redirect_uri: str = ""
    oidc_scopes: str = "openid profile email groups"
    oidc_allowed_emails: tuple[str, ...] = ()
    oidc_allowed_groups: tuple[str, ...] = ()
    local_admin_password: str = ""
    allowed_ingress_peers: frozenset[str] = field(default_factory=lambda: INGRESS_ALLOWED_PEERS)

    @classmethod
    def from_env_and_options(
        cls,
        *,
        cookie_name: str = "addon_session",
        secret_file: str = "/data/.addon_session_secret",
        options_file: str = "/data/options.json",
    ) -> AddonAuthConfig:
        """Build auth config from environment variables with /data/options.json fallback."""
        opts = load_addon_options(options_file)
        cached_oidc = load_addon_options("/data/oidc_client.json")

        def _get(key: str, default: Any = "") -> Any:
            env_val = os.environ.get(key.upper())
            if env_val is not None and env_val != "":
                if isinstance(default, bool):
                    return env_val.strip().lower() in ("1", "true", "yes", "on")
                return env_val.strip()
            val = opts.get(key.lower())
            if val not in (None, ""):
                return val
            cached_val = cached_oidc.get(key.lower())
            if cached_val not in (None, ""):
                if isinstance(default, bool):
                    return str(cached_val).strip().lower() in ("1", "true", "yes", "on")
                return cached_val
            return default

        return cls(
            cookie_name=cookie_name,
            secret_file=secret_file,
            options_file=options_file,
            oidc_enabled=bool(_get("oidc_enabled", False)),
            oidc_force_sso=bool(_get("oidc_force_sso", False)),
            oidc_seamless_sso=bool(_get("oidc_seamless_sso", True)),
            oidc_provider_name=str(_get("oidc_provider_name", "SSO via OIDC")),
            oidc_issuer_url=str(_get("oidc_issuer_url", "")).rstrip("/"),
            oidc_client_id=str(_get("oidc_client_id", "")),
            oidc_client_secret=str(_get("oidc_client_secret", "")),
            oidc_redirect_uri=str(_get("oidc_redirect_uri", "")),
            oidc_scopes=str(_get("oidc_scopes", "openid profile email groups")).strip()
            or "openid profile email groups",
            oidc_allowed_emails=tuple(e.lower() for e in _parse_str_tuple(_get("oidc_allowed_emails", ()))),
            oidc_allowed_groups=tuple(g.lower() for g in _parse_str_tuple(_get("oidc_allowed_groups", ()))),
            local_admin_password=str(_get("local_admin_password", "")),
        )
