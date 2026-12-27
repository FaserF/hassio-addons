"""Built-in native Python update-source providers."""

from .github_provider import GitHubReleaseUpdateProvider
from .ha_provider import HaUpdateProviderConfig, HomeAssistantUpdateProvider
from .jellyfin_provider import (
    JellyfinServerConfig,
    JellyfinUpdateProvider,
    JellyfinUpdateProviderConfig,
)
from .os_provider import OsUpdateProvider
from .plugins_provider import PluginsCatalogUpdateProvider

__all__ = [
    "GitHubReleaseUpdateProvider",
    "HaUpdateProviderConfig",
    "HomeAssistantUpdateProvider",
    "JellyfinServerConfig",
    "JellyfinUpdateProvider",
    "JellyfinUpdateProviderConfig",
    "OsUpdateProvider",
    "PluginsCatalogUpdateProvider",
]
