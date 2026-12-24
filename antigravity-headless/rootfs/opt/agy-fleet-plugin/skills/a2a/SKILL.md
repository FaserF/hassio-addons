---
name: a2a
description: Query public A2A AgentCards and invoke JSON-RPC 2.0 methods on Antigravity Headless nodes.
---

# /a2a

Fetch a node's AgentCard (`/.well-known/agent.json`):

```bash
python3 /opt/agy-fleet-plugin/scripts/fleet_cli.py a2a --url "http://127.0.0.1:7681" --action card
```

Send a JSON-RPC 2.0 call to `/a2a` (methods: `agent/authenticatedExtendedCard`, `agents/status`, `agents/discover`, `a2a_list`, `sessions/list`, `message/send`, `tasks/send`, `tasks/get`, `tasks/cancel`):

```bash
python3 /opt/agy-fleet-plugin/scripts/fleet_cli.py a2a \
  --url "http://127.0.0.1:7681" \
  --action rpc \
  --method agents/status \
  --params '{}'
```
