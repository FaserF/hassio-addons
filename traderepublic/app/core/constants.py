import os
import secrets

DATA_DIR = os.getenv("DATA_DIR", "/data")
STORAGE_STATE_PATH = os.path.join(DATA_DIR, "browser_cookies.json")
SESSION_FILE_PATH = os.path.join(DATA_DIR, "session.json")
DEVICE_ID_FILE_PATH = os.path.join(DATA_DIR, "device_id.json")
CDP_PORT = 9222
KEEP_ALIVE_INTERVAL = int(os.getenv("KEEP_ALIVE_INTERVAL", "60"))
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36"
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
        except (OSError, ValueError):
            pass
    dev_id = secrets.token_hex(32)
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump({"device_id": dev_id}, f)
    return dev_id
