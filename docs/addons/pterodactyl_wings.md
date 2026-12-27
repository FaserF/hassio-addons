---
title: 'pterodactyl Wings Gameserver'
description: 'Open Source Gameserver'
---

# pterodactyl Wings Gameserver

> Open Source Gameserver

[Store Page](https://faserf.github.io/hassio-addons/store/pterodactyl_wings/) | [YAML Configurator](/hassio-addons/demo/?addon=pterodactyl_wings) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_pterodactyl_wings) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=pterodactyl_wings) | [Source](https://github.com/FaserF/hassio-addons/tree/master/pterodactyl-wings)

## Overview & Runtime Metadata

| Property            | Value                |
| :------------------ | :------------------- |
| **Slug**            | `pterodactyl_wings`  |
| **Directory**       | `pterodactyl-wings`  |
| **Version**         | `2.5.0`              |
| **Category**        | DevOps & Gaming      |
| **Stage**           | `stable`             |
| **Architectures**   | `aarch64`, `amd64`   |
| **Ingress**         | Yes (port `8080`)    |
| **Startup / Init**  | `services` / `false` |
| **Host Network**    | `true`               |
| **Mounted Folders** | `share:rw`           |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=pterodactyl_wings).

| Option         | Type                                                       | Default                         | Description                                                                                                                                    |
| :------------- | :--------------------------------------------------------- | :------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `config_file`  | `str`                                                      | `/share/pterodactyl/config.yml` | Path to the configuration file.                                                                                                                |
| `log_level`    | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                          | Controls the verbosity of the app logs.                                                                                                        |
| `github_token` | `password?`                                                | `(secret)`                      | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

pterodactyl Wings (Daemon) Gameserver for Homeassistant OS

Pterodactyl® is a free, open-source game server management panel built with PHP, React, and Go. Designed with security in mind, Pterodactyl runs all game servers in isolated Docker containers while exposing a beautiful and intuitive UI to end users.

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
config_file: /share/pterodactyl/config.yml
```

### Initial Setup

1. **Start the app**: If the configuration file defined in `config_file` does not exist, the app will create a default one for you at that location.
2. **Access Pterodactyl Panel**: Go to your Pterodactyl Panel (e.g., using the `pterodactyl-panel` app).
3. **Create Node**: Navigate to the Admin View -> Nodes and create a new node.
4. **Get Configuration**: Click on the 'Configuration' tab of your newly created node.
5. **Update Config File**: Copy the YAML Configuration block shown in the Panel and paste it into your `config.yml` file (default: `/share/pterodactyl/config.yml`).
   - **Note**: Ensure the paths in the config file match your Home Assistant environment. The default template already sets `data: /share/pterodactyl/data` and SSL paths to `/ssl/...`.
6. **Restart Wings**: Restart this app to apply the configuration.

## 📂 Folder Usage

- `/share`: Mapped for sharing files between Wings and the Panel or other apps.
- `/data`: Used for persistent storage of Wings' internal data and game server files.

## Requirements

The MariaDB Integration is needed before installing this one!

## Support

For issues and feature requests, please use the GitHub repository issues.

## Recent Changelog

## 2.5.0 (2026-12-17)

- Manual release via Orchestrator

## 2.4.15 (2026-12-09)

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 2.4.14 (2026-12-01)

### ✨ Features

- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

### 📦 Dependencies

- update checksums for pterodactyl-wings v1.13.6 ([`bed30688`](https://github.com/FaserF/hassio-addons/commit/bed30688d4ce1c6e1b153b2bf44c314e23eb7c60))
- ⬆️ Update dependency pterodactyl/wings to v[1.13.6](https://github.com/pterodactyl/wings/releases/tag/1.13.6) ([`ed854a49`](https://github.com/FaserF/hassio-addons/commit/ed854a494352787efb585c31a7e6eb9bc040adc4))

## 2.4.13 (2026-11-12)

### 📦 Dependencies

- update checksums for pterodactyl-wings v1.13.5 ([`b8196afa`](https://github.com/FaserF/hassio-addons/commit/b8196afa6ec3c11b5bdb4bf606c8233ae3b11bcc))
- ⬆️ Update dependency pterodactyl/wings to v[1.13.5](https://github.com/pterodactyl/wings/releases/tag/1.13.5) ([`1ba771cb`](https://github.com/FaserF/hassio-addons/commit/1ba771cb464f05bdeaf16ff353cb3c06444b279c))

## 2.4.12 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 2.4.11 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

## 2.4.10 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 2.4.9 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 2.4.8 (2026-10-14)

### 📦 Dependencies

> Full changelog: [pterodactyl-wings/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/pterodactyl-wings/CHANGELOG.md)
