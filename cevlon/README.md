# Cevlon

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/cevlon/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_cevlon)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-0.1.0-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-cevlon)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Unified Cevlon Hub (Web PWA, Telegram Mini App, Media Hub, Ingress `:8198`) and optional Wayland HDMI TV OS launcher (Companion `:8765`).

[Documentation](https://faserf.github.io/hassio-addons/store/cevlon/) | [Changelog](https://github.com/FaserF/hassio-addons/blob/master/cevlon/CHANGELOG.md) | [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## About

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

## Credits & License

MIT License. Maintained by **FaserF**.
