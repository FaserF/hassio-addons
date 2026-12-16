"""Tests for Revera orpheon://pass ECDH P-256 + HKDF-SHA256 + AES-256-GCM protocol."""

from __future__ import annotations

import json
import os
import struct
import sys
from pathlib import Path

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path = [x for x in sys.path if "googlehome" not in x]
for _mod in [k for k in sys.modules if k == "app" or k.startswith("app.")]:
    sys.modules.pop(_mod, None)
for p in (str(REPO_ROOT / ".shared"), str(REPO_ROOT / "media-hub")):
    if p in sys.path:
        sys.path.remove(p)
    sys.path.insert(0, p)

from app.pass_receiver import PASS_INFO, PassReceiver, _hkdf_sha256_expand_one  # noqa: E402


def test_pass_receiver_roundtrip_binary_and_uri() -> None:
    receiver = PassReceiver(port=8098, device_name="Living Room Hub")
    sess = receiver.create_session(host_override="192.168.1.50")
    uri = sess.invite_uri()
    assert uri.startswith("orpheon://pass?v=1&a=192.168.1.50:8098&k=")
    assert len(sess.qr_png_base64()) > 100

    # Simulate official Revera PassCrypto.seal()
    sender_priv = ec.generate_private_key(ec.SECP256R1())
    sender_pub_der = sender_priv.public_key().public_bytes(
        serialization.Encoding.DER,
        serialization.PublicFormat.SubjectPublicKeyInfo,
    )
    recv_pub = serialization.load_der_public_key(sess.public_der)
    assert isinstance(recv_pub, ec.EllipticCurvePublicKey)
    shared = sender_priv.exchange(ec.ECDH(), recv_pub)
    aes_key = _hkdf_sha256_expand_one(sess.token, shared, PASS_INFO)
    nonce = os.urandom(12)
    payload = {
        "version": 1,
        "from": "Pixel 9",
        "cookies": [{"name": "sp_dc", "value": "secret_cookie_val"}],
        "extensions": [],
    }
    box = AESGCM(aes_key).encrypt(nonce, json.dumps(payload).encode("utf-8"), sess.token)
    frame = struct.pack(">H", len(sender_pub_der)) + sender_pub_der + struct.pack(">H", len(nonce)) + nonce + box

    opened = receiver.open_binary_frame(frame)
    assert opened["from"] == "Pixel 9"
    assert opened["cookies"][0]["name"] == "sp_dc"
    assert receiver.last_transfer is not None
    assert receiver.last_transfer["cookie_count"] == 1
