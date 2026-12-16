"""UI-LOOKS.md parser, luminance validator, and theme composer for Revera look extensions."""

from __future__ import annotations

import re
from typing import Any

HEX_COLOR_RE = re.compile(r"^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$")
VALID_NAV = {"home", "search", "library"}
ALLOWED_HIDE = {"home.dj", "player.lyrics-card", "player.source", "player.capsule"}


def _srgb_channel(val: int) -> float:
    c = val / 255.0
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4


def relative_luminance(hex_color: str) -> float:
    """Compute WCAG relative luminance for #RRGGBB or #AARRGGBB."""
    clean = hex_color.lstrip("#")
    if len(clean) == 8:
        clean = clean[2:]
    r = int(clean[0:2], 16)
    g = int(clean[2:4], 16)
    b = int(clean[4:6], 16)
    return 0.2126 * _srgb_channel(r) + 0.7152 * _srgb_channel(g) + 0.0722 * _srgb_channel(b)


def parse_ui_look(ui: dict[str, Any] | None) -> dict[str, Any]:
    """Validate and normalize a UI-LOOKS.md 'ui' object without rejecting unknown future keys."""
    if not isinstance(ui, dict):
        return {}

    result: dict[str, Any] = {}

    colors = ui.get("colors")
    if isinstance(colors, dict):
        valid_colors: dict[str, str] = {}
        for key in ("accent", "background", "surface"):
            raw_val = colors.get(key)
            if isinstance(raw_val, str) and HEX_COLOR_RE.match(raw_val):
                # Background and surface must stay dark enough for white foreground text
                if key in ("background", "surface"):
                    if len(raw_val) == 9 and raw_val[1:3].lower() != "ff":
                        continue
                    if relative_luminance(raw_val) > 0.2:
                        continue
                valid_colors[key] = raw_val.upper()
        if valid_colors:
            result["colors"] = valid_colors

    hide = ui.get("hide")
    if isinstance(hide, list):
        filtered = [str(item) for item in hide[:20] if str(item) in ALLOWED_HIDE]
        if filtered:
            result["hide"] = filtered

    order = ui.get("order")
    if isinstance(order, dict) and isinstance(order.get("nav"), list):
        nav = [str(x) for x in order["nav"]]
        if len(nav) == 3 and set(nav) == VALID_NAV:
            result["order"] = {"nav": nav}

    styles = ui.get("styles")
    if isinstance(styles, dict) and isinstance(styles.get("text"), dict):
        scale = styles["text"].get("scale")
        if isinstance(scale, (int, float)) and 0.85 <= float(scale) <= 1.3:
            result["styles"] = {"text": {"scale": float(scale)}}

    blocks = ui.get("blocks")
    if isinstance(blocks, dict) and isinstance(blocks.get("home"), list):
        result["blocks"] = {"home": blocks["home"][:10]}

    wallpapers = ui.get("wallpapers")
    if isinstance(wallpapers, list):
        valid_wp: list[dict[str, str]] = []
        for wp in wallpapers[:24]:
            if not isinstance(wp, dict):
                continue
            url = str(wp.get("url") or "").strip()
            title = str(wp.get("title") or "").strip()[:40]
            if url.startswith("https://") and title:
                valid_wp.append(
                    {
                        "title": title,
                        "url": url,
                        "kind": str(wp.get("kind") or "auto"),
                        "thumb": str(wp.get("thumb") or ""),
                    }
                )
        if valid_wp:
            result["wallpapers"] = valid_wp

    return result


def compose_active_looks(ordered_looks: list[dict[str, Any]]) -> dict[str, Any]:
    """Compose active UI-LOOKS in priority order (highest look wins per field, hides & blocks merge)."""
    composed: dict[str, Any] = {
        "colors": {},
        "hide": [],
        "order": None,
        "styles": {},
        "blocks": {"home": []},
        "wallpapers": [],
    }
    seen_hide: set[str] = set()
    for look in ordered_looks:
        for ck, cv in (look.get("colors") or {}).items():
            composed["colors"].setdefault(ck, cv)
        if composed["order"] is None and look.get("order"):
            composed["order"] = look["order"]
        if not composed["styles"] and look.get("styles"):
            composed["styles"] = look["styles"]
        for part in look.get("hide") or []:
            if part not in seen_hide:
                seen_hide.add(part)
                composed["hide"].append(part)
        composed["blocks"]["home"].extend((look.get("blocks") or {}).get("home") or [])
        composed["wallpapers"].extend(look.get("wallpapers") or [])
    return composed


def normalize_home_shelves(raw_results: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Normalize additive 'home' hook results (e.g. orpheon-fresh-home) into Glass-UI shelves."""
    shelves: list[dict[str, Any]] = []
    for entry in raw_results:
        ext_id = str(entry.get("extension_id") or "")
        ext_name = str(entry.get("extension_name") or ext_id)
        payload = entry.get("result")
        candidates: list[Any] = []
        if isinstance(payload, list):
            candidates = payload
        elif isinstance(payload, dict):
            if isinstance(payload.get("shelves"), list):
                candidates = payload["shelves"]
            elif isinstance(payload.get("blocks"), list):
                candidates = payload["blocks"]
            elif isinstance(payload.get("items"), list):
                candidates = [payload]
        for idx, block in enumerate(candidates):
            if not isinstance(block, dict):
                continue
            items_raw = block.get("items") or block.get("tracks") or block.get("cards") or []
            if not isinstance(items_raw, list):
                continue
            norm_items = []
            for item in items_raw[:30]:
                if not isinstance(item, dict):
                    continue
                norm_items.append(
                    {
                        "title": str(item.get("title") or item.get("name") or "Untitled"),
                        "subtitle": str(item.get("subtitle") or item.get("artist") or item.get("description") or ""),
                        "artwork": str(item.get("artwork") or item.get("image") or item.get("cover") or ""),
                        "uri": str(item.get("uri") or item.get("url") or item.get("id") or ""),
                        "badge": str(item.get("badge") or ""),
                        "duration_s": float(item.get("duration_s") or item.get("duration") or 0),
                    }
                )
            if norm_items:
                shelves.append(
                    {
                        "id": str(block.get("id") or f"{ext_id}:{idx}"),
                        "extension_id": ext_id,
                        "extension_name": ext_name,
                        "title": str(block.get("title") or block.get("name") or ext_name),
                        "layout": str(block.get("layout") or block.get("type") or "carousel"),
                        "items": norm_items,
                    }
                )
    return shelves
