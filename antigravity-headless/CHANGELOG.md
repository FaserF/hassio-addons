# Changelog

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
