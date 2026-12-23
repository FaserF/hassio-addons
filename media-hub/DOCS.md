# Smart Home Launcher Hub (Add-on `media-hub`)

This add-on is a thin Home Assistant OS wrapper around the unified Super-App image
`ghcr.io/faserf/smarthome-launcher-hub:latest`, maintained in
[FaserF/smarthome-launcher](https://github.com/FaserF/smarthome-launcher).

Keeping the add-on slug `media-hub` ensures seamless upgrades and preserves all
existing `/data` volumes, backups, and Home Assistant configuration.

## Modules

Toggle modules cleanly in the add-on Configuration tab:

- `enable_media` (default: `true`) — Music, Cinema, Live TV, Cast, Together Rooms, Extensions & Launcher Backups
- `enable_hermes` (default: `true`) — Hermes AI Chat, Agents, Conductor, A2A, Smart Queue, Topology & Telemetry
- `enable_webhooks` (default: `true`) — Inbound automation webhooks
- `enable_calls` (default: `true`) — WebPush VAPID notifications & WebRTC voice calls
- `enable_finance` (default: `false`) — Opt-in finance & portfolio endpoints
- `enable_ocr` (default: `false`) — Opt-in document OCR bridge
- `enable_shop` (default: `false`) — Opt-in shop publishing workflow

## Ports & Ingress

- **Ingress UI:** Enabled (`:8198`, served with relative asset paths `base: "./"`).
- **Health endpoint:** `GET /api/health` (returns gateway status, active feature flags, and upstream health).
- **Opt-In MCP endpoint:** `POST /api/mcp` (`mcp_enabled: false` by default, protected by `mcp_api_token` via `Authorization: Bearer <token>` or `?token=<token>`, optional `mcp_read_only: false`). Exposes media playback/search/library/playlists/AI vibe mix/lyrics/cast, Together Rooms, Jellyfin, Seerr, TV pairing, launcher backups, and extensions.
