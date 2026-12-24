---
title: 'Smart Home Launcher Hub'
description: 'Unified Smart Home Launcher Super-App Hub (Web PWA, Telegram Mini App, Media Hub, Cinema, Smart Home, TV Remote, Hermes AI & Webhooks).'
---

# Smart Home Launcher Hub

> Unified Smart Home Launcher Super-App Hub (Web PWA, Telegram Mini App, Media Hub, Cinema, Smart Home, TV Remote, Hermes AI & Webhooks).

[Open in Interactive App Store](/hassio-addons/demo/?addon=media-hub) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_media-hub) | [Source on GitHub](https://github.com/FaserF/hassio-addons/tree/master/media-hub)

## Overview & Runtime Metadata

| Property            | Value                                             |
| :------------------ | :------------------------------------------------ |
| **Slug**            | `media-hub`                                       |
| **Directory**       | `media-hub`                                       |
| **Version**         | `2.0.0`                                           |
| **Category**        | Media & Dashboards                                |
| **Stage**           | `stable`                                          |
| **Architectures**   | `aarch64`, `amd64`                                |
| **Ingress**         | Yes (port `8198`)                                 |
| **Startup / Init**  | `services` / `false`                              |
| **Host Network**    | `true`                                            |
| **Mounted Folders** | `homeassistant_config:rw`, `media:rw`, `share:rw` |

## Exposed Ports

| Container Port | Default Host Port | Description                                  |
| :------------- | :---------------- | :------------------------------------------- |
| `8198/tcp`     | `8198`            | Media Hub REST, WebSocket & Audio Stream API |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=media-hub).

| Option                            | Type                                                       | Default                          | Description                                                                                            |
| :-------------------------------- | :--------------------------------------------------------- | :------------------------------- | :----------------------------------------------------------------------------------------------------- |
| `enable_media`                    | `bool?`                                                    | `true`                           | Enable Music, Cinema, Live TV, Cast, Together Rooms, Extensions & Launcher Backups.                    |
| `enable_hermes`                   | `bool?`                                                    | `true`                           | Enable Hermes Chat, Agents, Conductor, A2A, Smart Queue, Topology & Telemetry.                         |
| `enable_webhooks`                 | `bool?`                                                    | `true`                           | Enable inbound automation webhooks (WhatsApp, OpenWrt, Calendar, Paperless, etc.).                     |
| `enable_calls`                    | `bool?`                                                    | `true`                           | Enable WebPush VAPID notifications and WebRTC voice call signaling.                                    |
| `enable_finance`                  | `bool?`                                                    | `false`                          | Opt-in personal finance, trading webhooks, and tax classification endpoints.                           |
| `enable_ocr`                      | `bool?`                                                    | `false`                          | Opt-in document OCR bridge endpoints.                                                                  |
| `enable_shop`                     | `bool?`                                                    | `false`                          | Opt-in shop publishing workflow endpoints.                                                             |
| `telegram_bot_token`              | `password?`                                                | `(secret)`                       | Optional Telegram bot token for Mini App HMAC authentication and notifications.                        |
| `telegram_allowed_user_id`        | `str?`                                                     | `""`                             | Comma-separated Telegram user IDs permitted to access the Hub.                                         |
| `log_level`                       | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                           | Logging verbosity for Media Hub and QuickJS workers.                                                   |
| `auto_install_integration`        | `bool`                                                     | `true`                           | Automatically install and update the FaserF/ha-smarthome-launcher custom component.                    |
| `github_token`                    | `str?`                                                     | `""`                             | Optional GitHub personal access token for higher API rate limits when checking extension repositories. |
| `audio_format`                    | `list(flac\|mp3\|pcm)`                                     | `flac`                           | Format exposed by the PulseAudio ffmpeg capture stream (flac, mp3, or pcm).                            |
| `audio_bitrate`                   | `str`                                                      | `320k`                           | Target bitrate for lossy stream formats (e.g. 320k).                                                   |
| `novnc_enabled`                   | `bool`                                                     | `true`                           | Expose an interactive noVNC browser tab behind Home Assistant Ingress for logins.                      |
| `plugin_repos`                    | `[url]`                                                    | `[]`                             | List of Revera/Orpheon index.json repository URLs to register automatically.                           |
| `auto_install_plugins`            | `[str]`                                                    | `[]`                             | Optional extension IDs to install automatically from configured repositories on first boot.            |
| `auto_update_plugins`             | `bool`                                                     | `false`                          | Automatically apply safe extension updates (permission escalations still pause for approval).          |
| `private_plugins_dir`             | `str?`                                                     | `/config/revera/private_plugins` | Host-mapped folder checked for local private extensions (e.g. /config/revera/private_plugins).         |
| `local_cli_bridge_enabled`        | `bool`                                                     | `false`                          | Allow explicitly whitelisted local CLI binaries for optional bridge extensions (disabled by default).  |
| `allowed_cli_commands`            | `[str]`                                                    | `[]`                             | Whitelist of local CLI executables permitted when Local CLI Bridge is enabled.                         |
| `public_url`                      | `str?`                                                     | `""`                             | Public HTTPS base URL for group sessions, remote cast streams, and OIDC callbacks.                     |
| `session_inactivity_cleanup_days` | `int(1,365)`                                               | `7`                              | Automatically archive or delete inactive group session playlists after this many days.                 |
| `default_deduplication_enabled`   | `bool`                                                     | `true`                           | Enable cross-platform ISRC/title deduplication by default for new group sessions.                      |
| `database_url`                    | `str?`                                                     | `""`                             | Optional MariaDB/MySQL DSN (leave empty to auto-detect HA MariaDB or fall back to SQLite).             |
| `cache_max_mb`                    | `int(64,102400)`                                           | `512`                            | Maximum server-side metadata and pre-cache buffer size in megabytes.                                   |
| `cache_ttl_days`                  | `int(1,3650)`                                              | `30`                             | Retention time in days for cached provider resolutions.                                                |
| `allowed_spotify_accounts`        | `[str]`                                                    | `[]`                             | Optional list of approved Spotify account URLs or user IDs permitted to sign in.                       |
| `allowed_youtube_accounts`        | `[str]`                                                    | `[]`                             | Optional list of approved YouTube Music handles or channel URLs permitted to sign in.                  |
| `allow_guest_mode`                | `bool`                                                     | `true`                           | Allow read-only guest access without authentication.                                                   |
| `oidc_enabled`                    | `bool?`                                                    | `false`                          | Enable OpenID Connect single sign-on for the standalone PWA and Android app.                           |
| `oidc_force_sso`                  | `bool?`                                                    | `false`                          | Require OIDC authentication and hide local password login on the standalone PWA.                       |
| `oidc_seamless_sso`               | `bool?`                                                    | `true`                           | Automatically redirect unauthenticated users to the OIDC provider when Force OIDC SSO is enabled.      |
| `oidc_provider_name`              | `str?`                                                     | `SSO via OIDC`                   | Display label shown on the OIDC sign-in button.                                                        |
| `oidc_issuer_url`                 | `str?`                                                     | `""`                             | OpenID Connect discovery issuer URL.                                                                   |
| `oidc_client_id`                  | `str?`                                                     | `""`                             | Client identifier registered with the OIDC provider.                                                   |
| `oidc_client_secret`              | `password?`                                                | `(secret)`                       | Client secret registered with the OIDC provider.                                                       |
| `oidc_redirect_uri`               | `str?`                                                     | `""`                             | Explicit OIDC callback URL (defaults to public_url + /api/v1/auth/oidc/callback).                      |
| `oidc_scopes`                     | `str?`                                                     | `openid profile email groups`    | OAuth/OIDC scopes requested during login.                                                              |
| `oidc_allowed_emails`             | `[str]`                                                    | `[]`                             | Comma-separated list of email addresses allowed via OIDC.                                              |
| `oidc_allowed_groups`             | `[str]`                                                    | `[]`                             | Comma-separated list of groups allowed via OIDC.                                                       |
| `local_admin_password`            | `password?`                                                | `(secret)`                       | Optional fallback password for standalone PWA owner sign-in.                                           |
| `mqtt_discovery_enabled`          | `bool?`                                                    | `true`                           | Enable Home Assistant MQTT auto-discovery.                                                             |
| `mqtt_topic_prefix`               | `str?`                                                     | `faserf`                         | Topic prefix used for MQTT discovery and state messages.                                               |
| `jellyfin_url`                    | `str?`                                                     | `""`                             | Base URL of your Jellyfin server.                                                                      |
| `jellyfin_api_key`                | `password?`                                                | `(secret)`                       | API key used to authenticate with Jellyfin.                                                            |
| `jellyfin_iptv_enabled`           | `bool?`                                                    | `true`                           | Enable IPTV integration with Jellyfin.                                                                 |
| `seerr_url`                       | `str?`                                                     | `""`                             | Base URL of your Overseerr/Jellyseerr instance.                                                        |
| `seerr_api_key`                   | `password?`                                                | `(secret)`                       | API key used to authenticate with Overseerr/Jellyseerr.                                                |
| `launcher_backup_max_count`       | `int(1,100)?`                                              | `10`                             | Maximum number of launcher configuration backups to retain.                                            |
| `mcp_enabled`                     | `bool?`                                                    | `false`                          | Opt-in Streamable HTTP MCP server exposed at /api/mcp (disabled by default).                           |
| `mcp_api_token`                   | `password?`                                                | `(secret)`                       | Dedicated Bearer/?token= secret protecting /api/mcp (auto-generated if empty when enabled).            |
| `mcp_read_only`                   | `bool?`                                                    | `false`                          | When enabled, hides and rejects all mutating MCP tools.                                                |

## Documentation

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

## Recent Changelog

## 2.0.0 (2026-12-23)

### ✨ New Features

- **media-hub:** Rebuild as thin Smart Home Launcher Hub wrapper v2.0.0 ([9932ca2f9](https://github.com/FaserF/hassio-addons/commit/9932ca2f9))
- **media-hub:** Integrate OmniRoute AI music recommendations and playlist API ([fc250cc5a](https://github.com/FaserF/hassio-addons/commit/fc250cc5a))
- **media-hub:** Add audio-prefs, tv/pair, and handoff routes with launcher hardening ([65e02026f](https://github.com/FaserF/hassio-addons/commit/65e02026f))
- **media-hub:** Add offline sync outbox, extension bundle manifest, and android-tv deprecation ([#1623](https://github.com/FaserF/hassio-addons/issues/1623)) ([5ce6bead6](https://github.com/FaserF/hassio-addons/commit/5ce6bead6))

### 🐛 Bug Fixes

- **media-hub:** Format AI music files, add pytest sys.path, and drop sk- prefix in tests ([dd446d659](https://github.com/FaserF/hassio-addons/commit/dd446d659))
- **update:** Sync bash version normalizer fix from repo-template ([9218cea18](https://github.com/FaserF/hassio-addons/commit/9218cea18))
- **media-hub:** Handle paho-mqtt v2 ReasonCode in _on_connect ([#1631](https://github.com/FaserF/hassio-addons/issues/1631)) ([4d468e6c4](https://github.com/FaserF/hassio-addons/commit/4d468e6c4))
- **media-hub:** Copy web/package*.json in Dockerfile ([fe9d9c052](https://github.com/FaserF/hassio-addons/commit/fe9d9c052))
- **media-hub:** Add missing allow_guest_mode German translation ([e31e373b7](https://github.com/FaserF/hassio-addons/commit/e31e373b7))
- **media-hub:** Add missing allow_guest_mode English translation ([3749c5121](https://github.com/FaserF/hassio-addons/commit/3749c5121))
- **update:** Source-safe integration installer honouring HA_CONFIG_ROOT ([7f977c526](https://github.com/FaserF/hassio-addons/commit/7f977c526))

### 🎨 UI / Translations

- **ui:** Migrate media-hub/web and whatsapp/web off vendored .shared to @faserf/* packages ([76e9e86ef](https://github.com/FaserF/hassio-addons/commit/76e9e86ef))

### ♻️ Code Improvements

- **update:** Unify companion integration installer and release cache ([9e70ce66b](https://github.com/FaserF/hassio-addons/commit/9e70ce66b))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([0c2be7bf1](https://github.com/FaserF/hassio-addons/commit/0c2be7bf1))

## 1.5.0 (2026-12-23)

- Manual release via Orchestrator

## 1.4.0 (2026-12-22)

### ✨ New Features

- **media-hub:** Add MQTT mutual discovery, Jellyfin/IPTV/Seerr broker, and launcher backups ([c01abeada](https://github.com/FaserF/hassio-addons/commit/c01abeada))

### 🐛 Bug Fixes

- **media-hub:** Transcode HLS streams via ffmpeg, unify mobile player/dock stack, persist SSO-bound providers ([34113f523](https://github.com/FaserF/hassio-addons/commit/34113f523))

### 🔧 Maintenance

- **deps:** Update dependency androidx.appcompat:appcompat to v1.8.0 ([#1593](https://github.com/FaserF/hassio-addons/issues/1593)) ([0918e987f](https://github.com/FaserF/hassio-addons/commit/0918e987f))
- **deps:** Update dependency androidx.media:media to v1.8.0 ([#1594](https://github.com/FaserF/hassio-addons/issues/1594)) ([4d40ebd89](https://github.com/FaserF/hassio-addons/commit/4d40ebd89))

### 📦 Other Changes

- Bump parse5 ([#1616](https://github.com/FaserF/hassio-addons/issues/1616)) ([7a8c9d374](https://github.com/FaserF/hassio-addons/commit/7a8c9d374))

## 1.3.2 (2026-12-22)

### 🐛 Bug Fixes

- **media-hub:** Transcode HLS streams via ffmpeg, unify mobile player/dock stack, persist SSO-bound providers ([34113f523](https://github.com/FaserF/hassio-addons/commit/34113f523))

> Full changelog: [media-hub/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/media-hub/CHANGELOG.md)
