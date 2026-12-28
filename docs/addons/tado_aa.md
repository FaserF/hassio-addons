---
title: 'Tado Auto Assist (Deprecated)'
description: '[DEPRECATED] No longer maintained. Replaced by the native FaserF/ha-tado-aa Home Assistant integration.'
---

# Tado Auto Assist (Deprecated)

> [DEPRECATED] No longer maintained. Replaced by the native FaserF/ha-tado-aa Home Assistant integration.

[Store Page](https://faserf.github.io/hassio-addons/store/tado_aa/) | [YAML Configurator](/hassio-addons/demo/?addon=tado_aa) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_tado_aa) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=tado_aa) | [Source](https://github.com/FaserF/hassio-addons/tree/master/tado_aa)

<!-- companion:start -->

> **Paired Integration (Migration target):** [`FaserF/ha-tado-aa`](https://faserf.github.io/ha-tado-aa/) (domain `tado_aa`) — [Docs](https://faserf.github.io/ha-tado-aa/) · [Issues](https://github.com/FaserF/ha-tado-aa/issues) · [Repository](https://github.com/FaserF/ha-tado-aa) <!-- eco:keep -->

<!-- companion:end -->

## Overview & Runtime Metadata

| Property            | Value                     |
| :------------------ | :------------------------ |
| **Slug**            | `tado_aa`                 |
| **Directory**       | `tado_aa`                 |
| **Version**         | `3.1.0`                   |
| **Category**        | Networking & Security     |
| **Stage**           | `stable`                  |
| **Architectures**   | `aarch64`, `amd64`        |
| **Ingress**         | No                        |
| **Startup / Init**  | `services` / `false`      |
| **Host Network**    | `false`                   |
| **Mounted Folders** | `homeassistant_config:rw` |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=tado_aa).

| Option         | Type                                                       | Default    | Description                                                                                                                                    |
| :------------- | :--------------------------------------------------------- | :--------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `username`     | `str?`                                                     | `""`       | Primary Tado account email address (optional if configured under Additional Accounts).                                                         |
| `password`     | `password?`                                                | `(secret)` | Primary Tado account password (optional if configured under Additional Accounts).                                                              |
| `minTemp`      | `int?`                                                     | `5`        | Default minimum temperature limit in Celsius.                                                                                                  |
| `maxTemp`      | `int?`                                                     | `25`       | Default maximum temperature limit in Celsius.                                                                                                  |
| `accounts`     | `[object]`                                                 | `[]`       | Optional list of Tado accounts to run in parallel, each with an isolated refresh token.                                                        |
| `log_level`    | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`     | Logging level.                                                                                                                                 |
| `github_token` | `password?`                                                | `(secret)` | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

> [!CAUTION]
> **This add-on is deprecated and no longer receives updates.**
> Please migrate to the native integration **[FaserF/ha-tado-aa](https://faserf.github.io/ha-tado-aa/)**.

## Recent Changelog

## 3.1.0 (2026-12-17)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-tado_aa](https://github.com/FaserF/ha-tado_aa)

### 📚 Documentation

- **docs:** Strip duplicate DEPRECATION_NOTICE and Unsupported blocks in standardize_readmes.py ([f9140eced](https://github.com/FaserF/hassio-addons/commit/f9140eced))

## 3.0.1 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-tado_aa](https://github.com/FaserF/ha-tado_aa)

- Manual release via Orchestrator

## 3.0.0 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-tado_aa](https://github.com/FaserF/ha-tado_aa)

### 🐛 Bug Fixes

- **deprecation:** Detect [DEPRECATED] in name/description in addition to stage: deprecated ([44ea97c36](https://github.com/FaserF/hassio-addons/commit/44ea97c36))

## 2.6.0 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> Please migrate to the native replacement: [https://github.com/FaserF/ha-tado_aa](https://github.com/FaserF/ha-tado_aa)

### ✨ New Features

- **tado_aa:** Add multi-account support; fix(dbf): stabilize hypnotoad workers and healthcheck ([9620ed264](https://github.com/FaserF/hassio-addons/commit/9620ed264))

### 🎨 UI / Translations

- Apply ruff, mypy, and redacted-placeholder fixes across addons and scripts ([a9368d726](https://github.com/FaserF/hassio-addons/commit/a9368d726))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b4](https://github.com/FaserF/hassio-addons/commit/2b4a263b4))

### 🔧 Maintenance

- Deprecate tado_aa, openssl, and standardize traderepublic deprecation -> ha-fints ([5ca41c369](https://github.com/FaserF/hassio-addons/commit/5ca41c369))
- ⬆️ Update ghcr.io/home-assistant/base-python Docker tag to v3.15 ([#1292](https://github.com/FaserF/hassio-addons/issues/1292)) ([cf363e815](https://github.com/FaserF/hassio-addons/commit/cf363e815))

## 2.5.0 (2026-12-07)

### ✨ New Features

- **tado_aa:** Add multi-account support; fix(dbf): stabilize hypnotoad workers and healthcheck ([9620ed26](https://github.com/FaserF/hassio-addons/commit/9620ed26))
- Configure specific startup phases and integration discovery for relevant addons ([2f939fbd](https://github.com/FaserF/hassio-addons/commit/2f939fbd))

> Full changelog: [tado_aa/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/tado_aa/CHANGELOG.md)
