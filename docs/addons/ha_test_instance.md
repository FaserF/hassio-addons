---
title: 'Home Assistant Test Instance'
description: 'A standalone Home Assistant Core instance (beta-ready) with isolated prod-to-dev sync, MariaDB support, and dev control API.'
---

# Home Assistant Test Instance

> A standalone Home Assistant Core instance (beta-ready) with isolated prod-to-dev sync, MariaDB support, and dev control API.

[Store Page](https://faserf.github.io/hassio-addons/store/ha_test_instance/) | [YAML Configurator](/hassio-addons/demo/?addon=ha_test_instance) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_ha_test_instance) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=ha_test_instance) | [Source](https://github.com/FaserF/hassio-addons/tree/master/homeassistant-test-instance)

<!-- companion:start -->

> **Paired Integration (CI / Dev tooling):** [`FaserF/repo-template`](https://faserf.github.io/repo-template/) — [Docs](https://faserf.github.io/repo-template/) · [Issues](https://github.com/FaserF/repo-template/issues) · [Repository](https://github.com/FaserF/repo-template) <!-- eco:keep -->

<!-- companion:end -->

## Overview & Runtime Metadata

| Property            | Value                         |
| :------------------ | :---------------------------- |
| **Slug**            | `ha_test_instance`            |
| **Directory**       | `homeassistant-test-instance` |
| **Version**         | `1.4.1`                       |
| **Category**        | DevOps & Gaming               |
| **Stage**           | `stable`                      |
| **Architectures**   | `aarch64`, `amd64`            |
| **Ingress**         | Yes (port `8123`)             |
| **Startup / Init**  | `services` / `false`          |
| **Host Network**    | `false`                       |
| **Mounted Folders** | `homeassistant_config:ro`     |

## Exposed Ports

| Container Port | Default Host Port | Description                                            |
| :------------- | :---------------- | :----------------------------------------------------- |
| `8123/tcp`     | `8124`            | Web interface                                          |
| `8125/tcp`     | `disabled`        | Dev Control API (optional; Bearer token authenticated) |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=ha_test_instance).

| Option                     | Type                                                       | Default                                                                                                                                                                                  | Description                                                                                                                                              |
| :------------------------- | :--------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `github_token`             | `password?`                                                | `(secret)`                                                                                                                                                                               | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically.           |
| `log_level`                | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                                                                                                                                                                                   | The log level for the addon.                                                                                                                             |
| `instance_name`            | `str?`                                                     | `Home Assistant (Dev)`                                                                                                                                                                   | Friendly location name written to .storage/core.config (leave empty to dynamically append (Dev) to the synced instance name, e.g. Home Assistant (Dev)). |
| `external_url`             | `str?`                                                     | `""`                                                                                                                                                                                     | External HTTPS URL written to .storage/core.config.                                                                                                      |
| `internal_url`             | `str?`                                                     | `""`                                                                                                                                                                                     | Internal HTTPS URL written to .storage/core.config.                                                                                                      |
| `trusted_proxies`          | `[str?]`                                                   | `["127.0.0.1","::1","172.30.32.0/23"]`                                                                                                                                                   | List of reverse proxy IP addresses/CIDRs written to .storage/http.                                                                                       |
| `database_type`            | `list(sqlite\|mariadb_addon\|custom_db_url)?`              | `sqlite`                                                                                                                                                                                 | Recorder database backend: sqlite (default), mariadb_addon (HA MariaDB app), or custom_db_url.                                                           |
| `mariadb_database`         | `str?`                                                     | `homeassistant_dev`                                                                                                                                                                      | Isolated database name for dev instance when using mariadb_addon (never use prod DB name).                                                               |
| `mariadb_username`         | `str?`                                                     | `""`                                                                                                                                                                                     | Optional MariaDB username override. Leave empty to use HA Supervisor mysql service.                                                                      |
| `mariadb_password`         | `password?`                                                | `(secret)`                                                                                                                                                                               | Optional MariaDB password override. Leave empty to use HA Supervisor mysql service.                                                                      |
| `custom_db_url`            | `password?`                                                | `(secret)`                                                                                                                                                                               | Full SQLAlchemy database URL when database_type is set to custom_db_url.                                                                                 |
| `copy_host_data`           | `bool?`                                                    | `false`                                                                                                                                                                                  | Legacy flag to sync host /config on startup (equivalent to sync_mode: on_startup).                                                                       |
| `sync_mode`                | `list(off\|on_startup\|daily_on_start\|scheduled)?`        | `off`                                                                                                                                                                                    | When to sync read-only /config from production: off, on_startup, daily_on_start, or scheduled.                                                           |
| `sync_schedule`            | `str?`                                                     | `0 3 * * *`                                                                                                                                                                              | 5-field cron expression used when sync_mode is scheduled (default: 0 3 ** *).                                                                            |
| `sync_max_age_hours`       | `int?`                                                     | `24`                                                                                                                                                                                     | Minimum hours between automatic syncs when sync_mode is daily_on_start (default: 24).                                                                    |
| `idle_timeout_minutes`     | `int?`                                                     | `0`                                                                                                                                                                                      | Automatically stop this add-on via Supervisor API after N idle minutes (0 disables).                                                                     |
| `enable_automations`       | `bool?`                                                    | `false`                                                                                                                                                                                  | Keep automations enabled after sync. Disabled by default for safety.                                                                                     |
| `isolate_recorder`         | `bool?`                                                    | `true`                                                                                                                                                                                   | Rewrite recorder.db_url in configuration.yaml so dev never writes to prod database.                                                                      |
| `disable_integrations`     | `[str?]`                                                   | `["telegram_bot","whatsapp","mobile_app","cloud","smtp","mail","oidc_provider","rclone_backup","cloudflare","cloudflare_advanced","hermes","hermes_agent","ha_sentinel","webauthn_mfa"]` | Integration domains marked disabled_by=user after sync (notifications, backups, bots, etc.).                                                             |
| `preserve_dev_auth`        | `bool?`                                                    | `true`                                                                                                                                                                                   | Preserve dev Long-Lived Access Tokens and mcp_server config entry across prod-to-dev syncs.                                                              |
| `dev_admin_enabled`        | `bool?`                                                    | `true`                                                                                                                                                                                   | Create/rotate a dedicated Dev Admin login on every startup and print credentials to the add-on logs.                                                     |
| `dev_admin_username`       | `str?`                                                     | `devadmin`                                                                                                                                                                               | Username for the auto-generated Dev Admin account (default: devadmin).                                                                                   |
| `disable_domain_bound_mfa` | `bool?`                                                    | `true`                                                                                                                                                                                   | Remove copied .storage/auth_module.webauthn passkeys in dev so prod RP ID bindings do not block login.                                                   |
| `disable_password_auth`    | `bool?`                                                    | `false`                                                                                                                                                                                  | Set homeassistant.auth_providers to [] so only SSO integrations (e.g. OIDC) and Long-Lived Access Tokens can authenticate.                               |
| `custom_integrations`      | `[object]`                                                 | `[]`                                                                                                                                                                                     | Optional list of GitHub repositories ({repo, ref, domain}) downloaded into custom_components/ on startup.                                                |
| `extra_configuration_yaml` | `str?`                                                     | `""`                                                                                                                                                                                     | Optional YAML snippet injected idempotently into configuration.yaml after sync (e.g. auth_oidc config).                                                  |
| `enable_dev_control_api`   | `bool?`                                                    | `false`                                                                                                                                                                                  | Run the authenticated Dev Control API on port 8125 for on-demand sync, logs, and integration deploy.                                                     |
| `dev_control_token`        | `password?`                                                | `(secret)`                                                                                                                                                                               | Bearer token required to authenticate calls to the Dev Control API.                                                                                      |
| `enable_dev_branding`      | `bool?`                                                    | `true`                                                                                                                                                                                   | Inject a theme-independent amber hazard stripe, DEV pill, header tint, [DEV] title prefix, and SVG favicon across browser and Companion App views.       |
| `dev_branding_label`       | `str?`                                                     | `DEV`                                                                                                                                                                                    | Short label shown in the top DEV pill and tab title prefix (default: DEV).                                                                               |
| `dev_branding_color`       | `str?`                                                     | `#d97706`                                                                                                                                                                                | Hex accent color used for the DEV stripe, pill, header bar, and favicon (default: #d97706).                                                              |
| `ip_ban_enabled`           | `bool?`                                                    | `true`                                                                                                                                                                                   | Enable Home Assistant IP banning on failed login attempts.                                                                                               |
| `login_attempts_threshold` | `int?`                                                     | `5`                                                                                                                                                                                      | Maximum failed login attempts before IP ban is triggered.                                                                                                |

## Documentation

A standalone, beta-ready **Home Assistant Core** app for testing integrations, add-ons, dashboards, and upcoming Home Assistant releases in complete isolation — while keeping your **production Home Assistant instance as the single source of truth**.

> [!IMPORTANT]
> Production remains authoritative at all times. `/homeassistant` (or `/config`) is mounted **strictly read-only (`:ro`)**, the recorder database is isolated (`sqlite` or a dedicated `mariadb_addon` database), automations default to **off**, and prod-colliding integrations are automatically disabled on every sync.

---

## Architecture: Prod as Source of Truth

- **Read-only prod sync (`sync_mode`)**: `off`, `on_startup`, `daily_on_start` (ideal for on-demand usage), or `scheduled` (`sync_schedule`, default `0 3 * * *`). Syncs run atomically _before_ Home Assistant Core starts (`/run/sync.pending` handoff).
- **Database isolation (`database_type`)**:
  - `sqlite` (default): Local SQLite file inside `/data/homeassistant/home-assistant_v2.db`.
  - `mariadb_addon`: Native HA MariaDB add-on support (`mysql:want`) with an isolated database (`mariadb_database`, default `homeassistant_dev`). Production database names (`home`, `homeassistant`) are explicitly rejected.
  - `custom_db_url`: Custom SQLAlchemy URL.
- **Safety isolation**:
  - Unique persistent instance UUID (`.storage/core.uuid`) prevents Zeroconf duplicate-ID collisions.
  - Rewrites `location_name`, `external_url`, `internal_url`, and merges `.storage/http` `trusted_proxies` / `cors_allowed_origins` (v1 & v3 `data.stable`).
  - Sets `initial_state: false` in `automations.yaml` and `state: "off"` in `.storage/core.restore_state` unless `enable_automations: true`.
  - Marks prod-colliding integrations (`disable_integrations`, e.g., `telegram_bot`, `whatsapp`, `mobile_app`, `cloud`, `smtp`, `webauthn_mfa`) as `disabled_by: "user"`.
  - Preserves Dev Long-Lived Access Tokens and `mcp_server` entries across syncs (`preserve_dev_auth: true`), automatically rebinding orphaned `user_id` references to the active owner/admin.

---

## SSO-Only Dev Login (No Separate Accounts or Passwords)

You can delegate **100% of browser authentication** to your production Home Assistant (or any OIDC provider) using the [hass-oidc-auth](https://github.com/christiaangoossens/hass-oidc-auth) custom integration — **no new user accounts or passwords are needed in Dev**, and your production MFA (Passkeys/TOTP) stays authoritative.

> [!TIP]
> Long-Lived Access Tokens (LLATs) bypass `auth_providers` and remain **fully functional** for GitHub CI, MCPHub, and API automation even when `disable_password_auth: true`.

### Example Configuration

```yaml
# Keep prod as leading source of truth (sync once per day when waking up)
sync_mode: daily_on_start
sync_max_age_hours: 24
idle_timeout_minutes: 20

# Declaratively install custom integrations on startup (no hardcoded defaults)
custom_integrations:
  - repo: 'christiaangoossens/hass-oidc-auth'
    ref: 'latest'
    domain: 'auth_oidc'

# Inject auth_oidc configuration idempotently after every sync
extra_configuration_yaml: |
  auth_oidc:
    client_id: "<OIDC_CLIENT_ID>"
    client_secret: "<OIDC_CLIENT_SECRET>"
    discovery_url: "https://ha.example.com/oidc/.well-known/openid-configuration"
    display_name: "Production Home Assistant SSO"
    features:
      automatic_user_linking: true
      automatic_person_creation: false

# Disable username/password login (sets homeassistant.auth_providers: [])
disable_password_auth: true
dev_admin_enabled: false
disable_domain_bound_mfa: true
```

### Emergency Recovery

If your OIDC provider is temporarily unreachable, simply toggle `disable_password_auth: false` and `dev_admin_enabled: true` in the app **Configuration** tab and restart. A fresh `devadmin` password is generated and printed in the app logs on every startup.

---

## On-Demand Operation (No 24/7 Requirement)

- Set **Start on boot** to manual in the HA Supervisor UI.
- Configure `idle_timeout_minutes` (e.g. `20`): the built-in watchdog monitors established TCP connections on port `8123` and stops the app automatically via the Supervisor API when idle.
- Combine with `sync_mode: daily_on_start` so the dev instance refreshes from production automatically on its first wake of the day.
- Optional: place a reverse-proxy wake helper in front of port `8123` to auto-start the app transparently on browser, MCP, or CI requests.

---

## Dev Control API & CI Live-Testing

Enable `enable_dev_control_api: true` with a strong `dev_control_token` (port `8125/tcp`, Bearer auth with `hmac.compare_digest`):

| Endpoint                      | Method | Description                                                       |
| ----------------------------- | ------ | ----------------------------------------------------------------- |
| `/health`                     | `GET`  | Status, HA version, last sync, database mode, idle seconds        |
| `/sync`                       | `POST` | Schedules atomic stop-before-sync from prod and restarts Core     |
| `/deploy-integration`         | `POST` | Deploys an allowlisted GitHub custom integration ref and restarts |
| `/logs?lines=150&level=ERROR` | `GET`  | Filtered tail of `home-assistant.log`                             |
| `/activity`                   | `POST` | Resets the idle auto-stop timer                                   |
| `/stop`                       | `POST` | Stops the app gracefully via Supervisor API                       |

See the reusable workflow [reusable-ha-dev-live-test.yml](https://github.com/FaserF/repo-template/blob/main/.github/workflows/reusable-ha-dev-live-test.yml) for wiring non-blocking live tests into your integration or add-on release pipelines.

---

## Folder Usage

- `/homeassistant` or `/config` (read-only): Production Home Assistant configuration used as the sync source.
- `/data/homeassistant`: Isolated configuration and runtime storage for the dev instance.

## Support

For issues and feature requests, please use the [GitHub repository issues](https://github.com/FaserF/hassio-addons/issues).

## Recent Changelog

## 1.4.1 (2026-12-23)

### ✨ New Features

- **ha-test-instance:** Add non-destructive /verify-flows and /restart endpoints (v1.4.0) ([232bb0609](https://github.com/FaserF/hassio-addons/commit/232bb0609))
- **homeassistant-test-instance:** Add automated theme-independent DEV visual branding ([0618ae05f](https://github.com/FaserF/hassio-addons/commit/0618ae05f))

### 🐛 Bug Fixes

- **addons:** Resolve mypy, wiki.js SIGTERM, ha-test role, and DBF promise/worker loop ([4bb70543c](https://github.com/FaserF/hassio-addons/commit/4bb70543c))
- **homeassistant-test-instance:** Derive DEV name dynamically and remove Smart Life references ([f6c6d88ca](https://github.com/FaserF/hassio-addons/commit/f6c6d88ca))

### ♻️ Code Improvements

- **ha-dev:** Split dev_control_server helpers under 500-line limit ([c6a9dcbad](https://github.com/FaserF/hassio-addons/commit/c6a9dcbad))
- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))

## 1.4.0 (2026-12-21)

### ✨ New Features

- **ha-test-instance:** Add non-destructive /verify-flows and /restart endpoints (v1.4.0) ([232bb0609](https://github.com/FaserF/hassio-addons/commit/232bb0609))
- **homeassistant-test-instance:** Add automated theme-independent DEV visual branding ([0618ae05f](https://github.com/FaserF/hassio-addons/commit/0618ae05f))
- **ha-test-instance:** Add deploy mutex, private repo auth, rollback, verify, and check-config (v1.3.0) ([46ea90a30](https://github.com/FaserF/hassio-addons/commit/46ea90a30))

### 🐛 Bug Fixes

- **homeassistant-test-instance:** Derive DEV name dynamically and remove Smart Life references ([f6c6d88ca](https://github.com/FaserF/hassio-addons/commit/f6c6d88ca))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

## 1.3.0 (2026-12-21)

### ✨ New Features

- **ha-test-instance:** Add deploy mutex, private repo auth, rollback, verify, and check-config (v1.3.0) ([46ea90a30](https://github.com/FaserF/hassio-addons/commit/46ea90a30))

### 🐛 Bug Fixes

- **homeassistant-test-instance:** Use /proc/net/dev byte-delta for idle auto-stop watchdog ([c65c87b17](https://github.com/FaserF/hassio-addons/commit/c65c87b17))
- **homeassistant-test-instance:** Support HACS zip_release assets for custom_integrations ([b67408dc0](https://github.com/FaserF/hassio-addons/commit/b67408dc0))

## 1.2.1 (2026-12-21)

### 🐛 Bug Fixes

- **homeassistant-test-instance:** Use /proc/net/dev byte-delta for idle auto-stop watchdog ([c65c87b17](https://github.com/FaserF/hassio-addons/commit/c65c87b17))
- **homeassistant-test-instance:** Support HACS zip_release assets for custom_integrations ([b67408dc0](https://github.com/FaserF/hassio-addons/commit/b67408dc0))

## 1.2.0 (2026-12-21)

### ✨ New Features

- **homeassistant-test-instance:** Add custom_integrations auto-install, extra_configuration_yaml, and disable_password_auth ([ccf494b8a](https://github.com/FaserF/hassio-addons/commit/ccf494b8a))

> Full changelog: [homeassistant-test-instance/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/homeassistant-test-instance/CHANGELOG.md)
