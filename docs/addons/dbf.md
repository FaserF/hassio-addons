---
title: 'DBF (DB-Infoscreen)'
description: 'Railway departure display (formerly db-fakescreen) as a Home Assistant App.'
---

# DBF (DB-Infoscreen)

> Railway departure display (formerly db-fakescreen) as a Home Assistant App.

[Store Page](https://faserf.github.io/hassio-addons/store/dbf/) | [YAML Configurator](/hassio-addons/demo/?addon=dbf) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_dbf) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=dbf) | [Source](https://github.com/FaserF/hassio-addons/tree/master/dbf)

<!-- companion:start -->

> **Paired Integration (Auto-installed companion):** [`FaserF/ha-db_infoscreen`](https://faserf.github.io/ha-db_infoscreen/) (domain `db_infoscreen`) — [Docs](https://faserf.github.io/ha-db_infoscreen/) · [Issues](https://github.com/FaserF/ha-db_infoscreen/issues) · [Repository](https://github.com/FaserF/ha-db_infoscreen) <!-- eco:keep --> · Auto-installed on startup.

<!-- companion:end -->

## Overview & Runtime Metadata

| Property            | Value                     |
| :------------------ | :------------------------ |
| **Slug**            | `dbf`                     |
| **Directory**       | `dbf`                     |
| **Version**         | `1.1.19`                  |
| **Category**        | Media & Dashboards        |
| **Stage**           | `stable`                  |
| **Architectures**   | `aarch64`, `amd64`        |
| **Ingress**         | Yes (port `8092`)         |
| **Startup / Init**  | `services` / `false`      |
| **Host Network**    | `false`                   |
| **Mounted Folders** | `homeassistant_config:rw` |

## Exposed Ports

| Container Port | Default Host Port | Description                                                             |
| :------------- | :---------------- | :---------------------------------------------------------------------- |
| `8092/tcp`     | `8092`            | Web Interface (Required for HA App integration, not needed for Ingress) |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=dbf).

| Option                     | Type                                                       | Default    | Description                                                                                                                                    |
| :------------------------- | :--------------------------------------------------------- | :--------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `log_level`                | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`     | Controls the verbosity of the application logs.                                                                                                |
| `workers`                  | `int?`                                                     | `2`        | Number of worker processes for the hypnotoad web server (0 = auto based on CPU cores).                                                         |
| `worker_accepts`           | `int(50,100000)?`                                          | `500`      | Maximum requests a worker handles before graceful restart to prevent memory growth (50-100000, default: 250).                                  |
| `worker_clients`           | `int(1,500)?`                                              | `20`       | Maximum concurrent connections per worker process (1-200, default: 25).                                                                        |
| `worker_spare`             | `int(0,10)?`                                               | `1`        | Number of spare worker processes kept ready during graceful restarts (0-10, default: 1).                                                       |
| `lookahead`                | `int(60,1440)?`                                            | `180`      | Departure board lookahead window in minutes (60-1440, default: 180).                                                                           |
| `imprint_name`             | `str?`                                                     | `""`       | The name to be displayed on the imprint page (Impressum).                                                                                      |
| `imprint_address`          | `str?`                                                     | `""`       | The address to be displayed on the imprint page (Impressum).                                                                                   |
| `privacy_policy_url`       | `str?`                                                     | `""`       | URL pointing to an external privacy policy. If empty, a default local placeholder is used.                                                     |
| `auto_install_integration` | `bool?`                                                    | `true`     | Automatically installs and updates the Home Assistant DBF integration in custom_components.                                                    |
| `github_token`             | `password?`                                                | `(secret)` | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

Welcome to the **DBF (DB-Infoscreen)** Home Assistant App! This document provides detailed information on how to install, configure, and use this app.

## 📖 About

**DBF (DB-Infoscreen)** (formerly known as `db-fakedisplay`) is an application that displays railway departures for public transit stops in Germany, Switzerland, Austria, Luxembourg, Ireland, and parts of the USA. It can function as both an infoscreen and a web application for mobile use.

The software utilizes the IRIS (Interaktives Reise-Informations-System) backend to provide detailed information, including delay reasons, service limitations, wagon orders, and expected train types.

## 📦 Installation

To install this app, you need to add this repository to your Home Assistant Supervisor.

1. Navigate to the **Add-on Store** in your Home Assistant instance.
2. Search for **DBF** and click on the app card.
3. Click the **Install** button.
4. Once installed, you can find the app in the **Apps** section.

## 🧩 Automatic Integration Management

This add-on is equipped with a self-managed integration system. When the add-on starts:

1. **Detection**: It scans your Home Assistant `custom_components` directory for the `db_infoscreen` integration.
2. **Version Check**: It queries the GitHub API for the latest release of `ha-db_infoscreen` and compares it with your installed version.
3. **Synchronization**: If the integration is missing or outdated, it automatically downloads the latest code from GitHub and installs/updates it.
4. **Notification**: If action is taken, a persistent notification will appear in your Home Assistant dashboard, informing you that a restart is required.

This feature ensures that you always have the correct version of the integration to work with the add-on's API.

## 🌐 Network & Home Assistant Auto-Discovery

This add-on runs with **`host_network: true`** by default.

### Why is Host Network used?

- **mDNS / Zeroconf Multicast**: Home Assistant auto-discovery uses multicast UDP (`224.0.0.251:5353` for `_ha-db_infoscreen._tcp.local.`).
- **Instant Discovery**: With host networking, the add-on's built-in mDNS broadcaster allows Home Assistant to automatically detect the local DBF server and display a ready-to-configure tile in **Settings ➔ Devices & Services**.
- **Port Usage**: The local DBF web server listens on port `8092`.

### 1-Click Home Assistant Integration Setup

1. Look for the automatically discovered **DBF (DB-Infoscreen)** tile in **Settings ➔ Devices & Services** (or click **Add Integration** and search for **DB Infoscreen**).
2. The integration automatically connects to your local DBF Add-on and pre-fills the server URL.
3. Select your station to start using your departure board.

## ⚙️ Configuration

The app can be configured via the **Configuration** tab in the App page.

### Log Level

- `log_level`: Set the logging level for the app. Possible values are `debug`, `info`, `warning`, `error`, `fatal`. Default is `info`.

### Workers

- `workers`: Number of worker processes for the `hypnotoad` web server. Default is `2`.

### Lookahead Window

- `lookahead`: Lookahead window in minutes (`60`–`1440`) passed via `DBFAKEDISPLAY_LOOKAHEAD` (default: `180`). Useful for sparse evening/night timetables to include next-morning departures.

## 📜 Legal Information

The software allows you to provide an **Imprint** and a **Privacy Policy** page. You can configure these in the configuration tab:

- `imprint_name`: Name to be displayed in the imprint.
- `imprint_address`: Address to be displayed in the imprint.
- `privacy_policy_url`: URL to an external privacy policy page.

## 🚞 Wagon Orders

The app periodically fetches `zugbildungsplan.json` to show scheduled ICE/IC types and wagon orders. This data is updated automatically once a day.

## 🙋‍♂️ Support & Issues

For bugs, issues, feature requests, or questions, please use the integration's issue tracker:

👉 **[DB Infoscreen Issue Tracker](https://github.com/FaserF/ha-db_infoscreen/issues)**

For detailed documentation, configuration guides, and troubleshooting, visit the:

📖 **[DB Infoscreen Documentation Site](https://faserf.github.io/ha-db_infoscreen/)**

## 👨‍💻 Credits

This app is based on the [db-infoscreen](https://github.com/derf/db-fakedisplay) project by **Birte Friesel**.
Add-on maintained by **FaserF**.
Licensed under the MIT License.

## Recent Changelog

## 1.1.19 (2026-12-23)

### 🐛 Bug Fixes

- **addons:** Resolve mypy, wiki.js SIGTERM, ha-test role, and DBF promise/worker loop ([4bb70543c](https://github.com/FaserF/hassio-addons/commit/4bb70543c))

### 🔧 Maintenance

- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))

## 1.1.18 (2026-12-18)

- Manual release via Orchestrator

## 1.1.17 (2026-12-18)

### 🐛 Bug Fixes

- **dbf:** Guard destroyed Mojolicious transactions and raise Hypnotoad worker capacity ([562859059](https://github.com/FaserF/hassio-addons/commit/562859059))
- **addons:** Move nginx to services, extend dbf heartbeat, use app_config ([6c7803d05](https://github.com/FaserF/hassio-addons/commit/6c7803d05))
- **dbf:** Prevent Cache::File corruption and bound cache size ([9e7377305](https://github.com/FaserF/hassio-addons/commit/9e7377305))

## 1.1.16 (2026-12-17)

### ✨ New Features

- **dbf:** Expose worker_accepts, worker_clients, and worker_spare in addon options ([eb4d49301](https://github.com/FaserF/hassio-addons/commit/eb4d49301))

### 🐛 Bug Fixes

- **addons:** Move nginx to services, extend dbf heartbeat, use app_config ([6c7803d05](https://github.com/FaserF/hassio-addons/commit/6c7803d05))
- **dbf:** Prevent Cache::File corruption and bound cache size ([9e7377305](https://github.com/FaserF/hassio-addons/commit/9e7377305))
- **dbf:** Lower Hypnotoad accepts to 250 and clean stale /tmp/mojo.tmp files ([#1465](https://github.com/FaserF/hassio-addons/issues/1465)) ([6a8c49d40](https://github.com/FaserF/hassio-addons/commit/6a8c49d40))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b4466750](https://github.com/FaserF/hassio-addons/commit/9b4466750))

## 1.1.15 (2026-12-09)

### ✨ New Features

- **dbf:** Expose worker_accepts, worker_clients, and worker_spare in addon options ([eb4d4930](https://github.com/FaserF/hassio-addons/commit/eb4d4930))

### 🐛 Bug Fixes

- **dbf:** Lower Hypnotoad accepts to 250 and clean stale /tmp/mojo.tmp files ([#1465](https://github.com/FaserF/hassio-addons/issues/1465)) ([6a8c49d4](https://github.com/FaserF/hassio-addons/commit/6a8c49d4))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 1.1.14 (2026-12-07)

### 🐛 Bug Fixes

- **dbf:** Allow configuring API host and expose WebSocket API port (Fixes [#1402](https://github.com/FaserF/hassio-addons/issues/1402)) ([f715fd34](https://github.com/FaserF/hassio-addons/commit/f715fd34))
- **dbf:** Unpin libcrypto3/libssl3 in /etc/apk/world to allow upgrade during build ([24ab37bc](https://github.com/FaserF/hassio-addons/commit/24ab37bc))
- **dbf:** Crond arguments in debug mode and avoid duplicate banner (fixes [#1377](https://github.com/FaserF/hassio-addons/issues/1377), fixes FaserF/ha-db_infoscreen#248) ([63b1b7c2](https://github.com/FaserF/hassio-addons/commit/63b1b7c2))

> Full changelog: [dbf/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/dbf/CHANGELOG.md)
