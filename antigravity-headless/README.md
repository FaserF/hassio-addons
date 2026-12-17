# Antigravity Headless

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/antigravity-headless/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_antigravity-headless)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-1.2.0-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-antigravity-headless)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Headless Google Antigravity CLI (agy) on HA Trixie base with pre-installed HA integration/addon dev tools, optional integrated HA dev test instance, and ttyd Ingress.

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

Headless Google Antigravity CLI (`agy`) running inside a persistent `tmux` session on a Debian Trixie base, complete with Home Assistant Ingress (`ttyd`), optional integrated HA dev test instance, and multi-account quota/ToS monitoring.

### ✨ Features

* **Persistent Remote Control**: Runs `agy --remote-control` inside `tmux` with web terminal Ingress and automatic OAuth sign-in wizard.
* **Multi-Account & Cluster Sync**: Manages multiple Google accounts, Google Family quota/ToS reconciliation, and ToS-safe cluster peer syncing.
* **Local Telemetry & Token Guard**: Integrates `AGY-Context-Plugin` and `antigravity-token-guard` for local context/cost tracking and instant `429` exhaustion detection.
* **Pre-installed Dev CLI Tools**: Includes `ripgrep` (`rg`), `fd-find` (`fd`), GitHub CLI (`gh`), `uv`/`uvx`, and optional HA MCP + Paseo integration.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
additional_packages: []
allow_turbo_mode: false
auto_backup_before_edit: true
auto_install_integration: true
auto_resume_tasks: true
auto_start_remote_control: false
auto_sync_integrations: true
cluster_peers: ''
config_sync_repo: https://github.com/FaserF/Jarvis
config_sync_subpath: fleet/antigravity-config
cpu_priority: low
db_backend: auto
enable_ha_dev_instance: false
enable_ha_mcp: true
enable_safety_hooks: true
enable_supervisor_helpers: true
enable_terminal_tab: true
execution_mode: auto
gemini_api_key: ''
github_token: ''
ha_dev_config_dir: /data/ha-dev-test
ha_dev_port: 8124
ha_mcp_token: ''
ha_mcp_url: ''
local_admin_password: ''
log_level: info
mariadb_database: antigravity_headless
mariadb_host: ''
mariadb_password: ''
mariadb_port: 3306
mariadb_user: ''
max_memory_mb: 0
mcphub_api_key: ''
mcphub_url: ''
oidc_client_id: ''
oidc_client_secret: ''
oidc_enabled: false
oidc_force_sso: false
oidc_issuer_url: ''
oidc_provider_name: SSO via OIDC
oidc_redirect_uri: ''
oidc_seamless_sso: true
paseo_api_key: ''
paseo_url: ''
working_directory: /homeassistant
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.

- **Chat UI & ACP Mobile UX**: Incorporates architecture and UX patterns from [BarYamin/antigravity-mobile-addon](https://github.com/BarYamin/antigravity-mobile-addon) (MIT License, incl. contributors such as `@domgrimm`).
- **QuotaNap Guardrails & Handoff**: Native Python engine schema-compatible with [oranmcclintock/quotanap](https://github.com/oranmcclintock/quotanap) (MIT License).
- See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for full notices.
