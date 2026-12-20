"""OIDC PKCE + RS256 JWKS authentication helper for Revera Media Hub.

Delegates discovery, PKCE S256, RS256 JWKS verification, and email/group
allowlists to the centralized ``ha_addon_base.addon_auth`` module.
"""

from __future__ import annotations

from typing import Any

import aiohttp
from app.ha_addon_base.addon_auth import AddonAuthConfig, AddonAuthManager, _parse_str_tuple

_MANAGER = AddonAuthManager(AddonAuthConfig())


def _build_config(options: dict[str, Any]) -> AddonAuthConfig:
    return AddonAuthConfig(
        oidc_enabled=bool(options.get("oidc_enabled", False)),
        oidc_force_sso=bool(options.get("oidc_force_sso", False)),
        oidc_seamless_sso=bool(options.get("oidc_seamless_sso", True)),
        oidc_provider_name=str(options.get("oidc_provider_name") or "SSO via OIDC"),
        oidc_issuer_url=str(options.get("oidc_issuer_url") or "").strip().rstrip("/"),
        oidc_client_id=str(options.get("oidc_client_id") or "").strip(),
        oidc_client_secret=str(options.get("oidc_client_secret") or "").strip(),
        oidc_redirect_uri=str(options.get("oidc_redirect_uri") or "").strip(),
        oidc_scopes=(
            str(options.get("oidc_scopes") or "openid profile email groups").strip() or "openid profile email groups"
        ),
        oidc_allowed_emails=tuple(e.lower() for e in _parse_str_tuple(options.get("oidc_allowed_emails"))),
        oidc_allowed_groups=tuple(g.lower() for g in _parse_str_tuple(options.get("oidc_allowed_groups"))),
    )


def oidc_config_summary(options: dict[str, Any]) -> dict[str, Any]:
    cfg = _build_config(options)
    enabled = bool(cfg.oidc_enabled and cfg.oidc_issuer_url and cfg.oidc_client_id)
    return {
        "enabled": enabled,
        "force_sso": bool(enabled and cfg.oidc_force_sso),
        "seamless_sso": bool(enabled and cfg.oidc_seamless_sso),
        "provider_name": cfg.oidc_provider_name,
        "issuer_url": cfg.oidc_issuer_url if enabled else "",
    }


def verify_rs256_id_token(token: str, jwks: dict[str, Any], *, issuer: str, audience: str) -> dict[str, Any] | None:
    mgr = AddonAuthManager(AddonAuthConfig(oidc_issuer_url=issuer.rstrip("/"), oidc_client_id=audience))
    return mgr.verify_rs256_id_token(token, jwks)


async def build_authorize_url(
    options: dict[str, Any], default_redirect: str, *, redirect_after: str = "/"
) -> str:
    cfg = _build_config(options)
    _MANAGER.config = cfg
    redir = cfg.oidc_redirect_uri or default_redirect
    state_tok, nonce = _MANAGER.create_oidc_state(redirect_after=redirect_after, redirect_uri=redir)
    async with aiohttp.ClientSession() as session:
        disco = await _MANAGER.discover_oidc(session)
    return _MANAGER.build_authorize_url(disco["authorization_endpoint"], state_tok, nonce)


async def exchange_callback_code(options: dict[str, Any], code: str, state_tok: str) -> dict[str, Any] | None:
    claims, _ = await exchange_callback_code_with_redirect(options, code, state_tok)
    return claims


async def exchange_callback_code_with_redirect(
    options: dict[str, Any], code: str, state_tok: str
) -> tuple[dict[str, Any] | None, str]:
    _MANAGER.config = _build_config(options)
    async with aiohttp.ClientSession() as session:
        return await _MANAGER.exchange_code_with_redirect(session, code, state_tok)
