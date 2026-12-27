# Antigravity Headless

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/antigravity-headless/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_antigravity-headless)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-1.6.3-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-antigravity-headless)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Headless Google Antigravity CLI (agy) on HA Trixie base with pre-installed HA integration/addon dev tools, optional integrated HA dev test instance, and ttyd Ingress.

📖 [Documentation](https://faserf.github.io/hassio-addons/store/antigravity-headless/) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

Headless Google Antigravity CLI (`agy`) running inside a persistent `tmux` session on a Debian Trixie base, complete with Home Assistant Ingress (`ttyd`), optional integrated HA dev test instance, and multi-account quota/ToS monitoring.

### ✨ Features

* **Persistent Named Remote Control**: Runs `agy remote-control start --name <canonical>` as a background daemon (with graceful `stop` on shutdown and canonical node naming via `ha_addon_base.node_naming`), keeping `tmux` as a clean shell instead of spawning random-suffix `agy --remote-control` duplicates.
* **Multi-Account & Cluster Sync**: Manages multiple Google accounts, Google Family quota/ToS reconciliation, and ToS-safe cluster peer syncing.
* **Local Telemetry & Token Guard**: Integrates `AGY-Context-Plugin` and `antigravity-token-guard` for local context/cost tracking and instant `429` exhaustion detection.
* **Pre-installed Dev CLI Tools**: Includes `ripgrep` (`rg`), `fd-find` (`fd`), GitHub CLI (`gh`), `uv`/`uvx`, and optional HA MCP + Paseo integration.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
additional_packages: []
agx_api_key: ''
agx_url: ''
agy_auth_home: /data/agy-auth
allow_turbo_mode: false
auto_backup_before_edit: true
auto_install_integration: true
auto_resume_tasks: true
auto_start_on_boot: true
auto_start_remote_control: false
auto_switch_via_cluster: true
auto_sync_integrations: true
auto_update_on_start: false
check_update_on_start: true
cluster_peers: ''
cluster_primary_node: ''
config_sync_repo: ''
config_sync_subpath: ''
cpu_priority: low
db_backend: auto
enable_agx_relay: true
enable_agy_suite: true
enable_command_guard: true
enable_compaction_watch: true
enable_faserf_theme: true
enable_fleet: true
enable_ha_dev_instance: false
enable_ha_harness: true
enable_ha_mcp: true
enable_issue_reporter: false
enable_model_bridge: false
enable_offload: true
enable_plugin_update_alerts: false
enable_prompt_optimizer: false
enable_safety_hooks: true
enable_scrum_plugin: true
enable_ssh_config_map: false
enable_stop_gate: true
enable_superpowers: true
enable_supervisor_helpers: true
enable_terminal_tab: true
enable_three_lens_review: true
execution_mode: auto
gemini_api_key: ''
github_projects_enabled: false
github_projects_number: 0
github_projects_owner: ''
github_projects_title: FaserF Fleet Scrum
github_projects_token: ''
github_token: ''
ha_dev_config_dir: /data/ha-dev-test
ha_dev_port: 8124
ha_mcp_token: ''
ha_mcp_url: ''
infisical_env: prod
infisical_key_secret_name: AGY_AUTH_ENCRYPTION_KEY
infisical_project_id: ''
infisical_token: ''
infisical_url: ''
install_design_skills: false
issue_reporter_mode: preview
issue_reporter_repo: FaserF/repo-template
local_admin_password: ''
local_qwen_health_url: ''
local_qwen_wake_timeout_s: 180
local_qwen_wake_token: ''
local_qwen_wake_url: ''
log_format: ha
log_level: info
mariadb_database: antigravity_headless
mariadb_host: ''
mariadb_password: ''
mariadb_port: 3306
mariadb_user: ''
max_memory_mb: 0
mcp_api_token: ''
mcp_enabled: false
mcp_read_only: false
mcphub_api_key: ''
mcphub_smart_routing: true
mcphub_url: ''
oidc_client_id: ''
oidc_client_secret: ''
oidc_force_sso: false
oidc_issuer_url: ''
oidc_provider_name: SSO via OIDC
oidc_redirect_uri: ''
oidc_seamless_sso: true
omniroute_api_key: ''
omniroute_discover_all: false
omniroute_models: []
omniroute_url: ''
paseo_api_key: ''
paseo_url: ''
power_save_on_battery: true
provider_probe_interval_s: 300
quotanap_auto_git_wip: true
quotanap_carbon_burn_rate_pct_hr: 45
quotanap_enabled: true
quotanap_max_burn_rate_pct_hr: 75
quotanap_max_session_weekly_pct: 15
quotanap_max_turn_pct: 8
relay_mode: 'off'
repo_template_branch: main
repo_template_url: https://github.com/FaserF/repo-template.git
scrum_auto_intake_github: false
scrum_fleet_routing: true
scrum_paseo_routing: true
scrum_quotanap_gate: true
ssh_config_source_dir: ''
ssh_map_keys: false
sync_accounts_on_start: true
sync_repo_template_agy: false
thermal_throttle_c: 42
ui_auth_mode: oidc
vector_embed_url: ''
vector_learn_lessons: true
vector_pg_database: hermes_memory
vector_pg_host: ''
vector_pg_password: ''
vector_pg_port: 5432
vector_pg_user: ''
vector_query_enabled: true
vector_sync_enabled: false
webhook_events: ''
webhook_secret: ''
webhook_urls: []
webhooks_enabled: true
working_directory: /homeassistant
```

---

## 🧩 External Plugins, Skills & Tools in Docker

| Component | Source / Author | License | Default | Purpose |
| :-- | :-- | :-- | :-- | :-- |
| **`faserf-agy-suite`** | [`FaserF/repo-template`](https://github.com/FaserF/repo-template) | MIT | Enabled (`enable_agy_suite`) | Unified plugin (`/fleet`, `/delegate`, `/fswarm`, `/swarm-review`, `/paseo`, `/a2a`, guardrails, 3-lens review) |
| **`superpowers`** | [`obra/superpowers`](https://github.com/obra/superpowers) (`v7.1.0`) | MIT | Enabled (`enable_superpowers`) | Brainstorming, planning, TDD, debugging, verification, code review & worktrees (`/opt/superpowers`) |
| **`antigravity-token-guard`** | [`zackruce/antigravity-token-guard`](https://github.com/zackruce/antigravity-token-guard) | — | Enabled | 5-layer token-saving & prompt-cache pipeline + `atg` CLI + 15m idle compaction cron |
| **`tokrim` (`tkr`)** | [`devxdh/tokrim`](https://github.com/devxdh/tokrim) (`1.14.1`) | — | Enabled | CLI/web output compaction hook |
| **`antigravity-usage-monitor`** | [`yuhuan-dev/antigravity-usage-monitor`](https://github.com/yuhuan-dev/antigravity-usage-monitor) | — | Enabled | Local usage monitor sidecar panel |
| **`AGY-Context-Plugin`** | [`blx10/AGY-Context-Plugin`](https://github.com/blx10/AGY-Context-Plugin) (based on [`ahmetdotsh/agy-context`](https://github.com/ahmetdotsh/agy-context)) | — | Enabled | Local SQLite/transcript context & cost telemetry |
| **`@fikrilal/agy-auth`** | [`@fikrilal/agy-auth`](https://www.npmjs.com/package/@fikrilal/agy-auth) (`0.5.6`) | — | Installed | Multi-account OAuth token helper |
| **`free-antigravity-cli`** | [`free-antigravity-cli`](https://www.npmjs.com/package/free-antigravity-cli) (`1.2.4`) | — | Installed | Local OpenAI-compatible model proxy |
| **`emil-design-eng`, `animate`, `fix-layout-shift`, `apple-design`** | [`emilkowalski/skills`](https://github.com/emilkowalski/skills) | MIT | Opt-in (`install_design_skills: false`) | UI/motion design-engineering skills vendored in `/opt/design-skills/` |
| **`impeccable`** | [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable) (incl. [`ehmo/platform-design-skills`](https://github.com/ehmo/platform-design-skills)) | Apache 2.0 / MIT | Opt-in (`install_design_skills: false`) | Interface design polish & platform references vendored in `/opt/design-skills/` |
| **`frontend-design`** | [`anthropics/skills`](https://github.com/anthropics/skills) | Apache 2.0 | Opt-in (`install_design_skills: false`) | Frontend UI design skill vendored in `/opt/design-skills/` |
| **`design-taste-frontend`** | [`Leonxlnx/taste-skill`](https://github.com/Leonxlnx/taste-skill) | MIT | Opt-in (`install_design_skills: false`) | Frontend taste & layout skill vendored in `/opt/design-skills/` |

See [DOCS.md](DOCS.md) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for full details and attribution.

---

## 👨‍💻 Credits & License

Thanks to all upstream authors listed above, plus [`yottabit42/antigravity_headless`](https://github.com/yottabit42/antigravity_headless) (foundational headless container design), [`BarYamin/antigravity-mobile-addon`](https://github.com/BarYamin/antigravity-mobile-addon) (mobile-first ACP Web UI & IBM Plex theme), [`oranmcclintock/quotanap`](https://github.com/oranmcclintock/quotanap) (quota-aware checkpointing schema), [`laijsg1/Hachimi`](https://github.com/laijsg1/Hachimi) (task-thread & zero-token heartbeat patterns), [`tsl0922/ttyd`](https://github.com/tsl0922/ttyd) (Web Terminal), and [`gitleaks/gitleaks`](https://github.com/gitleaks/gitleaks) (secret scanning).

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
