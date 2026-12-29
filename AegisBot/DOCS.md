# Home Assistant App: AegisBot

<!-- companion:start -->

> **Paired Integration (Auto-installed companion):** [`FaserF/ha-aegisbot`](https://faserf.github.io/ha-aegisbot/) (domain `aegisbot`) — [Docs](https://faserf.github.io/ha-aegisbot/) · [Issues](https://github.com/FaserF/ha-aegisbot/issues) · [Repository](https://github.com/FaserF/ha-aegisbot) <!-- eco:keep --> · Auto-installed on startup.

<!-- companion:end -->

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

During image builds, if `NODE_AUTH_TOKEN` / `github_token` is not supplied, the frontend build automatically falls back to public `FaserF/repo-template@v12` for `@faserf/*` UI assets.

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
  postgresql_host: 'postgres'
  postgresql_port: 5432
  postgresql_user: 'aegisbot'
  postgresql_password: '<your-db-password>'
  postgresql_database: 'aegisbot'
omniroute_base_url: 'http://omniroute:20128/v1'
project_name: 'AegisBot'
debug: false
```

### Developer Mode

```yaml
version: 'latest'
github_token: 'ghp_your_github_token_here'
developer_mode: true
telegram_bot_token: '123456789:ABCdefGHIjklMNOpqrsTUVwxyz'
telegram_bot_username: 'YourBotName'
log_level: debug
database:
  postgresql_host: 'postgres'
  postgresql_port: 5432
  postgresql_user: 'aegisbot'
  postgresql_password: '<your-db-password>'
  postgresql_database: 'aegisbot'
debug: true
```

## 🌐 Network & Home Assistant Auto-Discovery

This Add-on uses **`host_network: true`** by default.

### Why is Host Network used?

- **mDNS / Zeroconf Multicast**: Home Assistant auto-discovery relies on link-local mDNS multicast packets (`224.0.0.251:5353` for `_ha-aegisbot._tcp.local.`).
- **Zero-Configuration Pairing**: Docker Bridge networks isolate multicast traffic from the Home Assistant host. By using host networking, AegisBot announces its presence on the local network so Home Assistant immediately detects it as a discovered device tile under **Settings ➔ Devices & Services**.
- **Port Usage**: The web interface and REST API listen on port `8077` (HTTP) and `8001` (Internal Uvicorn backend).

### 1-Click Home Assistant Integration Setup

1. Look for the automatically discovered **AegisBot** tile in **Settings ➔ Devices & Services** (or click **Add Integration** and search for **AegisBot**).
2. The integration automatically connects to the local instance (`http://127.0.0.1:8077` / `http://edfe50eb-aegisbot:8077`).
3. The secure API token generated at `/data/.api_token` is automatically pre-filled.
4. Click **Submit** to connect instantly.

## 📂 Folder Usage

This app uses the following folders:

- `/data`: Used for persistent storage of the AegisBot application data, including:
  - `logs/`: Application log files (`aegisbot.log`).
  - `plugins/`: Custom plugins for the bot.
  - `uploads/`: Files uploaded through the bot.
  - `.secret_key`: Automatically generated encryption key.
  - `.api_token`: Secure token generated for automated Home Assistant integration pairing.
- `/share`: Mapped for general use, but not used by the app by default.

## Support

For issues and feature requests:

- [GitHub Issues (Add-on Repository)](https://github.com/FaserF/hassio-addons/issues)
- [Home Assistant Community Forum](https://community.home-assistant.io/)

## License

This app uses the AegisBot project which is licensed under MIT.

## Authors

- Original AegisBot Project: FaserF
- Home Assistant App: FaserF

## Optional OIDC SSO & MCP OAuth 2.1

Enable `oidc_enabled: true` (keeping `oidc_force_sso: false` for local break-glass) and configure `oidc_issuer_url`, `oidc_client_id`, `oidc_client_secret`, and `mcp_auth_mode: hybrid|oidc|apikey` to authenticate both the Web UI and the built-in MCP server (`/.well-known/oauth-protected-resource`) against an external OIDC provider.
