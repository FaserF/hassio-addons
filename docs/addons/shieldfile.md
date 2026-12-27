---
title: 'ShieldFile'
description: 'Secure, Web-based File Manager (SFTP over HTTPS)'
---

# ShieldFile

> Secure, Web-based File Manager (SFTP over HTTPS)

[Store Page](https://faserf.github.io/hassio-addons/store/shieldfile/) | [YAML Configurator](/hassio-addons/demo/?addon=shieldfile) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_shieldfile) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=shieldfile) | [Source](https://github.com/FaserF/hassio-addons/tree/master/ShieldFile)

## Overview & Runtime Metadata

| Property            | Value                                                                    |
| :------------------ | :----------------------------------------------------------------------- |
| **Slug**            | `shieldfile`                                                             |
| **Directory**       | `ShieldFile`                                                             |
| **Version**         | `2.5.0`                                                                  |
| **Category**        | Networking & Security                                                    |
| **Stage**           | `stable`                                                                 |
| **Architectures**   | `aarch64`, `amd64`                                                       |
| **Ingress**         | Yes (port `8098`)                                                        |
| **Startup / Init**  | `services` / `false`                                                     |
| **Host Network**    | `false`                                                                  |
| **Mounted Folders** | `homeassistant_config:rw`, `ssl:rw`, `share:rw`, `media:rw`, `backup:rw` |

## Exposed Ports

| Container Port | Default Host Port | Description                  |
| :------------- | :---------------- | :--------------------------- |
| `8443/tcp`     | `8443`            | Direct Secure Access (HTTPS) |
| `8098/tcp`     | `8098`            | Service port                 |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=shieldfile).

| Option           | Type                                                       | Default                                            | Description                                                                                                                                    |
| :--------------- | :--------------------------------------------------------- | :------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `certfile`       | `str`                                                      | `fullchain.pem`                                    | The name of your SSL certificate file in /ssl/.                                                                                                |
| `keyfile`        | `str`                                                      | `privkey.pem`                                      | The name of your private key file in /ssl/.                                                                                                    |
| `users`          | `[object]`                                                 | `[{"username":"admin","password":"changeme1234"}]` | List of users to create/update. Warning: Modifying this might reset passwords.                                                                 |
| `base_directory` | `str`                                                      | `/share`                                           | The root directory that ShieldFile will serve (e.g., /share, /media, /config).                                                                 |
| `port`           | `port`                                                     | `8443`                                             | The port ShieldFile will listen on (Default: 8443).                                                                                            |
| `log_level`      | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                                             | Verbosity of logs.                                                                                                                             |
| `github_token`   | `password?`                                                | `(secret)`                                         | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

ShieldFile provides a modern, fast, and secure way to manage files on your Home Assistant host.

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
base_directory: /share
certfile: fullchain.pem
keyfile: privkey.pem
log_level: info
port: 8443
users:
  - username: admin
    password: changeme
```

## 📂 Folder Usage

- `/config`: Home Assistant configuration directory.
- `/ssl`: Used for SSL certificates (`certfile` and `keyfile`).
- `/share`: Shared folder between Home Assistant and other apps.
- `/media`: Media folder for storing media files.
- `/backup`: Home Assistant backup directory.
- `/data`: Used internally by the app for persistent meta-data storage.

## Support

For issues and feature requests, please use the GitHub repository issues.

## Recent Changelog

## 2.5.0 (2026-12-17)

- Manual release via Orchestrator

## 2.4.11 (2026-12-09)

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 2.4.10 (2026-11-21)

### 🐛 Bug Fixes

- enforce patched nginx for CVE-2026-123007 across 10 addons ([`2aa47a45`](https://github.com/FaserF/hassio-addons/commit/2aa47a4566f54f2634f53dd87bfa1f46cf707e7c))

### 📌 Release Note

- Security: enforce patched nginx (>=1.28.3-r8 / >=1.30.7-r0 / >=1.26.3-3+deb13u11) against CVE-2026-123007

## 2.4.9 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 2.4.8 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

## 2.4.7 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 2.4.6 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 2.4.5 (2026-10-05)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))

## 2.4.4 (2026-08-28)

### 🐛 Bug Fixes

- migrate user bundles from s6-rc.d to user-bundles.d to fix deprecation warning ([`73156ded`](https://github.com/FaserF/hassio-addons/commit/73156ded6152ca7cab2e34950ec95461dd4fb4dd))

> Full changelog: [ShieldFile/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/ShieldFile/CHANGELOG.md)
