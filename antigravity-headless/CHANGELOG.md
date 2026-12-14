# Changelog

## 1.1.0 (2026-12-14)

### ✨ New Features

- **antigravity-headless:** Integrate AGY-Context-Plugin, fix log_level, add ttyd login banner & config_sync_repo ([21da37c6](https://github.com/FaserF/hassio-addons/commit/21da37c6))
- **antigravity-headless:** Add /accounts/login and /accounts/logout endpoints ([b768cea5](https://github.com/FaserF/hassio-addons/commit/b768cea5))
- **antigravity-headless:** Expose primary mac_address in /health and /status ([4afec214](https://github.com/FaserF/hassio-addons/commit/4afec214))
- **antigravity-headless:** Support target account selection on POST /switch ([ec0aba77](https://github.com/FaserF/hassio-addons/commit/ec0aba77))

### 🐛 Bug Fixes

- **antigravity-headless:** Symlink /root/GitHub to /root/workspaces ([2bc278ef](https://github.com/FaserF/hassio-addons/commit/2bc278ef))
- **antigravity-headless:** Ignore defunct zombie processes in agy activity check ([4fc587a2](https://github.com/FaserF/hassio-addons/commit/4fc587a2))

### 🔧 Maintenance

- **antigravity-headless:** Track antigravity-cli via github-releases in Renovate ([67672df7](https://github.com/FaserF/hassio-addons/commit/67672df7))

## 1.0.0 (2026-12-13)

### ✨ New Features

- **antigravity-headless:** Support target account selection on POST /switch ([ec0aba77](https://github.com/FaserF/hassio-addons/commit/ec0aba77))
- **antigravity-headless:** Add standalone Docker image and local status API ([5ad7c866](https://github.com/FaserF/hassio-addons/commit/5ad7c866))
- **antigravity-headless:** Add auto_install_integration, discovery & release_sync ([09a8695d](https://github.com/FaserF/hassio-addons/commit/09a8695d))
- **antigravity-headless:** Include optional herdr multiplexer ([aa9b3f15](https://github.com/FaserF/hassio-addons/commit/aa9b3f15))
- **antigravity-headless:** Switch to base-debian:trixie with HA dev tools and test instance ([a406076e](https://github.com/FaserF/hassio-addons/commit/a406076e))

### 🐛 Bug Fixes

- **antigravity-headless:** Ignore defunct zombie processes in agy activity check ([4fc587a2](https://github.com/FaserF/hassio-addons/commit/4fc587a2))
- **antigravity-headless:** Fix list schema and agy tarball binary extraction ([315a36d9](https://github.com/FaserF/hassio-addons/commit/315a36d9))
- **antigravity-headless:** Fix list schema and wire custom.antigravity-cli renovate datasource ([10875ad2](https://github.com/FaserF/hassio-addons/commit/10875ad2))
- **antigravity-headless:** Add gcc and python3-dev for wheel builds ([d2d2531c](https://github.com/FaserF/hassio-addons/commit/d2d2531c))
- **antigravity-headless:** Remove unavailable docker.io pkg on trixie ([81365781](https://github.com/FaserF/hassio-addons/commit/81365781))

### 🔧 Maintenance

- **renovate:** Track ANTIGRAVITY_VERSION and auto-release major/minor only ([75fd7237](https://github.com/FaserF/hassio-addons/commit/75fd7237))

## 0.3.0 (2026-12-13)

### ✨ New Features

- **antigravity-headless:** Add standalone Docker image and local status API ([5ad7c866](https://github.com/FaserF/hassio-addons/commit/5ad7c866))

## 0.2.0

- Switched base image to `ghcr.io/home-assistant/base-debian:trixie` for parity with all Home Assistant add-ons.
- Pre-installed HA integration & add-on dev tools (`ruff`, `mypy`, `pytest`, `pytest-homeassistant-custom-component`, `yamllint`, `shellcheck`, `/usr/local/bin/ha-dev`).
- Added configurable integrated Home Assistant Dev Test Instance (`enable_ha_dev_instance`, `ha_dev_port`, `ha_dev_config_dir`).

## 0.1.0

- Initial release based on `yottabit42/antigravity_headless`.
- Replaces deprecated `.unsupported/antigravity-server`.
