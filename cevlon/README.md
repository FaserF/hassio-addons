# Cevlon

> [!CAUTION]
> **EDGE/DEVELOPMENT BUILD**
>
> You are viewing the `edge` branch. This version is built locally from source
> and may contain bugs or incomplete features. For stable releases, switch to
> the `master` branch or use the stable repository URL.



<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/cevlon/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=edfe50eb_cevlon)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-0.1.8-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-cevlon)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Unified Cevlon Hub (Web PWA, Telegram Mini App, Media Hub, Ingress :8198) and optional Wayland HDMI TV OS launcher (Companion :8765).

📖 [Documentation](https://faserf.github.io/hassio-addons/store/cevlon/) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/cevlon/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

> [!CAUTION]
> **Experimental / Beta Status**
>
> This App is still in development and/or primarily developed for personal use.
> It is not extensively tested yet, but is expected to work fundamentally.

---

## 📖 About

This add-on supersedes the legacy `media-hub` add-on by unifying:

- **Cevlon Hub** (`enable_hub: true`): Web PWA, Telegram Mini App, Media Hub, Ingress on `:8198`, and REST/WebSocket APIs powered by `ghcr.io/faserf/cevlon-hub:0.9.0`.
- **Cevlon TV OS** (`enable_tv_os: true`): Minimal Wayland HDMI kiosk launcher using `cevlon-launcher.deb` with Intel VA-API, PipeWire audio, HDMI-CEC, and Companion remote on `:8765`.

Both services are supervised cleanly from `/run.sh` with `SIGTERM`/`SIGINT` forwarding. If the TV OS exits while `enable_hub` is enabled, the Hub stays online.

## Installation

Add this repository and install **Cevlon** (`605cee21_cevlon`) from the Home Assistant add-on store.
When migrating from `media-hub`, copy your existing options into `cevlon` and keep `enable_hub: true`.

## Key Options

- `enable_hub` (`bool`, default `true`): Run the Cevlon Hub server on port `8198` with Ingress.
- `enable_tv_os` (`bool`, default `true`): Launch the Wayland HDMI TV OS (`cevlon-launcher`) with Companion on port `8765`.
- `preset` (`minimal_standalone|default|faserf_default`): Launcher profile.
- `enable_media`, `enable_hermes`, `enable_webhooks`, `enable_calls`, `enable_finance`, `enable_ocr`, `enable_shop`: Hub feature toggles.
- `telegram_bot_token`, `telegram_allowed_user_id`, `upstream_hub_url`, `oidc_*`, `jellyfin_*`, `seerr_*`, `mcp_*`: Full `media-hub` compatibility options.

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
cast_only_mode: false
companion_port: 8765
database_url: ''
default_deduplication_enabled: true
enable_airplay: false
enable_calls: true
enable_cec: true
enable_dlna_dmr: true
enable_finance: false
enable_hermes: true
enable_hub: true
enable_media: true
enable_morphe: false
enable_nexscore: false
enable_ocr: false
enable_oobe: false
enable_shop: false
enable_spotify_connect: true
enable_switchcraft: false
enable_tv_os: true
enable_webhooks: true
enable_youtube_lounge: true
github_token: ''
hdmi_only: true
hub_token: ''
hub_url: ''
idle_sleep_minutes: 5
jellyfin_api_key: ''
jellyfin_iptv_enabled: true
jellyfin_url: ''
language: auto
launcher_backup_max_count: 10
local_admin_password: ''
local_cli_bridge_enabled: false
log_level: info
max_heap_mb: 256
mcp_api_token: ''
mcp_enabled: false
mcp_read_only: false
mqtt_discovery_enabled: true
mqtt_topic_prefix: faserf
novnc_enabled: false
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
preset: default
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
