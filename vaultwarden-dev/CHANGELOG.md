# Changelog

## 0.1.1-dev-20261221-0207-2917682 (2027-01-02)

> 🚀 **Latest Edge Update Trigger:** **Auto-fix (prettier,markdownlint) + update project manifests** ([`ff4270d7a`](https://github.com/FaserF/hassio-addons/commit/ff4270d7a))

### ✨ New Features

- **vaultwarden-dev:** Switch to official vaultwarden 1.38.0 and add SSO_TRUSTED_DEVICE_ENCRYPTION ([944010a00](https://github.com/FaserF/hassio-addons/commit/944010a00))

### 🐛 Bug Fixes

- **fleet:** Fix supervisor URLs, add hassio_api/boot_loop_lock, scrub private URLs, tighten privileges ([0b333704b](https://github.com/FaserF/hassio-addons/commit/0b333704b))
- **privacy:** Remove private tailnet IP/domain from.dev/vaultwarden-dev/translations/en.yaml ([d6e766418](https://github.com/FaserF/hassio-addons/commit/d6e766418))
- **privacy:** Remove private tailnet IP/domain from.dev/vaultwarden-dev/translations/de.yaml ([6e15f81a5](https://github.com/FaserF/hassio-addons/commit/6e15f81a5))

### 🔧 Maintenance

- **deps:** Update ghcr.io/hassio-addons/debian-base docker tag to v[9.6.0](https://github.com/hassio-addons/addon-debian-base/releases/tag/9.6.0) ([#1592](https://github.com/FaserF/hassio-addons/issues/1592)) ([29176824a](https://github.com/FaserF/hassio-addons/commit/29176824a))

## 0.1.0-dev

### Initial Edge/Dev Release

- Generic 1:1 port of the official Home Assistant Vaultwarden app (`debian-base:9.5.2`, Nginx, s6-overlay).
- Configurable `VAULTWARDEN_IMAGE` in `build.yaml` (currently `ghcr.io/acul021/vaultwarden:testing`, Vaultwarden `1.36.0` / Web Vault `v2026.11.0` with PR #7419).
- Configured on port `7278` for parallel testing alongside productive Vaultwarden (`7277`).
- Added generic `env_vars` list and optional `key_connector_*` configuration options.
