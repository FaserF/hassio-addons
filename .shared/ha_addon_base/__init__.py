"""Shared FastAPI foundation for FaserF Home Assistant Add-ons."""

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

__all__ = [
    "AddonAuthConfig",
    "AddonAuthManager",
    "ETagReleaseCache",
    "HeartbeatMutex",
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
