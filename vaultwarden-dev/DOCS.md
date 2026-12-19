# Home Assistant App: Vaultwarden (Dev / Custom)

> [!WARNING]
> **Edge / Dev App**: Generic Home Assistant wrapper for testing custom Vaultwarden forks or upstream PRs in parallel with the official Vaultwarden app (`7277`). Currently configured via `VAULTWARDEN_IMAGE` in `build.yaml` to use `ghcr.io/acul021/vaultwarden:testing` (Vaultwarden `1.36.0` + Bitwarden Web Vault `v2026.11.0` + [PR #7419](https://github.com/dani-garcia/vaultwarden/pull/7419)).

- **Default Port**: `7278` (runs alongside productive Vaultwarden on `7277`)
- **Configurable Fork Image**: Change `args.VAULTWARDEN_IMAGE` in `build.yaml` to test any compatible `vaultwarden/server` fork.

## Configuration

| Option                   | Description                                                               |
| ------------------------ | ------------------------------------------------------------------------- |
| `log_level`              | Vaultwarden log verbosity.                                                |
| `ssl`                    | Enable/disable direct SSL (HTTPS) via Nginx.                              |
| `certfile` / `keyfile`   | SSL certificate and key filenames in `/ssl/`.                             |
| `request_size_limit`     | HTTP request size limit in bytes (default `10485760`).                    |
| `key_connector_enabled`  | Enable Key Connector support (`KEY_CONNECTOR_ENABLED=true`).              |
| `key_connector_url`      | Public HTTPS URL of your **Vaultwarden Key Connector** app.               |
| `key_connector_org_name` | Organization name shown on the client Key Connector confirmation screen.  |
| `env_vars`               | Optional list of `KEY=VALUE` environment variables passed to Vaultwarden. |
