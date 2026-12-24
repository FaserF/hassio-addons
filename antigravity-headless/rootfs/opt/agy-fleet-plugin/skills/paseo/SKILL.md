---
name: paseo
description: Discover and inspect configured Paseo hosts for coding agent supervision.
---

# /paseo

Check health of Paseo hosts discovered via `PASEO_URL` and `PASEO_HOSTS_FILE` (default `/data/paseo_hosts.json`):

```bash
python3 /opt/agy-fleet-plugin/scripts/fleet_cli.py paseo
```

Summarize reachable hosts, HTTP status, and any offline entries without printing raw tokens.
