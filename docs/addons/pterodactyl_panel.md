---
title: 'pterodactyl Panel Gameserver'
description: 'Open-Source Gameserver Management Panel'
---

# pterodactyl Panel Gameserver

> Open-Source Gameserver Management Panel

[Store Page](https://faserf.github.io/hassio-addons/store/pterodactyl_panel/) | [YAML Configurator](/hassio-addons/demo/?addon=pterodactyl_panel) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_pterodactyl_panel) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=pterodactyl_panel) | [Source](https://github.com/FaserF/hassio-addons/tree/master/pterodactyl-panel)

## Overview & Runtime Metadata

| Property            | Value                |
| :------------------ | :------------------- |
| **Slug**            | `pterodactyl_panel`  |
| **Directory**       | `pterodactyl-panel`  |
| **Version**         | `1.4.0`              |
| **Category**        | DevOps & Gaming      |
| **Stage**           | `stable`             |
| **Architectures**   | `aarch64`, `amd64`   |
| **Ingress**         | Yes (port `80`)      |
| **Startup / Init**  | `services` / `false` |
| **Host Network**    | `false`              |
| **Mounted Folders** | `share:rw`, `ssl`    |

## Exposed Ports

| Container Port | Default Host Port | Description        |
| :------------- | :---------------- | :----------------- |
| `443/tcp`      | `8448`            | SSL Web interface  |
| `80/tcp`       | `8085`            | Web interface http |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=pterodactyl_panel).

| Option                   | Type                                                       | Default                    | Description                                                                                                                                    |
| :----------------------- | :--------------------------------------------------------- | :------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `password`               | `password`                                                 | `(secret)`                 | Password for the database.                                                                                                                     |
| `ssl`                    | `bool`                                                     | `false`                    | Enables SSL.                                                                                                                                   |
| `certfile`               | `str`                                                      | `fullchain.pem`            | Path to the SSL certificate file.                                                                                                              |
| `keyfile`                | `str`                                                      | `privkey.pem`              | Path to the private key file.                                                                                                                  |
| `log_level`              | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                     | Controls the verbosity of the app logs.                                                                                                        |
| `app_url`                | `str`                                                      | `http://pterodactyl.local` | The external URL of your Pterodactyl Panel.                                                                                                    |
| `reset_database`         | `bool?`                                                    | `false`                    | Resets the database. CAUTION! Requires 'reset_database_confirm' to be enabled as well.                                                         |
| `reset_database_confirm` | `bool?`                                                    | `false`                    | Additional confirmation for database reset. Must be enabled together with 'reset_database'.                                                    |
| `github_token`           | `password?`                                                | `(secret)`                 | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

pterodactyl Panel Gameserver for Homeassistant OS

Pterodactyl® is a free, open-source game server management panel built with PHP, React,
and Go. Designed with security in mind, Pterodactyl runs all game servers in isolated
Docker containers while exposing a beautiful and intuitive UI to end users.

> [!WARNING]
> Currently only limited working. Right now it can be considered beta and unstable. Don't blame me if your gameservers would be lost etc.
> For me I am unable to login until now. Seems to have something to do with redis,
> but I dont get what exactly.

## 🚀 First Login

After the first start, you can log in with the following default credentials:

- **Email:** `admin@example.com`
- **Password:** The value you set in the **password** field of the app configuration.

> [!IMPORTANT]
> **How to get your password:**
>
> 1. **If you set a password in the configuration:**
>    - Use the exact password you entered in the `password` field of the app configuration.
> 2. **If you left the password field empty:**
>    - A random password was automatically generated during the first startup.
>    - Check the app logs for a message like: `"No database password set in configuration! Generating random password: XXXXXXXXXX"`
>    - You can also find it in `/share/pterodactyl/.env` as `DB_PASSWORD=`
>    - Or check the startup logs for: `"For the first login use admin@example.com / admin as user and your database password to sign in."`
>
> [!NOTE]
> The `password` field in the configuration serves **two purposes**:
>
> - It's used as the database password for the `pterodactyl` database user
> - It's also used as the initial admin login password for the panel
>
> If you don't set a password, a random one is generated and shown in the logs. **Make sure to save it!**

Please change the password and email address in the panel settings immediately after your first login.

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
certfile: fullchain.pem
keyfile: privkey.pem
log_level: info
password: ''
ssl: true
```

## 📂 Folder Usage

- `/share`: Mapped for sharing files between the panel and other apps or the host.
- `/ssl`: Used for SSL certificates (`certfile` and `keyfile`). Required if `ssl: true` is enabled.
- `/data`: Used for persistent storage of the panel's internal data, including the application code and local settings.

## Support

If you encounter any issues with this app, please report them using the link below.
The issue form will be pre-filled with the app information to help us resolve the
problem faster.

> Please use the link above to report problems. This ensures that all necessary
> information (app name, version, etc.) is automatically included in your bug report.

If you have an idea for a new feature or improvement, please use the link below to
submit a feature request. The form will be pre-filled with the app information.

> Please use the link above to request features. This ensures that the app name
> is automatically included in your feature request.

## Recent Changelog

## 1.4.0 (2026-12-17)

- Manual release via Orchestrator

## 1.3.10 (2026-12-09)

### 🐛 Bug Fixes

- **build:** Pin EntraMirror cryptography<51 for msal, use npm ci in solumati, and upgrade libcrypto3/libssl3 in pterodactyl-panel ([dded081a](https://github.com/FaserF/hassio-addons/commit/dded081a))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

<!-- markdownlint-disable MD024 -->

## Changelog

## 1.3.9 (2026-11-21)

### ✨ Features

- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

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

> Full changelog: [pterodactyl-panel/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/pterodactyl-panel/CHANGELOG.md)
