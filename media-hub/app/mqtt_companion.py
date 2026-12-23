"""Mutual MQTT discovery companion for Revera Media Hub (repo-template v8 contract)."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import socket
import time
from typing import Any

import aiohttp

_LOGGER = logging.getLogger("media_hub.mqtt")


class MediaHubMqttCompanion:
    """Publishes retained mutual-discovery announcements (zero secrets in MQTT payloads)."""

    def __init__(self, state: Any, *, version: str) -> None:
        self.state = state
        self.version = version
        self.enabled = bool(state.options.get("mqtt_discovery_enabled", True))
        self.topic_prefix = str(state.options.get("mqtt_topic_prefix") or "faserf").strip().strip("/") or "faserf"
        self.instance_id = os.getenv("MEDIA_HUB_INSTANCE_ID", "").strip() or socket.gethostname()
        self._client: Any = None
        self._connected = False
        self._broker_info: dict[str, Any] = {}

    @property
    def connected(self) -> bool:
        return self._connected

    def capabilities(self) -> list[str]:
        caps = ["media_hub", "backups"]
        if str(self.state.options.get("jellyfin_url") or "").strip():
            caps.append("jellyfin")
            if bool(self.state.options.get("jellyfin_iptv_enabled", True)):
                caps.append("iptv")
        if str(self.state.options.get("seerr_url") or "").strip():
            caps.append("seerr")
        return caps

    def resolve_base_url(self) -> str:
        if self.state.public_url:
            return str(self.state.public_url).rstrip("/")
        host = socket.gethostname()
        try:
            ip = socket.gethostbyname(host)
        except OSError:
            ip = "127.0.0.1"
        return f"http://{ip}:{self.state.port}"

    def announcement_topic(self) -> str:
        return f"{self.topic_prefix}/discovery/media_hub/{self.instance_id}"

    def build_announcement(self) -> dict[str, Any]:
        base = self.resolve_base_url()
        ws_base = base.replace("https://", "wss://").replace("http://", "ws://")
        return {
            "service": "media_hub",
            "instance_id": self.instance_id,
            "version": self.version,
            "base_url": base,
            "ws_url": f"{ws_base}/api/ws/playback",
            "bootstrap_api": "/api/v1/ecosystem/bootstrap",
            "backup_api": "/api/v1/launcher/backups",
            "capabilities": self.capabilities(),
            "auth_modes": ["tv_qr", "bearer", "oidc_pkce", "tv_qr_pairing", "ha_llat_token"],
            "mqtt_prefix": self.topic_prefix,
            "updated_at": int(time.time()),
        }

    async def discover_broker(self) -> dict[str, Any] | None:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "").strip()
        if sup_tok:
            try:
                async with aiohttp.ClientSession() as session:
                    async with session.get(
                        "http://supervisor/services/mqtt",
                        headers={"Authorization": f"Bearer {sup_tok}"},
                        timeout=aiohttp.ClientTimeout(total=5),
                    ) as resp:
                        if resp.status == 200:
                            data = (await resp.json()).get("data") or {}
                            if data.get("host"):
                                return dict(data)
            except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
                _LOGGER.debug("Supervisor MQTT lookup skipped: %s", exc)
        env_host = os.getenv("MQTT_HOST", "").strip()
        if env_host:
            return {
                "host": env_host,
                "port": int(os.getenv("MQTT_PORT", "1883")),
                "username": os.getenv("MQTT_USERNAME", ""),
                "password": os.getenv("MQTT_PASSWORD", ""),
                "ssl": os.getenv("MQTT_SSL", "").lower() in ("1", "true", "yes"),
            }
        return None

    async def start(self) -> None:
        if not self.enabled:
            return
        broker = await self.discover_broker()
        if not broker:
            _LOGGER.info("No MQTT broker discovered; Media Hub mutual discovery stays on mDNS/REST.")
            return
        self._broker_info = broker
        try:
            import paho.mqtt.client as mqtt
        except ImportError:
            _LOGGER.warning("paho-mqtt not installed; skipping MQTT mutual discovery.")
            return

        client_id = f"revera-media-hub-{self.instance_id}"
        client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=client_id)
        if broker.get("username"):
            client.username_pw_set(str(broker["username"]), str(broker.get("password") or ""))
        if broker.get("ssl"):
            client.tls_set()

        pair_topic = f"{self.topic_prefix}/discovery/media_hub/{self.instance_id}/pair_request"
        ann_topic = self.announcement_topic()

        def _on_connect(c: Any, _ud: Any, _flags: Any, rc: Any, _props: Any = None) -> None:
            if getattr(rc, "value", rc) == 0:
                self._connected = True
                c.subscribe(pair_topic, qos=1)
                c.publish(ann_topic, json.dumps(self.build_announcement()), qos=1, retain=True)
                _LOGGER.info("Published Media Hub MQTT mutual discovery to %s", ann_topic)

        def _on_disconnect(_c: Any, _ud: Any, _flags: Any, _rc: Any, _props: Any = None) -> None:
            self._connected = False

        def _on_message(c: Any, _ud: Any, msg: Any) -> None:
            try:
                body = json.loads(msg.payload.decode("utf-8"))
                cid = str(body.get("client_id") or "").strip()
                if not cid:
                    return
                reply_topic = f"{self.topic_prefix}/discovery/{cid}/pair_response"
                c.publish(reply_topic, json.dumps(self.build_announcement()), qos=1, retain=False)
            except (ValueError, UnicodeDecodeError) as exc:
                _LOGGER.debug("Ignored malformed MQTT pair request: %s", exc)

        client.on_connect = _on_connect
        client.on_disconnect = _on_disconnect
        client.on_message = _on_message
        self._client = client
        try:
            await asyncio.to_thread(client.connect_async, str(broker["host"]), int(broker.get("port") or 1883), 60)
            client.loop_start()
        except OSError as exc:
            _LOGGER.warning("MQTT connection error (%s); continuing without MQTT.", exc)

    async def stop(self) -> None:
        if self._client is not None:
            try:
                self._client.loop_stop()
                self._client.disconnect()
            except OSError:
                pass
            self._client = None
        self._connected = False

    def status(self) -> dict[str, Any]:
        return {
            "enabled": self.enabled,
            "connected": self._connected,
            "topic": self.announcement_topic(),
            "capabilities": self.capabilities(),
            "broker_host": self._broker_info.get("host", ""),
        }
