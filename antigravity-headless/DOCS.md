# Antigravity Headless Documentation

<!-- companion:start -->

> **Paired Integration (Auto-installed companion):** [`FaserF/ha-agy-headless`](https://faserf.github.io/ha-agy-headless/) (domain `agy_headless`) — [Docs](https://faserf.github.io/ha-agy-headless/) · [Issues](https://github.com/FaserF/ha-agy-headless/issues) · [Repository](https://github.com/FaserF/ha-agy-headless) <!-- eco:keep --> · Auto-installed on startup.

<!-- companion:end -->

Based on [`yottabit42/antigravity_headless`](https://github.com/yottabit42/antigravity_headless).

## Features

- Runs `agy remote-control start --name <canonical>` as a persistent background daemon (gracefully stopped on container `SIGTERM`/`SIGINT`) with centralized naming via `AGY_REMOTE_NAME` (precedence: explicit env / persisted `remote_name` → `ha_addon_base.node_naming` canonical map → smart auto-naming; rename live via `POST /api/node/rename`). `tmux` (`agy`) stays a plain shell and never spawns unnamed `agy --remote-control` fallback sessions.
- Home Assistant Ingress (and Standalone Docker `:7681`) serves `ttyd` attached to `tmux` (`agy-attach`) with an automatic sign-in wizard when no Google account is authenticated.
- **100% Local Telemetry via [`blx10/AGY-Context-Plugin`](https://github.com/blx10/AGY-Context-Plugin)**: Uses Bun (or Node.js 24 LTS fallback) + local SQLite/transcripts + official `agy usage --json` without direct Google API scraping.
- **5-Layer Token & Prompt-Cache Protection via [`zackruce/antigravity-token-guard`](https://github.com/zackruce/antigravity-token-guard)**: Automatically installs fail-open `PreInvocation`/`PreToolUse` hooks, `outline.py` & `run_bounded.py`, global `atg` CLI (`atg report`, `atg doctor`, `atg test`), and a 15-minute `idle_compact.py` cron job while preserving `AGY-Context-Plugin` statusLine and full-resolution Vision inputs.
- **A2A Discovery & JSON-RPC 2.0 (`/.well-known/agent.json`, `/a2a`)**: Publishes a public-safe dynamic AgentCard (hardware headroom, node capabilities, quota availability) and handles `agent/authenticatedExtendedCard`, `agents/status`, `agents/discover`, `a2a_list`, `sessions/list`, `message/send`, `tasks/send`, `tasks/get`, and `tasks/cancel`.
- **Unified Prompt Runner & Session Compaction**: `POST /api/sdk/run` and `/a2a` route through `execute_node_prompt` with a self-deadlock guard (`409 busy_active_turn` unless `allow_busy_fork=true`), optional auto-compact threshold, and `POST /api/sessions/{id}/compact` (`agy conversations compact --yes`).
- **Unified `faserf-agy-suite` Plugin**: Installed automatically by `setup-agy-governance.sh` to `${GEMINI_DIR}/config/plugins/faserf-agy-suite` (removing legacy standalone plugins such as `agy-fleet`), providing `/fleet`, `/delegate`, `/paseo`, `/a2a`, `/fswarm`, and `/swarm-review` via `suite_cli.py`.
- **`obra/superpowers` Plugin (`enable_superpowers: true`)**: Pre-baked at `/opt/superpowers` (`v7.1.0`, Renovate-pinned) and installed into `${GEMINI_DIR}/config/plugins/superpowers` on startup (set `enable_superpowers: false` to opt out). Covers brainstorming, planning, TDD, systematic debugging, verification before completion, code review, and git worktrees.
- **Curated Design-Engineering Skills (`install_design_skills: false`)**: Vendors 7 UI/motion skills (`emil-design-eng`, `animate`, `fix-layout-shift`, `apple-design`, `impeccable`, `frontend-design`, `design-taste-frontend`) in `/opt/design-skills/`. Defaults to `false` to avoid duplicating the opt-in design skills already bundled in `faserf-agy-suite/skills.disabled/`; set `install_design_skills: true` to install them into `${GEMINI_DIR}/config/skills/`.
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

## External Plugins, Skills & Bundled Tools

The Docker images (`Dockerfile` and `Dockerfile-standalone`) deploy the following external plugins, skills, and companion tools:

| Component                                                            | Upstream / Author                                                                                                                                                  | License          | Default                                 | Location / Activation                                                                           |
| :------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------- | :-------------------------------------- | :---------------------------------------------------------------------------------------------- |
| **`faserf-agy-suite`**                                               | [`FaserF/repo-template`](https://github.com/FaserF/repo-template)                                                                                                  | MIT              | Enabled (`enable_agy_suite`)            | Installed to `${GEMINI_DIR}/config/plugins/faserf-agy-suite` by `setup-agy-governance.sh`       |
| **`superpowers`**                                                    | [`obra/superpowers`](https://github.com/obra/superpowers) (`v7.1.0`, Renovate-pinned)                                                                              | MIT              | Enabled (`enable_superpowers`)          | Pre-baked at `/opt/superpowers`, installed to `${GEMINI_DIR}/config/plugins/superpowers`        |
| **`antigravity-token-guard`**                                        | [`zackruce/antigravity-token-guard`](https://github.com/zackruce/antigravity-token-guard)                                                                          | —                | Enabled                                 | Cloned to `/usr/local/share/antigravity/antigravity-token-guard` + `atg` CLI + 15m idle cron    |
| **`tokrim` (`tkr`)**                                                 | [`devxdh/tokrim`](https://github.com/devxdh/tokrim) (`1.14.1`, Renovate-pinned)                                                                                    | —                | Enabled                                 | Installed via `install-tokrim.sh` + auto-rewrite hooks initialized by `setup-agy-governance.sh` |
| **`antigravity-usage-monitor`**                                      | [`yuhuan-dev/antigravity-usage-monitor`](https://github.com/yuhuan-dev/antigravity-usage-monitor)                                                                  | —                | Enabled                                 | Cloned to `/usr/local/share/antigravity/usage-monitor` (`:7683` sidecar panel)                  |
| **`AGY-Context-Plugin`**                                             | [`blx10/AGY-Context-Plugin`](https://github.com/blx10/AGY-Context-Plugin) (based on [`ahmetdotsh/agy-context`](https://github.com/ahmetdotsh/agy-context))         | —                | Enabled                                 | Local SQLite/transcript context & cost telemetry                                                |
| **`@fikrilal/agy-auth`**                                             | [`@fikrilal/agy-auth`](https://www.npmjs.com/package/@fikrilal/agy-auth) (`0.5.6`)                                                                                 | —                | Installed                               | Global npm package for multi-account OAuth token management                                     |
| **`free-antigravity-cli`**                                           | [`free-antigravity-cli`](https://www.npmjs.com/package/free-antigravity-cli) (`1.2.4`)                                                                             | —                | Installed                               | Global npm package for local model proxy                                                        |
| **`gitleaks`**                                                       | [`gitleaks/gitleaks`](https://github.com/gitleaks/gitleaks) (`8.30.1`, Renovate-pinned)                                                                            | MIT              | Installed                               | `/usr/local/bin/gitleaks` secret scanner                                                        |
| **`emil-design-eng`, `animate`, `fix-layout-shift`, `apple-design`** | [`emilkowalski/skills`](https://github.com/emilkowalski/skills)                                                                                                    | MIT              | Opt-in (`install_design_skills: false`) | Vendored in `/opt/design-skills/`                                                               |
| **`impeccable`**                                                     | [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable) (platform refs from [`ehmo/platform-design-skills`](https://github.com/ehmo/platform-design-skills)) | Apache 2.0 / MIT | Opt-in (`install_design_skills: false`) | Vendored in `/opt/design-skills/`                                                               |
| **`frontend-design`**                                                | [`anthropics/skills`](https://github.com/anthropics/skills)                                                                                                        | Apache 2.0       | Opt-in (`install_design_skills: false`) | Vendored in `/opt/design-skills/`                                                               |
| **`design-taste-frontend`**                                          | [`Leonxlnx/taste-skill`](https://github.com/Leonxlnx/taste-skill)                                                                                                  | MIT              | Opt-in (`install_design_skills: false`) | Vendored in `/opt/design-skills/`                                                               |

> **Built-in HA harness skills** (`android-smartphone`, `ha-automations`, `ha-dashboards`, `ha-device-control`, `ha-diagnostics`, `ha-helpers`, `ha-notifications`, `quotanap`) live in `/opt/ha-agy-harness/skills/` and are maintained directly in this repository (with `quotanap` schema credit to `oranmcclintock/quotanap`).

---

## 🙏 Credits

- **[`obra/superpowers`](https://github.com/obra/superpowers)** (MIT, Jesse Vincent) — Brainstorming, planning, TDD, debugging, verification, code review, and worktree workflows.
- **[`zackruce/antigravity-token-guard`](https://github.com/zackruce/antigravity-token-guard)** — 5-layer zero-quality-loss token-saving & prompt-cache pipeline.
- **[`devxdh/tokrim`](https://github.com/devxdh/tokrim)** — CLI/web output compaction hook (`tkr`).
- **[`yuhuan-dev/antigravity-usage-monitor`](https://github.com/yuhuan-dev/antigravity-usage-monitor)** — Local usage monitor sidecar panel.
- **[`blx10/AGY-Context-Plugin`](https://github.com/blx10/AGY-Context-Plugin)** (based on [`ahmetdotsh/agy-context`](https://github.com/ahmetdotsh/agy-context)) — 100% local SQLite & transcript telemetry.
- **[`emilkowalski/skills`](https://github.com/emilkowalski/skills)** (MIT, Emil Kowalski), **[`pbakaus/impeccable`](https://github.com/pbakaus/impeccable)** (Apache 2.0, Paul Bakaus), **[`ehmo/platform-design-skills`](https://github.com/ehmo/platform-design-skills)** (MIT), **[`anthropics/skills`](https://github.com/anthropics/skills)** (Apache 2.0), and **[`Leonxlnx/taste-skill`](https://github.com/Leonxlnx/taste-skill)** (MIT) — Curated vendored design-engineering skills.
- **[`BarYamin/antigravity-mobile-addon`](https://github.com/BarYamin/antigravity-mobile-addon)** (MIT, incl. `@domgrimm`) — Mobile-first `agy acp` Web UI architecture and Minimal / IBM Plex theme.
- **[`oranmcclintock/quotanap`](https://github.com/oranmcclintock/quotanap)** (MIT) — Quota-aware checkpointing & `.quotanap/handoff.json` schema.
- **[`yottabit42/antigravity_headless`](https://github.com/yottabit42/antigravity_headless)** — Foundational headless container design.
- **[`tsl0922/ttyd`](https://github.com/tsl0922/ttyd)** — Web Terminal.
- **[`gitleaks/gitleaks`](https://github.com/gitleaks/gitleaks)** — Secret scanning.
- **[`laijsg1/Hachimi`](https://github.com/laijsg1/Hachimi)** — Scoped task-thread, event-collapser, zero-token heartbeat pre-check, failure-diagnostics, and context-checkpoint architecture patterns.

See also [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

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

```yaml
mcp_enabled: true
mcp_api_token: '' # Auto-generated in /data/.mcp_api_token when empty
mcp_read_only: false
```

- When `mcp_enabled: false` (default), `/api/mcp` returns HTTP `404`.
- Authenticate requests with `Authorization: Bearer <token>` or `?token=<token>`.
- Exposed tools cover node health (`agy_get_health_status`), quota status & ready ETAs (`agy_get_quota_status`, `agy_probe_quota`), accounts (`agy_list_accounts`, `agy_switch_account`, `agy_cluster_sync_accounts`, `agy_get_auto_switch_diagnostics`), sessions & dispatch (`agy_list_sessions`, `agy_resume_task`, `agy_run_prompt`), Scrum (`agy_list_scrum_tasks`, `agy_scrum_action`), and QuotaNap (`agy_get_quotanap_status`, `agy_quotanap_control`).

## Opt-in SSH Config Mapping

To keep container permissions strict while reusing host SSH aliases, `known_hosts`, and optional `id_*` keys, mount your host `.ssh` files read-only into a staging path and enable opt-in mapping:

| Add-on Option           | Env Var (Docker)        | Default                                           | Description                                                                              |
| :---------------------- | :---------------------- | :------------------------------------------------ | :--------------------------------------------------------------------------------------- |
| `enable_ssh_config_map` | `ENABLE_SSH_CONFIG_MAP` | `false`                                           | Copy `config` and `known_hosts` into `/root/.ssh` with `0700`/`0600` permissions.        |
| `ssh_config_source_dir` | `SSH_CONFIG_SOURCE_DIR` | `/run/secrets/ssh` (Docker) / `/config/.ssh` (HA) | Read-only source directory containing SSH files.                                         |
| `ssh_map_keys`          | `SSH_MAP_KEYS`          | `false`                                           | Also copy `id_*` key files (`0600` private, `0644` `.pub`), skipping `authorized_keys*`. |

When no `id_ed25519` is copied and `HOST_SSH_KEY` (default `/run/secrets/host_ssh_key`) exists, `/root/.ssh/id_ed25519` is symlinked to that fallback key so host `IdentityFile ~/.ssh/id_ed25519` entries work unchanged.

```yaml
environment:
  - ENABLE_SSH_CONFIG_MAP=true
  - SSH_CONFIG_SOURCE_DIR=/run/secrets/ssh
  - SSH_MAP_KEYS=false # set true to also copy id_* keys
volumes:
  - ~/.ssh/config:/run/secrets/ssh/config:ro
  - ~/.ssh/known_hosts:/run/secrets/ssh/known_hosts:ro
```

## `faserf-agy-suite` v1.6 Guardrails, 3-Lens Review & Mission Control API

`setup-agy-governance.sh` automatically wires the `faserf-agy-suite` v1.6 guardrails and exposes read-only Live Swarm Mission Control endpoints on the FastAPI server (`GET /api/mission-control` and `GET /api/mission-control/recap`, protected by standard add-on auth):

| Add-on Option                 | Env Var (Docker)                  | Default | Description                                                                    |
| :---------------------------- | :-------------------------------- | :------ | :----------------------------------------------------------------------------- |
| `enable_command_guard`        | `AGY_ENABLE_COMMAND_GUARD`        | `true`  | `PreToolUse` destructive command & git-bypass protection.                      |
| `enable_stop_gate`            | `AGY_ENABLE_STOP_GATE`            | `true`  | `Stop` diff hygiene & `docs/{adr,bdr}/INDEX.md` parity gate (2x loop-breaker). |
| `enable_compaction_watch`     | `AGY_ENABLE_COMPACTION_WATCH`     | `true`  | `PostInvocation` 550 KB active-transcript compaction watch.                    |
| `enable_three_lens_review`    | `AGY_ENABLE_THREE_LENS_REVIEW`    | `true`  | 3-lens Plan/Blind/Acceptance review chain in `/swarm-review` Phase 5.          |
| `enable_plugin_update_alerts` | `AGY_ENABLE_PLUGIN_UPDATE_ALERTS` | `false` | Opt-in 24h cached upstream `plugin.json` version check on `SessionStart`.      |

## Priority-Smart Switching, ToS Auto-Recovery & Smart `/compact` Auto-Resume

- **Priority-Smart Account Selection (`node_priority`):** Nodes default to `"normal"` (no hardcoded hostnames) and can be switched live to `"high"` in `ha-agy-headless`. High-priority nodes pick the highest tier first (`Ultra > Pro > Pro Trial > Plus > Free`), then active 7-day windows resetting soonest, then 5h reset urgency; normal-priority nodes soft-avoid Ultra, prefer soonest 7-day reset, and tie-break by 5h reset. Conservative thresholds (`<= 5.0%`, `900s` cooldown, `1800s` recent exclusion), Google Family anti-collision, TTL claim leases, and dead-token exclusion apply uniformly.
- **ToS Ban Detection, Appeal URL & Re-Check:** Passive log/CLI/403 inspection captures appeal/verification links (`tos_appeal_url`) and persists bans in `/data/tos_bans.json`. Exponential auto re-checks run at `6h → 12h → 24h`; trigger immediate checks or manual recovery via `POST /api/accounts/tos/recheck` (supports `manual_unban: true`). Unbanning clears obsolete flags in `AccountPoolCache` and cascades to linked Google Family siblings.
- **Verified Auto-Resume & Smart `/compact`:** Interrupted sessions capture their original `cwd` from `conversation_summaries.db`, optionally send a single threshold-gated `/compact <summary>` message (`auto_resume_compact: true`, `auto_resume_compact_kb: 150`, zero-API active-bytes check since last `CHECKPOINT`, automatic plain-resume fallback if print mode rejects `/compact`), verify startup (`~2.0s`, log at `<data_dir>/logs/resume-<sid>.log`), retry once, and report failures to HA (`agy_headless_resume_failed`).
- Full guides: [Smart Switching](https://faserf.github.io/ha-agy-headless/smart-switching-and-priorities/) · [ToS Recovery](https://faserf.github.io/ha-agy-headless/tos-lifecycle-and-recovery/) · [Auto-Resume & `/compact`](https://faserf.github.io/ha-agy-headless/auto-resume-and-compact/) · [Live Refresh & UI](https://faserf.github.io/ha-agy-headless/live-refresh-and-ui/).
