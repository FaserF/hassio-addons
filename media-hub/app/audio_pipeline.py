"""PulseAudio virtual sink control, ffmpeg audio streaming, and Chromecast LAN casting."""

from __future__ import annotations

import asyncio
import logging
import subprocess
from collections.abc import AsyncIterator
from typing import Any

_LOGGER = logging.getLogger("media_hub.audio")

MIME_TYPES = {
    "flac": "audio/flac",
    "mp3": "audio/mpeg",
    "pcm": "audio/wav",
}


class AudioPipeline:
    """Manages PulseAudio mute state, ffmpeg virtual sink capture, and Chromecast devices."""

    def __init__(self, default_format: str = "flac", default_bitrate: str = "320k") -> None:
        self.default_format = default_format if default_format in MIME_TYPES else "flac"
        self.default_bitrate = default_bitrate
        self.muted = False
        self.ad_muted = False
        self.volume = 1.0
        self.active_cast_target: str | None = None
        self._cast_devices: dict[str, Any] = {}

    def status(self) -> dict[str, Any]:
        return {
            "format": self.default_format,
            "muted": self.muted,
            "ad_muted": self.ad_muted,
            "volume": self.volume,
            "active_cast_target": self.active_cast_target,
        }

    def set_muted(self, muted: bool, *, is_ad: bool = False) -> dict[str, Any]:
        """Set PulseAudio sink mute state synchronously (safe for QuickJS ad-muting hooks)."""
        self.muted = muted
        self.ad_muted = muted if is_ad else self.ad_muted
        val = "1" if muted else "0"
        try:
            subprocess.run(  # noqa: S603
                ["pactl", "set-sink-mute", "revera_sink", val],
                capture_output=True,
                timeout=3,
                check=False,
            )
        except OSError as exc:
            _LOGGER.debug("pactl mute skipped: %s", exc)
        return self.status()

    def set_volume(self, level: float) -> dict[str, Any]:
        """Set PulseAudio sink volume (0.0 .. 1.0)."""
        clamped = max(0.0, min(1.0, float(level)))
        self.volume = clamped
        pct = f"{int(clamped * 100)}%"
        try:
            subprocess.run(  # noqa: S603
                ["pactl", "set-sink-volume", "revera_sink", pct],
                capture_output=True,
                timeout=3,
                check=False,
            )
        except OSError as exc:
            _LOGGER.debug("pactl volume skipped: %s", exc)
        return self.status()

    async def stream_pulse_audio(self, fmt: str | None = None) -> AsyncIterator[bytes]:
        """Spawn ffmpeg capturing revera_sink.monitor and yield encoded audio chunks."""
        chosen = fmt if fmt in MIME_TYPES else self.default_format
        cmd = [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-f",
            "pulse",
            "-i",
            "revera_sink.monitor",
            "-ac",
            "2",
            "-ar",
            "44100",
        ]
        if chosen == "flac":
            cmd.extend(["-f", "flac", "pipe:1"])
        elif chosen == "mp3":
            cmd.extend(["-b:a", self.default_bitrate, "-f", "mp3", "pipe:1"])
        else:
            cmd.extend(["-f", "wav", "pipe:1"])

        proc = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        try:
            assert proc.stdout is not None
            while True:
                chunk = await proc.stdout.read(16384)
                if not chunk:
                    break
                yield chunk
        finally:
            if proc.returncode is None:
                proc.terminate()
                try:
                    await asyncio.wait_for(proc.wait(), timeout=2.0)
                except TimeoutError:
                    proc.kill()

    def discover_chromecasts(self, timeout: float = 3.5, *, force_refresh: bool = False) -> list[dict[str, Any]]:
        """Discover Cast targets on the LAN using pychromecast (>=14 safe, 30s cache)."""
        import time

        now = time.monotonic()
        cached = getattr(self, "_cast_cache", None)
        cache_ts = float(getattr(self, "_cast_cache_ts", 0.0))
        if not force_refresh and cached is not None and (now - cache_ts) < 30.0:
            return list(cached)
        try:
            import pychromecast

            chromecasts, browser = pychromecast.get_chromecasts(timeout=timeout)
            devices: list[dict[str, Any]] = []
            self._cast_devices.clear()
            for cc in chromecasts:
                uuid_str = str(cc.uuid)
                info = getattr(cc, "cast_info", None)
                name = str(getattr(info, "friendly_name", None) or getattr(cc, "name", None) or uuid_str).strip()
                model = str(
                    getattr(info, "model_name", None) or getattr(cc, "model_name", None) or "Chromecast"
                ).strip()
                self._cast_devices[uuid_str] = cc
                devices.append(
                    {
                        "id": uuid_str,
                        "name": name,
                        "model": model,
                        "host": str(getattr(info, "host", "") or ""),
                        "port": int(getattr(info, "port", 8009) or 8009),
                    }
                )
            browser.stop_discovery()
            self._cast_cache = list(devices)
            self._cast_cache_ts = now
            return devices
        except Exception as exc:  # noqa: BLE001
            _LOGGER.warning("Chromecast discovery unavailable: %s", exc)
            return list(cached) if cached else []

    def cast_url(self, device_id: str, stream_url: str, *, title: str = "Revera Media Hub") -> bool:
        """Cast an authenticated audio stream URL to a discovered Chromecast device."""
        cc = self._cast_devices.get(device_id)
        if cc is None:
            self.discover_chromecasts(timeout=2.5)
            cc = self._cast_devices.get(device_id)
        if cc is None:
            return False
        cc.wait(timeout=5.0)
        mc = cc.media_controller
        mc.play_media(
            stream_url,
            MIME_TYPES[self.default_format],
            title=title,
            stream_type="LIVE",
        )
        mc.block_until_active(timeout=5.0)
        self.active_cast_target = device_id
        return True
