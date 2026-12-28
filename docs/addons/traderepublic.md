---
title: 'Trade Republic Session Keeper (Finance Hub Companion)'
description: 'Active 24/7 Trade Republic WebSocket & token keeper companion for FaserF/ha-finance-hub (standalone ha-traderepublic integration is obsolete).'
---

# Trade Republic Session Keeper (Finance Hub Companion)

> Active 24/7 Trade Republic WebSocket & token keeper companion for FaserF/ha-finance-hub (standalone ha-traderepublic integration is obsolete).

[Store Page](https://faserf.github.io/hassio-addons/store/traderepublic/) | [YAML Configurator](/hassio-addons/demo/?addon=traderepublic) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_traderepublic) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=traderepublic) | [Source](https://github.com/FaserF/hassio-addons/tree/master/traderepublic)

<!-- companion:start -->

> **Paired Integration (Companion integration):** [`FaserF/ha-finance-hub`](https://faserf.github.io/ha-finance-hub/) (domain `finance_hub`) — [Docs](https://faserf.github.io/ha-finance-hub/) · [Issues](https://github.com/FaserF/ha-finance-hub/issues) · [Repository](https://github.com/FaserF/ha-finance-hub) <!-- eco:keep -->

<!-- companion:end -->

## Overview & Runtime Metadata

| Property            | Value                     |
| :------------------ | :------------------------ |
| **Slug**            | `traderepublic`           |
| **Directory**       | `traderepublic`           |
| **Version**         | `3.3.1`                   |
| **Category**        | Messaging & Sync          |
| **Stage**           | `stable`                  |
| **Architectures**   | `aarch64`, `amd64`        |
| **Ingress**         | Yes (port `8095`)         |
| **Startup / Init**  | `services` / `false`      |
| **Host Network**    | `false`                   |
| **Mounted Folders** | `homeassistant_config:rw` |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=traderepublic).

| Option                     | Type                                                       | Default    | Description                                                                                                                  |
| :------------------------- | :--------------------------------------------------------- | :--------- | :--------------------------------------------------------------------------------------------------------------------------- |
| `log_level`                | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`     | Control the logging verbosity of the add-on.                                                                                 |
| `keep_alive_interval`      | `int`                                                      | `60`       | Interval in seconds to ping/refresh the web session.                                                                         |
| `cache_retention_hours`    | `int`                                                      | `12`       | Duration in hours to retain and serve cached portfolio/metric data during session dropouts or offline periods (default: 12). |
| `ws_keepalive_enabled`     | `bool?`                                                    | `true`     | Maintain a persistent authenticated WebSocket connection to Trade Republic.                                                  |
| `api_token`                | `password?`                                                | `(secret)` | Optional Bearer token protecting /api/tokens and /api/portfolio for FaserF/ha-finance-hub.                                   |
| `auto_install_integration` | `bool`                                                     | `false`    | Legacy option for the obsolete ha-traderepublic integration (keep disabled; use FaserF/ha-finance-hub instead).              |
| `github_token`             | `str?`                                                     | `""`       | Optional GitHub token for rate-limit free integration downloads.                                                             |
| `webhook_enabled`          | `bool?`                                                    | `false`    | Enable outbound webhook notifications for order executions, dividend payouts, and price threshold alerts.                    |
| `webhook_url`              | `str?`                                                     | `""`       | Target URL to send event payloads to (e.g. <http://192.0.2.100:8090/api/webhook/traderepublic>).                             |
| `webhook_token`            | `password?`                                                | `(secret)` | Optional authorization token sent with webhook payloads.                                                                     |

## Documentation

> **Note:** This add-on is actively maintained and recommended/required for permanent Trade Republic sessions. The standalone `ha-traderepublic` integration is obsolete — use **[FaserF/ha-finance-hub](https://faserf.github.io/ha-finance-hub/)**, which auto-detects this add-on on port `8095`.

## How It Works

The add-on runs a lightweight headless Chromium browser inside an isolated Alpine container. When initialized:

1. It navigates to Trade Republic's web portal (`app.traderepublic.com`).
2. Solves the AWS WAF JavaScript challenge.
3. Keeps the `tr_session` token and WebSocket connection alive 24/7.
4. Serves session, QR login, and live portfolio data via REST API (`/api/health`, `/api/tokens`, `/api/portfolio`, `/api/v1/session`, `/api/v1/data`, `/api/v1/login/qr`) to `FaserF/ha-finance-hub`.

## Configuration Options

- `keep_alive_interval`: Interval in seconds between background session refresh checks (default: `60s`).
- `cache_retention_hours`: Duration in hours to retain and serve cached portfolio and metric data during session dropouts or offline periods (default: `12h`).
- `ws_keepalive_enabled`: Enable persistent WebSocket keep-alive connection (default: `true`).
- `api_token`: Optional Bearer token to protect companion API endpoints.
- `auto_install_integration`: Legacy option for the obsolete standalone `ha-traderepublic` integration (default: `false`; install `FaserF/ha-finance-hub` instead).

## Recent Changelog

## 3.3.1 (2026-12-24)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))

### 🐛 Bug Fixes

- **update:** Sync bash version normalizer fix from repo-template ([9218cea18](https://github.com/FaserF/hassio-addons/commit/9218cea18))
- **privacy:** Remove private tailnet IP/domain from traderepublic/translations/en.yaml ([1eaa6d450](https://github.com/FaserF/hassio-addons/commit/1eaa6d450))
- **privacy:** Remove private tailnet IP/domain from traderepublic/translations/de.yaml ([e4c3ea237](https://github.com/FaserF/hassio-addons/commit/e4c3ea237))
- **update:** Source-safe integration installer honouring HA_CONFIG_ROOT ([7f977c526](https://github.com/FaserF/hassio-addons/commit/7f977c526))

### 🔧 Maintenance

- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))

## 3.3.0 (2026-12-22)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### ✨ New Features

- **traderepublic:** V3.3.0 remove deprecated notices, advertise finance_hub discovery and note ha-traderepublic is obsolete ([9df07dc8c](https://github.com/FaserF/hassio-addons/commit/9df07dc8c))
- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### 🐛 Bug Fixes

- **traderepublic:** Disable deprecated exit banner so companion add-on starts (v3.2.1) ([8571eb0e3](https://github.com/FaserF/hassio-addons/commit/8571eb0e3))

### 🎨 UI / Translations

- **ui:** Modernize ShieldDNS endpoint & Trade Republic sunset card to FaserF v8 tokens ([df8bdc9f5](https://github.com/FaserF/hassio-addons/commit/df8bdc9f5))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

## 3.2.1 (2026-12-20)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### ✨ New Features

- **traderepublic:** Export api_token/ws_keepalive_enabled & add translations ([350d16abc](https://github.com/FaserF/hassio-addons/commit/350d16abc))
- **traderepublic:** Modernize as optional Finance Hub companion keeper (v3.2.0) ([966345cb8](https://github.com/FaserF/hassio-addons/commit/966345cb8))

### 🐛 Bug Fixes

- **traderepublic:** Disable deprecated exit banner so companion add-on starts (v3.2.1) ([8571eb0e3](https://github.com/FaserF/hassio-addons/commit/8571eb0e3))

## 3.2.0 (2026-12-20)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

> Full changelog: [traderepublic/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/traderepublic/CHANGELOG.md)
