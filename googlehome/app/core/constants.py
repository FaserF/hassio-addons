"""Constants and integration specifications for Google Home Token Hub."""

import os

CDP_PORT = 9222
DATA_DIR = os.getenv("DATA_DIR", "/data")
DEFAULT_PORT = 8195
SESSION_FILE = os.path.join(DATA_DIR, "session.json")
INSTALL_STATE_FILE = os.path.join(DATA_DIR, "install_state.json")

USER_AGENT = (
    "Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36"
)

ALLOWED_BROWSER_TARGETS: tuple[str, ...] = ("google_login", "findmy_unlock")

INTEGRATION_SPECS = {
    "google_home": {
        "slug": "google_home",
        "name": "ha-googlehome",
        "title": "Google Home",
        "category": "Speakers & Displays",
        "repo": "FaserF/ha-googlehome",
        "folder": "google_home",
        "manifest_slug": "google_home",
        "hacs_url": (
            "https://my.home-assistant.io/redirect/marketplace_repository/"
            "?owner=FaserF&repository=ha-googlehome&category=integration"
        ),
        "github_url": "https://github.com/FaserF/ha-googlehome",
    },
    "googlefindmy": {
        "slug": "googlefindmy",
        "name": "GoogleFindMy-HA",
        "title": "Google Find My Device",
        "category": "Trackers & Tags",
        "repo": "BSkando/GoogleFindMy-HA",
        "folder": "googlefindmy",
        "manifest_slug": "googlefindmy",
        "hacs_url": (
            "https://my.home-assistant.io/redirect/marketplace_repository/"
            "?owner=BSkando&repository=GoogleFindMy-HA&category=integration"
        ),
        "github_url": "https://github.com/BSkando/GoogleFindMy-HA",
    },
}
