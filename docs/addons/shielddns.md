---
title: 'ShieldDNS'
description: 'DNS-over-TLS/HTTPS proxy with ad blocking, filtering and admin UI'
---

# ShieldDNS

> DNS-over-TLS/HTTPS proxy with ad blocking, filtering and admin UI

[Store Page](https://faserf.github.io/hassio-addons/store/shielddns/) | [YAML Configurator](/hassio-addons/demo/?addon=shielddns) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_shielddns) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=shielddns) | [Source](https://github.com/FaserF/hassio-addons/tree/master/ShieldDNS)

<!-- companion:start -->

> **Paired Integration (Auto-installed companion):** [`FaserF/ha-shielddns`](https://faserf.github.io/ha-shielddns/) (domain `shielddns`) — [Docs](https://faserf.github.io/ha-shielddns/) · [Issues](https://github.com/FaserF/ha-shielddns/issues) · [Repository](https://github.com/FaserF/ha-shielddns) <!-- eco:keep --> · Auto-installed on startup.

<!-- companion:end -->

## Overview & Runtime Metadata

| Property            | Value                               |
| :------------------ | :---------------------------------- |
| **Slug**            | `shielddns`                         |
| **Directory**       | `ShieldDNS`                         |
| **Version**         | `2.6.2`                             |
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
| `oidc_allowed_users` | `str?`                                                     | `""`                 | Comma-separated list of allowed usernames/subjects (e.g., Fabian). Leave empty to allow any authenticated OIDC user.                              |
| `oidc_user_mapping`  | `str?`                                                     | `""`                 | Comma-separated mapping from OIDC claim to local ShieldDNS user (e.g., fabian=Fabian).                                                            |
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

## 2.6.2 (2026-12-26)

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))
- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))
- **shielddns:** Enable Force SSO and add OIDC user mapping/allowlist options ([906a4d2ee](https://github.com/FaserF/hassio-addons/commit/906a4d2ee))
- **shielddns:** Expose ui_auth_mode and native OIDC SSO options in standalone addon ([e096f0d96](https://github.com/FaserF/hassio-addons/commit/e096f0d96))

### 🐛 Bug Fixes

- **shielddns:** Bump ShieldDNS to v1.13.20 with ldflags version injection ([661889455](https://github.com/FaserF/hassio-addons/commit/661889455))
- **shielddns:** Bump ShieldDNS to 1.13.19 (addon 2.6.1) ([ba99dd473](https://github.com/FaserF/hassio-addons/commit/ba99dd473))
- **update:** Sync bash version normalizer fix from repo-template ([9218cea18](https://github.com/FaserF/hassio-addons/commit/9218cea18))
- **update:** Source-safe integration installer honouring HA_CONFIG_ROOT ([7f977c526](https://github.com/FaserF/hassio-addons/commit/7f977c526))

### 🎨 UI / Translations

- **ui:** Migrate addons to @faserf v10.0.0 tokens, remove legacy UI & duplicates ([8cf03097b](https://github.com/FaserF/hassio-addons/commit/8cf03097b))
- **ui:** Modernize ShieldDNS endpoint & Trade Republic sunset card to FaserF v8 tokens ([df8bdc9f5](https://github.com/FaserF/hassio-addons/commit/df8bdc9f5))

### ♻️ Code Improvements

- **update:** Unify companion integration installer and release cache ([9e70ce66b](https://github.com/FaserF/hassio-addons/commit/9e70ce66b))
- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([40cf9440d](https://github.com/FaserF/hassio-addons/commit/40cf9440d))
- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))
- **deps:** Update dependency faserf/shielddns to v1.13.17 ([#1586](https://github.com/FaserF/hassio-addons/issues/1586)) ([3e07df8ab](https://github.com/FaserF/hassio-addons/commit/3e07df8ab))

## 2.6.1 (2026-12-24)

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))
- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))
- **shielddns:** Enable Force SSO and add OIDC user mapping/allowlist options ([906a4d2ee](https://github.com/FaserF/hassio-addons/commit/906a4d2ee))
- **shielddns:** Expose ui_auth_mode and native OIDC SSO options in standalone addon ([e096f0d96](https://github.com/FaserF/hassio-addons/commit/e096f0d96))

### 🐛 Bug Fixes

- **shielddns:** Bump ShieldDNS to 1.13.19 (addon 2.6.1) ([ba99dd473](https://github.com/FaserF/hassio-addons/commit/ba99dd473))
- **update:** Sync bash version normalizer fix from repo-template ([9218cea18](https://github.com/FaserF/hassio-addons/commit/9218cea18))
- **update:** Source-safe integration installer honouring HA_CONFIG_ROOT ([7f977c526](https://github.com/FaserF/hassio-addons/commit/7f977c526))

### 🎨 UI / Translations

- **ui:** Modernize ShieldDNS endpoint & Trade Republic sunset card to FaserF v8 tokens ([df8bdc9f5](https://github.com/FaserF/hassio-addons/commit/df8bdc9f5))

### ♻️ Code Improvements

- **update:** Unify companion integration installer and release cache ([9e70ce66b](https://github.com/FaserF/hassio-addons/commit/9e70ce66b))
- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([40cf9440d](https://github.com/FaserF/hassio-addons/commit/40cf9440d))
- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))

> Full changelog: [ShieldDNS/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/ShieldDNS/CHANGELOG.md)
