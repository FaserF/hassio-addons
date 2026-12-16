"""Revera / Orpheon 'orpheon://pass' LAN QR receiver (ECDH P-256 + HKDF-SHA256 + AES-256-GCM)."""

from __future__ import annotations

import base64
import hashlib
import hmac
import io
import json
import logging
import os
import socket
import struct
from dataclasses import dataclass
from typing import Any

import qrcode
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

_LOGGER = logging.getLogger("media_hub.pass")
PASS_INFO = b"orpheon-pass-v1"


def _b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _unb64url(text: str) -> bytes:
    pad = "=" * ((4 - len(text) % 4) % 4)
    return base64.urlsafe_b64decode(text + pad)


def _local_lan_ip() -> str:
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("192.168.1.1", 80))
        return str(sock.getsockname()[0])
    except OSError:
        return "127.0.0.1"
    finally:
        sock.close()


def _hkdf_sha256_expand_one(salt: bytes, ikm: bytes, info: bytes) -> bytes:
    prk = hmac.new(salt, ikm, hashlib.sha256).digest()
    return hmac.new(prk, info + b"\x01", hashlib.sha256).digest()


@dataclass
class PassSession:
    """Active one-time QR invitation matching Revera PassServer/PassInvite."""

    host: str
    port: int
    private_key: ec.EllipticCurvePrivateKey
    public_der: bytes
    token: bytes
    device_name: str = "Revera Media Hub"

    def invite_uri(self) -> str:
        from urllib.parse import quote

        return (
            f"orpheon://pass?v=1&a={self.host}:{self.port}"
            f"&k={_b64url(self.public_der)}&t={_b64url(self.token)}"
            f"&n={quote(self.device_name[:40])}"
        )

    def qr_png_base64(self) -> str:
        img = qrcode.make(self.invite_uri())
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        return base64.b64encode(buf.getvalue()).decode("ascii")


class PassReceiver:
    """Manages active Revera Pass QR sessions and decrypts incoming PassCrypto boxes."""

    def __init__(self, port: int = 8098, device_name: str = "Revera Media Hub") -> None:
        self.port = port
        self.device_name = device_name
        self.active: PassSession | None = None
        self.last_transfer: dict[str, Any] | None = None

    def create_session(self, host_override: str | None = None) -> PassSession:
        priv = ec.generate_private_key(ec.SECP256R1())
        pub_der = priv.public_key().public_bytes(
            serialization.Encoding.DER,
            serialization.PublicFormat.SubjectPublicKeyInfo,
        )
        session = PassSession(
            host=host_override or _local_lan_ip(),
            port=self.port,
            private_key=priv,
            public_der=pub_der,
            token=os.urandom(16),
            device_name=self.device_name,
        )
        self.active = session
        return session

    def open_sealed_box(self, sender_key_der: bytes, nonce: bytes, box: bytes) -> dict[str, Any]:
        """Decrypt an ECDH+HKDF+AES-256-GCM sealed PassPayload from the official Revera app."""
        if self.active is None:
            raise ValueError("No active Pass pairing session")
        peer_pub = serialization.load_der_public_key(sender_key_der)
        if not isinstance(peer_pub, ec.EllipticCurvePublicKey):
            raise ValueError("Invalid sender EC public key")
        shared = self.active.private_key.exchange(ec.ECDH(), peer_pub)
        aes_key = _hkdf_sha256_expand_one(self.active.token, shared, PASS_INFO)
        plaintext = AESGCM(aes_key).decrypt(nonce, box, self.active.token)
        payload = json.loads(plaintext.decode("utf-8"))
        if not isinstance(payload, dict):
            raise ValueError("PassPayload must be a JSON object")
        self.last_transfer = {
            "from": str(payload.get("from") or "Revera Mobile"),
            "cookie_count": len(payload.get("cookies") or []),
            "extension_count": len(payload.get("extensions") or []),
        }
        return payload

    def open_binary_frame(self, raw_body: bytes) -> dict[str, Any]:
        """Support PassServer binary framing ([u16 senderKeyLen][senderKey][u16 nonceLen][nonce][box]) or JSON."""
        if raw_body.lstrip().startswith(b"{"):
            obj = json.loads(raw_body.decode("utf-8"))
            return self.open_sealed_box(
                _unb64url(str(obj["senderKey"])),
                _unb64url(str(obj["nonce"])),
                _unb64url(str(obj["box"])),
            )
        offset = 0
        (klen,) = struct.unpack_from(">H", raw_body, offset)
        offset += 2
        sender_key = raw_body[offset : offset + klen]
        offset += klen
        (nlen,) = struct.unpack_from(">H", raw_body, offset)
        offset += 2
        nonce = raw_body[offset : offset + nlen]
        offset += nlen
        box = raw_body[offset:]
        return self.open_sealed_box(sender_key, nonce, box)
