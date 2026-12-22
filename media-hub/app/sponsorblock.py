"""Full 9-category SponsorBlock policy engine for media-hub (WS3)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

SponsorBlockCategory = Literal[
    "sponsor",
    "selfpromo",
    "interaction",
    "intro",
    "outro",
    "preview",
    "music_offtopic",
    "filler",
    "poi_highlight",
]

SponsorBlockAction = Literal["auto_skip", "toast", "marker", "off"]

ALL_SPONSORBLOCK_CATEGORIES: tuple[SponsorBlockCategory, ...] = (
    "sponsor",
    "selfpromo",
    "interaction",
    "intro",
    "outro",
    "preview",
    "music_offtopic",
    "filler",
    "poi_highlight",
)

DEFAULT_SPONSORBLOCK_POLICY: dict[str, SponsorBlockAction] = {
    "sponsor": "auto_skip",
    "selfpromo": "toast",
    "interaction": "toast",
    "intro": "marker",
    "outro": "marker",
    "preview": "marker",
    "music_offtopic": "auto_skip",
    "filler": "marker",
    "poi_highlight": "marker",
}


@dataclass(slots=True)
class SponsorSegment:
    category: str
    start_sec: float
    end_sec: float
    uuid: str = ""


def evaluate_sponsor_action(
    segments: list[SponsorSegment],
    position_sec: float,
    policy: dict[str, SponsorBlockAction] | None = None,
) -> dict[str, object] | None:
    """Return the active SponsorBlock action for the current playback position."""
    active_policy = policy or DEFAULT_SPONSORBLOCK_POLICY
    for seg in segments:
        action = active_policy.get(seg.category, "off")
        if action == "off":
            continue
        if seg.start_sec <= position_sec < seg.end_sec:
            return {
                "category": seg.category,
                "action": action,
                "start_sec": seg.start_sec,
                "end_sec": seg.end_sec,
                "skip_to_sec": seg.end_sec if action == "auto_skip" else None,
            }
    return None
