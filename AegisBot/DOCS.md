# Home Assistant App: AegisBot

Professional Telegram Group Defender — PostgreSQL + pgvector, OmniRoute AI Cascades, Automated Moderation, and Community Management for Home Assistant.

## About

AegisBot is a comprehensive Telegram moderation bot combining advanced antispam, security scanning, autonomous moderation, and a hybrid **PostgreSQL + pgvector** RAG knowledge base powered by **OmniRoute AI cascades**. This app packages both the frontend dashboard and backend API into a single Home Assistant App.

## Installation

1. Add this repository to your Home Assistant App store.
1. Install the "AegisBot" app.
1. Configure PostgreSQL (with `pgvector` and `pg_trgm` extensions), Telegram credentials, and OmniRoute endpoint (see below).
1. Start the app.
1. Access AegisBot through Home Assistant Ingress or port `8077`.

## Configuration

### Telegram Setup (Required)

- **telegram_bot_token**: Telegram Bot API Token from [@BotFather](https://t.me/BotFather).
- **telegram_bot_username**: Bot username without `@` (used for the login widget via `/setdomain`).

### Database Configuration (PostgreSQL + pgvector Required)

SQLite is no longer supported. Provide a reachable PostgreSQL instance with `pgvector` and `pg_trgm` extensions enabled:

- **database.postgresql_host**: Database server hostname or IP address (required).
- **database.postgresql_port**: PostgreSQL port (default: `5432`).
- **database.postgresql_user**: Database username (default: `aegisbot`).
- **database.postgresql_password**: Database password.
- **database.postgresql_database**: Database name (default: `aegisbot`).

### OmniRoute AI Cascades

All AI capabilities route through an OpenAI-compatible **OmniRoute** gateway:

- **omniroute_base_url**: Base URL of your OmniRoute gateway (e.g. `https://omniroute.example.com/v1`).
- **omniroute_api_key**: API key for OmniRoute.
- **ai_cascade_fast**: Fast intent/translation cascade (default: `auto/fast`).
- **ai_cascade_smart**: Grounded RAG chat cascade (default: `auto/smart`).
- **ai_cascade_reasoning**: Anti-poisoning self-learning verifier & root-cause cascade (default: `reasoning-latest`).
- **ai_cascade_coding**: Logcat/stacktrace & regex diagnostics cascade (default: `auto/coding`).
- **ai_cascade_security**: Threat & gray-zone moderation cascade (default: `security-threat-cascade`).
- **ai_cascade_vision**: Screenshot OCR & media threat scan cascade (default: `vision-cascade`).
- **ai_cascade_stt**: Speech-to-text transcription cascade (default: `stt-latest`).
- **ai_cascade_embed**: Embedding cascade for `pgvector` search (default: `embed-latest`).

Optional legacy compatibility fields (`openai_base_url`, `openai_api_key`, `ai_model`) are automatically mapped to OmniRoute if the primary fields are empty.

### MCP & Safety Controls

- **mcp_enabled**: Enable the built-in MCP server (default: `true`).
- **outbound_blocked_chat_ids**: Comma-separated Telegram chat IDs to hard-block from all outbound bot actions at runtime.

### GitHub Access & Version Control

- **github_token**: Optional GitHub PAT (`Contents: Read-only` for fine-grained or `repo` for classic) required for private repo downloads and npm registry access.
- **github_repo**: Repository to download from (default: `FaserF/AegisBot`).
- **version**: `latest` or a pinned release tag such as `v0.1.2`.
- **developer_mode**: When `true`, downloads and rebuilds `main` on restart.
- **auto_install_integration**: Auto-installs/updates the `FaserF/ha-aegisbot` custom integration according to **release_type** (`stable`, `pre-release`, `nightly`, `developer`).

### Application Settings

- **project_name**: Display name (default: `AegisBot`).
- **default_locale**: Default UI/bot language (default: `en`).
- **log_level**: Logging verbosity (default: `info`). Logs are persisted to `/data/aegisbot/logs/aegisbot.log`.
- **secret_key**: Optional encryption key (auto-generated in `/data/aegisbot/.secret_key` when empty).
- **debug**: Enable debug mode (default: `false`).
- **reset_database** / **reset_database_confirm**: Both must be `true` to wipe persistent app data.

## Example Configuration

```yaml
version: 'latest'
telegram_bot_token: '123456789:ABCdefGHIjklMNOpqrsTUVwxyz'
telegram_bot_username: 'YourBotName'
log_level: info
database:
  postgresql_host: '192.168.1.50'
  postgresql_port: 5432
  postgresql_user: 'aegisbot'
  postgresql_password: 'your-password'
  postgresql_database: 'aegisbot'
omniroute_base_url: 'https://omniroute.example.com/v1'
omniroute_api_key: 'your-omniroute-key'
mcp_enabled: true
project_name: 'AegisBot'
debug: false
```

## Network & Home Assistant Auto-Discovery

This Add-on uses **`host_network: true`** by default for mDNS/Zeroconf discovery (`_ha-aegisbot._tcp.local.` on port `8077`).

- Web interface & REST API: port `8077` (Nginx proxying `/api/`, `/bot`, `/file/bot`, `/health`, `/ready`, `/docs/built`, and `/.well-known/oauth-protected-resource` to internal Uvicorn on `127.0.0.1:8001`).
- Health check endpoint: `http://127.0.0.1:8077/api/v1/health`.

## Folder Usage

- `/data/aegisbot/logs/`: Persistent application logs (`aegisbot.log`).
- `/data/aegisbot/plugins/`: Custom plugins.
- `/data/aegisbot/uploads/`: Uploaded files.
- `/data/aegisbot/.secret_key`: Auto-generated encryption key.

## Optional OIDC SSO & MCP OAuth 2.1

Enable `oidc_enabled: true` (keeping `oidc_force_sso: false` for local break-glass) and configure `oidc_issuer_url`, `oidc_client_id`, `oidc_client_secret`, and `mcp_auth_mode: hybrid|oidc|apikey` to authenticate both the Web UI and MCP server against an external OIDC provider.

## Support & License

- [GitHub Issues](https://github.com/FaserF/hassio-addons/issues)
- Licensed under MIT. Maintained by **FaserF**.
