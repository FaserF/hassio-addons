---
title: 'OpenSSL (Deprecated)'
description: '[DEPRECATED] No longer maintained. Replaced by native SSL certificate generation in FaserF/ha-cloudflare.'
---

# OpenSSL (Deprecated)

> [DEPRECATED] No longer maintained. Replaced by native SSL certificate generation in FaserF/ha-cloudflare.

[Store Page](https://faserf.github.io/hassio-addons/store/openssl/) | [YAML Configurator](/hassio-addons/demo/?addon=openssl) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_openssl) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=openssl) | [Source](https://github.com/FaserF/hassio-addons/tree/master/openssl)

## Overview & Runtime Metadata

| Property            | Value                               |
| :------------------ | :---------------------------------- |
| **Slug**            | `openssl`                           |
| **Directory**       | `openssl`                           |
| **Version**         | `3.1.0`                             |
| **Category**        | Networking & Security               |
| **Stage**           | `stable`                            |
| **Architectures**   | `aarch64`, `amd64`                  |
| **Ingress**         | No                                  |
| **Startup / Init**  | `once` / `false`                    |
| **Host Network**    | `false`                             |
| **Mounted Folders** | `ssl:rw`, `homeassistant_config:rw` |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=openssl).

| Option         | Type                                                       | Default    | Description                                                                                                                                    |
| :------------- | :--------------------------------------------------------- | :--------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `website_name` | `str`                                                      | `""`       | The Common Name (CN) for which the certificate should be issued.                                                                               |
| `log_level`    | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`     | Controls the verbosity of the app logs.                                                                                                        |
| `github_token` | `password?`                                                | `(secret)` | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

> [!CAUTION]
> **This add-on is deprecated and no longer receives updates.**
> Please migrate to the native `cloudflare_advanced.generate_ssl_certificate` service inside **[FaserF/ha-cloudflare](https://faserf.github.io/ha-cloudflare/)**.

## Recent Changelog

## 3.1.0 (2026-12-17)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-cloudflare](https://github.com/FaserF/ha-cloudflare)

### 📚 Documentation

- **docs:** Strip duplicate DEPRECATION_NOTICE and Unsupported blocks in standardize_readmes.py ([f9140eced](https://github.com/FaserF/hassio-addons/commit/f9140eced))

## 3.0.1 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-cloudflare](https://github.com/FaserF/ha-cloudflare)

- Manual release via Orchestrator

## 3.0.0 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-cloudflare](https://github.com/FaserF/ha-cloudflare)

### ✨ New Features

- **workflows:** Auto-prepend standardized deprecation notice to addon README.md ([4dca0c16b](https://github.com/FaserF/hassio-addons/commit/4dca0c16b))

### 🐛 Bug Fixes

- **deprecation:** Detect [DEPRECATED] in name/description in addition to stage: deprecated ([44ea97c36](https://github.com/FaserF/hassio-addons/commit/44ea97c36))

## 2.5.0 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> Please migrate to the native replacement: [https://github.com/FaserF/ha-cloudflare](https://github.com/FaserF/ha-cloudflare)

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b4](https://github.com/FaserF/hassio-addons/commit/2b4a263b4))

### 🔧 Maintenance

- Deprecate tado_aa, openssl, and standardize traderepublic deprecation -> ha-fints ([5ca41c369](https://github.com/FaserF/hassio-addons/commit/5ca41c369))
- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b4466750](https://github.com/FaserF/hassio-addons/commit/9b4466750))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60b](https://github.com/FaserF/hassio-addons/commit/2756ef60b))

## 2.4.9 (2026-12-09)

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

> Full changelog: [openssl/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/openssl/CHANGELOG.md)
