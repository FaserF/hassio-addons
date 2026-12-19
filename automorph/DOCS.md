# AutoMorph Documentation

## Configuration

All runtime and resource settings are configurable directly from the Home Assistant Add-on Configuration tab:

| Option               | Default         | Description                                                                          |
| -------------------- | --------------- | ------------------------------------------------------------------------------------ |
| `architecture`       | `arm64-v8a`     | Target Android ABI architecture (`arm64-v8a`, `armeabi-v7a`, `x86_64`, `universal`). |
| `striplibs`          | `true`          | Remove unused native libraries to shrink patched APKs.                               |
| `low_spec_mode`      | `true`          | Reduce memory/CPU footprint during patching runs.                                    |
| `java_max_heap_mb`   | `1024`          | Maximum JVM heap passed via `_JAVA_OPTIONS=-Xmx<mb>m`.                               |
| `schedule_time`      | `03:00`         | Daily automated run time (`HH:MM`, 24h format).                                      |
| `run_on_startup`     | `false`         | Trigger a build automatically on add-on startup.                                     |
| `timezone`           | `Europe/Berlin` | Scheduler timezone (IANA name).                                                      |
| `public_base_url`    | `""`            | External base URL for generated Obtainium and F-Droid links.                         |
| `preferred_endpoint` | `custom`        | Endpoint mode (`custom`, `local`, `tailscale`, `cloudflare`, `pangolin`).            |
| `github_token`       | `""`            | Optional GitHub token for patch repo API requests.                                   |
| `email_enabled`      | `false`         | Disabled by default; use `ha-revera` + HA Telegram automations.                      |

## Persistence

User data is persisted in `/data`:

- `/data/apps` — downloaded base APKs and patched outputs
- `/data/morphe-data` — Morphe Desktop patch bundles and cache
- `/data/automorph-data` — `config.yaml`, `app_sources.yaml`, logs, reports, and state

## Reverse Proxy Recommendations

When placing AutoMorph behind a reverse proxy for external access:

- Protect the Web UI (`/`) with SSO / Forward-Auth.
- Exempt `/repo/*`, `/api/obtainium/*`, and `/api/files/*` so Obtainium and F-Droid clients can sync without interactive login.
- Disable proxy buffering on `/api/run/stream` for real-time SSE log streaming.
- Allow large uploads (`client_max_body_size 512M`) for manual APK uploads.
