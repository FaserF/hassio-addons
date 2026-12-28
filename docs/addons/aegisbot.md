---
title: 'AegisBot'
description: 'Professional Telegram Group Defender — PostgreSQL + pgvector, OmniRoute AI Cascades, Automated Moderation, and Community Management.'
---

# AegisBot

> Professional Telegram Group Defender — PostgreSQL + pgvector, OmniRoute AI Cascades, Automated Moderation, and Community Management.

[Store Page](https://faserf.github.io/hassio-addons/store/aegisbot/) | [YAML Configurator](/hassio-addons/demo/?addon=aegisbot) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_aegisbot) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=aegisbot) | [Source](https://github.com/FaserF/hassio-addons/tree/master/AegisBot)

<!-- companion:start -->

> **Paired Integration (Auto-installed companion):** [`FaserF/ha-aegisbot`](https://faserf.github.io/ha-aegisbot/) (domain `aegisbot`) — [Docs](https://faserf.github.io/ha-aegisbot/) · [Issues](https://github.com/FaserF/ha-aegisbot/issues) · [Repository](https://github.com/FaserF/ha-aegisbot) <!-- eco:keep --> · Auto-installed on startup.

<!-- companion:end -->

## Overview & Runtime Metadata

| Property            | Value                                 |
| :------------------ | :------------------------------------ |
| **Slug**            | `aegisbot`                            |
| **Directory**       | `AegisBot`                            |
| **Version**         | `0.8.3`                               |
| **Category**        | AI & Automation                       |
| **Stage**           | `experimental`                        |
| **Architectures**   | `aarch64`, `amd64`                    |
| **Ingress**         | Yes (port `8077`)                     |
| **Startup / Init**  | `services` / `false`                  |
| **Host Network**    | `false`                               |
| **Mounted Folders** | `homeassistant_config:rw`, `share:rw` |

## Exposed Ports

| Container Port | Default Host Port | Description          |
| :------------- | :---------------- | :------------------- |
| `8077/tcp`     | `8077`            | Web Interface (HTTP) |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=aegisbot).

| Option                     | Type                                                       | Default                   | Description                                                                                                                                       |
| :------------------------- | :--------------------------------------------------------- | :------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `telegram_bot_token`       | `password?`                                                | `(secret)`                | API Token for your Telegram Bot from @BotFather.                                                                                                  |
| `telegram_bot_username`    | `str?`                                                     | `""`                      | Username of your Telegram bot (without @).                                                                                                        |
| `version`                  | `str`                                                      | `latest`                  | Version of AegisBot to install. Use 'latest' for the newest release, or specify a version tag like 'v0.1.2'.                                      |
| `github_token`             | `password?`                                                | `(secret)`                | Optional: Personal Access Token for accessing private repositories and private npm packages during frontend builds.                               |
| `github_repo`              | `str?`                                                     | `FaserF/AegisBot`         | GitHub repository to download from (format: owner/repo). Default: FaserF/AegisBot                                                                 |
| `auto_install_integration` | `bool?`                                                    | `true`                    | Automatically install or update the Home Assistant custom integration on startup.                                                                 |
| `developer_mode`           | `bool`                                                     | `false`                   | When enabled, the App will always download and use the latest code from the main branch on every restart. WARNING: May include unstable features! |
| `reset_database`           | `bool`                                                     | `false`                   | WARNING: Deletes all persistent app data! Requires 'reset_database_confirm'.                                                                      |
| `reset_database_confirm`   | `bool?`                                                    | `false`                   | Additional confirmation for database reset. Must be enabled together with 'reset_database'.                                                       |
| `log_level`                | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                    | Controls the verbosity of log output.                                                                                                             |
| `database`                 | `object`                                                   | `[object Object]`         | Configure the required PostgreSQL server with pgvector and pg_trgm extensions.                                                                    |
| `secret_key`               | `password?`                                                | `(secret)`                | Secret key for encryption and session management. Leave empty to auto-generate.                                                                   |
| `project_name`             | `str?`                                                     | `AegisBot`                | Display name for the application.                                                                                                                 |
| `debug`                    | `bool?`                                                    | `false`                   | Enable debug mode for detailed error messages.                                                                                                    |
| `demo_mode`                | `bool`                                                     | `false`                   | Enable the showcase mode with simulated data.                                                                                                     |
| `demo_mode_type`           | `list(ephemeral\|persistent)?`                             | `ephemeral`               | Choose between 'ephemeral' (UI-only) or 'persistent' (DB stress test) simulation.                                                                 |
| `omniroute_base_url`       | `str?`                                                     | `""`                      | Base URL of your OmniRoute gateway (e.g. <https://omniroute.example.com/v1>).                                                                     |
| `omniroute_api_key`        | `password?`                                                | `(secret)`                | API key used to authenticate against OmniRoute.                                                                                                   |
| `ai_cascade_fast`          | `str?`                                                     | `auto/fast`               | Cascade slug for intent gate and translation (default auto/fast).                                                                                 |
| `ai_cascade_smart`         | `str?`                                                     | `auto/smart`              | Cascade slug for grounded RAG answers (default auto/smart).                                                                                       |
| `ai_cascade_reasoning`     | `str?`                                                     | `reasoning-latest`        | Cascade slug for self-learning verification and root-cause analysis (default reasoning-latest).                                                   |
| `ai_cascade_coding`        | `str?`                                                     | `auto/coding`             | Cascade slug for logcat/stacktrace and regex diagnostics (default auto/coding).                                                                   |
| `ai_cascade_security`      | `str?`                                                     | `security-threat-cascade` | Cascade slug for threat and gray-zone moderation (default security-threat-cascade).                                                               |
| `ai_cascade_vision`        | `str?`                                                     | `vision-cascade`          | Cascade slug for image scanning and screenshot OCR (default vision-cascade).                                                                      |
| `ai_cascade_stt`           | `str?`                                                     | `stt-latest`              | Cascade slug for voice transcription (default stt-latest).                                                                                        |
| `ai_cascade_embed`         | `str?`                                                     | `embed-latest`            | Cascade slug for pgvector embeddings (default embed-latest).                                                                                      |
| `openai_api_key`           | `password?`                                                | `(secret)`                | Optional backward-compatibility key mapped to omniroute_api_key if empty.                                                                         |
| `openai_base_url`          | `str?`                                                     | `""`                      | Optional backward-compatibility URL mapped to omniroute_base_url if empty.                                                                        |
| `ai_model`                 | `str?`                                                     | `""`                      | Optional backward-compatibility model override mapped to OmniRoute.                                                                               |
| `security_scan_api_key`    | `password?`                                                | `(secret)`                | Optional additional API key for specialized security scanning.                                                                                    |
| `mcp_enabled`              | `bool?`                                                    | `true`                    | Enable the built-in MCP server endpoint.                                                                                                          |
| `release_type`             | `list(developer\|nightly\|pre-release\|stable)?`           | `stable`                  | Choose the update channel (stable, pre-release, nightly, developer).                                                                              |
| `first_admin_password`     | `password?`                                                | `(secret)`                | Initial password for the first admin user on startup. Leave empty to auto-generate.                                                               |
| `environment`              | `str?`                                                     | `production`              | Runtime environment (production, development, staging).                                                                                           |
| `default_locale`           | `str?`                                                     | `en`                      | Default language for the bot and dashboard (e.g., en, de).                                                                                        |
| `oidc_enabled`             | `bool?`                                                    | `false`                   | Enable OAuth/OIDC single sign-on authentication.                                                                                                  |
| `oidc_force_sso`           | `bool?`                                                    | `false`                   | Redirect all logins directly to the configured OIDC provider.                                                                                     |
| `oidc_provider_name`       | `str?`                                                     | `SSO via OIDC`            | Display name shown on the SSO login button.                                                                                                       |
| `oidc_issuer_url`          | `str?`                                                     | `""`                      | Discovery issuer URL of your OIDC identity provider.                                                                                              |
| `oidc_client_id`           | `str?`                                                     | `""`                      | OAuth/OIDC client identifier.                                                                                                                     |
| `oidc_client_secret`       | `password?`                                                | `(secret)`                | OAuth/OIDC client secret.                                                                                                                         |
| `oidc_redirect_uri`        | `str?`                                                     | `""`                      | Callback redirect URI registered with the OIDC provider.                                                                                          |
| `mcp_auth_mode`            | `list(hybrid\|oidc\|apikey)?`                              | `hybrid`                  | Authentication mode used for the MCP endpoint.                                                                                                    |
| `mcp_resource_uri`         | `str?`                                                     | `""`                      | Canonical resource URI advertised for MCP authentication.                                                                                         |
| `mcp_oidc_default_scope`   | `str?`                                                     | `aegisbot:read`           | Default OAuth/OIDC scope for MCP clients.                                                                                                         |
| `aegis_node_role`          | `list(primary\|standby)?`                                  | `standby`                 | Leader-lease role for shared PostgreSQL polling coordination (primary or standby).                                                                |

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
database:

> Full documentation: [Store Page](https://faserf.github.io/hassio-addons/store/aegisbot/)

## Recent Changelog

## 0.8.3 (2026-12-26)

### 🐛 Bug Fixes

- **fleet:** Fix supervisor URLs, add hassio_api/boot_loop_lock, scrub private URLs, tighten privileges ([0b333704b](https://github.com/FaserF/hassio-addons/commit/0b333704b))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([a115cb5c7](https://github.com/FaserF/hassio-addons/commit/a115cb5c7))
- **aegisbot:** Add en/de translations for aegis_node_role ([fa78f05b3](https://github.com/FaserF/hassio-addons/commit/fa78f05b3))

## 0.8.2 (2026-12-24)

### ✨ New Features

- **aegisbot:** Expose aegis_node_role option (default standby) for PG19 leader lease ([cfcd86ab7](https://github.com/FaserF/hassio-addons/commit/cfcd86ab7))
- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))
- **aegisbot:** Add zero-token repo-template@v8 fallback for @faserf/* frontend install ([ac8235fb7](https://github.com/FaserF/hassio-addons/commit/ac8235fb7))
- **aegisbot:** Enforce PostgreSQL+pgvector, OmniRoute cascades, and runtime fixes ([584db79f3](https://github.com/FaserF/hassio-addons/commit/584db79f3))

### 🐛 Bug Fixes

- **aegisbot,style:** Bump pydantic[email] to 2.14.4 for cp315-musllinux wheel and format python ([e17f47a31](https://github.com/FaserF/hassio-addons/commit/e17f47a31))
- **update:** Sync bash version normalizer fix from repo-template ([9218cea18](https://github.com/FaserF/hassio-addons/commit/9218cea18))
- **privacy:** Remove private tailnet IP/domain from AegisBot/translations/en.yaml ([db7f7b1db](https://github.com/FaserF/hassio-addons/commit/db7f7b1db))
- **privacy:** Remove private tailnet IP/domain from AegisBot/translations/de.yaml ([d1f84c666](https://github.com/FaserF/hassio-addons/commit/d1f84c666))
- **update:** Source-safe integration installer honouring HA_CONFIG_ROOT ([7f977c526](https://github.com/FaserF/hassio-addons/commit/7f977c526))

### 📚 Documentation

- **aegisbot:** Document DM workspace, offline cockpit, and 60d group vector analytics ([7d51bb634](https://github.com/FaserF/hassio-addons/commit/7d51bb634))
- **aegisbot:** Replace credential-like placeholders in DOCS.md ([4a84eb3e1](https://github.com/FaserF/hassio-addons/commit/4a84eb3e1))

### ♻️ Code Improvements

- **update:** Unify companion integration installer and release cache ([9e70ce66b](https://github.com/FaserF/hassio-addons/commit/9e70ce66b))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([8df6c7534](https://github.com/FaserF/hassio-addons/commit/8df6c7534))
- **aegisbot:** Pin faserf-ai-core to v8.10.0 release wheel ([c54659218](https://github.com/FaserF/hassio-addons/commit/c54659218))
- **aegisbot:** Remove obsolete outbound_blocked_chat_ids and add faserf-ai-core ([9608e6f25](https://github.com/FaserF/hassio-addons/commit/9608e6f25))
- **ci,docs:** Switch HA dev live test to repo-template@v8 and update AegisBot docs ([0d96d7266](https://github.com/FaserF/hassio-addons/commit/0d96d7266))

## 0.8.1 (2026-12-23)

### ✨ New Features

- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### 🐛 Bug Fixes

- **addons:** Fix EntraMirror SC2164 and AegisBot missing translations ([4dfa7279e](https://github.com/FaserF/hassio-addons/commit/4dfa7279e))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

> Full changelog: [AegisBot/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/AegisBot/CHANGELOG.md)
```
