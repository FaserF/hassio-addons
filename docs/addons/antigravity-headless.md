---
title: 'Antigravity Headless'
description: 'Headless Google Antigravity CLI (agy) on HA Trixie base with pre-installed HA integration/addon dev tools, optional integrated HA dev test instance, and ttyd Ingress.'
---

# Antigravity Headless

> Headless Google Antigravity CLI (agy) on HA Trixie base with pre-installed HA integration/addon dev tools, optional integrated HA dev test instance, and ttyd Ingress.

[Open in Interactive App Store](/hassio-addons/demo/?addon=antigravity-headless) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_antigravity-headless) | [Source on GitHub](https://github.com/FaserF/hassio-addons/tree/master/antigravity-headless)

## Overview & Runtime Metadata

| Property            | Value                                                                                                                |
| :------------------ | :------------------------------------------------------------------------------------------------------------------- |
| **Slug**            | `antigravity-headless`                                                                                               |
| **Directory**       | `antigravity-headless`                                                                                               |
| **Version**         | `1.5.1`                                                                                                              |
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

| Option                             | Type                                                       | Default                | Description                                                                                                                                                                                                                                                    |
| :--------------------------------- | :--------------------------------------------------------- | :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `auto_start_remote_control`        | `bool`                                                     | `false`                | Automatically start agy --remote-control in the persistent tmux session on boot.                                                                                                                                                                               |
| `auto_start_on_boot`               | `bool?`                                                    | `true`                 | Automatically start Antigravity Headless services on boot and terminal launch.                                                                                                                                                                                 |
| `check_update_on_start`            | `bool?`                                                    | `true`                 | Run a non-blocking Antigravity CLI update check during startup.                                                                                                                                                                                                |
| `auto_update_on_start`             | `bool?`                                                    | `false`                | Automatically install newer Antigravity CLI versions during startup.                                                                                                                                                                                           |
| `power_save_on_battery`            | `bool?`                                                    | `true`                 | Throttle CPU usage and shorten idle timeouts when running on battery power.                                                                                                                                                                                    |
| `thermal_throttle_c`               | `int(30,65)?`                                              | `42`                   | Temperature threshold in Celsius at which CPU throttling engages.                                                                                                                                                                                              |
| `auto_switch_via_cluster`          | `bool?`                                                    | `true`                 | Allow cluster-coordinated account switching when quota runs low.                                                                                                                                                                                               |
| `sync_accounts_on_start`           | `bool?`                                                    | `true`                 | Synchronize missing OAuth accounts from authenticated cluster peers on startup.                                                                                                                                                                                |
| `auto_resume_tasks`                | `bool`                                                     | `true`                 | Automatically resume interrupted or unfinished Antigravity tasks on account switch and via the 24/7 local watchdog.                                                                                                                                            |
| `auto_install_integration`         | `bool`                                                     | `true`                 | Automatically install and update the ha-agy-headless custom integration in /homeassistant/custom_components.                                                                                                                                                   |
| `working_directory`                | `str`                                                      | `/homeassistant`       | Default directory for Antigravity chat sessions and the integrated terminal.                                                                                                                                                                                   |
| `execution_mode`                   | `list(default\|accept-edits\|auto\|turbo\|plan)`           | `auto`                 | Initial tool-approval policy for new sessions (default, accept-edits, auto, turbo, or plan).                                                                                                                                                                   |
| `allow_turbo_mode`                 | `bool`                                                     | `false`                | Allow unattended turbo execution without interactive tool approvals.                                                                                                                                                                                           |
| `enable_safety_hooks`              | `bool`                                                     | `true`                 | Enable pre-edit YAML backups, post-edit validation, and secrets guardrails.                                                                                                                                                                                    |
| `enable_faserf_theme`              | `bool?`                                                    | `true`                 | Enable the FaserF UI theme preset in the web interface.                                                                                                                                                                                                        |
| `auto_backup_before_edit`          | `bool`                                                     | `true`                 | Automatically back up Home Assistant YAML files to /data/backups before editing.                                                                                                                                                                               |
| `enable_ha_mcp`                    | `bool`                                                     | `true`                 | Auto-wire Home Assistant's built-in /api/mcp server when available.                                                                                                                                                                                            |
| `ha_mcp_url`                       | `str?`                                                     | `""`                   | Optional custom Home Assistant MCP or MCPHub endpoint URL (e.g. <http://mcphub:3000/mcp/home-assistant>).                                                                                                                                                      |
| `ha_mcp_token`                     | `password?`                                                | `(secret)`             | Optional Bearer token for the custom HA MCP endpoint.                                                                                                                                                                                                          |
| `auto_sync_integrations`           | `bool?`                                                    | `true`                 | Automatically synchronize configured integrations on startup.                                                                                                                                                                                                  |
| `mcphub_url`                       | `str?`                                                     | `""`                   | Base URL of the MCPHub gateway.                                                                                                                                                                                                                                |
| `mcphub_api_key`                   | `password?`                                                | `(secret)`             | Bearer API key for authenticating against MCPHub.                                                                                                                                                                                                              |
| `paseo_url`                        | `str?`                                                     | `""`                   | Base URL of the Paseo orchestrator endpoint.                                                                                                                                                                                                                   |
| `paseo_api_key`                    | `password?`                                                | `(secret)`             | API key for authenticating against Paseo.                                                                                                                                                                                                                      |
| `omniroute_url`                    | `str?`                                                     | `""`                   | Base URL of the OmniRoute OpenAI-compatible router.                                                                                                                                                                                                            |
| `omniroute_api_key`                | `password?`                                                | `(secret)`             | API key for authenticating against OmniRoute.                                                                                                                                                                                                                  |
| `omniroute_discover_all`           | `bool?`                                                    | `false`                | Expose all models reported by the OmniRoute endpoint.                                                                                                                                                                                                          |
| `omniroute_models`                 | `[str]`                                                    | `[]`                   | Optional comma-separated list of OmniRoute model IDs.                                                                                                                                                                                                          |
| `enable_model_bridge`              | `bool?`                                                    | `false`                | Enable optional free-antigravity-cli proxy to inject OmniRoute and agx models into /model and bottom pickers.                                                                                                                                                  |
| `agx_url`                          | `str?`                                                     | `""`                   | Optional URL of an external agx OpenAI-compatible gateway (e.g. <http://agx:18080>).                                                                                                                                                                           |
| `agx_api_key`                      | `password?`                                                | `(secret)`             | Optional Bearer API key for the agx gateway.                                                                                                                                                                                                                   |
| `enable_agx_relay`                 | `bool?`                                                    | `true`                 | Automatically wire the MCPHub /mcp/agx endpoint alongside MCPHub smart routing.                                                                                                                                                                                |
| `enable_ha_harness`                | `bool?`                                                    | `true`                 | Install Home Assistant rules, skills, and YAML hooks (defaults to true in HA add-on mode, false in standalone Docker).                                                                                                                                         |
| `install_design_skills`            | `bool?`                                                    | `true`                 | Install curated UI, motion, and layout-shift prevention skills (emil-design-eng, animate, fix-layout-shift, apple-design, impeccable, frontend-design, design-taste-frontend) into .gemini/config/skills/. Disable to remove only those managed skill folders. |
| `mcphub_smart_routing`             | `bool?`                                                    | `true`                 | Route MCPHub connections through /mcp/$smart unless an explicit /mcp subpath is already configured.                                                                                                                                                            |
| `github_token`                     | `password?`                                                | `(secret)`             | Optional GitHub personal access token for repository operations.                                                                                                                                                                                               |
| `enable_terminal_tab`              | `bool`                                                     | `true`                 | Proxy ttyd into the Web UI Terminal tab for direct shell access.                                                                                                                                                                                               |
| `gemini_api_key`                   | `password?`                                                | `(secret)`             | Optional Gemini API key (leave empty to use Google OAuth sign-in).                                                                                                                                                                                             |
| `config_sync_repo`                 | `str?`                                                     | `""`                   | Optional Git repository URL to sync custom Antigravity rules, skills, plugins, and settings on startup.                                                                                                                                                        |
| `config_sync_subpath`              | `str?`                                                     | `""`                   | Optional subdirectory inside the config sync repository (e.g. fleet/antigravity-config).                                                                                                                                                                       |
| `enable_supervisor_helpers`        | `bool`                                                     | `true`                 | Enable ha-dev Supervisor API helpers for logs and config checks.                                                                                                                                                                                               |
| `enable_ha_dev_instance`           | `bool`                                                     | `false`                | Automatically initialize and start an isolated Home Assistant Dev Test instance.                                                                                                                                                                               |
| `ha_dev_port`                      | `port?`                                                    | `8124`                 | TCP port for the integrated Home Assistant Dev Test instance.                                                                                                                                                                                                  |
| `ha_dev_config_dir`                | `str?`                                                     | `/data/ha-dev-test`    | Persistent directory for the integrated Home Assistant Dev Test instance.                                                                                                                                                                                      |
| `additional_packages`              | `[str]`                                                    | `[]`                   | Debian packages to install and persist across container rebuilds.                                                                                                                                                                                              |
| `max_memory_mb`                    | `int?`                                                     | `0`                    | Optional memory limit (0 = auto).                                                                                                                                                                                                                              |
| `cpu_priority`                     | `list(normal\|low\|idle)?`                                 | `low`                  | Process scheduling priority for Home Assistant stability.                                                                                                                                                                                                      |
| `log_level`                        | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                 | Add-on log verbosity.                                                                                                                                                                                                                                          |
| `ui_auth_mode`                     | `list(disabled\|oidc\|password\|both)`                     | `oidc`                 | Authentication mode used for the web interface.                                                                                                                                                                                                                |
| `local_admin_password`             | `password?`                                                | `(secret)`             | Optional local administrator password for web UI authentication.                                                                                                                                                                                               |
| `oidc_force_sso`                   | `bool?`                                                    | `false`                | Disable local password login and enforce OIDC sign-in.                                                                                                                                                                                                         |
| `oidc_seamless_sso`                | `bool?`                                                    | `true`                 | Automatically redirect unauthenticated users to the OIDC provider.                                                                                                                                                                                             |
| `oidc_provider_name`               | `str?`                                                     | `SSO via OIDC`         | Display name for the OIDC sign-in provider.                                                                                                                                                                                                                    |
| `oidc_issuer_url`                  | `str?`                                                     | `""`                   | Issuer or discovery URL of the OIDC provider.                                                                                                                                                                                                                  |
| `oidc_client_id`                   | `str?`                                                     | `""`                   | Client identifier registered with the OIDC provider.                                                                                                                                                                                                           |
| `oidc_client_secret`               | `password?`                                                | `(secret)`             | Client secret registered with the OIDC provider.                                                                                                                                                                                                               |
| `oidc_redirect_uri`                | `str?`                                                     | `""`                   | Optional callback URL override for OIDC authentication.                                                                                                                                                                                                        |
| `db_backend`                       | `list(auto\|sqlite\|mariadb)?`                             | `auto`                 | Database backend used for persistent state (sqlite or mariadb).                                                                                                                                                                                                |
| `mariadb_host`                     | `str?`                                                     | `""`                   | Hostname or IP address of the MariaDB server.                                                                                                                                                                                                                  |
| `mariadb_port`                     | `port?`                                                    | `3306`                 | TCP port of the MariaDB server.                                                                                                                                                                                                                                |
| `mariadb_user`                     | `str?`                                                     | `""`                   | Username for connecting to MariaDB.                                                                                                                                                                                                                            |
| `mariadb_password`                 | `password?`                                                | `(secret)`             | Password for the MariaDB user.                                                                                                                                                                                                                                 |
| `mariadb_database`                 | `str?`                                                     | `antigravity_headless` | Database name when using the MariaDB backend.                                                                                                                                                                                                                  |
| `cluster_peers`                    | `str?`                                                     | `""`                   | Optional comma-separated peer node URLs for cluster coordination.                                                                                                                                                                                              |
| `cluster_primary_node`             | `str?`                                                     | `""`                   | Optional node ID given highest priority for the sole ready account and highest-value tier (Ultra &gt; Pro &gt; Pro Trial &gt; Plus &gt; Free).                                                                                                                 |
| `quotanap_enabled`                 | `bool?`                                                    | `true`                 | Enable quota-aware throttling and automatic checkpointing.                                                                                                                                                                                                     |
| `quotanap_max_session_weekly_pct`  | `int(1,100)?`                                              | `15`                   | Weekly quota usage ceiling per session before throttling.                                                                                                                                                                                                      |
| `quotanap_max_burn_rate_pct_hr`    | `int(5,500)?`                                              | `75`                   | Maximum overall hourly quota burn rate threshold.                                                                                                                                                                                                              |
| `quotanap_carbon_burn_rate_pct_hr` | `int(5,500)?`                                              | `45`                   | Maximum hourly quota burn rate allowed for Carbon models.                                                                                                                                                                                                      |
| `quotanap_max_turn_pct`            | `int(1,100)?`                                              | `8`                    | Maximum quota percentage permitted for a single turn.                                                                                                                                                                                                          |
| `quotanap_auto_git_wip`            | `bool?`                                                    | `true`                 | Automatically commit work-in-progress changes before pausing.                                                                                                                                                                                                  |
| `mcp_enabled`                      | `bool?`                                                    | `false`                | Opt-in Streamable HTTP MCP server exposed at /api/mcp (disabled by default).                                                                                                                                                                                   |
| `mcp_api_token`                    | `password?`                                                | `(secret)`             | Dedicated Bearer/?token= secret protecting /api/mcp (auto-generated if empty when enabled).                                                                                                                                                                    |
| `mcp_read_only`                    | `bool?`                                                    | `false`                | When enabled, hides and rejects all mutating MCP tools.                                                                                                                                                                                                        |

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
- **Hardware Telemetry & Fast Cached `/status`**: Pure-stdlib `hardware_probe.py` exposes CPU/RAM/disk/battery/thermal metrics; `/status` uses non-blocking cached usage summaries with normalized `usage_7d`/`usage_30d` snake_case keys and dict-typed `subagent_stats`.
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

Full integration reference (Reverse-WS `/api/agy_headless/ws/node`, `agy-ctl join`, `agy-phone`, `sleeping_idle`, and `agy_headless.wake_node`): [`FaserF/ha-agy-headless/docs/android17-avf.md`](https://github.com/FaserF/ha-agy-headless/blob/main/docs/android17-avf.md).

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
action:
  - service: telegram_bot.send_message
    data:
      chat_id: !secret telegram_chat_id
      parse_mode: html
      title: '🟢 Antigravity Quota Back Online'
      message: |
        {% set outage_h = ((now() - trigger.from_state.last_changed).total_seconds() / 3600) | round(1) %}
        ✅ First account has Gemini quota again after <b>{{ outage_h }} h</b> outage!
        👤 Active: {{ states('sensor.antigravity_headless_active_account') }} ({{ states('sensor.antigravity_headless_gemini_quota') }}%)
        📊 Healthy Pool: {{ states('sensor.antigravity_headless_healthy_accounts') }}
```

---

## Built-in Opt-In MCP Server (`/api/mcp`)

Enable the standardized Streamable HTTP MCP server (`faserf-addon-sdk`, JSON-RPC 2.0) by setting:

> Full documentation: [antigravity-headless/DOCS.md](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/DOCS.md)

## Recent Changelog

## 1.5.1 (2026-12-24)

### ✨ New Features

- **antigravity-headless:** Add A2A, hardware probe, agy-fleet plugin, prompt runner, unified linters (1.5.1) ([b375883e8](https://github.com/FaserF/hassio-addons/commit/b375883e8))
- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))
- **mcp:** Add opt-in Streamable HTTP MCP servers to antigravity-headless and media-hub ([1c23eb725](https://github.com/FaserF/hassio-addons/commit/1c23eb725), [9f6f119a5](https://github.com/FaserF/hassio-addons/commit/9f6f119a5))
- **antigravity-headless:** Add opt-in Primary Cluster Server tier & sole-account priority ([7b2abf32c](https://github.com/FaserF/hassio-addons/commit/7b2abf32c))

### 🐛 Bug Fixes

- **antigravity-headless:** Construct Hassio bridge CIDR dynamically for private-data guard ([7fd5ef467](https://github.com/FaserF/hassio-addons/commit/7fd5ef467))
- **antigravity-headless:** Include cli_version in all install_latest_cli responses ([8effa0894](https://github.com/FaserF/hassio-addons/commit/8effa0894))
- **antigravity-headless,ci:** Restart remote-control on switch, prevent duplicate tmux daemon, fix mypy narrowing ([b1e3da068](https://github.com/FaserF/hassio-addons/commit/b1e3da068))
- **antigravity-headless:** Add missing EN/DE translations for Android/power-save options ([0f3ca389d](https://github.com/FaserF/hassio-addons/commit/0f3ca389d))
- **antigravity-headless:** Resolve remaining ShellCheck SC2329 and SC2016 notes ([6e54881e7](https://github.com/FaserF/hassio-addons/commit/6e54881e7))
- **antigravity-headless:** Handle non-root config.env, systemd socket activation, and OTA branch fallback ([869df434d](https://github.com/FaserF/hassio-addons/commit/869df434d))
- **antigravity-headless:** Drop redundant utf-8 encode arg (UP012) and rebuild dist ([9dd57d5cf](https://github.com/FaserF/hassio-addons/commit/9dd57d5cf))
- **antigravity-headless:** Resolve CI/ShellCheck/line-limit checks and update 1.5.0 docs ([6e32fd915](https://github.com/FaserF/hassio-addons/commit/6e32fd915))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([d1ae63367](https://github.com/FaserF/hassio-addons/commit/d1ae63367))

## 1.5.0 (2026-12-23)

### ✨ New Features

- **antigravity-headless:** Centralize remote naming, Android OTA/power-save/autodiscovery, and bump to 1.5.0 ([07267cb1f](https://github.com/FaserF/hassio-addons/commit/07267cb1f))
- **antigravity-headless:** Add local zero-API account events, overview API, and cluster event sync ([44b733edd](https://github.com/FaserF/hassio-addons/commit/44b733edd))
- **antigravity-headless:** Add native Android 17 AVF installer, ADB onboarding, cluster_sync daemon & CLI version check ([743d8e879](https://github.com/FaserF/hassio-addons/commit/743d8e879))
- **antigravity-headless:** Auto-refresh FaserF Dark v3 live mascot scene on startup ([83a3d6a06](https://github.com/FaserF/hassio-addons/commit/83a3d6a06))
- **antigravity-headless:** Default FaserF Dark v2 theme with opt-out and restart auto-update ([5136425c1](https://github.com/FaserF/hassio-addons/commit/5136425c1))
- **antigravity-headless:** Integrate tokrim, FaserF Dark theme, and Renovate tracking ([d4feef607](https://github.com/FaserF/hassio-addons/commit/d4feef607))

### 🐛 Bug Fixes

- **antigravity-headless:** Disable agy -p ok ToS probe for zero-token local checks ([00db3af45](https://github.com/FaserF/hassio-addons/commit/00db3af45))
- **antigravity-headless:** Clamp dynamic_red_floor_pct to 100.0 ([d2e4ff8c9](https://github.com/FaserF/hassio-addons/commit/d2e4ff8c9))
- **antigravity-headless:** Read OmniRoute/AGX fallback from options.json in agy wrapper ([49b47be1c](https://github.com/FaserF/hassio-addons/commit/49b47be1c))
- **antigravity-headless:** Fix E402 import order and add missing EN/DE translations ([c874ed37f](https://github.com/FaserF/hassio-addons/commit/c874ed37f))
- **antigravity-headless:** Resolve ShellCheck SC2337 in entrypoint.sh ([4194c9cd7](https://github.com/FaserF/hassio-addons/commit/4194c9cd7))
- **addons:** Add missing EntraMirror OIDC translations and serialize agy usage probes ([8464275ad](https://github.com/FaserF/hassio-addons/commit/8464275ad))

### 📚 Documentation

- **docs:** Fix markdownlint blank lines and move fastapi import below skip ([af7aca01e](https://github.com/FaserF/hassio-addons/commit/af7aca01e))

### ♻️ Code Improvements

- **update:** Unify companion integration installer and release cache ([9e70ce66b](https://github.com/FaserF/hassio-addons/commit/9e70ce66b))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([339b149b2](https://github.com/FaserF/hassio-addons/commit/339b149b2))
- **sync:** Integrate local WIP (.shared, media-hub, antigravity-headless, wiki.js3 cleanup) ([#1619](https://github.com/FaserF/hassio-addons/issues/1619)) ([43112a1ea](https://github.com/FaserF/hassio-addons/commit/43112a1ea))

## 1.4.0 (2026-12-22)

### ✨ New Features

> Full changelog: [antigravity-headless/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/CHANGELOG.md)
