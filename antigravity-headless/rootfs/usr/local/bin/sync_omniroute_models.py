#!/usr/bin/env python3
"""Auto-provision and sync OmniRoute custom models for free-antigravity-cli."""

from __future__ import annotations

import json
import logging
import os
import re
import shutil
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.omniroute_sync")

DEFAULT_OMNIROUTE_URL = ""
TEMPLATE_DIR = Path(os.environ.get("FREE_ANTIGRAVITY_TEMPLATE_DIR", "/usr/local/share/antigravity/free-antigravity"))
RUNTIME_DIR = Path("/tmp/.free-antigravity-runtime")

FALLBACK_MODELS: list[dict[str, Any]] = [
    {
        "name": "models/omniroute-auto-smart",
        "displayName": "OmniRoute Auto Smart",
        "provider": "custom",
        "apiKey": "${OMNIROUTE_API_KEY}",
        "apiUrl": "${OMNIROUTE_URL}/chat/completions",
        "externalModelName": "auto/smart",
    },
    {
        "name": "models/omniroute-auto-coding",
        "displayName": "OmniRoute Auto Coding",
        "provider": "custom",
        "apiKey": "${OMNIROUTE_API_KEY}",
        "apiUrl": "${OMNIROUTE_URL}/chat/completions",
        "externalModelName": "auto/coding",
    },
    {
        "name": "models/omniroute-auto-fast",
        "displayName": "OmniRoute Auto Fast",
        "provider": "custom",
        "apiKey": "${OMNIROUTE_API_KEY}",
        "apiUrl": "${OMNIROUTE_URL}/chat/completions",
        "externalModelName": "auto/fast",
    },
    {
        "name": "models/local-qwen4",
        "displayName": "Local Qwen4 (local-qwen4-node1/local:src-iq4_xs:3d3efb3ae8a8)",
        "provider": "custom",
        "apiKey": "${OMNIROUTE_API_KEY}",
        "apiUrl": "${OMNIROUTE_URL}/chat/completions",
        "externalModelName": "local/qwen4",
    },
    {
        "name": "models/gweb-gemini",
        "displayName": "Gemini Web (gweb)",
        "provider": "custom",
        "apiKey": "${OMNIROUTE_API_KEY}",
        "apiUrl": "${OMNIROUTE_URL}/chat/completions",
        "externalModelName": "gweb",
    },
]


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
        except ValueError:
            pass
    return [part.strip() for part in text.split(",") if part.strip()]


def _is_dir_writable(path: Path) -> bool:
    if not path.is_dir():
        return False
    try:
        st = os.statvfs(path)
        if st.f_flag & os.ST_RDONLY:
            return False
    except (AttributeError, OSError):
        pass
    return os.access(path, os.W_OK)


def resolve_persistent_dir() -> Path:
    """Select the persistent free-antigravity config directory."""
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
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "model"


def _load_template_models(template_dir: Path = TEMPLATE_DIR) -> list[dict[str, Any]]:
    tpl = template_dir / "models.json.example"
    if tpl.is_file():
        try:
            data = json.loads(tpl.read_text(encoding="utf-8"))
            models = data.get("models")
            if isinstance(models, list) and models:
                return [dict(m) for m in models if isinstance(m, dict)]
        except Exception as exc:
            logger.warning("Failed to parse template %s: %s", tpl, exc)
    return [dict(m) for m in FALLBACK_MODELS]


def fetch_omniroute_model_ids(omniroute_url: str, api_key: str, timeout: float = 5.0) -> list[str]:
    """Query OmniRoute GET /models and return discovered model IDs."""
    base = omniroute_url.rstrip("/")
    url = f"{base}/models"
    req = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Accept": "application/json",
            "User-Agent": "antigravity-headless",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            payload = json.loads(resp.read().decode("utf-8", errors="replace"))
    except (urllib.error.URLError, TimeoutError, ValueError) as exc:
        logger.debug("OmniRoute /models discovery skipped (%s): %s", url, exc)
        return []

    raw_list = payload.get("data") if isinstance(payload, dict) else None
    if not isinstance(raw_list, list):
        return []
    ids: list[str] = []
    for item in raw_list:
        if isinstance(item, dict) and item.get("id"):
            ids.append(str(item["id"]).strip())
        elif isinstance(item, str) and item.strip():
            ids.append(item.strip())
    return ids


def _atomic_write_json(path: Path, payload: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f"{path.name}.{os.getpid()}.tmp")
    tmp.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    os.chmod(tmp, 0o600)
    os.replace(tmp, path)


def _write_runtime_copy(config_dir: Path, omniroute_url: str, api_key: str, runtime_dir: Path = RUNTIME_DIR) -> None:
    models_file = config_dir / "models.json"
    if not models_file.is_file():
        return
    raw = models_file.read_text(encoding="utf-8")
    resolved = raw.replace("${OMNIROUTE_URL}", omniroute_url.rstrip("/")).replace("${OMNIROUTE_API_KEY}", api_key)
    runtime_dir.mkdir(parents=True, exist_ok=True)
    os.chmod(runtime_dir, 0o700)
    tmp = runtime_dir / f"models.json.{os.getpid()}.tmp"
    tmp.write_text(resolved, encoding="utf-8")
    os.chmod(tmp, 0o600)
    os.replace(tmp, runtime_dir / "models.json")
    for extra in ("agent-models.json", ".credentials-key"):
        src = config_dir / extra
        if src.is_file():
            dst = runtime_dir / extra
            shutil.copy2(src, dst)
            os.chmod(dst, 0o600)


def sync_omniroute_models(
    *,
    omniroute_url: str | None = None,
    api_key: str | None = None,
    config_dir: Path | None = None,
    template_dir: Path = TEMPLATE_DIR,
    runtime_dir: Path = RUNTIME_DIR,
    discover_all: bool | None = None,
    model_override: str | list[str] | None = None,
    force: bool = False,
) -> dict[str, Any]:
    """Provision or refresh models.json from curated list + optional OmniRoute discovery."""
    url = (omniroute_url if omniroute_url is not None else os.environ.get("OMNIROUTE_URL", "")).strip()
    if not url:
        url = DEFAULT_OMNIROUTE_URL
    url = url.rstrip("/")
    key = (api_key if api_key is not None else os.environ.get("OMNIROUTE_API_KEY", "")).strip()
    discover = _parse_bool(
        discover_all if discover_all is not None else os.environ.get("OMNIROUTE_DISCOVER_ALL"),
        default=False,
    )
    overrides = _parse_model_override(
        model_override if model_override is not None else os.environ.get("OMNIROUTE_MODELS")
    )
    target_dir = config_dir or resolve_persistent_dir()
    models_path = target_dir / "models.json"

    if not key or not url:
        if models_path.is_file() and url:
            _write_runtime_copy(target_dir, url, key, runtime_dir=runtime_dir)
        missing = "OMNIROUTE_API_KEY" if not key else "OMNIROUTE_URL"
        return {"ok": False, "skipped": True, "reason": f"{missing} not configured", "path": str(models_path)}

    if models_path.is_file() and not force:
        try:
            existing = json.loads(models_path.read_text(encoding="utf-8"))
        except Exception:
            existing = {}
        if isinstance(existing, dict) and existing.get("managedBy") != "omniroute-auto-sync":
            _write_runtime_copy(target_dir, url, key, runtime_dir=runtime_dir)
            return {
                "ok": True,
                "preserved": True,
                "count": len(existing.get("models") or []),
                "path": str(models_path),
            }

    curated = _load_template_models(template_dir)
    if overrides:
        by_ext = {str(m.get("externalModelName") or "").strip(): m for m in curated}
        selected: list[dict[str, Any]] = []
        for model_id in overrides:
            if model_id in by_ext:
                selected.append(by_ext[model_id])
            else:
                selected.append(
                    {
                        "name": f"models/omniroute-{_slugify(model_id)}",
                        "displayName": f"OmniRoute: {model_id}",
                        "provider": "custom",
                        "apiKey": "${OMNIROUTE_API_KEY}",
                        "apiUrl": "${OMNIROUTE_URL}/chat/completions",
                        "externalModelName": model_id,
                    }
                )
        curated = selected

    discovered_ids: list[str] = []
    if discover:
        seen_ext = {str(m.get("externalModelName") or "").strip() for m in curated}
        discovered_ids = fetch_omniroute_model_ids(url, key)
        for model_id in discovered_ids:
            if model_id in seen_ext:
                continue
            seen_ext.add(model_id)
            curated.append(
                {
                    "name": f"models/omniroute-{_slugify(model_id)}",
                    "displayName": f"OmniRoute: {model_id}",
                    "provider": "custom",
                    "apiKey": "${OMNIROUTE_API_KEY}",
                    "apiUrl": "${OMNIROUTE_URL}/chat/completions",
                    "externalModelName": model_id,
                }
            )

    _atomic_write_json(models_path, {"managedBy": "omniroute-auto-sync", "models": curated})
    agent_tpl = template_dir / "agent-models.json.example"
    agent_dst = target_dir / "agent-models.json"
    if agent_tpl.is_file() and (not agent_dst.exists() or force):
        shutil.copy2(agent_tpl, agent_dst)
        os.chmod(agent_dst, 0o600)

    _write_runtime_copy(target_dir, url, key, runtime_dir=runtime_dir)
    return {
        "ok": True,
        "count": len(curated),
        "discovered": len(discovered_ids),
        "discoverAll": discover,
        "path": str(models_path),
    }


def main() -> int:
    force = "--force" in os.sys.argv[1:]
    res = sync_omniroute_models(force=force)
    print(json.dumps(res))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
