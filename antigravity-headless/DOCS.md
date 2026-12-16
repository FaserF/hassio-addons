# Antigravity Headless Documentation

Based on [`yottabit42/antigravity_headless`](https://github.com/yottabit42/antigravity_headless).

## Features

- Runs `agy --remote-control` inside a persistent `tmux` session named `agy`.
- Home Assistant Ingress (and Standalone Docker `:7681`) serves `ttyd` attached to `tmux` (`agy-attach`) with an automatic sign-in wizard when no Google account is authenticated.
- **100% Local Telemetry via [`blx10/AGY-Context-Plugin`](https://github.com/blx10/AGY-Context-Plugin)**: Uses Bun (or Node.js 24 LTS fallback) + local SQLite/transcripts + official `agy usage --json` without direct Google API scraping.
- **5-Layer Token & Prompt-Cache Protection via [`zackruce/antigravity-token-guard`](https://github.com/zackruce/antigravity-token-guard)**: Automatically installs fail-open `PreInvocation`/`PreToolUse` hooks, `outline.py` & `run_bounded.py`, global `atg` CLI (`atg report`, `atg doctor`, `atg test`), and a 15-minute `idle_compact.py` cron job while preserving `AGY-Context-Plugin` statusLine and full-resolution Vision inputs.
- **Pre-installed Search & Dev CLI Tools**: Includes `ripgrep` (`rg`), `fd-find` (`fd`), GitHub CLI (`gh`), `uv`/`uvx`, `herdr`, and `python-is-python3`.
- **Instant Local Quota Exhaustion Detection**: Watches local transcripts and `tmux` output for `429` / `RESOURCE_EXHAUSTED` without spamming `agy` CLI or APIs.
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
