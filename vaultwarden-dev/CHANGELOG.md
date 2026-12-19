# Changelog

## 0.1.1-dev-20261218-1041-6ef86c3 (2026-12-19)

> 🚀 **Latest Edge Update Trigger:** **nginx: Preserve mime.types in /etc/nginx/includes/mime.types** ([`6ef86c37a`](https://github.com/FaserF/hassio-addons/commit/6ef86c37a))

### 🐛 Bug Fixes

- **s6:** Remove ENV LOG_LEVEL=info to fix bashio unbound variable in debian-base ([fbb1b99da](https://github.com/FaserF/hassio-addons/commit/fbb1b99da))
- **s6:** Remove undefined base-addon-log-level dependency for debian-base ([910f2ecf2](https://github.com/FaserF/hassio-addons/commit/910f2ecf2))

### 🔧 Maintenance

- **renovate:** Track VAULTWARDEN_IMAGE in vaultwarden-dev build.yaml ([fddf29df0](https://github.com/FaserF/hassio-addons/commit/fddf29df0))

## 0.1.0-dev

### Initial Edge/Dev Release

- Generic 1:1 port of the official Home Assistant Vaultwarden app (`debian-base:9.5.2`, Nginx, s6-overlay).
- Configurable `VAULTWARDEN_IMAGE` in `build.yaml` (currently `ghcr.io/acul021/vaultwarden:testing`, Vaultwarden `1.36.0` / Web Vault `v2026.11.0` with PR #7419).
- Configured on port `7278` for parallel testing alongside productive Vaultwarden (`7277`).
- Added generic `env_vars` list and optional `key_connector_*` configuration options.
