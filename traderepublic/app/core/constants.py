import logging
import os
import secrets

_LOGGER = logging.getLogger(__name__)

DATA_DIR = os.getenv("DATA_DIR", "/data")
STORAGE_STATE_PATH = os.path.join(DATA_DIR, "browser_cookies.json")
SESSION_FILE_PATH = os.path.join(DATA_DIR, "session.json")
DEVICE_ID_FILE_PATH = os.path.join(DATA_DIR, "device_id.json")
CDP_PORT = 9222
KEEP_ALIVE_INTERVAL = int(os.getenv("KEEP_ALIVE_INTERVAL", "60"))
CHROME_MAJOR_VERSION = os.getenv("TR_CHROME_MAJOR_VERSION", "136")
CHROME_FULL_VERSION = os.getenv("TR_CHROME_FULL_VERSION", f"{CHROME_MAJOR_VERSION}.0.0.0")
TR_DEVICE_MODEL = os.getenv("TR_DEVICE_MODEL", "Home Assistant")
USER_AGENT = (
    f"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    f"(KHTML, like Gecko) Chrome/{CHROME_FULL_VERSION} Safari/537.36"
)


def get_or_create_device_id(path: str = DEVICE_ID_FILE_PATH) -> str:
    """Load persistent stableDeviceId from disk or generate and save one once."""
    import json

    if os.path.exists(path):
        try:
            with open(path, encoding="utf-8") as f:
                data = json.load(f)
            dev = str(data.get("device_id") or "").strip()
            if len(dev) >= 32:
                return dev
        except (OSError, ValueError) as exc:
            _LOGGER.debug("Could not load persisted device_id from %s: %s", path, exc)
    dev_id = secrets.token_hex(32)
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump({"device_id": dev_id}, f)
    return dev_id
