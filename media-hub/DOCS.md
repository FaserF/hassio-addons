# Documentation: Revera Media Hub

## Configuration Options

| Option                     | Default                          | Description                                                                                |
| -------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------ |
| `log_level`                | `info`                           | Logging verbosity (`trace` to `fatal`).                                                    |
| `auto_install_integration` | `true`                           | Automatically installs/updates `FaserF/ha-revera` into `/config/custom_components/revera`. |
| `audio_format`             | `flac`                           | Output stream format (`flac`, `mp3`, `pcm`).                                               |
| `novnc_enabled`            | `true`                           | Enables interactive noVNC setup tab behind Ingress.                                        |
| `plugin_repos`             | `[]`                             | List of Revera/Orpheon `index.json` URLs registered on startup.                            |
| `auto_install_plugins`     | `[]`                             | Extension IDs automatically installed from configured `plugin_repos`.                      |
| `auto_update_plugins`      | `false`                          | Automatically updates installed extensions unless new permissions/hosts require approval.  |
| `private_plugins_dir`      | `/config/revera/private_plugins` | Optional local folder for private extensions (never required to boot).                     |
| `local_cli_bridge_enabled` | `false`                          | Gates optional `cliBridge.exec` access for CLI bridge extensions.                          |
| `allowed_cli_commands`     | `[]`                             | Whitelisted CLI executables when `local_cli_bridge_enabled` is `true`.                     |

## First-Time Login Options

1. **Mobile QR Transfer (`orpheon://pass`):** Open the **Mobile QR Pair** tab in Ingress and scan the QR code using the official Revera Android app.
2. **Interactive Browser (noVNC):** Open the **Browser Setup (noVNC)** tab in Ingress and sign into any web player directly inside the container's persistent Chromium profile.
3. **Public Companion Extensions:** Register `https://raw.githubusercontent.com/FaserF/ha-revera/main/revera_extensions/index.json` in `plugin_repos` to access optional companion extensions (`ha-revera-companion`, `group-sessions-sync`, and CLI bridge fallbacks).

## Optional OIDC SSO

HA Ingress remains untouched. For external exposure, set `oidc_enabled: true`, `oidc_force_sso: false`, `oidc_seamless_sso: true`, `oidc_issuer_url`, `oidc_client_id`, `oidc_client_secret`, and `local_admin_password` for local break-glass fallback.

## Android TV & Mobile Client (Deprecation Notice)

> **Deprecated**: The standalone `media-hub/android-tv/` companion APK (`de.fabiseitz.mediahub`) is superseded by **`FaserF/smarthome-launcher`** (`de.fabiseitz.launcher`), which provides the unified 6-tab Google TV + Pixel Phone shell, Dual-Deck Media3 engine, autonomous QuickJS runtime, Android Auto `CarAppService`, and native Hermes suite.

## Offline Outbox & Extension Sync APIs

- `POST /api/v1/sync/outbox` — Idempotent batch replay for queued client mutations (`LIKE`, `UNLIKE`, `PLAYLIST_ADD`, `PLAYLIST_REMOVE`, `HISTORY_SCROBBLE`, `QUEUE_SAVE`, `EQ_PRESET`).
- `GET /api/v1/extensions/bundle-manifest` — Exports enabled extension scripts, action lists, SHA-256 hashes, and area priorities for offline client execution.
