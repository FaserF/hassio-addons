"""Pure model normalization, tier sorting, and template helpers for sync_omniroute_models."""

from __future__ import annotations

import json
import logging
import os
import re
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.omniroute_sync")

DEFAULT_OMNIROUTE_URL = ""
TEMPLATE_DIR = Path(os.environ.get("FREE_ANTIGRAVITY_TEMPLATE_DIR", "/usr/local/share/antigravity/free-antigravity"))
RUNTIME_DIR = Path("/tmp/.free-antigravity-runtime")

FALLBACK_MODELS: list[dict[str, Any]] = [
    {
        "name": "models/agx-gemini-4-carbon-max",
        "displayName": "AGX Gemini 4 Carbon (Max)",
        "provider": "custom",
        "tier": "agx",
        "apiKey": "${AGX_API_KEY}",
        "apiUrl": "${AGX_URL}/v1/chat/completions",
        "externalModelName": "gemini-4-carbon-max",
    },
    {
        "name": "models/agx-gemini-4-neon-xhigh",
        "displayName": "AGX Gemini 4 Neon (Extra High)",
        "provider": "custom",
        "tier": "agx",
        "apiKey": "${AGX_API_KEY}",
        "apiUrl": "${AGX_URL}/v1/chat/completions",
        "externalModelName": "gemini-4-neon-xhigh",
    },
    {
        "name": "models/agx-gemini-4-hydrogen",
        "displayName": "AGX Gemini 4 Hydrogen (Fast)",
        "provider": "custom",
        "tier": "agx",
        "apiKey": "${AGX_API_KEY}",
        "apiUrl": "${AGX_URL}/v1/chat/completions",
        "externalModelName": "gemini-4-hydrogen",
    },
    {
        "name": "models/omniroute-auto-smart",
        "displayName": "OmniRoute Auto Smart",
        "provider": "custom",
        "tier": "omniroute",
        "apiKey": "${OMNIROUTE_API_KEY}",
        "apiUrl": "${OMNIROUTE_URL}/chat/completions",
        "externalModelName": "auto/smart",
    },
    {
        "name": "models/omniroute-auto-coding",
        "displayName": "OmniRoute Auto Coding",
        "provider": "custom",
        "tier": "omniroute",
        "apiKey": "${OMNIROUTE_API_KEY}",
        "apiUrl": "${OMNIROUTE_URL}/chat/completions",
        "externalModelName": "auto/coding",
    },
    {
        "name": "models/omniroute-auto-fast",
        "displayName": "OmniRoute Auto Fast",
        "provider": "custom",
        "tier": "omniroute",
        "apiKey": "${OMNIROUTE_API_KEY}",
        "apiUrl": "${OMNIROUTE_URL}/chat/completions",
        "externalModelName": "auto/fast",
    },
    {
        "name": "models/local-qwen4",
        "displayName": "Local Qwen4",
        "provider": "custom",
        "tier": "local",
        "wakeOnDemand": True,
        "apiKey": "${OMNIROUTE_API_KEY}",
        "apiUrl": "${OMNIROUTE_URL}/chat/completions",
        "externalModelName": "local/qwen4",
    },
]

_TIER_ORDER = {"agx": 10, "omniroute": 20, "local": 30, "other": 40}
_RAW_ID_SUFFIX_RE = re.compile(r"\s*\([^)]*[/:][^)]*\)\s*$")


def _parse_bool(raw: str | bool | None, default: bool = False) -> bool:
    if isinstance(raw, bool):
        return raw
    if raw is None:
        return default
    val = str(raw).strip().lower()
    if val in ("1", "true", "yes", "on"):
        return True
    if val in ("0", "false", "no", "off", ""):
        return False
    return default


def _parse_model_override(raw: str | list[str] | None) -> list[str]:
    if isinstance(raw, list):
        return [str(x).strip() for x in raw if str(x).strip()]
    if not raw:
        return []
    text = str(raw).strip()
    if not text:
        return []
    if text.startswith("["):
        try:
            parsed = json.loads(text)
            if isinstance(parsed, list):
                return [str(x).strip() for x in parsed if str(x).strip()]
        except ValueError as exc:
            logging.getLogger(__name__).debug("Falling back to CSV split for model list: %s", exc)
    return [part.strip() for part in text.split(",") if part.strip()]


def sanitize_display_name(raw: str | None) -> str:
    """Strip ugly backend identifier suffixes like '(node/local:src-iq4_xs:hash)'."""
    text = str(raw or "").strip()
    if not text:
        return text
    cleaned = _RAW_ID_SUFFIX_RE.sub("", text).strip()
    return cleaned or text


def classify_tier(model: dict[str, Any]) -> str:
    explicit = str(model.get("tier") or "").strip().lower()
    if explicit in _TIER_ORDER:
        return explicit
    haystack = " ".join(str(model.get(k) or "") for k in ("name", "displayName", "externalModelName", "apiUrl")).lower()
    if "${agx_" in haystack or "agx" in haystack:
        return "agx"
    if "local-qwen" in haystack or "local/qwen" in haystack or "local qwen" in haystack:
        return "local"
    if "${omniroute_" in haystack or "omniroute" in haystack:
        return "omniroute"
    return "other"


def normalize_model_entry(model: dict[str, Any]) -> dict[str, Any]:
    out = dict(model)
    out["displayName"] = sanitize_display_name(out.get("displayName"))
    tier = classify_tier(out)
    out.setdefault("tier", tier)
    if tier == "local":
        out.setdefault("wakeOnDemand", True)
    return out


def sort_models_by_tier(models: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Return models ordered AGX -> OmniRoute -> Local -> Other, preserving relative order."""
    indexed = [(i, normalize_model_entry(m)) for i, m in enumerate(models)]
    indexed.sort(key=lambda pair: (_TIER_ORDER.get(classify_tier(pair[1]), 40), pair[0]))
    return [m for _, m in indexed]


def _is_dir_writable(path: Path) -> bool:
    if not path.is_dir():
        return False
    try:
        st = os.statvfs(path)
        if st.f_flag & os.ST_RDONLY:
            return False
    except (AttributeError, OSError) as exc:
        logging.getLogger(__name__).debug("statvfs check skipped for %s: %s", path, exc)
    return os.access(path, os.W_OK)


def resolve_persistent_dir() -> Path:
    override = os.environ.get("FREE_ANTIGRAVITY_HOME", "").strip()
    if override and Path(override) != RUNTIME_DIR:
        return Path(override)
    for candidate in (Path("/config"), Path("/data")):
        target = candidate / "free-antigravity"
        check_path = target if target.exists() else candidate
        if _is_dir_writable(check_path):
            return target
    return Path("/root/.free-antigravity")


def _slugify(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-") or "model"


def _load_template_models(template_dir: Path = TEMPLATE_DIR) -> list[dict[str, Any]]:
    tpl = template_dir / "models.json.example"
    if tpl.is_file():
        try:
            data = json.loads(tpl.read_text(encoding="utf-8"))
            models = data.get("models")
            if isinstance(models, list) and models:
                return sort_models_by_tier([dict(m) for m in models if isinstance(m, dict)])
        except Exception as exc:
            logger.warning("Failed to parse template %s: %s", tpl, exc)
    return sort_models_by_tier([dict(m) for m in FALLBACK_MODELS])


