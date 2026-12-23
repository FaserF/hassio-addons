"""FastAPI entrypoint and state orchestrator for Revera Media Hub Add-on."""

from __future__ import annotations

import asyncio
import base64
import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse, Response
from fastapi.staticfiles import StaticFiles

from .audio_pipeline import AudioPipeline
from .auth import AuthManager
from .cache import MediaCacheService
from .cast import HybridCastManager
from .cdp_host import CdpBridge, MdnsAdvertiser
from .db import DatabaseManager
from .extensions import normalize_home_shelves
from .group_sessions import GroupSessionManager
from .ha_addon_base import SupervisorClient, WebSocketBus, configure_logging, create_addon_app, load_addon_options
from .integration_installer import ensure_ha_revera_integration
from .lyrics_aggregator import LyricsOffsetStore
from .mqtt_companion import MediaHubMqttCompanion
from .pass_receiver import PassReceiver
from .routes import build_router
from .routes_auth_helpers import has_public_streaming_plugin as _has_public_streaming_plugin
from .routes_ha_bridge import build_ha_bridge_router
from .routes_mcp import build_mcp_router
from .routes_public import build_public_router
from .routes_settings import apply_runtime_settings, load_runtime_settings
from .store import ExtensionManager
from .together_rooms import TogetherRoomManager
from .users import UserStateManager
from .vault import ProviderVault

DATA_DIR = Path(os.getenv("DATA_DIR", "/data"))
PORT = int(os.getenv("PORT", "8198"))
APP_VERSION = os.getenv("APP_VERSION", "1.0.0")
STATIC_DIR = Path(__file__).parent / "static"


class MediaHubState:
    """Central runtime state bridging FastAPI, QuickJS extensions, CDP, Audio, and Supervisor."""

    def __init__(self, options: dict[str, Any] | None = None) -> None:
        self.options = options if options is not None else load_addon_options(DATA_DIR)
        self.port = PORT
        self.github_token = str(self.options.get("github_token") or os.getenv("GITHUB_TOKEN") or "").strip()
        self.novnc_enabled = bool(self.options.get("novnc_enabled", True))
        self.supervisor = SupervisorClient()
        self.ws_bus = WebSocketBus()
        self.cdp = CdpBridge(os.getenv("CDP_URL", "http://127.0.0.1:9222"))
        self.mdns = MdnsAdvertiser(port=self.port, version=APP_VERSION)
        self.mqtt_companion = MediaHubMqttCompanion(self, version=APP_VERSION)
        self.audio = AudioPipeline(
            default_format=str(self.options.get("audio_format") or "flac"),
            default_bitrate=str(self.options.get("audio_bitrate") or "320k"),
        )
        self.pass_receiver = PassReceiver(port=self.port)
        self.public_url = str(self.options.get("public_url") or "").strip().rstrip("/")
        self.allowed_spotify_accounts = list(self.options.get("allowed_spotify_accounts") or [])
        self.allowed_youtube_accounts = list(self.options.get("allowed_youtube_accounts") or [])
        self.allow_guest_mode = bool(self.options.get("allow_guest_mode", True))
        self._ui_prefs_path = DATA_DIR / "runtime_settings.json"
        self.ui_prefs: dict[str, Any] = self._load_ui_prefs()

        self.db = DatabaseManager(
            DATA_DIR / "media_hub.db",
            database_url=str(self.options.get("database_url") or ""),
        )
        self.cache = MediaCacheService(
            self.db,
            max_mb=int(self.options.get("cache_max_mb") or 512),
            ttl_days=int(self.options.get("cache_ttl_days") or 30),
        )
        self.auth = AuthManager(DATA_DIR)
        self.vault = ProviderVault(DATA_DIR / "provider_vault.enc", self.auth._secret)
        self.together_rooms = TogetherRoomManager()
        self.lyrics_offsets = LyricsOffsetStore()
        self.users = UserStateManager(self.db)
        self.cast = HybridCastManager(self.auth, public_url=self.public_url)
        self.group_sessions = GroupSessionManager(
            self.db,
            self.auth,
            default_dedup=bool(self.options.get("default_deduplication_enabled", True)),
            inactivity_cleanup_days=int(self.options.get("session_inactivity_cleanup_days") or 7),
        )
        self._bg_sync_task: asyncio.Task[None] | None = None

        priv_dir = Path(str(self.options.get("private_plugins_dir") or "/homeassistant/revera/private_plugins"))
        self.extensions = ExtensionManager(
            DATA_DIR,
            private_dirs=[
                priv_dir,
                Path("/homeassistant/revera/private_plugins"),
                Path("/config/revera/private_plugins"),
                DATA_DIR / "private_plugins",
            ],
            cdp_bridge=self.cdp,
            audio_controller=self.audio,
            local_cli_bridge_enabled=bool(self.options.get("local_cli_bridge_enabled", False)),
            allowed_cli_commands=list(self.options.get("allowed_cli_commands") or []),
            on_change=lambda _reason: (
                asyncio.get_event_loop().create_task(
                    self.ws_bus.broadcast(
                        "extensions_updated", {"extensions": self.extensions.list_extensions_summary()}
                    )
                )
                if asyncio.get_event_loop().is_running()
                else None
            ),
        )
        self._last_playback: dict[str, Any] = {
            "state": "idle",
            "track": None,
            "position_ms": 0,
            "duration_ms": 0,
            "volume": 1.0,
            "is_muted": False,
            "ad_muted": False,
            "shuffle": False,
            "repeat": "off",
            "source": "media-hub",
            "devices": [],
        }

    def has_public_streaming_plugin(self) -> bool:
        """Return True if an enabled non-account streaming plugin (e.g. YouTube/SoundCloud) is loaded."""
        return _has_public_streaming_plugin(self.extensions.extensions)

    def effective_guest_mode_enabled(self) -> bool:
        """Allow Guest/Public mode when explicitly enabled OR when a public streaming plugin is active."""
        return bool(self.allow_guest_mode or self.has_public_streaming_plugin())

    def status_payload(self) -> dict[str, Any]:
        caps = self.extensions.private_capabilities_status()
        public_stream_ready = self.has_public_streaming_plugin()
        return {
            "service": "media-hub",
            "version": APP_VERSION,
            "cdp_connected": self.cdp.connected,
            "novnc_enabled": self.novnc_enabled,
            "audio": self.audio.status(),
            "capabilities": caps,
            "extensions_count": len(self.extensions.extensions),
            "private_plugins_loaded": caps["private_plugins_loaded"],
            "pass_transfer": self.pass_receiver.last_transfer,
            "db_backend": self.db.backend,
            "public_url": self.public_url,
            "allow_guest_mode": bool(self.allow_guest_mode or public_stream_ready),
            "public_guest_mode_explicit": self.allow_guest_mode,
            "public_streaming_plugin_ready": public_stream_ready,
            "active_group_sessions": len(self.group_sessions.sessions),
            "mqtt_discovery": self.mqtt_companion.status(),
        }

    def _load_ui_prefs(self) -> dict[str, Any]:
        return load_runtime_settings(DATA_DIR, self.options)

    def save_ui_prefs(self, updates: dict[str, Any]) -> dict[str, Any]:
        return apply_runtime_settings(self, updates, DATA_DIR)

    def home_shelves(self) -> list[dict[str, Any]]:
        raw = self.extensions.call_additive("home", {})
        return normalize_home_shelves(raw)

    async def warm_extensions(self) -> None:
        """Emit 'online' event & warm 'status' hooks so freshhome/soundcloud populate immediately."""
        try:
            await asyncio.to_thread(self.extensions.call_additive, "status", {})
            await asyncio.to_thread(self.extensions.emit_event, "online", {})
            await self.ws_bus.broadcast("extensions_updated", {"reason": "warmed"})
        except Exception as exc:  # noqa: BLE001
            _LOGGER.debug("Extension warmup error: %s", exc)

    async def _adaptive_sync_loop(self) -> None:
        last_ext_check = 0.0
        last_online_emit = asyncio.get_running_loop().time()
        while True:
            try:
                await self.group_sessions.cleanup_inactive_sessions()
                await self.db.prune_expired_cache(self.cache.max_mb)
                now = asyncio.get_running_loop().time()
                if (now - last_online_emit) >= 1800.0:
                    last_online_emit = now
                    await asyncio.to_thread(self.extensions.emit_event, "online", {})
                if self.options.get("auto_update_plugins") and (now - last_ext_check) >= 21600.0:
                    last_ext_check = now
                    gh_tok = str(self.options.get("github_token") or "")
                    for url in self.options.get("plugin_repos") or []:
                        if str(url).strip():
                            await self.extensions.refresh_repo(str(url).strip(), github_token=gh_tok)
                    await self.extensions.check_and_apply_updates(github_token=gh_tok)
            except asyncio.CancelledError:
                raise
            except Exception as exc:  # noqa: BLE001
                _LOGGER.debug("Adaptive sync tick error: %s", exc)
            await asyncio.sleep(self.group_sessions.sync_interval_seconds())

    def playback_state(self) -> dict[str, Any]:
        private_ans = self.extensions.call_ordered("playback-state", {})
        if private_ans and isinstance(private_ans.get("result"), dict):
            self._last_playback.update(private_ans["result"])
        self._last_playback["is_muted"] = self.audio.muted
        self._last_playback["ad_muted"] = self.audio.ad_muted
        self._last_playback["volume"] = self.audio.volume
        return dict(self._last_playback)

    async def dispatch_playback_command(self, cmd: dict[str, Any]) -> dict[str, Any]:
        action = str(cmd.get("action") or "")
        if action == "volume" and cmd.get("volume") is not None:
            self.audio.set_volume(float(cmd["volume"]))
        elif action == "mute":
            self.audio.set_muted(True)
        elif action == "unmute":
            self.audio.set_muted(False)
        res = self.extensions.call_ordered("playback-command", cmd)
        state = self.playback_state()
        await self.ws_bus.broadcast("playback_state", state)
        if hasattr(self, "playback_hub"):
            await self.playback_hub.broadcast_state()
        return {"ok": True, "bridge_result": res, "state": state}

    async def query_private_bridge(self, hook: str, payload: dict[str, Any]) -> Any:
        ans = await asyncio.to_thread(self.extensions.call_ordered, f"bridge-{hook}", payload)
        return ans.get("result") if ans else None

    async def apply_pass_payload(self, payload: dict[str, Any]) -> None:
        """Apply Spotify cookies and transferred extensions from Revera PassSender."""
        cookies = payload.get("cookies") or []
        if cookies and await self.cdp.ensure_connected():
            self.cdp.sync_call("setCookies", {"cookies": cookies, "domain": ".spotify.com"})
            self.cdp.sync_call("navigate", {"url": "https://open.spotify.com"})
        for ext in payload.get("extensions") or []:
            b64_zip = ext.get("packageZip")
            if b64_zip:
                self.extensions.install_zip_bytes(base64.b64decode(b64_zip))
        await self.ws_bus.broadcast("pass_received", self.status_payload())


_options = load_addon_options(DATA_DIR)
_LOGGER = configure_logging("media_hub", str(_options.get("log_level") or "info"))
state = MediaHubState(options=_options)


@asynccontextmanager
async def _lifespan(_app: FastAPI) -> AsyncIterator[None]:
    state.cdp.bind_loop(asyncio.get_running_loop())
    await state.db.initialize(os.getenv("SUPERVISOR_TOKEN", ""))
    await state.group_sessions.load_from_db()
    state.extensions.load_installed_and_private()
    await state.supervisor.fetch_self_info()
    asyncio.create_task(
        state.supervisor.register_discovery(
            "media_hub",
            {
                "host": state.supervisor.resolved_hostname("local-media-hub"),
                "port": PORT,
                "slug": state.supervisor.resolved_slug("media-hub"),
            },
        )
    )
    asyncio.create_task(state.extensions.bootstrap_from_options(state.options))
    asyncio.create_task(state.warm_extensions())
    asyncio.create_task(
        ensure_ha_revera_integration(
            enabled=bool(state.options.get("auto_install_integration", True)),
        )
    )
    asyncio.create_task(state.cdp.ensure_connected())
    state._bg_sync_task = asyncio.create_task(state._adaptive_sync_loop())
    state.mdns.start()
    asyncio.create_task(state.mqtt_companion.start())
    yield
    if state._bg_sync_task is not None:
        state._bg_sync_task.cancel()
    await state.mqtt_companion.stop()
    state.mdns.stop()
    await state.cdp.close()
    await state.db.close()


app = create_addon_app(
    title="Revera Media Hub",
    version=APP_VERSION,
    ws_bus=state.ws_bus,
    lifespan_hook=_lifespan,
    health_provider=lambda: {
        "capabilities": state.extensions.private_capabilities_status(),
        "cdp_connected": state.cdp.connected,
    },
)
app.include_router(build_router(state))
app.include_router(build_public_router(state))
app.include_router(build_ha_bridge_router(state))
app.include_router(build_mcp_router(state))
if STATIC_DIR.is_dir():
    assets_dir = STATIC_DIR / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/icon.png")
@app.get("/favicon.png")
@app.get("/favicon.ico")
async def serve_icon() -> Response:
    icon_file = STATIC_DIR / "icon.png"
    if icon_file.is_file():
        return Response(content=icon_file.read_bytes(), media_type="image/png")
    raise HTTPException(status_code=404, detail="icon.png not found")


@app.get("/logo.png")
async def serve_logo() -> Response:
    logo_file = STATIC_DIR / "logo.png"
    if logo_file.is_file():
        return Response(content=logo_file.read_bytes(), media_type="image/png")
    raise HTTPException(status_code=404, detail="logo.png not found")


@app.get("/", response_class=HTMLResponse)
@app.get("/index.html", response_class=HTMLResponse)
async def serve_index() -> HTMLResponse:
    index_file = STATIC_DIR / "index.html"
    if index_file.is_file():
        return HTMLResponse(index_file.read_text(encoding="utf-8"))
    return HTMLResponse("<h1>Revera Media Hub</h1>")
