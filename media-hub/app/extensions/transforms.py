"""SOURCE-PIPELINES.md patterned Blowfish-CBC stream/download transform."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from Crypto.Cipher import Blowfish


@dataclass(frozen=True)
class PatternTransform:
    algorithm: str
    key: bytes
    iv: bytes
    segment_bytes: int
    every: int
    offset: int


def parse_transform(raw: dict[str, Any] | None) -> PatternTransform | None:
    """Validate blowfish-cbc-pattern descriptor per SOURCE-PIPELINES.md."""
    if raw is None:
        return None
    if not isinstance(raw, dict):
        raise ValueError("transform must be an object")
    alg = str(raw.get("algorithm") or "")
    if alg != "blowfish-cbc-pattern":
        raise ValueError(f"Unsupported transform algorithm: {alg!r}")
    key = bytes.fromhex(str(raw.get("keyHex") or ""))
    iv = bytes.fromhex(str(raw.get("ivHex") or ""))
    seg = int(raw.get("segmentBytes") or 0)
    every = int(raw.get("every") or 0)
    offset = int(raw.get("offset", 0))
    if not (4 <= len(key) <= 56):
        raise ValueError("keyHex must decode to 4..56 bytes")
    if len(iv) != 8:
        raise ValueError("ivHex must decode to 8 bytes")
    if not (8 <= seg <= 65536 and seg % 8 == 0):
        raise ValueError("segmentBytes must be 8..65536 and divisible by 8")
    if not (1 <= every <= 1024) or not (0 <= offset < every):
        raise ValueError("every must be 1..1024 and 0 <= offset < every")
    return PatternTransform(alg, key, iv, seg, every, offset)


def decrypt_bytes(data: bytes, transform: PatternTransform) -> bytes:
    """Decrypt complete segments congruent to offset modulo every; copy trailing partial segment unchanged."""
    seg = transform.segment_bytes
    out = bytearray()
    total_complete = len(data) // seg
    for idx in range(total_complete):
        chunk = data[idx * seg : (idx + 1) * seg]
        if idx % transform.every == transform.offset:
            cipher = Blowfish.new(transform.key, Blowfish.MODE_CBC, iv=transform.iv)
            out.extend(cipher.decrypt(chunk))
        else:
            out.extend(chunk)
    remainder = len(data) % seg
    if remainder:
        out.extend(data[total_complete * seg :])
    return bytes(out)
