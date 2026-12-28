---
title: 'Antigravity Headless'
description: 'Headless Google Antigravity CLI (agy) on HA Trixie base with pre-installed HA integration/addon dev tools, optional integrated HA dev test instance, and ttyd Ingress.'
---

# Antigravity Headless

> Headless Google Antigravity CLI (agy) on HA Trixie base with pre-installed HA integration/addon dev tools, optional integrated HA dev test instance, and ttyd Ingress.

[Store Page](https://faserf.github.io/hassio-addons/store/antigravity-headless/) | [YAML Configurator](/hassio-addons/demo/?addon=antigravity-headless) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_antigravity-headless) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=antigravity-headless) | [Source](https://github.com/FaserF/hassio-addons/tree/master/antigravity-headless)

<!-- companion:start -->

> **Paired Integration (Auto-installed companion):** [`FaserF/ha-agy-headless`](https://faserf.github.io/ha-agy-headless/) (domain `agy_headless`) — [Docs](https://faserf.github.io/ha-agy-headless/) · [Issues](https://github.com/FaserF/ha-agy-headless/issues) · [Repository](https://github.com/FaserF/ha-agy-headless) <!-- eco:keep --> · Auto-installed on startup.

<!-- companion:end -->

## Overview & Runtime Metadata

| Property            | Value                                                                                                                |
| :------------------ | :------------------------------------------------------------------------------------------------------------------- |
| **Slug**            | `antigravity-headless`                                                                                               |
| **Directory**       | `antigravity-headless`                                                                                               |
| **Version**         | `1.6.2`                                                                                                              |
| **Category**        | AI & Automation                                                                                                      |
| **Stage**           | `stable`                                                                                                             |
| **Architectures**   | `aarch64`, `amd64`                                                                                                   |
| **Ingress**         | No                                                                                                                   |
| **Startup / Init**  | `services` / `false`                                                                                                 |
| **Host Network**    | `false`                                                                                                              |
| **Mounted Folders** | `app_config:rw`, `homeassistant_config:rw`, `share:rw`, `ssl:rw`, `local_apps:rw`, `all_app_configs:rw`, `backup:rw` |

## Exposed Ports

| Container Port | Default Host Port | Description                                          |
| :------------- | :---------------- | :--------------------------------------------------- |
| `7681/tcp`     | `7681`            | Unified FastAPI, Web UI & Cluster Sync API           |
| `8124/tcp`     | `8124`            | Optional Integrated Home Assistant Dev Test Instance |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=antigravity-headless).

| Option                             | Type                                                       | Default                                       | Description                                                                                                                                                                                                                                                    |
| :--------------------------------- | :--------------------------------------------------------- | :-------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `auto_start_remote_control`        | `bool`                                                     | `false`                                       | Automatically start agy --remote-control in the persistent tmux session on boot.                                                                                                                                                                               |
| `auto_start_on_boot`               | `bool?`                                                    | `true`                                        | Automatically start Antigravity Headless services on boot and terminal launch.                                                                                                                                                                                 |
| `check_update_on_start`            | `bool?`                                                    | `true`                                        | Run a non-blocking Antigravity CLI update check during startup.                                                                                                                                                                                                |
| `auto_update_on_start`             | `bool?`                                                    | `false`                                       | Automatically install newer Antigravity CLI versions during startup.                                                                                                                                                                                           |
| `power_save_on_battery`            | `bool?`                                                    | `true`                                        | Throttle CPU usage and shorten idle timeouts when running on battery power.                                                                                                                                                                                    |
| `thermal_throttle_c`               | `int(30,65)?`                                              | `42`                                          | Temperature threshold in Celsius at which CPU throttling engages.                                                                                                                                                                                              |
| `auto_switch_via_cluster`          | `bool?`                                                    | `true`                                        | Allow cluster-coordinated account switching when quota runs low.                                                                                                                                                                                               |
| `sync_accounts_on_start`           | `bool?`                                                    | `true`                                        | Synchronize missing OAuth accounts from authenticated cluster peers on startup.                                                                                                                                                                                |
| `auto_resume_tasks`                | `bool`                                                     | `true`                                        | Automatically resume interrupted or unfinished Antigravity tasks on account switch and via the 24/7 local watchdog.                                                                                                                                            |
| `auto_install_integration`         | `bool`                                                     | `true`                                        | Automatically install and update the ha-agy-headless custom integration in /homeassistant/custom_components.                                                                                                                                                   |
| `working_directory`                | `str`                                                      | `/homeassistant`                              | Default directory for Antigravity chat sessions and the integrated terminal.                                                                                                                                                                                   |
| `execution_mode`                   | `list(default\|accept-edits\|auto\|turbo\|plan)`           | `auto`                                        | Initial tool-approval policy for new sessions (default, accept-edits, auto, turbo, or plan).                                                                                                                                                                   |
| `allow_turbo_mode`                 | `bool`                                                     | `false`                                       | Allow unattended turbo execution without interactive tool approvals.                                                                                                                                                                                           |
| `enable_safety_hooks`              | `bool`                                                     | `true`                                        | Enable pre-edit YAML backups, post-edit validation, and secrets guardrails.                                                                                                                                                                                    |
| `enable_agy_suite`                 | `bool?`                                                    | `true`                                        | Install and configure the unified faserf-agy-suite plugin on startup.                                                                                                                                                                                          |
| `enable_faserf_theme`              | `bool?`                                                    | `true`                                        | Enable the FaserF UI theme preset in the web interface.                                                                                                                                                                                                        |
| `enable_offload`                   | `bool?`                                                    | `true`                                        | Enable token-saving offload hints and routing helpers (OmniRoute, Paseo, AGX).                                                                                                                                                                                 |
| `enable_fleet`                     | `bool?`                                                    | `true`                                        | Enable multi-node Fleet/A2A discovery and delegation tools.                                                                                                                                                                                                    |
| `enable_prompt_optimizer`          | `bool?`                                                    | `false`                                       | Enable lossless OmniRoute prompt optimization in the PreInvocation hook.                                                                                                                                                                                       |
| `relay_mode`                       | `list(off\|omniroute\|paseo\|agx)?`                        | `off`                                         | Quota fallback relay target (off, omniroute, paseo, or agx).                                                                                                                                                                                                   |
| `enable_command_guard`             | `bool?`                                                    | `true`                                        | Block destructive shell/git bypasses and prompt on risky git clean/force-push commands via faserf-agy-suite.                                                                                                                                                   |
| `enable_stop_gate`                 | `bool?`                                                    | `true`                                        | Check git diff hygiene and docs/{adr,bdr}/INDEX.md parity before finishing turns (with 2x loop-breaker).                                                                                                                                                       |
| `enable_compaction_watch`          | `bool?`                                                    | `true`                                        | Prompt for /compact with a structured Preserve block once active transcript size exceeds 550 KB.                                                                                                                                                               |
| `enable_three_lens_review`         | `bool?`                                                    | `true`                                        | Enable independent Plan, Blind Diff, and Acceptance review runners in /swarm-review Phase 5.                                                                                                                                                                   |
| `enable_plugin_update_alerts`      | `bool?`                                                    | `false`                                       | Opt-in 24h cached release check for faserf-agy-suite updates on SessionStart (disabled by default).                                                                                                                                                            |
| `auto_backup_before_edit`          | `bool`                                                     | `true`                                        | Automatically back up Home Assistant YAML files to /data/backups before editing.                                                                                                                                                                               |
| `enable_ha_mcp`                    | `bool`                                                     | `true`                                        | Auto-wire Home Assistant's built-in /api/mcp server when available.                                                                                                                                                                                            |
| `ha_mcp_url`                       | `str?`                                                     | `""`                                          | Optional custom Home Assistant MCP or MCPHub endpoint URL (e.g. <http://mcphub:3000/mcp/home-assistant>).                                                                                                                                                      |
| `ha_mcp_token`                     | `password?`                                                | `(secret)`                                    | Optional Bearer token for the custom HA MCP endpoint.                                                                                                                                                                                                          |
| `auto_sync_integrations`           | `bool?`                                                    | `true`                                        | Automatically synchronize configured integrations on startup.                                                                                                                                                                                                  |
| `mcphub_url`                       | `str?`                                                     | `""`                                          | Base URL of the MCPHub gateway.                                                                                                                                                                                                                                |
| `mcphub_api_key`                   | `password?`                                                | `(secret)`                                    | Bearer API key for authenticating against MCPHub.                                                                                                                                                                                                              |
| `paseo_url`                        | `str?`                                                     | `""`                                          | Base URL of the Paseo orchestrator endpoint.                                                                                                                                                                                                                   |
| `paseo_api_key`                    | `password?`                                                | `(secret)`                                    | API key for authenticating against Paseo.                                                                                                                                                                                                                      |
| `omniroute_url`                    | `str?`                                                     | `""`                                          | Base URL of the OmniRoute OpenAI-compatible router.                                                                                                                                                                                                            |
| `omniroute_api_key`                | `password?`                                                | `(secret)`                                    | API key for authenticating against OmniRoute.                                                                                                                                                                                                                  |
| `omniroute_discover_all`           | `bool?`                                                    | `false`                                       | Expose all models reported by the OmniRoute endpoint.                                                                                                                                                                                                          |
| `omniroute_models`                 | `[str]`                                                    | `[]`                                          | Optional comma-separated list of OmniRoute model IDs.                                                                                                                                                                                                          |
| `enable_model_bridge`              | `bool?`                                                    | `false`                                       | Enable optional free-antigravity-cli proxy to inject OmniRoute and agx models into /model and bottom pickers.                                                                                                                                                  |
| `local_qwen_wake_url`              | `str?`                                                     | `""`                                          | Optional webhook or HTTP POST endpoint to wake the sleeping local Qwen worker on demand.                                                                                                                                                                       |
| `local_qwen_wake_token`            | `password?`                                                | `(secret)`                                    | Optional bearer token sent when calling the local Qwen wake or health endpoint.                                                                                                                                                                                |
| `local_qwen_health_url`            | `str?`                                                     | `""`                                          | Optional OpenAI-compatible health or /models endpoint for local Qwen worker probing.                                                                                                                                                                           |
| `local_qwen_wake_timeout_s`        | `int(30,600)?`                                             | `180`                                         | Maximum time to wait for the local Qwen worker to become healthy after triggering wake.                                                                                                                                                                        |
| `provider_probe_interval_s`        | `int(60,3600)?`                                            | `300`                                         | Interval between background health probes for AGX, OmniRoute, and local Qwen providers.                                                                                                                                                                        |
| `agx_url`                          | `str?`                                                     | `""`                                          | Optional URL of an external agx OpenAI-compatible gateway (e.g. <http://agx:18080>).                                                                                                                                                                           |
| `agx_api_key`                      | `password?`                                                | `(secret)`                                    | Optional Bearer API key for the agx gateway.                                                                                                                                                                                                                   |
| `enable_agx_relay`                 | `bool?`                                                    | `true`                                        | Automatically wire the MCPHub /mcp/agx endpoint alongside MCPHub smart routing.                                                                                                                                                                                |
| `enable_ha_harness`                | `bool?`                                                    | `true`                                        | Install Home Assistant rules, skills, and YAML hooks (defaults to true in HA add-on mode, false in standalone Docker).                                                                                                                                         |
| `install_design_skills`            | `bool?`                                                    | `true`                                        | Install curated UI, motion, and layout-shift prevention skills (emil-design-eng, animate, fix-layout-shift, apple-design, impeccable, frontend-design, design-taste-frontend) into .gemini/config/skills/. Disable to remove only those managed skill folders. |
| `mcphub_smart_routing`             | `bool?`                                                    | `true`                                        | Route MCPHub connections through /mcp/$smart unless an explicit /mcp subpath is already configured.                                                                                                                                                            |
| `github_token`                     | `password?`                                                | `(secret)`                                    | Optional GitHub personal access token for repository operations.                                                                                                                                                                                               |
| `enable_terminal_tab`              | `bool`                                                     | `true`                                        | Proxy ttyd into the Web UI Terminal tab for direct shell access.                                                                                                                                                                                               |
| `gemini_api_key`                   | `password?`                                                | `(secret)`                                    | Optional Gemini API key (leave empty to use Google OAuth sign-in).                                                                                                                                                                                             |
| `config_sync_repo`                 | `str?`                                                     | `""`                                          | Optional Git repository URL to sync custom Antigravity rules, skills, plugins, and settings on startup.                                                                                                                                                        |
| `config_sync_subpath`              | `str?`                                                     | `""`                                          | Optional subdirectory inside the config sync repository (e.g. fleet/antigravity-config).                                                                                                                                                                       |
| `sync_repo_template_agy`           | `bool?`                                                    | `false`                                       | Opt-in dynamic sync of FaserF/repo-template .agents/rules, .agents/skills, and playbooks on boot, every 6 hours, and via API. Overrides matching rule/skill names as the authoritative SSoT.                                                                   |
| `repo_template_url`                | `str?`                                                     | `https://github.com/FaserF/repo-template.git` | Git URL for dynamic Antigravity template rule/skill sync (defaults to FaserF/repo-template).                                                                                                                                                                   |
| `repo_template_branch`             | `str?`                                                     | `main`                                        | Git branch or tag to track for dynamic Antigravity template rule/skill sync.                                                                                                                                                                                   |
| `enable_ssh_config_map`            | `bool?`                                                    | `false`                                       | Opt-in mapping of an existing SSH config directory into the Antigravity environment.                                                                                                                                                                           |
| `ssh_config_source_dir`            | `str?`                                                     | `""`                                          | Source directory containing SSH configuration files to map when enabled.                                                                                                                                                                                       |
| `ssh_map_keys`                     | `bool?`                                                    | `false`                                       | Also map private SSH keys from the configured source directory (read-only).                                                                                                                                                                                    |
| `enable_supervisor_helpers`        | `bool`                                                     | `true`                                        | Enable ha-dev Supervisor API helpers for logs and config checks.                                                                                                                                                                                               |
| `enable_ha_dev_instance`           | `bool`                                                     | `false`                                       | Automatically initialize and start an isolated Home Assistant Dev Test instance.                                                                                                                                                                               |
| `ha_dev_port`                      | `port?`                                                    | `8124`                                        | TCP port for the integrated Home Assistant Dev Test instance.                                                                                                                                                                                                  |
| `ha_dev_config_dir`                | `str?`                                                     | `/data/ha-dev-test`                           | Persistent directory for the integrated Home Assistant Dev Test instance.                                                                                                                                                                                      |
| `additional_packages`              | `[str]`                                                    | `[]`                                          | Debian packages to install and persist across container rebuilds.                                                                                                                                                                                              |
| `max_memory_mb`                    | `int?`                                                     | `0`                                           | Optional memory limit (0 = auto).                                                                                                                                                                                                                              |
| `cpu_priority`                     | `list(normal\|low\|idle)?`                                 | `low`                                         | Process scheduling priority for Home Assistant stability.                                                                                                                                                                                                      |
| `log_level`                        | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                                        | Add-on log verbosity.                                                                                                                                                                                                                                          |
| `log_format`                       | `list(ha\|json\|text)?`                                    | `ha`                                          | Structured output format for backend logs (ha, json, or text).                                                                                                                                                                                                 |
| `enable_issue_reporter`            | `bool?`                                                    | `false`                                       | Enable opt-in redacted GitHub issue draft/submission reporting.                                                                                                                                                                                                |
| `issue_reporter_mode`              | `list(preview\|comment_on_duplicate\|auto_submit)?`        | `preview`                                     | Handling mode for issue reports (preview, comment_on_duplicate, or auto_submit).                                                                                                                                                                               |
| `issue_reporter_repo`              | `str?`                                                     | `FaserF/repo-template`                        | Target GitHub repository (owner/name) for issue reports.                                                                                                                                                                                                       |
| `ui_auth_mode`                     | `list(disabled\|oidc\|password\|both)`                     | `oidc`                                        | Authentication mode used for the web interface.                                                                                                                                                                                                                |
| `local_admin_password`             | `password?`                                                | `(secret)`                                    | Optional local administrator password for web UI authentication.                                                                                                                                                                                               |
| `oidc_force_sso`                   | `bool?`                                                    | `false`                                       | Disable local password login and enforce OIDC sign-in.                                                                                                                                                                                                         |
| `oidc_seamless_sso`                | `bool?`                                                    | `true`                                        | Automatically redirect unauthenticated users to the OIDC provider.                                                                                                                                                                                             |
| `oidc_provider_name`               | `str?`                                                     | `SSO via OIDC`                                | Display name for the OIDC sign-in provider.                                                                                                                                                                                                                    |
| `oidc_issuer_url`                  | `str?`                                                     | `""`                                          | Issuer or discovery URL of the OIDC provider.                                                                                                                                                                                                                  |
| `oidc_client_id`                   | `str?`                                                     | `""`                                          | Client identifier registered with the OIDC provider.                                                                                                                                                                                                           |
| `oidc_client_secret`               | `password?`                                                | `(secret)`                                    | Client secret registered with the OIDC provider.                                                                                                                                                                                                               |
| `oidc_redirect_uri`                | `str?`                                                     | `""`                                          | Optional callback URL override for OIDC authentication.                                                                                                                                                                                                        |
| `db_backend`                       | `list(auto\|sqlite\|mariadb)?`                             | `auto`                                        | Database backend used for persistent state (sqlite or mariadb).                                                                                                                                                                                                |
| `mariadb_host`                     | `str?`                                                     | `""`                                          | Hostname or IP address of the MariaDB server.                                                                                                                                                                                                                  |
| `mariadb_port`                     | `port?`                                                    | `3306`                                        | TCP port of the MariaDB server.                                                                                                                                                                                                                                |
| `mariadb_user`                     | `str?`                                                     | `""`                                          | Username for connecting to MariaDB.                                                                                                                                                                                                                            |
| `mariadb_password`                 | `password?`                                                | `(secret)`                                    | Password for the MariaDB user.                                                                                                                                                                                                                                 |
| `mariadb_database`                 | `str?`                                                     | `antigravity_headless`                        | Database name when using the MariaDB backend.                                                                                                                                                                                                                  |
| `cluster_peers`                    | `str?`                                                     | `""`                                          | Optional comma-separated peer node URLs for cluster coordination.                                                                                                                                                                                              |
| `cluster_primary_node`             | `str?`                                                     | `""`                                          | Optional node ID given highest priority for the sole ready account and highest-value tier (Ultra &gt; Pro &gt; Pro Trial &gt; Plus &gt; Free).                                                                                                                 |
| `quotanap_enabled`                 | `bool?`                                                    | `true`                                        | Enable quota-aware throttling and automatic checkpointing.                                                                                                                                                                                                     |
| `quotanap_max_session_weekly_pct`  | `int(1,100)?`                                              | `15`                                          | Weekly quota usage ceiling per session before throttling.                                                                                                                                                                                                      |
| `quotanap_max_burn_rate_pct_hr`    | `int(5,500)?`                                              | `75`                                          | Maximum overall hourly quota burn rate threshold.                                                                                                                                                                                                              |
| `quotanap_carbon_burn_rate_pct_hr` | `int(5,500)?`                                              | `45`                                          | Maximum hourly quota burn rate allowed for Carbon models.                                                                                                                                                                                                      |
| `quotanap_max_turn_pct`            | `int(1,100)?`                                              | `8`                                           | Maximum quota percentage permitted for a single turn.                                                                                                                                                                                                          |
| `quotanap_auto_git_wip`            | `bool?`                                                    | `true`                                        | Automatically commit work-in-progress changes before pausing.                                                                                                                                                                                                  |
| `mcp_enabled`                      | `bool?`                                                    | `false`                                       | Opt-in Streamable HTTP MCP server exposed at /api/mcp (disabled by default).                                                                                                                                                                                   |
| `mcp_api_token`                    | `password?`                                                | `(secret)`                                    | Dedicated Bearer/?token= secret protecting /api/mcp (auto-generated if empty when enabled).                                                                                                                                                                    |
| `mcp_read_only`                    | `bool?`                                                    | `false`                                       | When enabled, hides and rejects all mutating MCP tools.                                                                                                                                                                                                        |
| `vector_sync_enabled`              | `bool?`                                                    | `false`                                       | Opt-in sync of Antigravity chat sessions and artifacts into PostgreSQL pgvector.                                                                                                                                                                               |
| `vector_query_enabled`             | `bool?`                                                    | `true`                                        | Enable semantic search queries against the PostgreSQL pgvector memory store.                                                                                                                                                                                   |
| `vector_learn_lessons`             | `bool?`                                                    | `true`                                        | Allow agents to persist durable lessons into the PostgreSQL pgvector memory store.                                                                                                                                                                             |
| `vector_pg_host`                   | `str?`                                                     | `""`                                          | Hostname or IP address of the PostgreSQL pgvector server.                                                                                                                                                                                                      |
| `vector_pg_port`                   | `port?`                                                    | `5432`                                        | TCP port of the PostgreSQL pgvector server.                                                                                                                                                                                                                    |
| `vector_pg_user`                   | `str?`                                                     | `""`                                          | Username for authenticating with the PostgreSQL pgvector database.                                                                                                                                                                                             |
| `vector_pg_password`               | `password?`                                                | `(secret)`                                    | Password for the PostgreSQL pgvector database user.                                                                                                                                                                                                            |
| `vector_pg_database`               | `str?`                                                     | `hermes_memory`                               | Database name used for PostgreSQL pgvector memory storage.                                                                                                                                                                                                     |
| `vector_embed_url`                 | `str?`                                                     | `""`                                          | Endpoint URL of the embedding service used to generate vector embeddings.                                                                                                                                                                                      |
| `agy_auth_home`                    | `str?`                                                     | `/data/agy-auth`                              | Persistent directory for encrypted agy-auth account snapshots and encryption.key.                                                                                                                                                                              |
| `infisical_url`                    | `str?`                                                     | `""`                                          | Optional Infisical URL used to automatically back up and restore agy-auth encryption.key.                                                                                                                                                                      |
| `infisical_token`                  | `password?`                                                | `(secret)`                                    | Optional Infisical API token with read/write access to the project secret.                                                                                                                                                                                     |
| `infisical_project_id`             | `str?`                                                     | `""`                                          | Optional Infisical project ID where agy-auth encryption.key is stored.                                                                                                                                                                                         |
| `infisical_env`                    | `str?`                                                     | `prod`                                        | Infisical environment slug (default prod).                                                                                                                                                                                                                     |
| `infisical_key_secret_name`        | `str?`                                                     | `AGY_AUTH_ENCRYPTION_KEY`                     | Secret name used in Infisical for agy-auth encryption.key (default AGY_AUTH_ENCRYPTION_KEY).                                                                                                                                                                   |
| `webhooks_enabled`                 | `bool?`                                                    | `true`                                        | Push real-time signed permission, question, quota, and lifecycle events to Hermes or Hub.                                                                                                                                                                      |
| `webhook_urls`                     | `[str]`                                                    | `[]`                                          | List of HTTP(S) webhook endpoints receiving signed AGY events.                                                                                                                                                                                                 |
| `webhook_secret`                   | `password?`                                                | `(secret)`                                    | HMAC-SHA256 signing secret sent in X-Agy-Signature header.                                                                                                                                                                                                     |
| `webhook_events`                   | `str?`                                                     | `""`                                          | Optional comma-separated event allowlist (empty sends all canonical events).                                                                                                                                                                                   |

## Documentation

Based on [`yottabit42/antigravity_headless`](https://github.com/yottabit42/antigravity_headless).

## Features

- Runs `agy --remote-control` inside a persistent `tmux` session named `agy` with centralized naming via `AGY_REMOTE_NAME` (precedence: explicit env / persisted `remote_name` → canonical node map → smart auto-naming; rename live via `POST /api/node/rename`).
- Home Assistant Ingress (and Standalone Docker `:7681`) serves `ttyd` attached to `tmux` (`agy-attach`) with an automatic sign-in wizard when no Google account is authenticated.
- **100% Local Telemetry via [`blx10/AGY-Context-Plugin`](https://github.com/blx10/AGY-Context-Plugin)**: Uses Bun (or Node.js 24 LTS fallback) + local SQLite/transcripts + official `agy usage --json` without direct Google API scraping.
- **5-Layer Token & Prompt-Cache Protection via [`zackruce/antigravity-token-guard`](https://github.com/zackruce/antigravity-token-guard)**: Automatically installs fail-open `PreInvocation`/`PreToolUse` hooks, `outline.py` & `run_bounded.py`, global `atg` CLI (`atg report`, `atg doctor`, `atg test`), and a 15-minute `idle_compact.py` cron job while preserving `AGY-Context-Plugin` statusLine and full-resolution Vision inputs.
- **A2A Discovery & JSON-RPC 2.0 (`/.well-known/agent.json`, `/a2a`)**: Publishes a public-safe dynamic AgentCard (hardware headroom, node capabilities, quota availability) and handles `agent/authenticatedExtendedCard`, `agents/status`, `agents/discover`, `a2a_list`, `sessions/list`, `message/send`, `tasks/send`, `tasks/get`, and `tasks/cancel`.
- **Unified Prompt Runner & Session Compaction**: `POST /api/sdk/run` and `/a2a` route through `execute_node_prompt` with a self-deadlock guard (`409 busy_active_turn` unless `allow_busy_fork=true`), optional auto-compact threshold, and `POST /api/sessions/{id}/compact` (`agy conversations compact --yes`).
- **Unified `faserf-agy-suite` Plugin**: Installed automatically by `setup-agy-governance.sh` to `${GEMINI_DIR}/config/plugins/faserf-agy-suite` (removing legacy standalone plugins such as `agy-fleet`), providing `/fleet`, `/delegate`, `/paseo`, `/a2a`, `/fswarm`, and `/swarm-review` via `suite_cli.py`.
- **Curated Design-Engineering Skills (`install_design_skills: true`)**: Vendors 7 UI/motion skills (`emil-design-eng`, `animate`, `fix-layout-shift`, `apple-design`, `impeccable`, `frontend-design`, `design-taste-frontend`) in `/opt/design-skills/` and installs them into `${GEMINI_DIR}/config/skills/`. Set `install_design_skills: false` to cleanly remove only those 7 managed folders.
- **Hardware Telemetry & Fast Cached `/status`**: Pure-stdlib `hardware_probe.py` exposes CPU/RAM/disk/battery/thermal metrics; `/status` uses warmed non-blocking cached usage summaries with English labels, `cost_30d_usd`, trimmed `top_models`/`top_projects`/`subagent_stats`, and normalized `usage_7d`/`usage_30d` snake_case keys.
- **Passive Zero-Token ToS Detection & Deadlock-Free Auto-Switch**: `run_agy_usage_json()` inspects `returncode`, `stderr`, and `ineligibleTiers` via `detect_cli_tos_error()` without invoking `agy -p ok` or direct CloudCode APIs. Passive `GET /status` polls never block local failover; nodes wait `60s` for an explicit `POST /switch` or `X-Agy-Auto-Switch-Claim: true` header and pre-switch-probe the chosen candidate account before switching.
- **Family Grouping & Cluster Sync**: Manual overrides live in `/data/family_groups.json` (synced across peers in `/cluster/sync` using newest `updated_at`), stale auto-assigned `family_*` stamps are cleared automatically, and shared quota/ToS state uses freshest-timestamp reconciliation.
- **Unified Autonomous Recovery (`recovery_engine.py`)**: Monitors ACP/WebUI, `tmux`, and Scrum tasks every 60s. Retries transient failures (`429`/quota with account switch, `5xx`/timeout/disconnect, stalled turn `> 15 min`) silently with backoff (`30s / 120s / 300s`, max 3 retries), resumes interrupted sessions in-place, and escalates Auth/ToS bans, destructive prompts, or exhausted retries via `recovery_status.last_recovery_escalation` (`POST /api/recovery/action` accepts `resume | switch | cancel`).
- **Live 5s ToS-Ban Watcher (`tos_log_watcher.py`) & OmniRoute `quotaInfo` Patch**: Watches `cli-*.log` every 5s for `reason=tos_violation` and `HTTP 403 ... violation of Terms of Service`, persists bans in `/data/tos_bans.json` (union-merged across cluster peers and immune to `agy usage --json` returning `100%`), immediately switches away, and resumes the affected `cascade_id`. `free-antigravity-proxy.mjs` idempotently injects `quotaInfo: { remainingFraction: 1.0 }` into custom OmniRoute/Local models so CLI 1.6.4+ never marks them `Out of quota`.
- **Unified Toolchain (Add-on & Standalone)**: Both `Dockerfile` and `Dockerfile-standalone` provide `/opt/ha-dev-venv` (`ruff`, `mypy`, `basedpyright`, `pytest`, `pytest-asyncio`, `pytest-cov`, `pytest-homeassistant-custom-component`, `fastapi`, `uvicorn`, `pydantic`), `shellcheck`, `shfmt`, `yamllint`, `yq`, `jq`, `rg`, `fd`, `gh`, `sqlite3`, `uv`/`uvx`, `ha`, `markdownlint-cli2`, `prettier`, and `eslint`.
- **Instant Local Quota Exhaustion Detection**: Watches local transcripts and `tmux` output for `429` / `RESOURCE_EXHAUSTED` without spamming `agy` CLI or APIs.
- **Opt-In Primary Cluster Server (`cluster_primary_node` / `CLUSTER_PRIMARY_NODE`)**: When enabled, the designated primary node always receives the sole ready account (other peers yield) and the highest-value healthy tier (`Free < Plus < Pro Trial < Pro < Ultra`).
- Persistent storage under `/data/root/.gemini` and `/data/workspaces` (`/root/GitHub`).
- Respects `log_level` (`trace`, `debug`, `info`, `notice`, `warning`, `error`, `fatal`) across entrypoint, `ttyd`, and the status server.

---

## Google Account Sign-In & Management

### Preferred Method (Home Assistant Integration)

1. Install and start the **Antigravity Headless** App (or Standalone Docker container).
2. Open **Settings → Devices & Services → Antigravity Home Assistant App → Configure → Manage Google Accounts** (or **Visit** to open the web terminal).
3. You can either:
   - Open the **Web Terminal** (Ingress panel or `http://<host>:7681`) — if no Google account is signed in yet, the terminal automatically displays the login banner and lets you press **Enter** to walk through `agy`'s interactive Google OAuth setup.
   - Or paste an existing `antigravity-oauth-token` JSON directly in the HA Integration UI, switch between multiple accounts, or log out with 1 click.

### Manual CLI Login (Standalone Docker)

```bash
docker exec -it antigravity-remote agy-attach
# Or run directly inside the container:
docker exec -it antigravity-remote agy
```

### Native Android 17+ (AVF Debian — Zero Docker)

Build and verify the single-file self-extracting installer directly from this add-on's source of truth:

```bash
python3 antigravity-headless/scripts/compile_android_release.py --output dist/
python3 antigravity-headless/scripts/check_zero_docker_android.py antigravity-headless/android dist/agy-headless-android.sh
```

Onboard an Android 17+ smartphone autonomously via ADB (checks battery safety, pushes `.sh` + `.sha256`, tunes phantom-process/Doze limits, stages `bootstrap.env` + `run-guest.sh`, launches `com.android.virtualization.terminal/.new2.ui.MainActivity`):

```bash
bash antigravity-headless/android/adb-onboard.sh \
  --serial <DEVICE_SERIAL> \
  --ha-url "https://your-ha-instance.example" \
  --cluster-token "<AGY_CLUSTER_TOKEN>" \
  --adb-proxy-ssh <LAN_HOST> \
  --adb-fallback-host <TAILNET_HOST>
```

Android node features (`agy-ctl` + socket-activatable `:7681` API `agy_android_api.py`):

- **OTA & CLI Updates**: `agy-ctl update --apply|--dry-run` (headless bundle OTA with SHA-256 verify, atomic `current` symlink swap, rollback) and `agy-ctl update-cli` / `check-update --auto-install`.
- **Autodiscovery & Bootstrap**: Publishes `_agy-headless._tcp.local.` via mDNS (`avahi-publish-service`) for zero-config Home Assistant discovery (`cluster_enabled=false` by default). Supports generic `--default-repo <owner/repo>`, `--remote-name <NAME>`, `--auto-discover-ha`, `--cluster-enabled`, and `--clean-chats`.
- **Battery-Saver Defaults**: `CPUQuota=30%` on battery (`25%` at `>=40°C`), `300s` battery / `1200s` charging idle timeout, `20%` critical battery shutdown, `120s` watchdog timer (`AccuracySec=30s`), and idle background quota probing disabled.

Full integration reference (Reverse-WS `/api/agy_headless/ws/node`, `agy-ctl join`, `agy-phone`, `sleeping_idle`, and `agy_headless.wake_node`): [`FaserF/ha-agy-headless/docs/android17-avf.md`](https://faserf.github.io/ha-agy-headless/android17-avf/).

---

## `config_sync_repo` Structure

Set `config_sync_repo` (and optional `config_sync_subpath`) to automatically sync shared rules, skills, plugins, and settings from a Git repository on startup.

Expected repository layout (either at repo root, inside `fleet/antigravity-config/`, or at your custom `config_sync_subpath`):

```text
your-config-repo/
├── AGENTS.md           # Synced to /root/.gemini/config/rules/FLEET_AGENTS.md
├── GEMINI.md           # Synced to /root/.gemini/GEMINI.md
├── settings.json       # Synced to /root/.gemini/config/fleet-settings.json
├── gitconfig           # Synced to /root/.gitconfig
├── sync-config.sh      # Optional custom sync script (overrides default copy if executable)
├── rules/              # Copied to /root/.gemini/config/rules/
├── skills/             # Copied to /root/.gemini/config/skills/
└── plugins/            # Copied to /root/.gemini/config/plugins/
```

Leave `config_sync_repo` empty (`""`) to disable external config syncing.

### Opt-In Dynamic `FaserF/repo-template` Sync (`sync_repo_template_agy`)

Enable dynamic syncing of `FaserF/repo-template` `.agents/rules/`, `.agents/skills/`, and `prompts/` (default: `false`):

```yaml
sync_repo_template_agy: true
repo_template_url: 'https://github.com/FaserF/repo-template.git'
repo_template_branch: 'main'
```

- In standalone Docker, set `SYNC_REPO_TEMPLATE_AGY=true` (optional `REPO_TEMPLATE_URL` / `REPO_TEMPLATE_BRANCH`).
- Syncs automatically on container boot/restart, every 6 hours via the supervised FastAPI loop, and on demand via `POST /api/config/sync-template` (`GET` returns manifest status).
- Acts as the authoritative SSoT (overwriting matching rule/skill names) and tracks managed items in `.repo-template-managed.json` so deleted upstream rules/skills are pruned automatically and disabling the flag removes only managed artifacts.

---

## 🙏 Credits

- **[`zackruce/antigravity-token-guard`](https://github.com/zackruce/antigravity-token-guard)** for the 5-layer zero-quality-loss token-saving & prompt-cache pipeline.
- **[`blx10/AGY-Context-Plugin`](https://github.com/blx10/AGY-Context-Plugin)** (based on [`ahmetdotsh/agy-context`](https://github.com/ahmetdotsh/agy-context)) for 100% local SQLite & transcript telemetry.
- **[`yottabit42/antigravity_headless`](https://github.com/yottabit42/antigravity_headless)** for the foundational headless container design.
- **[`tsl0922/ttyd`](https://github.com/tsl0922/ttyd)** for the Web Terminal.
- **[`laijsg1/Hachimi`](https://github.com/laijsg1/Hachimi)** for the scoped task-thread, event-collapser, zero-token heartbeat pre-check, failure-diagnostics, and context-checkpoint architecture patterns.

## Optional OIDC SSO

HA Ingress remains authenticated by Supervisor. For external subdomain exposure, set `oidc_enabled: true`, `oidc_force_sso: false`, `oidc_seamless_sso: true`, `oidc_issuer_url`, `oidc_client_id`, `oidc_client_secret`, and optionally `local_admin_password` for break-glass access (`/login?local=1`).

## Home Assistant Automation Example: First Account Quota Recovered (> 6h Outage)

```yaml
alias: 'Antigravity: First Account Quota Recovered (> 6h Outage)'
description: 'Notify via Telegram when the first account regains Gemini quota after > 6 hours with zero healthy accounts.'
mode: single
max_exceeded: silent
trigger:
  - platform: numeric_state
    entity_id: sensor.antigravity_headless_healthy_accounts
    above: 0
condition:
  - condition: template
    value_template: >
      {% set prev = trigger.from_state %}
      {{ prev is not none and (prev.state | int(-1) == 0) and (now() - prev.last_changed).total_seconds() >= 21600 }}
  - condition: template
    value_template: >
      {{ (now() - (state_attr(this.entity_id, 'last_triggered') | default(as_datetime(0), true))).total_seconds() > 900 }}

> Full documentation: [Store Page](https://faserf.github.io/hassio-addons/store/antigravity-headless/)

## Recent Changelog

## 1.6.2 (2026-12-26)

### ✨ New Features

- **antigravity-headless,ci:** Add agy-model-proxy with local Qwen wake & provider probe; raise release timeout to 45m ([6cbac46eb](https://github.com/FaserF/hassio-addons/commit/6cbac46eb))

### 🐛 Bug Fixes

- **antigravity-headless:** Run build-time npm with NODE_OPTIONS=--jitless to avoid QEMU arm64 SIGILL ([3a7ccf406](https://github.com/FaserF/hassio-addons/commit/3a7ccf406))
- **antigravity-headless:** Replace 3 silent except: pass with debug logs ([276f873b7](https://github.com/FaserF/hassio-addons/commit/276f873b7))

## 1.6.1 (2026-12-25)

### ✨ New Features

- **antigravity-headless:** Install gitleaks v8.30.1 in Docker images ([0eb6487c0](https://github.com/FaserF/hassio-addons/commit/0eb6487c0))
- **antigravity-headless:** Add preferred account pinning, auto-return, and verified remote-control restart ([180561147](https://github.com/FaserF/hassio-addons/commit/180561147))
- **antigravity-headless:** Wire unified logging routes and opt-in issue reporter options ([f013cde2c](https://github.com/FaserF/hassio-addons/commit/f013cde2c))

## 1.6.0 (2026-12-25)

### ✨ New Features

- **antigravity-headless:** Consolidate multi-account auth onto fikrilal/agy-auth ([#1649](https://github.com/FaserF/hassio-addons/issues/1649)) ([d09f87c01](https://github.com/FaserF/hassio-addons/commit/d09f87c01))
- **antigravity-headless:** Consolidate fleet plugin into faserf-agy-suite ([90e87483b](https://github.com/FaserF/hassio-addons/commit/90e87483b))
- **antigravity-headless:** Auto-install faserf-agy-offload plugin on startup ([6ff2a7835](https://github.com/FaserF/hassio-addons/commit/6ff2a7835))
- **antigravity-headless:** Add unified autonomous chat recovery engine and escalation API (1.5.6) ([93c078f2e](https://github.com/FaserF/hassio-addons/commit/93c078f2e))

### 🐛 Bug Fixes

- **antigravity-headless:** Prune FTS spam, empty ghosts, orphans, and untitled subagents ([635101a64](https://github.com/FaserF/hassio-addons/commit/635101a64))
- **antigravity-headless:** Patch OmniRoute quotaInfo, add live 5s ToS log watcher, in-place resume, and YAML sanitizer (1.5.7) ([6a2154266](https://github.com/FaserF/hassio-addons/commit/6a2154266))
- **antigravity-headless:** Passive ToS detection, deadlock-free auto-switch, family sync, and English compact stats (1.5.5) ([d9a02859f](https://github.com/FaserF/hassio-addons/commit/d9a02859f))
- **antigravity-headless:** Add missing en/de config translations ([472b00a33](https://github.com/FaserF/hassio-addons/commit/472b00a33))

### ♻️ Code Improvements

- **antigravity-headless:** Split oversized backend modules to <=500 lines ([8268ca027](https://github.com/FaserF/hassio-addons/commit/8268ca027))

## 1.5.7 (2026-12-24)

### 🐛 Bug Fixes

- **antigravity-headless:** Patch `free-antigravity-cli/dist/proxy.js` idempotently on startup to include `quotaInfo: { remainingFraction: 1.0 }` on custom OmniRoute/Local models so Antigravity CLI 1.6.4+ and Mobile App no longer display `Out of quota`.
- **antigravity-headless:** Add 5-second zero-API live ToS-ban watcher (`tos_log_watcher.py`) over `cli-*.log` with cluster-wide `/data/tos_bans.json` persistence (immune to `agy usage --json` returning `100%`), automatic switch-away, and in-place conversation resume.
- **antigravity-headless:** Fix `recovery_engine.execute_acp_resume()` to resume the exact interrupted `session_id` in-place instead of creating empty new chats.
- **antigravity-headless:** Sanitize malformed YAML sequence frontmatter in synced `rules/*.md` files inside `repo_template_sync.py` and `setup-agy-governance.sh`.

## 1.5.6 (2026-12-24)

### ✨ New Features

- **antigravity-headless:** Add unified autonomous chat monitoring and auto-resume engine (`recovery_engine.py`) covering ACP/WebUI sessions, `tmux` sessions, and Scrum tasks with backoff (`30s / 120s / 300s`, max 3 retries), stall detection (`> 15 min`), `POST /api/recovery/action`, and deduplicated `recovery_status` escalations on Auth/ToS/destructive prompts or exhausted retries.

## 1.5.5 (2026-12-24)

### 🐛 Bug Fixes

- **antigravity-headless:** Fix passive zero-token ToS/auth/rate-limit detection by parsing `agy usage --json` stderr/exit codes/`ineligibleTiers` instead of returning a hardcoded `ok` status, and remove the direct CloudCode probe fallback.
- **antigravity-headless:** Fix auto-switch deadlock where passive `GET /status` polls reset `last_ha_control_ts`; reduce local fallback grace to `60s` and pre-switch-probe candidate accounts before switching.

> Full changelog: [antigravity-headless/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/CHANGELOG.md)
```
