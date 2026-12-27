---
title: 'EntraMirror'
description: 'Microsoft Entra ID Tenant Backup, Restore, Synchronization & Cloning for Home Assistant.'
---

# EntraMirror

> Microsoft Entra ID Tenant Backup, Restore, Synchronization & Cloning for Home Assistant.

[Store Page](https://faserf.github.io/hassio-addons/store/entramirror/) | [YAML Configurator](/hassio-addons/demo/?addon=entramirror) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_entramirror) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=entramirror) | [Source](https://github.com/FaserF/hassio-addons/tree/master/EntraMirror)

## Overview & Runtime Metadata

| Property            | Value                                 |
| :------------------ | :------------------------------------ |
| **Slug**            | `entramirror`                         |
| **Directory**       | `EntraMirror`                         |
| **Version**         | `0.3.1`                               |
| **Category**        | Messaging & Sync                      |
| **Stage**           | `experimental`                        |
| **Architectures**   | `aarch64`, `amd64`                    |
| **Ingress**         | Yes (port `8094`)                     |
| **Startup / Init**  | `services` / `false`                  |
| **Host Network**    | `false`                               |
| **Mounted Folders** | `homeassistant_config:rw`, `share:rw` |

## Exposed Ports

| Container Port | Default Host Port | Description          |
| :------------- | :---------------- | :------------------- |
| `8094/tcp`     | `disabled`        | Web Interface (HTTP) |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=entramirror).

| Option                   | Type                                                       | Default              | Description                                                                                                                                                                           |
| :----------------------- | :--------------------------------------------------------- | :------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `version`                | `str`                                                      | `latest`             | Version of EntraMirror to install. Use 'latest' for the newest release, or specify a version tag like 'v0.1.0'.                                                                       |
| `github_token`           | `password?`                                                | `(secret)`           | Optional: Personal Access Token (Classic or Fine-grained) for accessing private repositories. Required if the EntraMirror repository is private.                                      |
| `github_repo`            | `str?`                                                     | `FaserF/EntraMirror` | GitHub repository to download from (format: owner/repo). Default: FaserF/EntraMirror                                                                                                  |
| `developer_mode`         | `bool`                                                     | `false`              | When enabled, the App will always download and use the latest code from the main branch on every restart. WARNING: This may include unstable features!                                |
| `reset_database`         | `bool`                                                     | `false`              | ⚠️ WARNING: This will DELETE ALL DATA including tenants, snapshots, credentials and schedules! This action cannot be undone. Requires 'reset_database_confirm' to be enabled as well. |
| `reset_database_confirm` | `bool?`                                                    | `false`              | Additional confirmation for database reset. Must be enabled together with 'reset_database'.                                                                                           |
| `log_level`              | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`               | Controls the verbosity of log output.                                                                                                                                                 |
| `secret_key`             | `password?`                                                | `(secret)`           | Secret key for encryption and session tokens. Leave empty to auto-generate a secure key on first run (recommended).                                                                   |
| `debug`                  | `bool?`                                                    | `false`              | Enable debug mode for detailed error messages (not recommended for production).                                                                                                       |
| `sso_enabled`            | `bool?`                                                    | `false`              | Enable "Sign in with Microsoft" using Microsoft Entra ID SSO tokens.                                                                                                                  |
| `sso_client_id`          | `str?`                                                     | `""`                 | Application (client) ID from Microsoft Entra App Registration.                                                                                                                        |
| `sso_tenant_id`          | `str?`                                                     | `common`             | Directory (tenant) ID or 'common' for multi-tenant Microsoft Entra SSO.                                                                                                               |
| `oidc_enabled`           | `bool?`                                                    | `false`              | Enable generic OpenID Connect single sign-on.                                                                                                                                         |
| `oidc_force_sso`         | `bool?`                                                    | `false`              | Redirect logins directly to OIDC and disable local password login.                                                                                                                    |
| `oidc_seamless_sso`      | `bool?`                                                    | `true`               | Automatically initiate OIDC login when unauthenticated.                                                                                                                               |
| `oidc_provider_name`     | `str?`                                                     | `SSO via OIDC`       | Display name shown on the OIDC sign-in button.                                                                                                                                        |
| `oidc_issuer_url`        | `str?`                                                     | `""`                 | Issuer base URL or discovery URL of the OIDC provider.                                                                                                                                |
| `oidc_client_id`         | `str?`                                                     | `""`                 | Client identifier registered with the OIDC provider.                                                                                                                                  |
| `oidc_client_secret`     | `password?`                                                | `(secret)`           | Client secret registered with the OIDC provider.                                                                                                                                      |
| `oidc_redirect_uri`      | `str?`                                                     | `""`                 | Optional callback URL override registered with the OIDC provider.                                                                                                                     |
| `mcp_auth_mode`          | `list(hybrid\|oidc\|apikey)?`                              | `hybrid`             | Authentication mode used for the MCP endpoint.                                                                                                                                        |
| `mcp_resource_uri`       | `str?`                                                     | `""`                 | Canonical resource URI advertised for MCP authentication.                                                                                                                             |
| `mcp_oidc_default_scope` | `str?`                                                     | `entramirror:read`   | Default OAuth/OIDC scope requested for MCP clients.                                                                                                                                   |
| `first_admin_password`   | `password?`                                                | `(secret)`           | Initial password for the default admin user.                                                                                                                                          |

## Documentation

Microsoft Entra ID Tenant Backup, Restore, Synchronization & Cloning for Home Assistant.

## About

EntraMirror provides secure backup, restoration, cloning, and disaster recovery for Microsoft Entra ID (Azure AD) tenants. It supports backing up Conditional Access Policies, Users, Groups, Enterprise Applications, App Registrations, Directory Roles, and Administrative Units.

This Home Assistant add-on packages the complete FastAPI backend, React frontend, and MkDocs documentation into an easy-to-use self-hosted container with Home Assistant Ingress support.

## Installation

1. Add this repository to your Home Assistant Add-on store.
2. Install the **EntraMirror** add-on.
3. Configure the add-on (provide `github_token` if accessing a private repo).
4. Start the add-on.
5. Open the Web UI via Home Assistant Ingress.

## Configuration

### GitHub Access (Private Repository Support)

- **github_token**: Personal Access Token (Classic `ghp_...` or Fine-grained `github_pat_...`) with repository read access.
- **github_repo**: Target repository (`FaserF/EntraMirror`).

### Application Modes

- **version**: `latest` or specific release tag (e.g. `v0.1.0`).
- **developer_mode**: `true` / `false`. When enabled, downloads and builds the latest code from `main` on every start.
- **sso_enabled**: Enable Entra ID single sign-on.
- **sso_client_id**: Application (Client) ID.
- **sso_tenant_id**: Tenant ID or `common`.

### Advanced Options

- **reset_database**: Reset database and stored snapshots/secrets (`false` by default).
- **reset_database_confirm**: Confirmation flag for database reset.
- **log_level**: Logging verbosity (`debug`, `info`, `warning`, `error`).
- **secret_key**: Custom encryption key or leave blank for auto-generation.

## Persistent Storage

- `/data/entramirror.db`: SQLite database.
- `/data/snapshots/`: Local backup snapshot archives.
- `/data/secrets/`: Encrypted credential storage.
- `/data/.secret_key`: Encryption master key.

## Support & Links

- **Repository**: [https://faserf.github.io/hassio-addons/store/entramirror/](https://faserf.github.io/hassio-addons/store/entramirror/)
- **Add-on Issues**: [https://github.com/FaserF/hassio-addons/issues](https://github.com/FaserF/hassio-addons/issues)

## Optional OIDC SSO & MCP OAuth 2.1

Alongside Microsoft Entra ID SSO, you can enable generic OIDC (`oidc_enabled: true`, `oidc_force_sso: false`, `oidc_seamless_sso: true`, `oidc_issuer_url`, `oidc_client_id`, `oidc_client_secret`) and OAuth 2.1 MCP protection (`mcp_auth_mode: hybrid|oidc|apikey`, `mcp_resource_uri`) while keeping local admin break-glass (`?local=1`) active.

## Recent Changelog

## 0.3.1 (2026-12-23)

### ✨ New Features

- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### 🐛 Bug Fixes

- **addons:** Add missing EntraMirror OIDC translations and serialize agy usage probes ([8464275ad](https://github.com/FaserF/hassio-addons/commit/8464275ad))
- **addons:** Fix EntraMirror SC2164 and AegisBot missing translations ([4dfa7279e](https://github.com/FaserF/hassio-addons/commit/4dfa7279e))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **version:** Downgrade 5 unbuilt addon versions before release rebuild ([734e9717e](https://github.com/FaserF/hassio-addons/commit/734e9717e))
- **deps:** Update dependency mcp to v2.4.0 ([#1587](https://github.com/FaserF/hassio-addons/issues/1587)) ([09fd6a3ab](https://github.com/FaserF/hassio-addons/commit/09fd6a3ab))
- **deps:** Update dependency cryptography to v51 ([#1595](https://github.com/FaserF/hassio-addons/issues/1595)) ([8c81d119a](https://github.com/FaserF/hassio-addons/commit/8c81d119a))
- ⬆️ Update dependency python-multipart to v0.0.37 ([#1559](https://github.com/FaserF/hassio-addons/issues/1559)) ([743903e10](https://github.com/FaserF/hassio-addons/commit/743903e10))
- **deps:** Update dependency sqlalchemy to v2.1.10 ([#1590](https://github.com/FaserF/hassio-addons/issues/1590)) ([b0535ec48](https://github.com/FaserF/hassio-addons/commit/b0535ec48))
- **deps:** Update dependency apscheduler to v3.11.4 ([#1605](https://github.com/FaserF/hassio-addons/issues/1605)) ([5fc3536e4](https://github.com/FaserF/hassio-addons/commit/5fc3536e4))
- ⬆️ Update dependency pymdown-extensions to v14.0.1 ([#1578](https://github.com/FaserF/hassio-addons/issues/1578)) ([22f12062c](https://github.com/FaserF/hassio-addons/commit/22f12062c))
- ⬆️ Update dependency fastapi to v0.168.3 ([#1566](https://github.com/FaserF/hassio-addons/issues/1566)) ([5e5d92967](https://github.com/FaserF/hassio-addons/commit/5e5d92967))
- ⬆️ Update dependency mkdocs-material to v9.8.3 ([#1575](https://github.com/FaserF/hassio-addons/issues/1575)) ([3eae67147](https://github.com/FaserF/hassio-addons/commit/3eae67147))

## 0.3.0 (2026-12-17)

### 🔧 Maintenance

- ⬆️ Update dependency sqlmodel to v0.0.51 ([#1552](https://github.com/FaserF/hassio-addons/issues/1552)) ([751cdde13](https://github.com/FaserF/hassio-addons/commit/751cdde13))
- ⬆️ Update dependency uvicorn to v0.58.0 ([#1544](https://github.com/FaserF/hassio-addons/issues/1544)) ([1f85a27ea](https://github.com/FaserF/hassio-addons/commit/1f85a27ea))

## 0.2.4 (2026-12-16)

### ✨ New Features

- **auth,oidc:** Add optional OIDC SSO, MCP metadata proxy, oauth2-proxy toggles, and remove wealth_ui ([cbf640457](https://github.com/FaserF/hassio-addons/commit/cbf640457))

### 🔧 Maintenance

- ⬆️ Update dependency PyYAML to v6.0.5 ([#1516](https://github.com/FaserF/hassio-addons/issues/1516)) ([1d79d4c10](https://github.com/FaserF/hassio-addons/commit/1d79d4c10))
- ⬆️ Update dependency fastapi to v0.168.1 ([#1514](https://github.com/FaserF/hassio-addons/issues/1514)) ([628fc0b44](https://github.com/FaserF/hassio-addons/commit/628fc0b44))
- ⬆️ Update dependency pymdown-extensions to v14 ([#1500](https://github.com/FaserF/hassio-addons/issues/1500)) ([bc17534f4](https://github.com/FaserF/hassio-addons/commit/bc17534f4))
- ⬆️ Update dependency uvicorn to v0.57.0 ([#1511](https://github.com/FaserF/hassio-addons/issues/1511)) ([441345562](https://github.com/FaserF/hassio-addons/commit/441345562))

### 📌 Release Note

- Rebuild add-on with upstream FaserF/EntraMirror v1.0.2

## 0.2.3 (2026-12-12)

### 🔧 Maintenance

- ⬆️ Update dependency msal to v1.40.0 ([#1474](https://github.com/FaserF/hassio-addons/issues/1474)) ([e17be50a](https://github.com/FaserF/hassio-addons/commit/e17be50a))

## 0.2.2 (2026-12-12)

### 🔧 Maintenance

> Full changelog: [EntraMirror/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/EntraMirror/CHANGELOG.md)
