---
title: 'AegisBot'
description: 'Professional Telegram Group Defender — PostgreSQL + pgvector, OmniRoute AI Cascades, Automated Moderation, and Community Management.'
---

# AegisBot

> Professional Telegram Group Defender — PostgreSQL + pgvector, OmniRoute AI Cascades, Automated Moderation, and Community Management.

[Open in Interactive App Store](/hassio-addons/demo/?addon=aegisbot) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_aegisbot) | [Source on GitHub](https://github.com/FaserF/hassio-addons/tree/master/AegisBot)

## Overview & Runtime Metadata

| Property            | Value                                 |
| :------------------ | :------------------------------------ |
| **Slug**            | `aegisbot`                            |
| **Directory**       | `AegisBot`                            |
| **Version**         | `0.8.1`                               |
| **Category**        | AI & Automation                       |
| **Stage**           | `experimental`                        |
| **Architectures**   | `aarch64`, `amd64`                    |
| **Ingress**         | Yes (port `8077`)                     |
| **Startup / Init**  | `services` / `false`                  |
| **Host Network**    | `true`                                |
| **Mounted Folders** | `homeassistant_config:rw`, `share:rw` |

## Exposed Ports

| Container Port | Default Host Port | Description          |
| :------------- | :---------------- | :------------------- |
| `8077/tcp`     | `8077`            | Web Interface (HTTP) |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=aegisbot).

| Option                      | Type                                                       | Default                   | Description                                                                                                                                       |
| :-------------------------- | :--------------------------------------------------------- | :------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `telegram_bot_token`        | `password?`                                                | `(secret)`                | API Token for your Telegram Bot from @BotFather.                                                                                                  |
| `telegram_bot_username`     | `str?`                                                     | `""`                      | Username of your Telegram bot (without @).                                                                                                        |
| `version`                   | `str`                                                      | `latest`                  | Version of AegisBot to install. Use 'latest' for the newest release, or specify a version tag like 'v0.1.2'.                                      |
| `github_token`              | `password?`                                                | `(secret)`                | Optional: Personal Access Token for accessing private repositories and private npm packages during frontend builds.                               |
| `github_repo`               | `str?`                                                     | `FaserF/AegisBot`         | GitHub repository to download from (format: owner/repo). Default: FaserF/AegisBot                                                                 |
| `auto_install_integration`  | `bool?`                                                    | `true`                    | Automatically install or update the Home Assistant custom integration on startup.                                                                 |
| `developer_mode`            | `bool`                                                     | `false`                   | When enabled, the App will always download and use the latest code from the main branch on every restart. WARNING: May include unstable features! |
| `reset_database`            | `bool`                                                     | `false`                   | WARNING: Deletes all persistent app data! Requires 'reset_database_confirm'.                                                                      |
| `reset_database_confirm`    | `bool?`                                                    | `false`                   | Additional confirmation for database reset. Must be enabled together with 'reset_database'.                                                       |
| `log_level`                 | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                    | Controls the verbosity of log output.                                                                                                             |
| `database`                  | `object`                                                   | `[object Object]`         | Configure the required PostgreSQL server with pgvector and pg_trgm extensions.                                                                    |
| `secret_key`                | `password?`                                                | `(secret)`                | Secret key for encryption and session management. Leave empty to auto-generate.                                                                   |
| `project_name`              | `str?`                                                     | `AegisBot`                | Display name for the application.                                                                                                                 |
| `debug`                     | `bool?`                                                    | `false`                   | Enable debug mode for detailed error messages.                                                                                                    |
| `demo_mode`                 | `bool`                                                     | `false`                   | Enable the showcase mode with simulated data.                                                                                                     |
| `demo_mode_type`            | `list(ephemeral\|persistent)?`                             | `ephemeral`               | Choose between 'ephemeral' (UI-only) or 'persistent' (DB stress test) simulation.                                                                 |
| `omniroute_base_url`        | `str?`                                                     | `""`                      | Base URL of your OmniRoute gateway (e.g. <https://omniroute.example.com/v1>).                                                                     |
| `omniroute_api_key`         | `password?`                                                | `(secret)`                | API key used to authenticate against OmniRoute.                                                                                                   |
| `ai_cascade_fast`           | `str?`                                                     | `auto/fast`               | Cascade slug for intent gate and translation (default auto/fast).                                                                                 |
| `ai_cascade_smart`          | `str?`                                                     | `auto/smart`              | Cascade slug for grounded RAG answers (default auto/smart).                                                                                       |
| `ai_cascade_reasoning`      | `str?`                                                     | `reasoning-latest`        | Cascade slug for self-learning verification and root-cause analysis (default reasoning-latest).                                                   |
| `ai_cascade_coding`         | `str?`                                                     | `auto/coding`             | Cascade slug for logcat/stacktrace and regex diagnostics (default auto/coding).                                                                   |
| `ai_cascade_security`       | `str?`                                                     | `security-threat-cascade` | Cascade slug for threat and gray-zone moderation (default security-threat-cascade).                                                               |
| `ai_cascade_vision`         | `str?`                                                     | `vision-cascade`          | Cascade slug for image scanning and screenshot OCR (default vision-cascade).                                                                      |
| `ai_cascade_stt`            | `str?`                                                     | `stt-latest`              | Cascade slug for voice transcription (default stt-latest).                                                                                        |
| `ai_cascade_embed`          | `str?`                                                     | `embed-latest`            | Cascade slug for pgvector embeddings (default embed-latest).                                                                                      |
| `openai_api_key`            | `password?`                                                | `(secret)`                | Optional backward-compatibility key mapped to omniroute_api_key if empty.                                                                         |
| `openai_base_url`           | `str?`                                                     | `""`                      | Optional backward-compatibility URL mapped to omniroute_base_url if empty.                                                                        |
| `ai_model`                  | `str?`                                                     | `""`                      | Optional backward-compatibility model override mapped to OmniRoute.                                                                               |
| `security_scan_api_key`     | `password?`                                                | `(secret)`                | Optional additional API key for specialized security scanning.                                                                                    |
| `mcp_enabled`               | `bool?`                                                    | `true`                    | Enable the built-in MCP server endpoint.                                                                                                          |
| `outbound_blocked_chat_ids` | `str?`                                                     | `""`                      | Optional comma-separated Telegram chat IDs hard-blocked from all outbound bot actions.                                                            |
| `release_type`              | `list(developer\|nightly\|pre-release\|stable)?`           | `stable`                  | Choose the update channel (stable, pre-release, nightly, developer).                                                                              |
| `first_admin_password`      | `password?`                                                | `(secret)`                | Initial password for the first admin user on startup. Leave empty to auto-generate.                                                               |
| `environment`               | `str?`                                                     | `production`              | Runtime environment (production, development, staging).                                                                                           |
| `default_locale`            | `str?`                                                     | `en`                      | Default language for the bot and dashboard (e.g., en, de).                                                                                        |
| `oidc_enabled`              | `bool?`                                                    | `false`                   | Enable OAuth/OIDC single sign-on authentication.                                                                                                  |
| `oidc_force_sso`            | `bool?`                                                    | `false`                   | Redirect all logins directly to the configured OIDC provider.                                                                                     |
| `oidc_provider_name`        | `str?`                                                     | `SSO via OIDC`            | Display name shown on the SSO login button.                                                                                                       |
| `oidc_issuer_url`           | `str?`                                                     | `""`                      | Discovery issuer URL of your OIDC identity provider.                                                                                              |
| `oidc_client_id`            | `str?`                                                     | `""`                      | OAuth/OIDC client identifier.                                                                                                                     |
| `oidc_client_secret`        | `password?`                                                | `(secret)`                | OAuth/OIDC client secret.                                                                                                                         |
| `oidc_redirect_uri`         | `str?`                                                     | `""`                      | Callback redirect URI registered with the OIDC provider.                                                                                          |
| `mcp_auth_mode`             | `list(hybrid\|oidc\|apikey)?`                              | `hybrid`                  | Authentication mode used for the MCP endpoint.                                                                                                    |
| `mcp_resource_uri`          | `str?`                                                     | `""`                      | Canonical resource URI advertised for MCP authentication.                                                                                         |
| `mcp_oidc_default_scope`    | `str?`                                                     | `aegisbot:read`           | Default OAuth/OIDC scope for MCP clients.                                                                                                         |

## Documentation

Professional Telegram Group Defender — Advanced Security, Automated Moderation, and Community Management.
for Home Assistant.

## About

AegisBot is a comprehensive Telegram moderation bot that combines advanced antispam,
security scanning, and an AI-driven FAQ system based on group context. This app
packages the entire application (frontend dashboard and backend) into a single,
easy-to-install Home Assistant App.

## Installation

1. Add this repository to your Home Assistant App store
1. Install the "AegisBot" app
1. Configure the app (see configuration section below)
1. Start the app
1. Access AegisBot through the Home Assistant interface using Ingress

## Configuration

### Telegram Setup (Required)

**telegram_bot_token**: Telegram Bot API Token (required)

- Create a bot via [@BotFather](https://t.me/BotFather)
- Use `/newbot` and follow the prompts
- Copy the API token

**telegram_bot_username**: Telegram Bot Username (required)

- The username you set for your bot (without `@`)
- Configure domain via `/setdomain` in @BotFather for login widget

### GitHub Access

**github_token**: GitHub Personal Access Token (required for private repos)

- The AegisBot repository is currently **private**
- Supports both **Classic** (`ghp_`) and **Fine-grained** (`github_pat_`) tokens

#### How to Create a GitHub Token

##### Fine-grained Token (Recommended)

1. Visit: [https://github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new)
1. Configure:
   - **Token name**: `aegisbot-homeassistant-App`
   - **Repository access**: Select "Only select repositories" → `FaserF/AegisBot`
   - **Permissions**: "Contents" → "Read-only"
1. Copy the token (starts with `github_pat_`)

##### Classic Token

1. Visit: [https://github.com/settings/tokens](https://github.com/settings/tokens)
1. Generate new token (classic)
1. Select scope: `repo` (Full control of private repositories)
1. Copy the token (starts with `ghp_`)

**github_repo**: GitHub Repository (default: `FaserF/AegisBot`)

- Repository to download from (format: `owner/repo`)

### Version Control

**version**: Version to install

- Use `latest` to automatically install the newest release
- Specify a version tag like `v1.0.0` for a specific version

**developer_mode**: Development mode (default: `false`)

- Downloads the latest code from main branch on every restart
- ⚠️ **Only for development**: May include unstable features!

### Database Configuration

**PostgreSQL + `pgvector` is required exclusively** (SQLite is no longer supported).

Configure external PostgreSQL credentials under `database`:

- **postgresql_host**: Database server hostname
- **postgresql_port**: Database server port (default: `5432`)
- **postgresql_user**: Database username
- **postgresql_password**: Database password
- **postgresql_database**: Database name (default: `aegisbot`)

### OmniRoute AI Cascades & Safety

- **omniroute_base_url**: OpenAI-compatible OmniRoute gateway URL
- **omniroute_api_key**: API key for OmniRoute
- **ai_cascade_***: Model cascade aliases (`auto/fast`, `auto/smart`, `reasoning-latest`, `auto/coding`, `security-threat-cascade`, `vision-cascade`, `stt-latest`, `embed-latest`)
- **mcp_enabled**: Enable built-in MCP server (default: `true`)
- **outbound_blocked_chat_ids**: Comma-separated chat IDs blocked from automated outbound actions

### Zero-Token Frontend Build Fallback

During image builds, if `NODE_AUTH_TOKEN` / `github_token` is not supplied, the frontend build automatically falls back to public `FaserF/repo-template@v8` for `@faserf/*` UI assets.

### DM Workspace, Offline Cockpit & Group Vector Analytics

- **1:1 DM Thread Workspace**: Per-group threads and an RBAC-restricted Instance Admin thread, synced across Telegram Forum Topics (or inline group-switcher fallback) and the `/dashboard/workspace` web UI via `/api/v1/chats/threads` REST + SSE.
- **Dual-Mode Operation**: Autonomous AI administration with `sendMessageDraft` streaming when OmniRoute is healthy, and a complete zero-LLM **Offline Inline Cockpit** (`LocalIntentRouter`) when AI is disabled or unreachable.
- **60-Day Group Vector Analytics**: Redacted `vector(384)` HNSW + `TSVECTOR` GIN message indexing (`group_message_vectors`), cross-group spam clustering, recurring FAQ promotion, and GDPR `/privacy` self-service erasure.

### Application Settings

**project_name**: Display name (default: `AegisBot`)

**debug**: Debug mode (default: `false`)

**secret_key**: Encryption key (optional)

- Leave empty to auto-generate

### GitHub OAuth (Optional)

For dashboard authentication via GitHub:

- **github_client_id**: OAuth App Client ID
- **github_client_secret**: OAuth App Client Secret

### Advanced Options

**reset_database**: Reset all data (default: `false`)

- ⚠️ **DANGER**: This will DELETE ALL DATA!
- Action cannot be undone

**log_level**: Logging verbosity (default: `info`)

## Example Configuration

### Basic Setup

```yaml
version: 'latest'
github_token: '<your-github-token>'
telegram_bot_token: '<your-telegram-bot-token>'
telegram_bot_username: 'YourBotName'
log_level: info

> Full documentation: [AegisBot/DOCS.md](https://github.com/FaserF/hassio-addons/blob/master/AegisBot/DOCS.md)

## Recent Changelog

## 0.8.1 (2026-12-23)

### ✨ New Features

- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### 🐛 Bug Fixes

- **addons:** Fix EntraMirror SC2164 and AegisBot missing translations ([4dfa7279e](https://github.com/FaserF/hassio-addons/commit/4dfa7279e))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **version:** Downgrade 5 unbuilt addon versions before release rebuild ([734e9717e](https://github.com/FaserF/hassio-addons/commit/734e9717e))
- **deps:** Update dependency openai to v3.74.1 ([#1588](https://github.com/FaserF/hassio-addons/issues/1588)) ([b9a5e7768](https://github.com/FaserF/hassio-addons/commit/b9a5e7768))
- ⬆️ Update dependency python-multipart to v0.0.37 ([#1559](https://github.com/FaserF/hassio-addons/issues/1559)) ([743903e10](https://github.com/FaserF/hassio-addons/commit/743903e10))
- **deps:** Update dependency webauthn to v3.1.0 ([#1591](https://github.com/FaserF/hassio-addons/issues/1591)) ([7280ef8f8](https://github.com/FaserF/hassio-addons/commit/7280ef8f8))
- ⬆️ Update dependency google-genai to v3.12.0 ([#1556](https://github.com/FaserF/hassio-addons/issues/1556)) ([f82d66d22](https://github.com/FaserF/hassio-addons/commit/f82d66d22))
- ⬆️ Update dependency fastapi to v0.168.3 ([#1566](https://github.com/FaserF/hassio-addons/issues/1566)) ([5e5d92967](https://github.com/FaserF/hassio-addons/commit/5e5d92967))

## 0.8.0 (2026-12-17)

### 🔧 Maintenance

- ⬆️ Update dependency qrcode to v8.3.1 ([#1554](https://github.com/FaserF/hassio-addons/issues/1554)) ([a98207662](https://github.com/FaserF/hassio-addons/commit/a98207662))
- ⬆️ Update dependency openai to v3.72.0 ([#1555](https://github.com/FaserF/hassio-addons/issues/1555)) ([e05aec06a](https://github.com/FaserF/hassio-addons/commit/e05aec06a))
- ⬆️ Update dependency google-genai to v3.11.0 ([#1551](https://github.com/FaserF/hassio-addons/issues/1551)) ([454274b94](https://github.com/FaserF/hassio-addons/commit/454274b94))
- ⬆️ Update dependency qrcode to v8.3 ([#1543](https://github.com/FaserF/hassio-addons/issues/1543)) ([b715bf1be](https://github.com/FaserF/hassio-addons/commit/b715bf1be))
- ⬆️ Update dependency uvicorn to v0.58.0 ([#1544](https://github.com/FaserF/hassio-addons/issues/1544)) ([1f85a27ea](https://github.com/FaserF/hassio-addons/commit/1f85a27ea))
- ⬆️ Update dependency google-genai to v3.10.0 ([#1540](https://github.com/FaserF/hassio-addons/issues/1540)) ([955ae4e49](https://github.com/FaserF/hassio-addons/commit/955ae4e49))
- ⬆️ Update dependency openai to v3.71.0 ([#1541](https://github.com/FaserF/hassio-addons/issues/1541)) ([f1d8c21fd](https://github.com/FaserF/hassio-addons/commit/f1d8c21fd))

## 0.7.8 (2026-12-16)

### ✨ New Features

- **auth,oidc:** Add optional OIDC SSO, MCP metadata proxy, oauth2-proxy toggles, and remove wealth_ui ([cbf640457](https://github.com/FaserF/hassio-addons/commit/cbf640457))

### 🔧 Maintenance

- ⬆️ Update dependency PyYAML to v6.0.5 ([#1516](https://github.com/FaserF/hassio-addons/issues/1516)) ([1d79d4c10](https://github.com/FaserF/hassio-addons/commit/1d79d4c10))
- ⬆️ Update dependency openai to v3.69.1 ([#1518](https://github.com/FaserF/hassio-addons/issues/1518)) ([84cd0ac7f](https://github.com/FaserF/hassio-addons/commit/84cd0ac7f))
- ⬆️ Update dependency fastapi to v0.168.1 ([#1514](https://github.com/FaserF/hassio-addons/issues/1514)) ([628fc0b44](https://github.com/FaserF/hassio-addons/commit/628fc0b44))
- ⬆️ Update dependency openai to v3.69.0 ([#1513](https://github.com/FaserF/hassio-addons/issues/1513)) ([6c19cd800](https://github.com/FaserF/hassio-addons/commit/6c19cd800))
- ⬆️ Update dependency uvicorn to v0.57.0 ([#1511](https://github.com/FaserF/hassio-addons/issues/1511)) ([441345562](https://github.com/FaserF/hassio-addons/commit/441345562))

## 0.7.7 (2026-12-12)

### 🔧 Maintenance

- ⬆️ Update dependency pyotp to v2.12.5 ([#1481](https://github.com/FaserF/hassio-addons/issues/1481)) ([ce06a678](https://github.com/FaserF/hassio-addons/commit/ce06a678))

## 0.7.6 (2026-12-12)

### 🔧 Maintenance

- ⬆️ Update dependency fastapi to v0.168.0 ([#1483](https://github.com/FaserF/hassio-addons/issues/1483)) ([4e0b1551](https://github.com/FaserF/hassio-addons/commit/4e0b1551))

> Full changelog: [AegisBot/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/AegisBot/CHANGELOG.md)
```
