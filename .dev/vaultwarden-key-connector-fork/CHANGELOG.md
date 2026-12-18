# Changelog

## 0.1.0-dev

### Initial Edge/Dev Release

- 1:1 port of the official Home Assistant Vaultwarden app (`debian-base:9.5.2`, Nginx, s6-overlay).
- Uses `ghcr.io/acul021/vaultwarden:testing` (`amd64` only, Vaultwarden `1.36.0` / Web Vault `v2026.11.0` with PR #7419).
- Configured on port `7278` for parallel testing alongside productive Vaultwarden (`7277`).
- Added `key_connector_enabled`, `key_connector_url`, `key_connector_org_name`, and `env_vars` options.
