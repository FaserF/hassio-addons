---
title: 'ShieldDNS'
description: 'DNS-over-TLS/HTTPS proxy with ad blocking, filtering and admin UI'
---

# ShieldDNS

> DNS-over-TLS/HTTPS proxy with ad blocking, filtering and admin UI

[Open in Interactive App Store](/hassio-addons/demo/?addon=shielddns) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_shielddns) | [Source on GitHub](https://github.com/FaserF/hassio-addons/tree/master/ShieldDNS)

## Overview & Runtime Metadata

| Property            | Value                               |
| :------------------ | :---------------------------------- |
| **Slug**            | `shielddns`                         |
| **Directory**       | `ShieldDNS`                         |
| **Version**         | `2.6.0`                             |
| **Category**        | Networking & Security               |
| **Stage**           | `stable`                            |
| **Architectures**   | `aarch64`, `amd64`                  |
| **Ingress**         | Yes                                 |
| **Startup / Init**  | `system` / `false`                  |
| **Host Network**    | `true`                              |
| **Mounted Folders** | `homeassistant_config:rw`, `ssl:rw` |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=shielddns).

| Option               | Type                                                       | Default              | Description                                                                                                                                       |
| :------------------- | :--------------------------------------------------------- | :------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `certfile`           | `str`                                                      | `fullchain.pem`      | Your SSL certificate file name in /ssl/.                                                                                                          |
| `keyfile`            | `str`                                                      | `privkey.pem`        | Your SSL private key file name in /ssl/.                                                                                                          |
| `log_level`          | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`               | Controls the verbosity of the app logs.                                                                                                           |
| `ui_auth_mode`       | `list(disabled\|oidc\|password\|both)`                     | `oidc`               | Select how the Admin UI is protected: OIDC SSO (default), Password only, Both, or Disabled.                                                       |
| `oidc_force_sso`     | `bool?`                                                    | `true`               | Automatically redirect unauthenticated users to the OIDC provider.                                                                                |
| `oidc_provider_name` | `str?`                                                     | `Home Assistant SSO` | Display label on the SSO login button.                                                                                                            |
| `oidc_issuer_url`    | `str?`                                                     | `""`                 | Base issuer URL of your OIDC provider (e.g., <https://ha.example.com/oidc>).                                                                      |
| `oidc_client_id`     | `str?`                                                     | `""`                 | Client ID registered in your OIDC provider.                                                                                                       |
| `oidc_client_secret` | `password?`                                                | `(secret)`           | Optional confidential client secret (leave empty for public PKCE clients).                                                                        |
| `oidc_redirect_uri`  | `str?`                                                     | `""`                 | Optional explicit callback URL (defaults to &lt;origin&gt;/api/auth/oidc/callback).                                                               |
| `oidc_allowed_users` | `str?`                                                     | `Fabian`             | Comma-separated list of allowed usernames/subjects (e.g., Fabian). Leave empty to allow any authenticated OIDC user.                              |
| `oidc_user_mapping`  | `str?`                                                     | `fabian=Fabian`      | Comma-separated mapping from OIDC claim to local ShieldDNS user (e.g., fabian=Fabian).                                                            |
| `dot_port`           | `port?`                                                    | `853`                | Port to listen on for DNS-over-TLS (Default: 853 - required for native Android Private DNS).                                                      |
| `doh_port`           | `port?`                                                    | `443`                | Port to listen on for DNS-over-HTTPS (Default: 443 - standard HTTPS).                                                                             |
| `database_type`      | `list(sqlite\|mariadb\|external)?`                         | `sqlite`             | Select 'sqlite' (default), 'mariadb' (auto-connects to the official Home Assistant MariaDB addon), or 'external' (custom PostgreSQL/MariaDB URL). |
| `database_url`       | `password?`                                                | `(secret)`           | Optional connection URL (postgres://... or mariadb://...) when Database Backend is set to 'external'.                                             |
| `developer_mode`     | `bool?`                                                    | `false`              | When enabled, the addon downloads and compiles the latest code from GitHub on every start.                                                        |
| `github_token`       | `password?`                                                | `(secret)`           | Optional Personal Access Token for GitHub API access (useful for private repositories or rate limits).                                            |
| `vault_key`          | `password?`                                                | `(secret)`           | Optional master key for AES-256-GCM encryption of opt-in OpenWrt/Fritz!Box credentials (auto-generated in /data/.vault.key if empty).             |

## Documentation

ShieldDNS is a high-performance DNS solution for **DNS-over-TLS (DoT)** and **DNS-over-HTTPS (DoH)**.

## 🖥️ Admin Dashboard & Ingress

ShieldDNS features a premium Admin Dashboard available directly via **Home Assistant Ingress**.

- **Access**: Click "Open Web UI" on the addon page.
- **Initial Setup**: On your first visit, you must set a password (min 12 characters).
- **Features**: Real-time query stats, blocklist management, and upstream configuration.

## ⚙️ Configuration

Initial setup is done via the **Configuration** tab in Home Assistant.

### Options

- `certfile` / `keyfile`: Your SSL certificate files located in the `/ssl` folder.
- `dot_port`: Port for DNS-over-TLS (Default: `8853`).
- `doh_port`: Port for DNS-over-HTTPS (Default: `443`).
- `log_level`: Level of detail in the addon logs.
- `developer_mode`: When enabled (`true`), downloads and compiles the latest source code from GitHub on start.
- `github_token`: Optional Personal Access Token for GitHub API requests.

## 📱 Protocol Setup

### DoT (DNS-over-TLS)

To use DoT on Android (Private DNS), you typically need to map your WAN port `853` to the internal `dot_port` (e.g., `8853`) in your router.

- **Hostname**: `dns.yourdomain.com`

### DoH (DNS-over-HTTPS)

For Windows 11 or Brousers, use the DoH endpoint.

- **URL**: `https://dns.yourdomain.com/dns-query` (ensure port `443` is forwarded to `doh_port`).

## 📂 Folder Usage

- `/ssl`: Used for SSL certificates.
- `/data`: Used internally for persistent configuration and blocklists.

## Support

For issues and feature requests, please use the GitHub repository issues.

## Recent Changelog

## 2.6.0 (2026-12-17)

### ✨ New Features

- **shielddns:** Add persistent credential vault key option and data dir env ([5dfa90fca](https://github.com/FaserF/hassio-addons/commit/5dfa90fca))

### 🎨 UI / Translations

- **ui:** Align googlehome, ShieldDNS, and traderepublic add-on UIs with faserf-tokens glassmorphism ([d3db74b42](https://github.com/FaserF/hassio-addons/commit/d3db74b42))

## 2.5.25 (2026-12-09)

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 2.5.24 (2026-12-09)

### 🐛 Bug Fixes

- **ci,docs:** Resolve ShellCheck SC2336, markdownlint, broken links, hermes-bot permissions, and Python 3.15/3.14 fallback ([86effcfd](https://github.com/FaserF/hassio-addons/commit/86effcfd))

### 🔧 Maintenance

- ⬆️ Update alpine Docker tag to v3.25 ([#1448](https://github.com/FaserF/hassio-addons/issues/1448)) ([0730a773](https://github.com/FaserF/hassio-addons/commit/0730a773))

## 2.5.23 (2026-12-07)

### ✨ New Features

- **shielddns:** Keep port 53 alive with bootstrap CoreDNS during developer_mode compile ([06cd01b3](https://github.com/FaserF/hassio-addons/commit/06cd01b3))

### 🐛 Bug Fixes

- **shielddns:** Fix hadolint DL3006 placement and bootstrap CoreDNS upstreams ([4603d080](https://github.com/FaserF/hassio-addons/commit/4603d080))
- **shielddns:** Migrate s6-overlay v3, remove build.yaml, fix HA integration path & dev_mode cache ([71732f2e](https://github.com/FaserF/hassio-addons/commit/71732f2e))
- **shielddns:** Prevent HTTP 000000 log noise and support github_token in integration check ([cff82d61](https://github.com/FaserF/hassio-addons/commit/cff82d61))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

### 📦 Other Changes

- Release 2.5.23 (FaserF/ShieldDNS v1.13.16) ([b7c06491](https://github.com/FaserF/hassio-addons/commit/b7c06491))
- Release 2.5.22 (FaserF/ShieldDNS v1.13.15) ([dddc0bbb](https://github.com/FaserF/hassio-addons/commit/dddc0bbb))
- Release 2.5.21 (FaserF/ShieldDNS v1.13.14) ([a0f04817](https://github.com/FaserF/hassio-addons/commit/a0f04817))

## 2.5.22 (2026-12-07)

### ✨ New Features

- **shielddns:** Keep port 53 alive with bootstrap CoreDNS during developer_mode compile ([06cd01b3](https://github.com/FaserF/hassio-addons/commit/06cd01b3))

### 🐛 Bug Fixes

> Full changelog: [ShieldDNS/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/ShieldDNS/CHANGELOG.md)
