# Changelog

## 0.1.9-dev-20270101-1849-7387d44 (2027-01-02)

> 🚀 **Latest Edge Update Trigger:** **Auto-fix (shfmt,ruff,prettier,markdownlint) + update project manifests** ([`2a358ac63`](https://github.com/FaserF/hassio-addons/commit/2a358ac63))

- Edge development build tracking `master` toward `0.1.9` ([`2a358ac63`](https://github.com/FaserF/hassio-addons/commit/2a358ac63))

## 0.1.8 (2027-01-01)

- Manual release via Orchestrator

## 0.1.7 (2026-12-31)

### 🐛 Bug Fixes

- **cevlon:** Sync build.yaml, env vars, options, translations, and docs for Cevlon v0.12.0 ([#1670](https://github.com/FaserF/hassio-addons/issues/1670)) ([f434e0d91](https://github.com/FaserF/hassio-addons/commit/f434e0d91))

### 📌 Release Note

- Sync Cevlon add-on with Cevlon v0.12.0, fix HUB_UPSTREAM_URL and MAX_HEAP_MB fallback, add feature flags, add Dockerfile HEALTHCHECK, and complete en/de translations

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
