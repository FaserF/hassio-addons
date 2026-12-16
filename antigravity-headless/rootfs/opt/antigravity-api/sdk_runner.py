"""Official Google Antigravity Python SDK (`google-antigravity`) runner & lifecycle hooks."""

from __future__ import annotations

import logging
import os
import time
from collections.abc import Awaitable, Callable
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.sdk")

try:
    from google.antigravity import Agent, LocalAgentConfig  # type: ignore[import-not-found]

    _SDK_IMPORTED = True
except ImportError:
    Agent = None  # type: ignore[assignment]
    LocalAgentConfig = None  # type: ignore[assignment]
    _SDK_IMPORTED = False

StreamCallback = Callable[[str], Awaitable[None]]


class SDKRunner:
    """Manages programmatic agent execution via the official google-antigravity SDK."""

    def __init__(self, default_cwd: str = "/homeassistant") -> None:
        self.default_cwd = default_cwd
        self._active_runs: dict[str, dict[str, Any]] = {}

    def is_available(self) -> bool:
        """Return True if google-antigravity SDK is installed and GEMINI_API_KEY is set."""
        return _SDK_IMPORTED and bool(os.environ.get("GEMINI_API_KEY", "").strip())

    def status(self) -> dict[str, Any]:
        """Return SDK availability and active run summary."""
        return {
            "sdk_installed": _SDK_IMPORTED,
            "api_key_configured": bool(os.environ.get("GEMINI_API_KEY", "").strip()),
            "available": self.is_available(),
            "active_runs": list(self._active_runs.values()),
        }

    async def run_prompt(
        self,
        prompt: str,
        *,
        cwd: str | None = None,
        model: str | None = None,
        run_id: str | None = None,
        stream_cb: StreamCallback | None = None,
    ) -> dict[str, Any]:
        """Execute a prompt using google-antigravity Agent and return structured result."""
        if not _SDK_IMPORTED:
            return {"ok": False, "error": "google_antigravity_sdk_not_installed"}
        if not os.environ.get("GEMINI_API_KEY", "").strip():
            return {"ok": False, "error": "gemini_api_key_missing"}

        rid = run_id or f"sdk_{int(time.time() * 1000)}"
        workdir = cwd if cwd and Path(cwd).is_dir() else self.default_cwd
        self._active_runs[rid] = {
            "run_id": rid,
            "cwd": workdir,
            "model": model or "default",
            "started_at": time.time(),
            "status": "running",
        }
        try:
            cfg_kwargs: dict[str, Any] = {"workspace_dir": workdir}
            if model:
                cfg_kwargs["model"] = model
            try:
                config = LocalAgentConfig(**cfg_kwargs)
            except TypeError:
                config = LocalAgentConfig()

            async with Agent(config) as agent:
                response = await agent.chat(prompt)
                text = await response.text()
                if stream_cb is not None and text:
                    await stream_cb(text)
            return {"ok": True, "run_id": rid, "text": text, "backend": "sdk"}
        except Exception as exc:
            logger.warning("SDK run %s failed: %s", rid, exc)
            return {"ok": False, "run_id": rid, "error": str(exc), "backend": "sdk"}
        finally:
            self._active_runs.pop(rid, None)
