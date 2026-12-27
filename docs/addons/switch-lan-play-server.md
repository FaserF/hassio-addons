---
title: 'Switch LAN Play Server'
description: 'Nintendo Switch Lan Play -Server'
---

# Switch LAN Play Server

> Nintendo Switch Lan Play -Server

[Store Page](https://faserf.github.io/hassio-addons/store/switch-lan-play-server/) | [YAML Configurator](/hassio-addons/demo/?addon=switch-lan-play-server) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_switch-lan-play-server) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=switch-lan-play-server) | [Source](https://github.com/FaserF/hassio-addons/tree/master/switch_lan_play_server)

## Overview & Runtime Metadata

| Property           | Value                    |
| :----------------- | :----------------------- |
| **Slug**           | `switch-lan-play-server` |
| **Directory**      | `switch_lan_play_server` |
| **Version**        | `2.5.0`                  |
| **Category**       | DevOps & Gaming          |
| **Stage**          | `stable`                 |
| **Architectures**  | `amd64`                  |
| **Ingress**        | No                       |
| **Startup / Init** | `system` / `false`       |
| **Host Network**   | `false`                  |

## Exposed Ports

| Container Port | Default Host Port | Description  |
| :------------- | :---------------- | :----------- |
| `11451`        | `11451`           | Service port |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=switch-lan-play-server).

| Option         | Type                                                       | Default    | Description                                                                                                                                    |
| :------------- | :--------------------------------------------------------- | :--------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `username`     | `str?`                                                     | `""`       | Username for the server.                                                                                                                       |
| `password`     | `str?`                                                     | `""`       | Password for the server.                                                                                                                       |
| `log_level`    | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`     | Controls the verbosity of the app logs.                                                                                                        |
| `github_token` | `password?`                                                | `(secret)` | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

Nintendo Switch LAN-Play Server for Homeassistant OS

To play with your CFW Nintendo Switch online, you can use this App + a public or private Server. This App can be used, to stop running the lan play client on a Desktop PC/Laptop.

This is just the Server Software and NOT the Client Software. To use a lan-play client with Homeassistant OS, please have a look at my other App: [switch_lan_play](https://faserf.github.io/hassio-addons/store/switch-lan-play/)

This docker image will self-compile the latest lan-play software and run it based on your architecture. More information can be found here: <https://lan-play.com/>

The first start can take up to 10 minutes because of this! Depending on your hardware.

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

This app currently has no configuration options.

## 📂 Folder Usage

- `/data`: Used internally by the app for persistent meta-data storage.

## Support

For issues and feature requests, please use the GitHub repository issues.

## Recent Changelog

## 2.5.0 (2026-12-17)

- Manual release via Orchestrator

## 2.4.9 (2026-12-09)

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 2.4.8 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 2.4.7 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

## 2.4.6 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 2.4.5 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 2.4.4 (2026-10-05)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))

## 2.4.3 (2026-08-28)

### 🐛 Bug Fixes

- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.3](https://github.com/hassio-addons/addon-base/releases/tag/21.0.3) ([`00265df2`](https://github.com/FaserF/hassio-addons/commit/00265df231b32c916e0470852ef907b2d942b8d4))

### 🚀 Other

- Standardize log_level configuration and handling across all add-ons ([`7ddda206`](https://github.com/FaserF/hassio-addons/commit/7ddda206529ef9453a58d36af03969ed975a8e66))

## 2.4.2 (2026-08-19)

> Full changelog: [switch_lan_play_server/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/switch_lan_play_server/CHANGELOG.md)
