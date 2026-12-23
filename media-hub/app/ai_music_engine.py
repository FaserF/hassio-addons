"""OmniRoute AI music recommendations, 40/60 scoring, and playlist generator."""

from __future__ import annotations

import json
import logging
import re
from typing import Any
from urllib.parse import urlparse

import httpx

from .ai_music_catalog import (
    SHELF_META,
    build_shelves,
    detect_time_of_day_mood,
    normalize_mood_id,
    normalize_track,
    offline_candidates,
)

_LOGGER = logging.getLogger("media_hub.ai_music")

DEFAULT_OMNIROUTE_MODEL = "auto/fast"
OMNIROUTE_TIMEOUT_S = 8.0
DISCOVERY_RATIO = 0.40


def normalize_omniroute_url(raw_url: str) -> str:
    """Validate and normalize an OmniRoute base URL (empty string clears config)."""
    cleaned = str(raw_url or "").strip().rstrip("/")
    if not cleaned:
        return ""
    if cleaned.endswith("/chat/completions"):
        cleaned = cleaned[: -len("/chat/completions")].rstrip("/")
    parsed = urlparse(cleaned)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValueError("omniroute_url must be a valid http:// or https:// URL")
    return cleaned


def resolve_ai_config(state: Any) -> dict[str, Any]:
    """Resolve internal OmniRoute config from runtime prefs, options, and vault."""
    prefs = state.ui_prefs if isinstance(getattr(state, "ui_prefs", None), dict) else {}
    options = state.options if isinstance(getattr(state, "options", None), dict) else {}
    url = str(prefs.get("omniroute_url") or options.get("omniroute_url") or "").strip().rstrip("/")
    model = str(prefs.get("omniroute_model") or options.get("omniroute_model") or DEFAULT_OMNIROUTE_MODEL).strip()

    api_key = ""
    vault = getattr(state, "vault", None)
    if vault is not None and callable(getattr(vault, "get_secret", None)):
        api_key = str(vault.get_secret("omniroute") or "").strip()
    if not api_key and isinstance(getattr(state, "_ai_secret_cache", None), dict):
        api_key = str(state._ai_secret_cache.get("omniroute_api_key") or "").strip()
    if not api_key:
        api_key = str(options.get("omniroute_api_key") or "").strip()

    return {
        "omniroute_url": url,
        "omniroute_model": model or DEFAULT_OMNIROUTE_MODEL,
        "omniroute_api_key": api_key,
        "configured": bool(url and api_key),
    }


def public_ai_config(cfg: dict[str, Any]) -> dict[str, Any]:
    """Return masked public AI config status (never includes raw API key)."""
    url = str(cfg.get("omniroute_url") or "").strip()
    model = str(cfg.get("omniroute_model") or DEFAULT_OMNIROUTE_MODEL).strip() or DEFAULT_OMNIROUTE_MODEL
    has_key = bool(str(cfg.get("omniroute_api_key") or "").strip())
    return {
        "ok": True,
        "configured": bool(url and has_key),
        "omniroute_url": url,
        "omniroute_model": model,
        "has_api_key": has_key,
    }


def _try_parse_dict(candidate: str) -> dict[str, Any] | None:
    try:
        parsed = json.loads(candidate)
    except ValueError:
        return None
    return parsed if isinstance(parsed, dict) else None


def parse_llm_json_object(raw_text: str) -> dict[str, Any] | None:
    """Parse JSON object from LLM output, tolerating markdown code fences and prose."""
    text = str(raw_text or "").strip()
    if not text:
        return None
    fenced = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, flags=re.DOTALL | re.IGNORECASE)
    if fenced:
        parsed = _try_parse_dict(fenced.group(1))
        if parsed is not None:
            return parsed
    direct = _try_parse_dict(text)
    if direct is not None:
        return direct
    start, end = text.find("{"), text.rfind("}")
    if start != -1 and end > start:
        return _try_parse_dict(text[start : end + 1])
    return None


def score_and_blend_tracks(
    candidates: list[dict[str, Any]],
    user_context: dict[str, Any] | None,
    limit: int,
) -> list[dict[str, Any]]:
    """Rank candidates and blend 40% fresh discovery with 60% taste-matched picks."""
    ctx = user_context or {}
    recent_artists = {str(a).strip().lower() for a in (ctx.get("recent_artists") or []) if str(a).strip()}
    top_genres = {str(g).strip().lower() for g in (ctx.get("top_genres") or []) if str(g).strip()}
    preferred_mood = normalize_mood_id(str(ctx.get("mood") or ""))
    safe_limit = max(1, min(int(limit), 50))

    seen: set[tuple[str, str]] = set()
    discovery: list[dict[str, Any]] = []
    taste: list[dict[str, Any]] = []

    for item in candidates:
        key = (item["title"].lower(), item["artist"].lower())
        if key in seen:
            continue
        seen.add(key)

        artist_hit = 1.0 if item["artist"].lower() in recent_artists else 0.0
        genre_hit = 1.0 if item.get("genre") and item["genre"] in top_genres else 0.0
        mood_hit = 1.0 if preferred_mood and item.get("mood") == preferred_mood else 0.0
        is_discovery = (item.get("bucket") == "discovery") or (
            not artist_hit and str(item.get("source") or "").endswith("discovery")
        )
        taste_score = round(
            0.45 * artist_hit + 0.30 * genre_hit + 0.25 * mood_hit + (0.2 if not is_discovery else 0.0), 3
        )
        disc_score = round((0.6 if not artist_hit else 0.1) + (0.25 if is_discovery else 0.0) + 0.15 * mood_hit, 3)

        enriched = dict(item)
        enriched["bucket"] = "discovery" if is_discovery else "taste_match"
        enriched["score"] = disc_score if is_discovery else taste_score
        (discovery if is_discovery else taste).append(enriched)

    discovery.sort(key=lambda t: t["score"], reverse=True)
    taste.sort(key=lambda t: t["score"], reverse=True)

    target_disc = round(safe_limit * DISCOVERY_RATIO)
    if safe_limit >= 2:
        target_disc = max(1, min(target_disc, safe_limit - 1))
    chosen_disc = discovery[:target_disc]
    chosen_taste = taste[: safe_limit - target_disc]
    leftover = discovery[target_disc:] + taste[safe_limit - target_disc :]

    out: list[dict[str, Any]] = []
    ti, di = 0, 0
    while ti < len(chosen_taste) or di < len(chosen_disc):
        for _ in range(2):
            if ti < len(chosen_taste):
                out.append(chosen_taste[ti])
                ti += 1
        if di < len(chosen_disc):
            out.append(chosen_disc[di])
            di += 1
    for extra in leftover:
        if len(out) >= safe_limit:
            break
        out.append(extra)
    return out[:safe_limit]


async def _call_omniroute_json(cfg: dict[str, Any], system_prompt: str, user_prompt: str) -> dict[str, Any] | None:
    url = str(cfg.get("omniroute_url") or "").strip().rstrip("/")
    model = str(cfg.get("omniroute_model") or DEFAULT_OMNIROUTE_MODEL).strip() or DEFAULT_OMNIROUTE_MODEL
    api_key = str(cfg.get("omniroute_api_key") or "").strip()
    if not url:
        return None
    endpoint = url if url.endswith("/chat/completions") else f"{url}/chat/completions"
    headers = {"Content-Type": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    payload = {
        "model": model,
        "temperature": 0.7,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }
    try:
        async with httpx.AsyncClient(timeout=OMNIROUTE_TIMEOUT_S) as client:
            resp = await client.post(endpoint, headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
        choices = data.get("choices") or []
        content = str(((choices[0] or {}).get("message") or {}).get("content") or "") if choices else ""
        return parse_llm_json_object(content)
    except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
        _LOGGER.warning("OmniRoute request failed, using offline fallback: %s", exc)
        return None


def _extract_ai_tracks(parsed: dict[str, Any] | None, default_mood: str) -> list[dict[str, Any]]:
    if not parsed or not isinstance(parsed.get("items"), list):
        return []
    out: list[dict[str, Any]] = []
    for idx, raw in enumerate(parsed["items"]):
        if not isinstance(raw, dict):
            continue
        bucket = str(raw.get("bucket") or ("discovery" if idx % 5 in (1, 3) else "taste_match"))
        norm = normalize_track(
            raw, default_mood=default_mood, default_source=f"omniroute_{bucket}", default_bucket=bucket
        )
        if norm:
            out.append(norm)
    return out


async def fetch_omniroute_music_recommendations(
    cfg: dict[str, Any],
    user_context: dict[str, Any] | None = None,
    limit: int = 12,
    *,
    hour: int | None = None,
) -> dict[str, Any]:
    """Fetch AI music recommendations via OmniRoute with 40/60 scoring and offline fallback."""
    ctx = dict(user_context or {})
    safe_limit = max(1, min(int(limit), 30))
    mood = normalize_mood_id(str(ctx.get("mood") or ""))
    default_mood = mood or detect_time_of_day_mood(hour)[0]
    fallback_pool = offline_candidates()

    ai_parsed = None
    if str(cfg.get("omniroute_url") or "").strip():
        sys_msg = (
            'Return strict JSON only: {"items":[{"title":str,"artist":str,"album":str,'
            '"reason":str,"mood":str,"bucket":"discovery"|"taste_match","genre":str,'
            '"spotify_query":str,"spotify_uri":str,"artwork_url":str,"stream_url":str}]}. '
            "Mix 40% fresh discovery and 60% familiar taste-matched picks."
        )
        ai_parsed = await _call_omniroute_json(
            cfg, sys_msg, json.dumps({"mood": default_mood, "limit": safe_limit, "context": ctx})
        )

    ai_tracks = _extract_ai_tracks(ai_parsed, default_mood)
    if ai_tracks:
        blended = score_and_blend_tracks(ai_tracks + fallback_pool, ctx, safe_limit)
        hero, shelves = build_shelves(blended, fallback_pool, requested_mood=mood, hour=hour, ai_items=blended)
        return {"ok": True, "source": "omniroute", "hero": hero, "shelves": shelves}

    blended = score_and_blend_tracks(fallback_pool, ctx, safe_limit)
    hero, shelves = build_shelves(blended, fallback_pool, requested_mood=mood, hour=hour)
    return {"ok": True, "source": "offline_fallback", "hero": hero, "shelves": shelves}


async def generate_ai_playlist(
    cfg: dict[str, Any],
    mood: str = "",
    prompt: str = "",
    limit: int = 12,
    *,
    hour: int | None = None,
) -> dict[str, Any]:
    """Generate a curated playlist via OmniRoute with resilient offline fallback."""
    safe_limit = max(1, min(int(limit), 30))
    tod_id, tod_title, tod_badge = detect_time_of_day_mood(hour)
    norm_mood = normalize_mood_id(mood) or tod_id
    label_map = {sid: (title, badge) for sid, title, badge in SHELF_META}
    default_title, default_badge = label_map.get(norm_mood, (tod_title, tod_badge))

    ai_parsed = None
    if str(cfg.get("omniroute_url") or "").strip():
        sys_msg = (
            'Return strict JSON only: {"title":str,"badge":str,"mood":str,"description":str,'
            '"items":[{"title":str,"artist":str,"album":str,"reason":str,"mood":str,'
            '"bucket":"discovery"|"taste_match","spotify_query":str,"spotify_uri":str,'
            '"artwork_url":str,"stream_url":str}]}.'
        )
        ai_parsed = await _call_omniroute_json(
            cfg, sys_msg, json.dumps({"mood": norm_mood, "prompt": str(prompt or "").strip(), "limit": safe_limit})
        )

    items = _extract_ai_tracks(ai_parsed, norm_mood)
    if items:
        blended = score_and_blend_tracks(items, {"mood": norm_mood}, min(safe_limit, len(items)))
        return {
            "ok": True,
            "source": "omniroute",
            "title": str((ai_parsed or {}).get("title") or default_title).strip(),
            "badge": str((ai_parsed or {}).get("badge") or "OmniRoute AI").strip(),
            "mood": norm_mood,
            "description": str(
                (ai_parsed or {}).get("description") or prompt or f"Curated {default_title} mix"
            ).strip(),
            "items": blended,
        }

    pool = offline_candidates()
    keywords = [w for w in re.split(r"[^a-z0-9]+", str(prompt or "").lower()) if len(w) >= 3]
    if keywords:
        matching = [
            it
            for it in pool
            if any(
                k in f"{it['title']} {it['artist']} {it['album']} {it['genre']} {it['reason']}".lower()
                for k in keywords
            )
        ]
        pool = matching + [it for it in pool if it not in matching]
    blended = score_and_blend_tracks(pool, {"mood": norm_mood}, safe_limit)
    return {
        "ok": True,
        "source": "offline_fallback",
        "title": f"{default_title} Mix" if not prompt.strip() else f"{default_title}: {prompt.strip()[:36]}",
        "badge": default_badge,
        "mood": norm_mood,
        "description": prompt.strip() or f"Offline 40/60 blended {default_title.lower()} playlist.",
        "items": blended,
    }


__all__ = [
    "DEFAULT_OMNIROUTE_MODEL",
    "DISCOVERY_RATIO",
    "OMNIROUTE_TIMEOUT_S",
    "detect_time_of_day_mood",
    "fetch_omniroute_music_recommendations",
    "generate_ai_playlist",
    "normalize_omniroute_url",
    "parse_llm_json_object",
    "public_ai_config",
    "resolve_ai_config",
    "score_and_blend_tracks",
]
