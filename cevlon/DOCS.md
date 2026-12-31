# Cevlon Add-on

Unified **Cevlon Hub** (Web PWA, Telegram Mini App, Media Hub, Ingress `:8198`) and optional **Wayland HDMI TV OS** launcher (Companion API `:8765`) for Home Assistant OS (`amd64`).

## Requirements

- Home Assistant OS / Supervised on **x86_64** with Intel/AMD graphics (`/dev/dri/card0`) for HDMI output.
- **Protection Mode OFF** is required for direct DRM/KMS HDMI output (`video: true`, `full_access: true`).
- Optional: USB Bluetooth adapter for wireless keyboards/controllers (otherwise control via **Cevlon Phone Remote `:8765`** or **Home Assistant MQTT/WebSocket**).

## Hub & Ingress (`:8198`)

- Enabled by default via `enable_hub: true`.
- Exposed through Home Assistant Ingress (`ingress_port: 8198`) and directly on LAN port `8198/tcp` for the Web PWA, REST/WebSocket API, and audio streams.
- Set `upstream_hub_url` (`HUB_UPSTREAM_URL`) to run in thin-proxy mode pointing to a central Cevlon Hub.
- Set `enable_tv_os: false` to run **Hub-only** without starting the Wayland compositor or launcher.

## Headless Mode

- When `hdmi_only: false` and no DRM device (`/dev/dri/card*`) is accessible, the Linux client starts with `WLR_BACKENDS=headless` so the Companion API (`:8765`) remains usable without HDMI hardware.
- When `hdmi_only: true` and no DRM device is accessible, the add-on falls back to **Hub-only** mode if `enable_hub: true`.

## HDMI & OOM Status

- Runtime HDMI/TV OS state is written atomically to `/data/cevlon/hdmi-status.json` (`state`, `last_exit_code`, `oom_detected`, `drm_card`, `hdmi_connectors`, `mem_avail_mb`, `swap_free_mb`, `restart_count`, `last_error`, `updated_at`).
- Unexpected TV OS exits trigger OOM checks (exit `137`, cgroup `oom_kill` delta, `dmesg`) and backoff restarts (`5s`, `15s`, `30s`, `60s`, `120s`, max `5` attempts; counter resets after `120s` uptime).
- Restarts are deferred while `MemAvailable < 256 MiB`. After max restarts, if `enable_hub: true`, the add-on enters `degraded_hub_only` mode. Default JVM heap is `max_heap_mb: 256`.

## Feature Flags

Core modules (`enable_media`, `enable_hermes`, `enable_webhooks`, `enable_calls`) default to `true`. Optional modules default to `false`:

- `enable_finance` (`HUB_ENABLE_FINANCE`): Finance module.
- `enable_ocr` (`HUB_ENABLE_OCR`): OCR module.
- `enable_shop` (`HUB_ENABLE_SHOP`): Shop module.
- `enable_switchcraft` (`SWITCHCRAFT_ENABLED`): SwitchCraft module.
- `enable_morphe` (`MORPHE_ENABLED`): Morphe module.
- `enable_nexscore` (`NEXSCORE_ENABLED`): NexScore module.

## Auto-Provisioning

On start, the add-on writes `/etc/cevlon/bootstrap.json` (`0600`) linking to Home Assistant (`http://supervisor/core` with `SUPERVISOR_TOKEN`) plus your configured `hub_url`, `preset`, and `language`.
