# Home Assistant Test Instance Documentation

<!-- companion:start -->

> **Paired Integration (CI / Dev tooling):** [`FaserF/repo-template`](https://faserf.github.io/repo-template/) — [Docs](https://faserf.github.io/repo-template/) · [Issues](https://github.com/FaserF/repo-template/issues) · [Repository](https://github.com/FaserF/repo-template) <!-- eco:keep -->

<!-- companion:end -->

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
