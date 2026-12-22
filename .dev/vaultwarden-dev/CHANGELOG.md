# Changelog

## 0.1.0-dev

### Initial Edge/Dev Release

- Generic 1:1 port of the official Home Assistant Vaultwarden app (`debian-base:9.5.2`, Nginx, s6-overlay).
- Configurable `VAULTWARDEN_IMAGE` in `build.yaml` (currently `ghcr.io/acul021/vaultwarden:testing`, Vaultwarden `1.36.0` / Web Vault `v2026.11.0` with PR #7419).
- Configured on port `7278` for parallel testing alongside productive Vaultwarden (`7277`).
- Added generic `env_vars` list and optional `key_connector_*` configuration options.
