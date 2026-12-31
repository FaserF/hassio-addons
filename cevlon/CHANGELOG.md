# Changelog

## 0.1.7 (2026-12-31)

### Bug Fixes

- **cevlon:** Sync `build.yaml` and `Dockerfile` to Cevlon `v0.12.0` (`ghcr.io/faserf/cevlon-hub:0.12.0`).
- **cevlon:** Export `HUB_UPSTREAM_URL` instead of legacy `UPSTREAM_HUB_URL`.
- **cevlon:** Align `MAX_HEAP_MB` runtime fallback to `256` matching `config.yaml`.

### Features

- **cevlon:** Add `enable_switchcraft`, `enable_morphe`, and `enable_nexscore` options and env exports.
- **cevlon:** Complete `en`/`de` translation coverage across all 74 add-on options.

### Documentation

- **cevlon:** Document unified Hub/Ingress `:8198`, Companion `:8765`, headless mode, and HDMI/OOM status JSON.

## 0.1.6 (2026-12-30)

### 🐛 Bug Fixes

- **cevlon:** Detect OOM/SIGKILL & HDMI/DRM crashes with structured logging, status JSON and bounded backoff ([9128aa71c](https://github.com/FaserF/hassio-addons/commit/9128aa71c))
- **cevlon:** Log clean exit 0 and idle HDMI TV OS stop as info ([3cd6654b9](https://github.com/FaserF/hassio-addons/commit/3cd6654b9))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([33f1d4391](https://github.com/FaserF/hassio-addons/commit/33f1d4391))

## 0.1.5 (2026-12-29)

### 🐛 Bug Fixes

- **cevlon:** Track cevlon-hub:latest & v0.11.0 deb and silence httpx INFO (v0.1.5) ([f27c4adbb](https://github.com/FaserF/hassio-addons/commit/f27c4adbb))

### 📚 Documentation

- **cevlon:** Fix changelog markdownlint spacing ([23a33e73d](https://github.com/FaserF/hassio-addons/commit/23a33e73d))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([22a9dbc46](https://github.com/FaserF/hassio-addons/commit/22a9dbc46))

## 0.1.4 (2026-12-29)

### ✨ New Features

- **cevlon:** Add opt-in cast_only_mode and multi-protocol receiver toggles (v0.1.4) ([1daeebb27](https://github.com/FaserF/hassio-addons/commit/1daeebb27))
- **cevlon:** Add Protection Mode HDMI/log notices and headless standalone mode ([ede376f89](https://github.com/FaserF/hassio-addons/commit/ede376f89))

### 🐛 Bug Fixes

- **cevlon:** Auto-detect HDMI DRM card, preserve cage exit code, log disabled TV OS ([69793a38e](https://github.com/FaserF/hassio-addons/commit/69793a38e))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([8d830987b](https://github.com/FaserF/hassio-addons/commit/8d830987b))
- **tests,cevlon:** Mock agy-auth lookup in oauth test and sync shared bashio file ([8432f0522](https://github.com/FaserF/hassio-addons/commit/8432f0522))

## 0.1.3 (2026-12-28)

### 🐛 Bug Fixes

- **cevlon:** Use cevlon Supervisor discovery slug instead of media_hub ([7a61f3a3f](https://github.com/FaserF/hassio-addons/commit/7a61f3a3f))

## 0.1.2 (2026-12-28)

### 🐛 Bug Fixes

- **cevlon:** Provision and mirror .api_token to /share/cevlon and export ADDON_API_TOKEN ([7e8936286](https://github.com/FaserF/hassio-addons/commit/7e8936286))
- **cevlon:** Symlink /opt/cevlon-launcher/bin/Cevlon, hub-only fallback & disable noVNC default ([829796060](https://github.com/FaserF/hassio-addons/commit/829796060))

## 0.1.1 (2026-12-27)

### 🐛 Bug Fixes

- **cevlon:** Fail fast on deb install and assert /usr/bin/cevlon-launcher ([2d7c6243e](https://github.com/FaserF/hassio-addons/commit/2d7c6243e))

## 0.1.0 (2026-12-27)

### 🐛 Bug Fixes

- **cevlon:** Guard amd64-only packages in Dockerfile for multi-arch builds ([64f87ad63](https://github.com/FaserF/hassio-addons/commit/64f87ad63))
