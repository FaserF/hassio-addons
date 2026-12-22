"""Configurable stream resolution waterfall for media-hub (WS3)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

SourceTier = Literal[
    "offline_cache",
    "local_library",
    "lossless_relay",
    "revera_extension",
    "ytm_fallback",
]

DEFAULT_WATERFALL_ORDER: tuple[SourceTier, ...] = (
    "offline_cache",
    "local_library",
    "lossless_relay",
    "revera_extension",
    "ytm_fallback",
)


@dataclass(slots=True)
class SourceCandidate:
    tier: SourceTier
    provider: str
    stream_url: str
    codec: str = "opus"
    bitrate_kbps: int = 160
    lossless: bool = False


def resolve_stream_waterfall(
    candidates: list[SourceCandidate],
    *,
    prefer_lossless: bool = True,
    order: tuple[SourceTier, ...] = DEFAULT_WATERFALL_ORDER,
) -> SourceCandidate | None:
    """Select the highest-priority stream candidate matching the configured waterfall."""
    usable = [c for c in candidates if c.stream_url.strip()]
    if not usable:
        return None
    rank = {tier: idx for idx, tier in enumerate(order)}

    def _sort_key(c: SourceCandidate) -> tuple[int, int, int]:
        tier_rank = rank.get(c.tier, len(order))
        lossless_bonus = 0 if (prefer_lossless and c.lossless) else 1
        return (tier_rank, lossless_bonus, -c.bitrate_kbps)

    usable.sort(key=_sort_key)
    return usable[0]
