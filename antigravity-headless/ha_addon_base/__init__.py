"""Shared FastAPI foundation for FaserF Home Assistant Add-ons.

FastAPI-dependent modules are imported lazily so lightweight CLI helpers such as
``python3 -m ha_addon_base.companion_bootstrap`` and ``ha_addon_base.node_naming``
work under system Python without ``fastapi`` installed.
"""

from __future__ import annotations

import importlib
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from .addon_auth import AddonAuthConfig, AddonAuthManager, SupervisorOidcAutoConfigurator
    from .app_factory import create_addon_app
    from .config import configure_logging, get_supervisor_token, load_addon_options
    from .events import WebSocketBus
    from .ha_addon_discovery import SupervisorDiscoveryClient, build_mcp_config
    from .heartbeat_mutex import HeartbeatMutex
    from .middleware import IngressPrefixMiddleware, require_internal_or_token_auth
    from .release_cache import ETagReleaseCache
    from .supervisor import SupervisorClient
    from .terminal_bridge import TerminalBridge, TerminalTarget

_EXPORT_MAP: dict[str, tuple[str, str]] = {
    "AddonAuthConfig": (".addon_auth", "AddonAuthConfig"),
    "AddonAuthManager": (".addon_auth", "AddonAuthManager"),
    "ETagReleaseCache": (".release_cache", "ETagReleaseCache"),
    "HeartbeatMutex": (".heartbeat_mutex", "HeartbeatMutex"),
    "IngressPrefixMiddleware": (".middleware", "IngressPrefixMiddleware"),
    "SupervisorClient": (".supervisor", "SupervisorClient"),
    "SupervisorDiscoveryClient": (".ha_addon_discovery", "SupervisorDiscoveryClient"),
    "SupervisorOidcAutoConfigurator": (".addon_auth", "SupervisorOidcAutoConfigurator"),
    "TerminalBridge": (".terminal_bridge", "TerminalBridge"),
    "TerminalTarget": (".terminal_bridge", "TerminalTarget"),
    "WebSocketBus": (".events", "WebSocketBus"),
    "build_mcp_config": (".ha_addon_discovery", "build_mcp_config"),
    "configure_logging": (".config", "configure_logging"),
    "create_addon_app": (".app_factory", "create_addon_app"),
    "get_supervisor_token": (".config", "get_supervisor_token"),
    "load_addon_options": (".config", "load_addon_options"),
    "require_internal_or_token_auth": (".middleware", "require_internal_or_token_auth"),
}

__all__ = sorted(_EXPORT_MAP)


def __getattr__(name: str) -> Any:
    target = _EXPORT_MAP.get(name)
    if target is None:
        raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
    mod_name, attr_name = target
    value = getattr(importlib.import_module(mod_name, __name__), attr_name)
    globals()[name] = value
    return value
