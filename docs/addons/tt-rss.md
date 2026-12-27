---
title: 'Tiny Tiny RSS'
description: 'A web-based news feed (RSS/Atom) reader and aggregator'
---

# Tiny Tiny RSS

> A web-based news feed (RSS/Atom) reader and aggregator

[Store Page](https://faserf.github.io/hassio-addons/store/tt-rss/) | [YAML Configurator](/hassio-addons/demo/?addon=tt-rss) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_tt-rss) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=tt-rss) | [Source](https://github.com/FaserF/hassio-addons/tree/master/tt-rss)

## Overview & Runtime Metadata

| Property            | Value                |
| :------------------ | :------------------- |
| **Slug**            | `tt-rss`             |
| **Directory**       | `tt-rss`             |
| **Version**         | `1.4.0`              |
| **Category**        | Media & Dashboards   |
| **Stage**           | `stable`             |
| **Architectures**   | `aarch64`, `amd64`   |
| **Ingress**         | Yes (port `8280`)    |
| **Startup / Init**  | `services` / `false` |
| **Host Network**    | `false`              |
| **Mounted Folders** | `ssl:rw`             |

## Exposed Ports

| Container Port | Default Host Port | Description  |
| :------------- | :---------------- | :----------- |
| `8280/tcp`     | `8280`            | Service port |
| `8281/tcp`     | `8281`            | Service port |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=tt-rss).

| Option                   | Type                                                       | Default         | Description                                                                                                                                    |
| :----------------------- | :--------------------------------------------------------- | :-------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `self_url`               | `str?`                                                     | `""`            | The URL where this instance is accessible (e.g. <http://ha.local:8280>).                                                                         |
| `ssl`                    | `bool`                                                     | `false`         | Enables/Disables SSL (HTTPS) on the web interface.                                                                                             |
| `certfile`               | `str`                                                      | `fullchain.pem` | The name of the SSL certificate file.                                                                                                          |
| `keyfile`                | `str`                                                      | `privkey.pem`   | The name of the SSL key file.                                                                                                                  |
| `log_level`              | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`          | Controls the level of log verbosity.                                                                                                           |
| `reset_database`         | `bool?`                                                    | `false`         | Enable this option to reset the database. WARNING - Deletes all data!                                                                          |
| `reset_database_confirm` | `bool?`                                                    | `false`         | Confirm the database reset. Both options must be enabled.                                                                                      |
| `github_token`           | `password?`                                                | `(secret)`      | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## About & Usage

> A web-based news feed (RSS/Atom) reader and aggregator

📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/tt-rss/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

A web-based news feed (RSS/Atom) reader and aggregator

## Installation

1. Search for "Tiny Tiny RSS" in the Home Assistant App Store.
2. Install the app.
3. Configure the database connection settings (see Configuration below).
4. Start the app.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
certfile: fullchain.pem
github_token: ''
keyfile: privkey.pem
log_level: info
self_url: ''
ssl: false
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.

## Recent Changelog

## 1.4.0 (2026-12-17)

- Manual release via Orchestrator

## 1.3.10 (2026-12-09)

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 1.3.9 (2026-11-21)

### 🐛 Bug Fixes

- enforce patched nginx for CVE-2026-123007 across 10 addons ([`2aa47a45`](https://github.com/FaserF/hassio-addons/commit/2aa47a4566f54f2634f53dd87bfa1f46cf707e7c))

### 📌 Release Note

- Security: enforce patched nginx (>=1.28.3-r8 / >=1.30.7-r0 / >=1.26.3-3+deb13u11) against CVE-2026-123007

## 1.3.8 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 1.3.7 (2026-11-02)

### 🐛 Bug Fixes

- upgrade PHP references to php85 and enhance supervisor ingress test fallback ([`8cb29149`](https://github.com/FaserF/hassio-addons/commit/8cb29149141b7b641aa276a3ba2c06704ed51916))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

## 1.3.6 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 1.3.5 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 1.3.4 (2026-10-05)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))

## 1.3.3 (2026-08-28)

> Full changelog: [tt-rss/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/tt-rss/CHANGELOG.md)
