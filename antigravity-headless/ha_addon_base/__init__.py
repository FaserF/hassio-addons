"""Shared FastAPI foundation for FaserF Home Assistant Add-ons.

FastAPI-dependent modules are imported lazily so lightweight CLI helpers such as
``python3 -m ha_addon_base.companion_bootstrap`` work under system Python without
``fastapi`` installed.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from .addon_auth import AddonAuthConfig, AddonAuthManager, SupervisorOidcAutoConfigurator
    from .app_factory import create_addon_app
    from .config import configure_logging, get_supervisor_token, load_addon_options
    from .events import WebSocketBus
    from .ha_addon_discovery import SupervisorDiscoveryClient, build_mcp_config
    from .middleware import IngressPrefixMiddleware, require_internal_or_token_auth
    from .supervisor import SupervisorClient
    from .terminal_bridge import TerminalBridge, TerminalTarget

_EXPORT_MAP: dict[str, tuple[str, str]] = {
    "AddonAuthConfig": (".addon_auth", "AddonAuthConfig"),
    "AddonAuthManager": (".addon_auth", "AddonAuthManager"),
    "SupervisorOidcAutoConfigurator": (".addon_auth", "SupervisorOidcAutoConfigurator"),
    "create_addon_app": (".app_factory", "create_addon_app"),
    "configure_logging": (".config", "configure_logging"),
    "get_supervisor_token": (".config", "get_supervisor_token"),
    "load_addon_options": (".config", "load_addon_options"),
    "WebSocketBus": (".events", "WebSocketBus"),
    "SupervisorDiscoveryClient": (".ha_addon_discovery", "SupervisorDiscoveryClient"),
    "build_mcp_config": (".ha_addon_discovery", "build_mcp_config"),
    "IngressPrefixMiddleware": (".middleware", "IngressPrefixMiddleware"),
    "require_internal_or_token_auth": (".middleware", "require_internal_or_token_auth"),
    "SupervisorClient": (".supervisor", "SupervisorClient"),
    "TerminalBridge": (".terminal_bridge", "TerminalBridge"),
    "TerminalTarget": (".terminal_bridge", "TerminalTarget"),
}

__all__ = [
    "AddonAuthConfig",
    "AddonAuthManager",
    "IngressPrefixMiddleware",
    "SupervisorClient",
    "SupervisorDiscoveryClient",
    "SupervisorOidcAutoConfigurator",
    "TerminalBridge",
    "TerminalTarget",
    "WebSocketBus",
    "build_mcp_config",
    "configure_logging",
    "create_addon_app",
    "get_supervisor_token",
    "load_addon_options",
    "require_internal_or_token_auth",
]


def __getattr__(name: str) -> Any:
    target = _EXPORT_MAP.get(name)
    if target is None:
        raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
    mod_name, attr_name = target
    from importlib import import_module

    module = import_module(mod_name, __name__)
    value = getattr(module, attr_name)
    globals()[name] = value
    return value
