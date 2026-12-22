"""3-tier live karaoke lyrics aggregator (LRCLIB, Kugou, BetterLyrics, TTML, Genius) (WS4)."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

LYRIC_PROVIDERS = ("lrclib", "kugou", "betterlyrics", "ttml", "genius", "extension")


@dataclass(slots=True)
class LyricSyllable:
    text: str
    start_ms: int
    end_ms: int


@dataclass(slots=True)
class LyricLine:
    start_ms: int
    end_ms: int
    original: str
    romanization: str = ""
    translation: str = ""
    syllables: list[LyricSyllable] = field(default_factory=list)


@dataclass(slots=True)
class LyricsBundle:
    track_id: str
    provider: str
    offset_ms: int = 0
    lines: list[LyricLine] = field(default_factory=list)
    meanings: str = ""

    def to_dict(self) -> dict[str, Any]:
        return {
            "track_id": self.track_id,
            "provider": self.provider,
            "offset_ms": self.offset_ms,
            "meanings": self.meanings,
            "lines": [
                {
                    "start_ms": ln.start_ms,
                    "end_ms": ln.end_ms,
                    "original": ln.original,
                    "romanization": ln.romanization,
                    "translation": ln.translation,
                    "syllables": [
                        {"text": s.text, "start_ms": s.start_ms, "end_ms": s.end_ms}
                        for s in ln.syllables
                    ],
                }
                for ln in self.lines
            ],
        }


class LyricsOffsetStore:
    """In-memory / serializable per-track ±ms lyric sync offset store."""

    def __init__(self) -> None:
        self._offsets: dict[str, int] = {}

    def set_offset(self, track_id: str, offset_ms: int) -> int:
        clamped = max(-10_000, min(10_000, int(offset_ms)))
        self._offsets[track_id] = clamped
        return clamped

    def get_offset(self, track_id: str) -> int:
        return self._offsets.get(track_id, 0)


def select_best_lyrics(candidates: list[LyricsBundle], *, offset_ms: int = 0) -> LyricsBundle | None:
    """Choose the richest lyrics bundle (syllable-synced > line-synced > plain)."""
    if not candidates:
        return None

    def _score(b: LyricsBundle) -> tuple[int, int, int]:
        has_syllables = 1 if any(ln.syllables for ln in b.lines) else 0
        has_multi_tier = 1 if any(ln.romanization or ln.translation for ln in b.lines) else 0
        return (has_syllables, has_multi_tier, len(b.lines))

    best = sorted(candidates, key=_score, reverse=True)[0]
    best.offset_ms = offset_ms
    return best
