"""Persistent token and telemetry state for Google Home Token Hub."""

import json
import logging
import os
import time

from .constants import DATA_DIR, SESSION_FILE

_LOGGER = logging.getLogger("googlehome-addon.state")


class TokenState:
    """Thread/async-friendly container for stored Google credentials and telemetry."""

    def __init__(self) -> None:
        self.email: str | None = None
        self.master_token: str | None = None
        self.findmy_adm_token: str | None = None
        self.findmy_shared_key: str | None = None
        self.findmy_owner_key: str | None = None
        self.status: str = "Ready for token input"
        self.last_error: str | None = None
        self.requests_count: int = 0
        self.last_sync_time: float | None = None
        self.request_counts_by_type: dict[str, int] = {
            "session": 0,
            "login": 0,
            "status": 0,
            "findmy": 0,
        }
        self.last_interaction_type: str = "None"
        self.last_interaction_details: str = "No requests recorded yet"
        self.load()

    def load(self) -> None:
        """Load persisted credentials from session.json if available."""
        if not os.path.exists(SESSION_FILE):
            return
        try:
            with open(SESSION_FILE, encoding="utf-8") as f:
                data = json.load(f)
            self.email = data.get("email")
            self.master_token = data.get("master_token")
            self.findmy_adm_token = data.get("findmy_adm_token")
            self.findmy_shared_key = data.get("findmy_shared_key")
            self.findmy_owner_key = data.get("findmy_owner_key")
            if self.master_token:
                self.status = "Master Token active and linked"
        except Exception as err:
            _LOGGER.warning("Could not load session.json: %s", err)

    def save(self) -> None:
        """Persist credentials atomically to session.json."""
        os.makedirs(DATA_DIR, exist_ok=True)
        tmp_path = f"{SESSION_FILE}.tmp"
        payload = {
            "email": self.email,
            "master_token": self.master_token,
            "findmy_adm_token": self.findmy_adm_token,
            "findmy_shared_key": self.findmy_shared_key,
            "findmy_owner_key": self.findmy_owner_key,
        }
        try:
            with open(tmp_path, "w", encoding="utf-8") as f:
                json.dump(payload, f, indent=2)
                f.flush()
                os.fsync(f.fileno())
            os.replace(tmp_path, SESSION_FILE)
        except Exception as err:
            _LOGGER.error("Error saving session: %s", err)

    def record_interaction(self, itype: str, details: str = "") -> None:
        """Record an API interaction for status telemetry."""
        self.requests_count += 1
        self.last_sync_time = time.time()
        self.request_counts_by_type[itype] = self.request_counts_by_type.get(itype, 0) + 1
        self.last_interaction_type = itype
        self.last_interaction_details = details

    def clear(self) -> None:
        """Clear stored credentials and delete session.json."""
        self.email = None
        self.master_token = None
        self.findmy_adm_token = None
        self.findmy_shared_key = None
        self.findmy_owner_key = None
        self.status = "Ready for token input"
        self.last_error = None
        if os.path.exists(SESSION_FILE):
            try:
                os.remove(SESSION_FILE)
            except Exception as err:
                _LOGGER.debug("Could not remove session.json during clear: %s", err)


state = TokenState()
