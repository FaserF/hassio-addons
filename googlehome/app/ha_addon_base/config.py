"""Configuration and structured English logging helpers for HA Add-ons."""

from __future__ import annotations

import json
import logging
import os
from pathlib import Path
from typing import Any

_LEVEL_MAP: dict[str, int] = {
    "trace": logging.DEBUG,
    "debug": logging.DEBUG,
    "info": logging.INFO,
    "notice": logging.INFO,
    "warning": logging.WARNING,
    "error": logging.ERROR,
    "fatal": logging.CRITICAL,
}


def get_supervisor_token() -> str:
    """Return Supervisor bearer token from environment if running under HA Supervisor."""
    return os.getenv("SUPERVISOR_TOKEN", "").strip()


def load_addon_options(data_dir: str | Path = "/data") -> dict[str, Any]:
    """Load Supervisor add-on options from /data/options.json safely."""
    options_path = Path(data_dir) / "options.json"
    if not options_path.is_file():
        return {}
    try:
        raw = json.loads(options_path.read_text(encoding="utf-8"))
        return raw if isinstance(raw, dict) else {}
    except (OSError, ValueError) as exc:
        logging.getLogger("ha_addon_base.config").warning(
            "Failed to parse add-on options at %s: %s", options_path, exc
        )
        return {}


def configure_logging(
    app_name: str,
    log_level: str = "info",
    *,
    suppress_paths: tuple[str, ...] = ("/health", "/api/health"),
) -> logging.Logger:
    """Configure structured English logging and suppress noisy healthcheck access logs."""
    level = _LEVEL_MAP.get(str(log_level).strip().lower(), logging.INFO)
    logging.basicConfig(
        level=level,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
        force=True,
    )

    if suppress_paths:

        class _PathFilter(logging.Filter):
            def filter(self, record: logging.LogRecord) -> bool:
                msg = record.getMessage()
                return not any(p in msg for p in suppress_paths)

        access_logger = logging.getLogger("uvicorn.access")
        if not any(isinstance(f, _PathFilter) for f in access_logger.filters):
            access_logger.addFilter(_PathFilter())

    logger = logging.getLogger(app_name)
    logger.setLevel(level)
    return logger
