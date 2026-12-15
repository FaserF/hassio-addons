"""Extension store dataclasses and AI custom-extension guide builder."""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from .extensions import ExtensionRuntime, NormalizedManifest


@dataclass
class InstalledExtension:
    manifest: NormalizedManifest
    directory: Path
    runtime: ExtensionRuntime | None = None
    enabled: bool = True
    is_private: bool = False
    repo_url: str | None = None
    pending_update: dict[str, Any] | None = None
    settings: dict[str, Any] = field(default_factory=dict)
    sha256: str = ""
    load_error: str | None = None
    error_count: int = 0
    last_error: str = ""


def build_custom_extension_ai_guide() -> dict[str, Any]:
    """Return an AI-ready prompt and technical contract when private plugins are absent."""
    prompt = (
        "Create a Revera/Orpheon-compatible JavaScript extension (`manifest.json` + `main.js`) "
        "for the Revera Media Hub add-on. Use the synchronous `myspoti` / `orpheon` v1 API: "
        "`myspoti.provide(hook, fn)` for `audio-source`, `download-source`, `lyrics`, `home`, "
        "`search`, `menu`, `player`, or `trackinfo`; `myspoti.http.get/post/all` (permission-gated "
        "via `actions: [{name: 'network', hosts: [...], why: '...'}]`); `myspoti.storage.get/set`; "
        "`myspoti.settings.get`. To integrate a custom web player via CDP, declare `spotify.cdp` and "
        "use `myspoti.cdp.navigate(url)`, `myspoti.cdp.eval(expr)`, `myspoti.cdp.pollMessages()`, and "
        "`myspoti.audio.setMute(bool)`. Keep all hook callbacks 100% synchronous (no `async`/`await` "
        "or `eval`/`Function`)."
    )
    return {
        "status": "unavailable",
        "reason": "No private plugins detected in private_plugins directory. Running in clean public mode.",
        "expected_paths": ["/config/revera/private_plugins", "/data/private_plugins"],
        "ai_prompt": prompt,
        "manifest_template": {
            "id": "org.example.custom.bridge",
            "name": "Custom Media Bridge",
            "version": "1.0.0",
            "versionCode": 1,
            "apiVersion": 1,
            "author": "YourName",
            "main": "main.js",
            "actions": [
                {"name": "playback.control", "why": "Control playback state"},
                {"name": "playback.events", "why": "Read active track and queue"},
                {"name": "storage", "why": "Persist extension settings and cache"},
            ],
        },
        "available_bindings": [
            "myspoti.provide(hook, fn)",
            "myspoti.on(event, fn)",
            "myspoti.http.get / post / request / all",
            "myspoti.storage.get / set / remove",
            "myspoti.settings.get",
            "myspoti.util.base64Encode / sha256 / hmacSha256 / sleep",
            "myspoti.cdp.navigate / eval / setCookies / pollMessages (requires spotify.cdp)",
            "myspoti.audio.setMute / getStatus (requires spotify.cdp)",
        ],
    }
