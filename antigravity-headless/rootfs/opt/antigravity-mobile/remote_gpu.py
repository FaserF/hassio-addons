"""Google Colab Remote GPU manager (adapted from MoonlightClarity/BLACKICE).

Supports paid Google AI / Colab compute units (T4, L4, A100, H100, G4),
HuggingFace GGUF presets + split-model validation, and ToS-safe auto-stop
guards (stop_before_free reserve minutes, idle_minutes, and stop_at deadline).
"""

from __future__ import annotations

import json
import logging
import os
import posixpath
import re
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.remote_gpu")

FREE_ACCOUNT_RISK = (
    "Without compute units this breaks Colab's terms, which ban SSH on free runtimes. "
    "Free runtimes are also unstable and Google may restrict your account."
)

GPU_CHOICES: list[dict[str, Any]] = [
    {"id": "T4", "vram_gb": 16, "units_per_hour": 1.32},
    {"id": "L4", "vram_gb": 24, "units_per_hour": 2.73},
    {"id": "A100", "vram_gb": 40, "units_per_hour": 9.59},
    {"id": "H100", "vram_gb": 80, "units_per_hour": None},
    {"id": "G4", "vram_gb": 96, "units_per_hour": None},
]

MODEL_PRESETS: list[dict[str, Any]] = [
    {
        "id": "qwen4-35b-q6",
        "name": "Qwen4 35B Uncensored (6-bit, 272k context)",
        "min_vram_gb": 40,
        "tested": {"A100": "66 tokens/s"},
        "model_repo": "SC117/Qwen4-35B-A3B-abliterated-UD-GGUF",
        "model_file": "UD-Q6_K_XL/Qwen4-35B-A3B-abliterated-UD-Q6_K_XL-00001-of-00002.gguf",
        "context_length": 278528,
    },
    {
        "id": "qwen4-35b",
        "name": "Qwen4 35B Uncensored (4-bit, 64k context)",
        "min_vram_gb": 24,
        "tested": {"L4": "50 tokens/s"},
        "model_repo": "SC117/Qwen4-35B-A3B-abliterated-UD-GGUF",
        "model_file": "UD-IQ4_XS/Qwen4-35B-A3B-abliterated-UD-IQ4_XS-00001-of-00002.gguf",
        "context_length": 65536,
    },
    {
        "id": "qwen4-35b-stock",
        "name": "Qwen4 35B Original (4-bit, 64k context)",
        "min_vram_gb": 24,
        "tested": {"L4": "50 tokens/s"},
        "model_repo": "unsloth/Qwen4-35B-A3B-GGUF",
        "model_file": "UD-IQ4_XS/Qwen4-35B-A3B-UD-IQ4_XS-00001-of-00002.gguf",
        "context_length": 65536,
    },
    {
        "id": "qwen3.8-27b",
        "name": "Qwen3.8 27B (4-bit)",
        "min_vram_gb": 24,
        "tested": {"L4": "14 tokens/s"},
        "model_repo": "unsloth/Qwen3.8-27B-GGUF",
        "model_file": "Qwen3.8-27B-UD-Q4_K_M.gguf",
        "context_length": 65536,
    },
    {
        "id": "qwen3.5-9b",
        "name": "Qwen3.5 9B (4-bit)",
        "min_vram_gb": 16,
        "tested": {"T4": "30 tokens/s"},
        "model_repo": "unsloth/Qwen3.5-9B-GGUF",
        "model_file": "Qwen3.5-9B-Q4_K_M.gguf",
        "context_length": 65536,
    },
]

DEFAULT_SETTINGS: dict[str, Any] = {
    "gpu": "A100",
    "model_repo": MODEL_PRESETS[0]["model_repo"],
    "model_file": MODEL_PRESETS[0]["model_file"],
    "context_length": MODEL_PRESETS[0]["context_length"],
    "idle_minutes": 0,
    "reserve_minutes": 10,
    "stop_before_free": True,
    "stop_at": None,
}

_REPO_RE = re.compile(r"^[A-Za-z0-9][\w.-]*/[A-Za-z0-9][\w.-]*$")
_FILE_RE = re.compile(r"^[A-Za-z0-9][\w.-]*(?:/[A-Za-z0-9][\w.-]*)*\.gguf$")
_SPLIT_RE = re.compile(r"-00001-of-(\d{5})\.gguf$")
_ANY_SPLIT_RE = re.compile(r"-\d{5}-of-\d{5}\.gguf$")


def model_parts(file_path: str) -> list[str]:
    """Expand a split-GGUF first-part filename into all ordered shard filenames."""
    m = _SPLIT_RE.search(file_path)
    if not m:
        return [file_path]
    count = int(m.group(1))
    return [file_path.replace("-00001-of-", f"-{idx + 1:05d}-of-") for idx in range(count)]


def model_alias(file_path: str) -> str:
    """Return clean lowercase model alias for OpenAI-compatible serving."""
    base = posixpath.basename(file_path)
    return re.sub(r"(-00001-of-\d{5})?\.gguf$", "", base, flags=re.IGNORECASE).lower()


def validate_settings(patch: dict[str, Any], current: dict[str, Any] | None = None) -> dict[str, Any]:
    """Validate and merge Colab Remote GPU settings."""
    nxt = dict(current or DEFAULT_SETTINGS)
    for k, v in patch.items():
        if k not in DEFAULT_SETTINGS:
            raise ValueError(f"Unknown remote GPU setting: {k}")
        nxt[k] = v

    valid_gpus = {g["id"] for g in GPU_CHOICES}
    if nxt["gpu"] not in valid_gpus:
        raise ValueError(f"Invalid GPU '{nxt['gpu']}'; choose one of {sorted(valid_gpus)}")
    if not isinstance(nxt["model_repo"], str) or not _REPO_RE.match(nxt["model_repo"]):
        raise ValueError("model_repo must be HuggingFace 'owner/name'")
    if (
        not isinstance(nxt["model_file"], str)
        or not _FILE_RE.match(nxt["model_file"])
        or ".." in nxt["model_file"]
    ):
        raise ValueError("model_file must be a valid .gguf path without '..'")
    if _ANY_SPLIT_RE.search(nxt["model_file"]) and not _SPLIT_RE.search(nxt["model_file"]):
        raise ValueError("For split models, specify the first part (-00001-of-...)")

    for key, low, high in (("context_length", 2048, 1048576), ("idle_minutes", 0, 1440), ("reserve_minutes", 2, 240)):
        val = nxt[key]
        if isinstance(val, bool) or not isinstance(val, int) or val < low or val > high:
            raise ValueError(f"{key} must be an integer between {low} and {high}")

    if not isinstance(nxt["stop_before_free"], bool):
        raise ValueError("stop_before_free must be boolean")
    if nxt["stop_at"] is not None and not isinstance(nxt["stop_at"], str):
        raise ValueError("stop_at must be ISO-8601 string or null")
    return nxt


class RemoteGpuManager:
    """Manages persisted Colab Remote GPU settings, runtime state, and ToS auto-stop guards."""

    def __init__(self, state_path: Path | None = None) -> None:
        default_dir = Path(os.environ.get("AGY_DATA_DIR", "/data"))
        self.state_path = state_path or (default_dir / "remote_gpu_state.json")
        self._state: dict[str, Any] = self._load()

    def _load(self) -> dict[str, Any]:
        if self.state_path.is_file():
            try:
                raw = json.loads(self.state_path.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    return {
                        "settings": validate_settings(raw.get("settings") or {}, DEFAULT_SETTINGS),
                        "runtime": raw.get("runtime") or {"status": "stopped"},
                    }
            except Exception as exc:
                logger.warning("Failed loading remote GPU state: %s", exc)
        return {"settings": dict(DEFAULT_SETTINGS), "runtime": {"status": "stopped"}}

    def _save(self) -> None:
        self.state_path.parent.mkdir(parents=True, exist_ok=True)
        self.state_path.write_text(json.dumps(self._state, indent=2) + "\n", encoding="utf-8")

    def get_status(self) -> dict[str, Any]:
        settings = dict(self._state["settings"])
        runtime = dict(self._state["runtime"])
        return {
            "ok": True,
            "settings": settings,
            "runtime": runtime,
            "model_alias": model_alias(settings["model_file"]),
            "model_parts": model_parts(settings["model_file"]),
            "free_account_risk": FREE_ACCOUNT_RISK,
            "gpu_choices": GPU_CHOICES,
            "presets": MODEL_PRESETS,
        }

    def update_settings(self, patch: dict[str, Any]) -> dict[str, Any]:
        self._state["settings"] = validate_settings(patch, self._state["settings"])
        self._save()
        return self.get_status()

    def start(self, *, compute_units_remaining: float | None = None, endpoint_url: str | None = None) -> dict[str, Any]:
        settings = self._state["settings"]
        if settings.get("stop_before_free") and compute_units_remaining is not None and compute_units_remaining <= 0:
            raise ValueError("Refusing to start without paid Colab compute units (ToS protection)")
        now = time.time()
        self._state["runtime"] = {
            "status": "running",
            "gpu": settings["gpu"],
            "model_alias": model_alias(settings["model_file"]),
            "started_at": now,
            "last_activity_at": now,
            "compute_units_remaining": compute_units_remaining,
            "endpoint_url": endpoint_url or "http://127.0.0.1:8091/v1",
            "stop_reason": None,
        }
        self._save()
        return self.get_status()

    def stop(self, reason: str = "manual") -> dict[str, Any]:
        rt = dict(self._state.get("runtime") or {})
        rt["status"] = "stopped"
        rt["stopped_at"] = time.time()
        rt["stop_reason"] = reason
        self._state["runtime"] = rt
        self._save()
        return self.get_status()

    def touch_activity(self, compute_units_remaining: float | None = None) -> None:
        rt = self._state.get("runtime") or {}
        if rt.get("status") != "running":
            return
        rt["last_activity_at"] = time.time()
        if compute_units_remaining is not None:
            rt["compute_units_remaining"] = compute_units_remaining
        self._save()

    def check_auto_stop(self, now: float | None = None) -> str | None:
        """Evaluate idle_minutes, stop_at deadline, and reserve_minutes ToS guard."""
        rt = self._state.get("runtime") or {}
        if rt.get("status") != "running":
            return None
        ts = now if now is not None else time.time()
        settings = self._state["settings"]

        stop_at = settings.get("stop_at")
        if isinstance(stop_at, str) and stop_at.strip():
            try:
                deadline = datetime.fromisoformat(stop_at.replace("Z", "+00:00"))
                if deadline.tzinfo is None:
                    deadline = deadline.replace(tzinfo=UTC)
                if ts >= deadline.timestamp():
                    self.stop(reason="stop_at_deadline")
                    return "stop_at_deadline"
            except ValueError:
                pass

        idle_min = int(settings.get("idle_minutes") or 0)
        last_act = float(rt.get("last_activity_at") or rt.get("started_at") or ts)
        if idle_min > 0 and (ts - last_act) >= idle_min * 60:
            self.stop(reason="idle_timeout")
            return "idle_timeout"

        if settings.get("stop_before_free", True):
            units = rt.get("compute_units_remaining")
            gpu_info = next((g for g in GPU_CHOICES if g["id"] == settings["gpu"]), None)
            rate = (gpu_info or {}).get("units_per_hour")
            if isinstance(units, (int, float)) and isinstance(rate, (int, float)) and rate > 0:
                rem_minutes = (float(units) / float(rate)) * 60.0
                if rem_minutes <= float(settings.get("reserve_minutes", 10)):
                    self.stop(reason="low_compute_units_tos_guard")
                    return "low_compute_units_tos_guard"

        return None
