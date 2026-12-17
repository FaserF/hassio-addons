"""Pure payload normalizers for Revera/Orpheon/MySpoti extension search & track responses."""

from __future__ import annotations

from typing import Any


def normalize_track_dict(raw: dict[str, Any], default_provider: str = "extension") -> dict[str, Any] | None:
    """Normalize any Revera/Orpheon/MySpoti track object into a unified UI track dict."""
    title = str(raw.get("title") or raw.get("name") or "").strip()
    if not title:
        return None
    artist = str(raw.get("artist") or raw.get("subtitle") or raw.get("author") or "Unknown Artist").strip()
    artwork = str(raw.get("artwork") or raw.get("image") or raw.get("cover") or raw.get("thumbnail") or "").strip()
    uri = str(raw.get("uri") or raw.get("id") or "").strip()
    provider = str(raw.get("provider") or default_provider).strip()
    duration_s = float(raw.get("duration_s") or raw.get("duration") or 0.0)
    if duration_s > 10000:
        duration_s = duration_s / 1000.0
    return {
        "title": title,
        "artist": artist,
        "artwork": artwork,
        "uri": uri,
        "provider": provider,
        "duration_s": duration_s,
        "album": str(raw.get("album") or "").strip(),
    }


def normalize_search_entries(raw_entries: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Flatten extension & bridge search responses (including sectioned {type, title, items} payloads)."""
    flat: list[dict[str, Any]] = []
    seen: set[str] = set()

    for entry in raw_entries:
        ext_id = str(entry.get("extension_name") or entry.get("extension_id") or "extension")
        res = entry.get("result")
        candidates: list[dict[str, Any]] = []
        if isinstance(res, list):
            for item in res:
                if not isinstance(item, dict):
                    continue
                if isinstance(item.get("items"), list):
                    sec_provider = str(item.get("title") or ext_id)
                    for sub in item["items"]:
                        if isinstance(sub, dict):
                            sub_copy = dict(sub)
                            sub_copy.setdefault("provider", sec_provider)
                            candidates.append(sub_copy)
                else:
                    candidates.append(item)
        elif isinstance(res, dict):
            for key in ("items", "tracks", "results"):
                arr = res.get(key)
                if isinstance(arr, list):
                    candidates.extend(x for x in arr if isinstance(x, dict))

        for cand in candidates:
            norm = normalize_track_dict(cand, default_provider=ext_id)
            if not norm:
                continue
            dedup_key = f"{norm['title'].lower()}::{norm['artist'].lower()}"
            if dedup_key in seen:
                continue
            seen.add(dedup_key)
            flat.append(norm)
    return flat
