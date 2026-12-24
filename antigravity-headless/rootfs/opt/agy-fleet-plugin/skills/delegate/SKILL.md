---
name: delegate
description: Route and dispatch coding or Home Assistant tasks to the best available Antigravity Headless node.
---

# /delegate

1. Choose the best node using domain affinity, RAM guard, and battery limits:

```bash
python3 /opt/agy-fleet-plugin/scripts/fleet_cli.py route "<task summary>"
```

2. If the selected task targets a personal GPU/workstation, stop and request explicit user approval first.
3. Dispatch approved work (never target a running session unless `--allow-busy-fork` is explicitly requested):

```bash
python3 /opt/agy-fleet-plugin/scripts/fleet_cli.py dispatch \
  --url "<selected_url>" \
  --prompt "<concise prompt>" \
  --auto-compact-pct 75
```
