"""Shared FastAPI foundation for FaserF Home Assistant Add-ons."""

from .app_factory import create_addon_app
from .config import configure_logging, get_supervisor_token, load_addon_options
from .events import WebSocketBus
from .middleware import IngressPrefixMiddleware, require_internal_or_token_auth
from .supervisor import SupervisorClient

__all__ = [
    "IngressPrefixMiddleware",
    "SupervisorClient",
    "WebSocketBus",
    "configure_logging",
    "create_addon_app",
    "get_supervisor_token",
    "load_addon_options",
    "require_internal_or_token_auth",
]
