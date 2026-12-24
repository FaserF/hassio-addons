---
name: fleet
description: Check live status, hardware headroom, running sessions, and quota availability across Antigravity Headless nodes.
---

# /fleet

Inspect all discovered nodes (`127.0.0.1:7681`, `HA_URL`, `CLUSTER_PEERS`):

```bash
python3 /opt/agy-fleet-plugin/scripts/fleet_cli.py status
```

Report a concise table of node name, online state, `agents_running`, `ram_free_mb`, `battery_pct`, `context_usage_pct`, and `quota_available`. Suggest compaction if any idle session exceeds 75% context.
