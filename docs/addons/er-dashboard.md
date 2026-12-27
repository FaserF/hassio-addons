---
title: 'ER-Startseite (Dashboard)'
description: 'A modern, highly customizable dashboard with a neon aesthetic.'
---

# ER-Startseite (Dashboard)

> A modern, highly customizable dashboard with a neon aesthetic.

[Store Page](https://faserf.github.io/hassio-addons/store/er-dashboard/) | [YAML Configurator](/hassio-addons/demo/?addon=er-dashboard) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_er-dashboard) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=er-dashboard) | [Source](https://github.com/FaserF/hassio-addons/tree/master/er-dashboard)

## Overview & Runtime Metadata

| Property            | Value                |
| :------------------ | :------------------- |
| **Slug**            | `er-dashboard`       |
| **Directory**       | `er-dashboard`       |
| **Version**         | `1.5.0`              |
| **Category**        | Media & Dashboards   |
| **Stage**           | `stable`             |
| **Architectures**   | `aarch64`, `amd64`   |
| **Ingress**         | Yes                  |
| **Startup / Init**  | `services` / `false` |
| **Host Network**    | `false`              |
| **Mounted Folders** | `share:rw`, `ssl:ro` |

## Exposed Ports

| Container Port | Default Host Port | Description  |
| :------------- | :---------------- | :----------- |
| `9123/tcp`     | `9123`            | Service port |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=er-dashboard).

| Option                   | Type                                                       | Default         | Description                                                                                                                                    |
| :----------------------- | :--------------------------------------------------------- | :-------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `ssl`                    | `bool`                                                     | `false`         | Enable SSL for external access.                                                                                                                |
| `certfile`               | `str`                                                      | `fullchain.pem` | Path to the SSL certificate file.                                                                                                              |
| `keyfile`                | `str`                                                      | `privkey.pem`   | Path to the SSL private key file.                                                                                                              |
| `log_level`              | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`          | Controls the verbosity of the app logs.                                                                                                        |
| `reset_database`         | `bool?`                                                    | `false`         | Enable this option to reset the database. WARNING - Deletes all data!                                                                          |
| `reset_database_confirm` | `bool?`                                                    | `false`         | Confirm the database reset. Both options must be enabled.                                                                                      |
| `github_token`           | `password?`                                                | `(secret)`      | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

ER-Startseite is a modern, highly customizable dashboard with a neon aesthetic.

## Access

The app can be accessed in two ways:

1. **Ingress (Recommended)**: Accessible directly via the Home Assistant sidebar. This use port `8099` internally and is proxied through Home Assistant (HTTPS).
2. **Direct Access**: Accessible via `http://<your-ip>:9123`. This port can be configured to use SSL in the app options.

## Configuration

| Option     | Type    | Default         | Description                                |
| ---------- | ------- | --------------- | ------------------------------------------ |
| `ssl`      | boolean | `false`         | Enable SSL for direct access on port 9123. |
| `certfile` | string  | `fullchain.pem` | SSL certificate file (stored in `/ssl/`).  |
| `keyfile`  | string  | `privkey.pem`   | SSL key file (stored in `/ssl/`).          |

## Advanced Configuration

The app uses the following internal environment variables which are pre-configured:

- `PROJECT_NAME`: The name of the project displayed in the UI.
- `BACKEND_CORS_ORIGINS`: Allowed origins for CORS.
- `POSTGRES_SERVER`: Database host (localhost).
- `POSTGRES_USER`: Database user (postgres).
- `POSTGRES_DB`: Database name (er_startseite).

### Database

The app includes a bundled PostgreSQL 17 instance. Data is persisted in the app's internal storage. If you ever need to reset the database, you can wipe the app data.

### Custom Backgrounds

You can upload your own background images and videos via the Web UI. These are stored within the app's persistent storage.

## Recent Changelog

## 1.5.0 (2026-12-17)

- Manual release via Orchestrator

## 1.4.17 (2026-12-09)

### 🐛 Bug Fixes

- **ci,er-dashboard:** Fix multi-service boot-loop protection and supervisor CI timeouts ([b13d101f](https://github.com/FaserF/hassio-addons/commit/b13d101f))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 1.4.16 (2026-11-21)

### 🐛 Bug Fixes

- enforce patched nginx for CVE-2026-123007 across 10 addons ([`2aa47a45`](https://github.com/FaserF/hassio-addons/commit/2aa47a4566f54f2634f53dd87bfa1f46cf707e7c))

### 📌 Release Note

- Security: enforce patched nginx (>=1.28.3-r8 / >=1.30.7-r0 / >=1.26.3-3+deb13u11) against CVE-2026-123007

## 1.4.15 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 1.4.14 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))
- ⬆️ Update ER-Startseite to v2026.10.2 (#1248) ([`ee546a0c`](https://github.com/FaserF/hassio-addons/commit/ee546a0cf20318f3647ccce1497c9d9f3ed8a299))

## 1.4.13 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 1.4.12 (2026-10-23)

### 📦 Dependencies

- ⬆️ Update ER-Startseite to v2026.10.1 (#1226) ([`ed243b18`](https://github.com/FaserF/hassio-addons/commit/ed243b18a4fa58488ec14dc874cf74ff45d597d0))

## 1.4.11 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

> Full changelog: [er-dashboard/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/er-dashboard/CHANGELOG.md)
