# Smart Home Launcher Hub

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/media-hub/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_media-hub)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-2.0.6-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-media-hub)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Unified Smart Home Launcher Super-App Hub (Web PWA, Telegram Mini App, Media Hub, Cinema, Smart Home, TV Remote, Hermes AI & Webhooks).

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/media-hub/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/media-hub/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

Modular, SemVer-versioned (`major.minor.patch`) Home Assistant Add-on providing a server-side synchronous **QuickJS** extension runtime, Chromium CDP host (`:9222`), **noVNC** setup UI, **PulseAudio + ffmpeg** streaming pipeline, **Chromecast & AirPlay/Web Sender** hybrid casting, **Cross-Platform Group Sessions**, and a 1:1 **Revera Glass-UI PWA**.

## Example Compatible Community Extensions

> **Note:** These community extensions are external third-party projects and are **not bundled** with this add-on. You can add their repository `index.json` URLs or `.zip` releases via the in-app **Store** or `config.yaml` (`plugin_repos`).

- **[`prakha194/Melzo-Extension`](https://github.com/prakha194/Melzo-Extension)** — Community audio-source & metadata extension.
- **[`TScadden/scadify-soundcloud`](https://github.com/TScadden/scadify-soundcloud)** — Recommended SoundCloud search, playback, and download-source extension.
- **[`solidsnakeater/solid-source-myspoti`](https://gitlab.com/solidsnakeater/solid-source-myspoti)** — Multi-source audio & download resolver.
- **[`solidsnakeater/lossless-flac-myspoti`](https://gitlab.com/solidsnakeater/lossless-flac-myspoti)** — Lossless FLAC `audio-source` & `download-source` resolver.
- **[`solidsnakeater/youtubemusic-myspoti`](https://gitlab.com/solidsnakeater/youtubemusic-myspoti)** — YouTube Music search & playback extension.
- **[`VanshBhardwaj24/orpheon-fresh-home`](https://github.com/VanshBhardwaj24/orpheon-fresh-home)** — Dynamic Home recommendations & Glass-UI shelf extension.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
allow_guest_mode: true
allowed_cli_commands: []
allowed_spotify_accounts: []
allowed_youtube_accounts: []
audio_bitrate: 320k
audio_format: flac
auto_install_integration: true
auto_install_plugins: []
auto_update_plugins: false
cache_max_mb: 512
cache_ttl_days: 30
database_url: ''
default_deduplication_enabled: true
enable_calls: true
enable_finance: false
enable_hermes: true
enable_media: true
enable_ocr: false
enable_shop: false
enable_webhooks: true
github_token: ''
jellyfin_api_key: ''
jellyfin_iptv_enabled: true
jellyfin_url: ''
launcher_backup_max_count: 10
local_admin_password: ''
local_cli_bridge_enabled: false
log_level: info
mcp_api_token: ''
mcp_enabled: false
mcp_read_only: false
mqtt_discovery_enabled: true
mqtt_topic_prefix: faserf
novnc_enabled: true
oidc_allowed_emails: []
oidc_allowed_groups: []
oidc_client_id: ''
oidc_client_secret: ''
oidc_enabled: false
oidc_force_sso: false
oidc_issuer_url: ''
oidc_provider_name: SSO via OIDC
oidc_redirect_uri: ''
oidc_scopes: openid profile email groups
oidc_seamless_sso: true
plugin_repos: []
private_plugins_dir: /config/mediahub/private_plugins
public_url: ''
seerr_api_key: ''
seerr_url: ''
session_inactivity_cleanup_days: 7
telegram_allowed_user_id: ''
telegram_bot_token: ''
upstream_hub_url: ''
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
