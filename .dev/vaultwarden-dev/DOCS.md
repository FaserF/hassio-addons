# Home Assistant App: Vaultwarden (Dev / Custom)

> [!WARNING]
> **Edge / Dev App**: Generic, flexible Home Assistant wrapper for testing custom Vaultwarden forks, upstream PRs, Key Connector SSO, and external databases (PostgreSQL / MariaDB) in parallel with the official Vaultwarden app (`7277`).
> Currently built with `VAULTWARDEN_IMAGE: "vaultwarden/server:1.38.0"` (official Vaultwarden `1.38.0` + Bitwarden Web Vault `v2026.11.5`, with native `SSO_TRUSTED_DEVICE_ENCRYPTION` support).

- **Default Port**: `7278` (runs alongside productive Vaultwarden on `7277`)
- **Configurable Fork Image**: Change `args.VAULTWARDEN_IMAGE` in `build.yaml` (Renovate-tracked) to test any compatible `vaultwarden/server` release or fork.

## Configuration

| Option                        | Description                                                                                               |
| ----------------------------- | --------------------------------------------------------------------------------------------------------- |
| `log_level`                   | Vaultwarden log verbosity.                                                                                |
| `ssl`                         | Enable/disable direct SSL (HTTPS) via Nginx.                                                              |
| `certfile` / `keyfile`        | SSL certificate and key filenames in `/ssl/`.                                                             |
| `request_size_limit`          | HTTP request size limit in bytes (default `10485760`).                                                    |
| `vaultwarden_version`           | Desired base upstream Vaultwarden release (default `1.38.0`, applied via `build.yaml` on rebuild).                                         |
| `sso_trusted_device_encryption` | Enable native Trusted Device Encryption for SSO (`SSO_TRUSTED_DEVICE_ENCRYPTION=true`, Vaultwarden 1.38.0+).                               |
| `use_key_connector_fork`        | Legacy preset toggle for Key Connector fork (PR #7419). Not used by default `vaultwarden/server:1.38.0`.                                   |
| `custom_fork_image`           | Optional custom fork container image reference (applied via `build.yaml` on rebuild).                     |
| `database_url`                | Optional PostgreSQL or MariaDB/MySQL URL (`DATABASE_URL`). Leave empty for SQLite.                        |
| `key_connector_enabled`       | Enable Key Connector support (`KEY_CONNECTOR_ENABLED=true`).                                              |
| `key_connector_url`           | Public HTTPS URL of your **Vaultwarden Key Connector** app (e.g., `https://dev.kc.tailnet.fabiseitz.de`). |
| `key_connector_org_name`      | Organization name shown on the client Key Connector confirmation screen.                                  |
| `key_connector_exempt_admins` | Exempt org owners/admins from Key Connector (default `true`; set `false` to test admin enrollment).       |
| `env_vars`                    | Optional list of `KEY=VALUE` environment variables passed to Vaultwarden.                                 |
