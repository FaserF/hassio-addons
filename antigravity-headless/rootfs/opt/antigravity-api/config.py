"""Configuration and path constants for the unified Antigravity FastAPI server."""

from __future__ import annotations

import os
import sys
from pathlib import Path

API_DIR = Path(__file__).resolve().parent
MOBILE_DIR = Path(os.environ.get("AGY_MOBILE_DIR", str(API_DIR.parent / "antigravity-mobile")))
BIN_DIR = Path(os.environ.get("AGY_BIN_DIR", "/usr/local/bin"))
STATIC_DIR = MOBILE_DIR / "static"

for _extra in (str(API_DIR), str(MOBILE_DIR), str(BIN_DIR)):
    if _extra not in sys.path:
        sys.path.insert(0, _extra)

PORT = int(os.environ.get("PORT", os.environ.get("AGY_PORT", "7681")))
TTYD_PORT = int(os.environ.get("AGY_TERMINAL_PORT", "7682"))
TTYD_URL = os.environ.get("AGY_TTYD_URL", f"http://127.0.0.1:{TTYD_PORT}").rstrip("/")

OAUTH_FILE = Path(os.environ.get("AGY_OAUTH_FILE", "/root/.gemini/antigravity-cli/antigravity-oauth-token"))
ACCOUNTS_DIR = Path(os.environ.get("AGY_ACCOUNTS_DIR", "/root/.gemini/antigravity-cli/accounts"))
CLI_DATA_DIR = Path(os.environ.get("AGY_CLI_DATA_DIR", "/root/.gemini/antigravity-cli"))
OPTIONS_FILE = Path(os.environ.get("AGY_OPTIONS_FILE", "/data/options.json"))
