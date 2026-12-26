"""Background daemon loop extracted from cluster_sync.py."""

from __future__ import annotations

import json
import logging
import os
import time
import urllib.error
import urllib.request
from typing import Any


def run_daemon(interval_sec: int = 60) -> None:
    """Run periodic peer/HA heartbeat sync without crashing when unconfigured."""
    import cluster_sync as cs

    logging.basicConfig(level=logging.INFO, format="[%(name)s] %(levelname)s %(message)s")
    ha_url = os.environ.get("AGY_HA_URL", "").strip().rstrip("/")
    token = (os.environ.get("AGY_CLUSTER_TOKEN") or os.environ.get("AGY_HA_TOKEN") or cs.CLUSTER_API_KEY).strip()
    interval = max(15, int(os.environ.get("AGY_SYNC_INTERVAL_SEC", str(interval_sec))))
    cs.LOG.info(
        "Cluster sync daemon started (node_id=%s, interval=%ds, ha_configured=%s)",
        cs.NODE_ID,
        interval,
        bool(ha_url and token),
    )
    while True:
        try:
            state: dict[str, Any] = {"node_id": cs.NODE_ID, "state": "online", "ts": int(time.time())}
            if cs._load_peers():
                cs.sync_with_peers(state)
            if ha_url and token:
                req = urllib.request.Request(
                    f"{ha_url}/api/agy_headless/node/state",
                    data=json.dumps(state).encode("utf-8"),
                    headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=8) as resp:
                    resp.read()
        except (urllib.error.URLError, TimeoutError, OSError, ValueError) as exc:
            cs.LOG.debug("Cluster sync cycle skipped: %s", exc)
        time.sleep(interval)
