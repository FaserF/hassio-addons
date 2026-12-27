---
title: 'BentoPDF'
description: 'Self-hosted, privacy-first PDF toolkit'
---

# BentoPDF

> Self-hosted, privacy-first PDF toolkit

[Store Page](https://faserf.github.io/hassio-addons/store/bentopdf/) | [YAML Configurator](/hassio-addons/demo/?addon=bentopdf) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_bentopdf) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=bentopdf) | [Source](https://github.com/FaserF/hassio-addons/tree/master/bentopdf)

## Overview & Runtime Metadata

| Property            | Value                |
| :------------------ | :------------------- |
| **Slug**            | `bentopdf`           |
| **Directory**       | `bentopdf`           |
| **Version**         | `1.4.1`              |
| **Category**        | Media & Dashboards   |
| **Stage**           | `stable`             |
| **Architectures**   | `aarch64`, `amd64`   |
| **Ingress**         | Yes (port `8035`)    |
| **Startup / Init**  | `services` / `false` |
| **Host Network**    | `false`              |
| **Mounted Folders** | `ssl:rw`             |

## Exposed Ports

| Container Port | Default Host Port | Description                |
| :------------- | :---------------- | :------------------------- |
| `8035/tcp`     | `8035`            | Web Interface (HTTP/HTTPS) |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=bentopdf).

| Option         | Type                                                       | Default         | Description                                                                                                                                    |
| :------------- | :--------------------------------------------------------- | :-------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `ssl`          | `bool`                                                     | `false`         | Enables encrypted HTTPS connections.                                                                                                           |
| `certfile`     | `str?`                                                     | `fullchain.pem` | The name of the certificate file for SSL/TLS.                                                                                                  |
| `keyfile`      | `str?`                                                     | `privkey.pem`   | The name of the private key file for SSL/TLS.                                                                                                  |
| `log_level`    | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`          | Controls the verbosity of the app logs.                                                                                                        |
| `github_token` | `password?`                                                | `(secret)`      | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

BentoPDF for Home Assistant OS

A privacy-first, client-side PDF toolkit that processes files locally in your browser.

**⚠️ Important:** This is the Beta version of the BentoPDF app.

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
ssl: false
certfile: fullchain.pem
keyfile: privkey.pem
```

## 📂 Folder Usage

- `/ssl`: Used for SSL certificates (`certfile` and `keyfile`). Required if `ssl: true` is enabled.

## Networking

- **Port 8035**: The Web Interface is exposed on this port.
- **Ingress**: Supported and recommended for secure access via Home Assistant.

## Support

For issues and feature requests, please use the GitHub repository issues.

## Recent Changelog

## 1.4.1 (2026-12-20)

### 🐛 Bug Fixes

- **bentopdf:** Rewrite root-relative paths for HA Ingress (v1.4.1) ([81f0faafb](https://github.com/FaserF/hassio-addons/commit/81f0faafb))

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

> Full changelog: [bentopdf/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/bentopdf/CHANGELOG.md)
