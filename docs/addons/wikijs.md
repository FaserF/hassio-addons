---
title: 'Wiki.JS'
description: 'The most powerful and extensible open source Wiki software (Wiki.js v3 with PostgreSQL)'
---

# Wiki.JS

> The most powerful and extensible open source Wiki software (Wiki.js v3 with PostgreSQL)

[Store Page](https://faserf.github.io/hassio-addons/store/wiki.js/) | [YAML Configurator](/hassio-addons/demo/?addon=wiki.js) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_wiki.js) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=wiki.js) | [Source](https://github.com/FaserF/hassio-addons/tree/master/wiki.js)

## Overview & Runtime Metadata

| Property            | Value                  |
| :------------------ | :--------------------- |
| **Slug**            | `wiki.js`              |
| **Directory**       | `wiki.js`              |
| **Version**         | `4.0.1`                |
| **Category**        | Web & Publishing       |
| **Stage**           | `stable`               |
| **Architectures**   | `amd64`                |
| **Ingress**         | Yes (port `3010`)      |
| **Startup / Init**  | `services` / `false`   |
| **Host Network**    | `false`                |
| **Mounted Folders** | `ssl`, `app_config:rw` |

## Exposed Ports

| Container Port | Default Host Port | Description                                                 |
| :------------- | :---------------- | :---------------------------------------------------------- |
| `3010/tcp`     | `3000`            | HTTP Entrance port (internal port 3010, external port 3000) |
| `3443/tcp`     | `3443`            | HTTPS/SSL Entrance port                                     |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=wiki.js).

| Option                   | Type                                                       | Default         | Description                                                                                                                                    |
| :----------------------- | :--------------------------------------------------------- | :-------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `ssl`                    | `bool`                                                     | `false`         | Enables encrypted HTTPS connections.                                                                                                           |
| `certfile`               | `str`                                                      | `fullchain.pem` | Path to the SSL certificate file inside /ssl.                                                                                                  |
| `keyfile`                | `str`                                                      | `privkey.pem`   | Path to the private key file inside /ssl.                                                                                                      |
| `log_level`              | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`          | Controls the verbosity of the app logs.                                                                                                        |
| `db_mode`                | `list(internal\|external)`                                 | `internal`      | Choose 'internal' for the embedded PostgreSQL 18 server or 'external' for a remote PostgreSQL 17/18/19 database.                               |
| `db_host`                | `str?`                                                     | `""`            | Hostname or IP address of the external PostgreSQL server (required when db_mode is 'external').                                                |
| `db_port`                | `port?`                                                    | `5432`          | TCP port of the PostgreSQL server (default: 5432).                                                                                             |
| `db_name`                | `str?`                                                     | `wiki`          | PostgreSQL database name for Wiki.js (default: wiki).                                                                                          |
| `db_user`                | `str?`                                                     | `wikijs`        | PostgreSQL username for Wiki.js (default: wikijs).                                                                                             |
| `db_password`            | `password?`                                                | `(secret)`      | PostgreSQL password. Required for external mode; auto-generated and persisted if empty in internal mode.                                       |
| `db_schema`              | `str?`                                                     | `wiki`          | PostgreSQL schema used by Wiki.js v3 (default: wiki).                                                                                          |
| `db_ssl`                 | `bool?`                                                    | `false`         | Enable TLS/SSL when connecting to an external PostgreSQL server.                                                                               |
| `admin_email`            | `str?`                                                     | `""`            | Email address for the initial Wiki.js v3 administrator account (used on first boot).                                                           |
| `admin_password`         | `password?`                                                | `(secret)`      | Password for the initial Wiki.js v3 administrator account (used on first boot).                                                                |
| `reset_database`         | `bool?`                                                    | `false`         | Resets the database/schema after taking a backup. CAUTION! Requires 'reset_database_confirm'.                                                  |
| `reset_database_confirm` | `bool?`                                                    | `false`         | Additional confirmation for database reset. Must be enabled together with 'reset_database'.                                                    |
| `github_token`           | `password?`                                                | `(secret)`      | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

Wiki.js v3 for Home Assistant OS (`ghcr.io/requarks/wiki:3.11.0`).

> **Breaking Change in 4.0.0 (Wiki.js 2.x → 3.x):**
> Wiki.js 3.x drops MariaDB/MySQL support and exclusively uses **PostgreSQL 17/18/19** with extensions `ltree` and `pg_trgm`.
> There is no web setup wizard — set `admin_email` for the initial boot (Wiki.js 3.11.0 creates the account with default password `12345678`, which must be changed on first login).

## ⚙️ Configuration

Configure the app via the **Configuration** tab in Home Assistant.

### Internal PostgreSQL Mode (default)

```yaml
db_mode: internal
db_name: wiki
db_user: wikijs
db_schema: wiki
admin_email: admin@example.com
admin_password: 'change-me'
log_level: info
ssl: false
```

If `db_password` is left empty in `internal` mode, a random password is generated once and persisted at `/data/.internal_pg_password`.

### External PostgreSQL Mode

```yaml
db_mode: external
db_host: 'postgres.example.local'
db_port: 5432
db_name: wiki
db_user: wikijs
db_password: 'REDACTED_SECRET_6ee4c873'
db_schema: wiki
db_ssl: false
admin_email: admin@example.com
admin_password: 'change-me'
log_level: info
ssl: false
```

Required PostgreSQL extensions on external servers:

```sql
CREATE EXTENSION IF NOT EXISTS ltree SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_trgm SCHEMA pg_catalog;
```

## 🔄 Automatic Migration from Wiki.js v2 (MariaDB)

When upgrading from v2.x with the `core_mariadb` app running:

1. A full SQL backup of the legacy MariaDB `wiki` database is saved to `/config/backups/wiki_v2_mariadb_<timestamp>.sql`.
2. After Wiki.js v3 initializes the PostgreSQL schema, `migrate_v2.mjs` imports `groups`, `users`, `userGroups`, `tags`, and `pages` idempotently.
3. A JSON report is written to `/config/backups/wiki_v2_migration_report_<timestamp>.json`.
4. The legacy MariaDB database is **never modified or deleted**.
5. Once completed, `/data/.migrated_from_v2` prevents re-running the migration on future restarts.

## 📂 Folder Usage

- `/data/postgresql`: Embedded PostgreSQL 18 cluster (used only when `db_mode: internal`).
- `/data/wiki`: Wiki.js content cache and temporary uploads.
- `/config/backups`: Automatic MariaDB v2 dumps, migration reports, and pre-reset PostgreSQL backups.
- `/config/git`: Git SSH keys and local repository storage.
- `/ssl`: SSL certificates when `ssl: true`.

## Recent Changelog

## 4.0.1 (2026-12-23)

### ✨ New Features

- **wiki.js:** Upgrade to v3.11.0 with internal/external PostgreSQL and auto-migration ([fbf04c09f](https://github.com/FaserF/hassio-addons/commit/fbf04c09f))

### 🐛 Bug Fixes

- **addons:** Resolve mypy, wiki.js SIGTERM, ha-test role, and DBF promise/worker loop ([4bb70543c](https://github.com/FaserF/hassio-addons/commit/4bb70543c))

### 📚 Documentation

- **docs:** Fix markdownlint blank lines and move fastapi import below skip ([af7aca01e](https://github.com/FaserF/hassio-addons/commit/af7aca01e))

### 🔧 Maintenance

- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))
- **deps:** Update ghcr.io/requarks/wiki docker tag to v3 ([#1598](https://github.com/FaserF/hassio-addons/issues/1598)) ([d51f4a3c3](https://github.com/FaserF/hassio-addons/commit/d51f4a3c3))

## 4.0.0 (2026-12-22)

### ✨ New Features

- **wiki.js:** Upgrade to v3.11.0 with internal/external PostgreSQL and auto-migration ([fbf04c09f](https://github.com/FaserF/hassio-addons/commit/fbf04c09f))

### 🔧 Maintenance

- **deps:** Update ghcr.io/requarks/wiki docker tag to v3 ([#1598](https://github.com/FaserF/hassio-addons/issues/1598)) ([d51f4a3c3](https://github.com/FaserF/hassio-addons/commit/d51f4a3c3))

## 3.6.0 (2026-12-17)

### 🐛 Bug Fixes

- **addons:** Move nginx to services, extend dbf heartbeat, use app_config ([6c7803d05](https://github.com/FaserF/hassio-addons/commit/6c7803d05))

## 3.5.15 (2026-12-09)

### 🐛 Bug Fixes

- **wiki.js:** Pin Wiki.js v2.x entrypoint compatibility (Fixes [#1385](https://github.com/FaserF/hassio-addons/issues/1385)) ([409794f5](https://github.com/FaserF/hassio-addons/commit/409794f5))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 3.5.14 (2026-11-25)

### 🐛 Bug Fixes

- Revert `ghcr.io/requarks/wiki` from `3.6.1` back to `2.5.317` so `/wiki/server` exists and Wiki.js starts cleanly (Fixes #1385)

## 3.5.13 (2026-11-23)

### 📦 Dependencies

> Full changelog: [wiki.js/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/wiki.js/CHANGELOG.md)
