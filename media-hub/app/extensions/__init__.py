"""Revera / Orpheon / MySpoti QuickJS extension runtime package."""

from .host_bindings import SUPPORTED_FEATURES, ExtensionHostContext
from .manifest import ManifestError, NormalizedManifest, detect_permission_escalation, parse_manifest
from .sandbox import ExtensionRuntime, ExtensionSandboxError
from .transforms import decrypt_bytes, parse_transform
from .ui_looks import compose_active_looks, normalize_home_shelves, parse_ui_look

__all__ = [
    "ExtensionHostContext",
    "ExtensionRuntime",
    "ExtensionSandboxError",
    "ManifestError",
    "NormalizedManifest",
    "SUPPORTED_FEATURES",
    "compose_active_looks",
    "decrypt_bytes",
    "detect_permission_escalation",
    "normalize_home_shelves",
    "parse_manifest",
    "parse_transform",
    "parse_ui_look",
]
