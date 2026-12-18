# Home Assistant App: Vaultwarden (Key Connector Fork)

> [!WARNING]
> **Temporary Edge/Dev App**: This app uses the experimental `ghcr.io/acul021/vaultwarden:testing` image (`amd64` only), which includes [Vaultwarden PR #7419](https://github.com/dani-garcia/vaultwarden/pull/7419) (Key Connector support for SSO users). It will only be maintained on the `edge` branch until PR #7419 is merged into upstream Vaultwarden.

- **Base Vaultwarden Version**: `1.36.0` (forked in `acul021/vaultwarden`)
- **Base Bitwarden Web Vault Version**: `v2026.11.0`
- **Default Port**: `7278` (allows parallel testing alongside the official Vaultwarden app on port `7277`)

## Configuration

| Option                   | Description                                                              |
| ------------------------ | ------------------------------------------------------------------------ |
| `log_level`              | Vaultwarden log verbosity.                                               |
| `ssl`                    | Enable/disable direct SSL (HTTPS) via Nginx.                             |
| `certfile` / `keyfile`   | SSL certificate and key filenames in `/ssl/`.                            |
| `request_size_limit`     | HTTP request size limit in bytes (default `10485760`).                   |
| `key_connector_enabled`  | Enable Key Connector support (`KEY_CONNECTOR_ENABLED=true`).             |
| `key_connector_url`      | Public HTTPS URL of your **Vaultwarden Key Connector** app.              |
| `key_connector_org_name` | Organization name shown on the client Key Connector confirmation screen. |
| `env_vars`               | Optional list of `KEY=VALUE` environment variables.                      |
