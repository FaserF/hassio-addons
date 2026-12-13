# Changelog

## 0.3.0

- Added standalone Docker image (`Dockerfile-standalone` / `ghcr.io/faserf/antigravity-headless`) for Oracle VM and Dell Precision Worker Komodo deployments.
- Added built-in HTTP status/control server (`:8091`) exposing `/health`, `/status`, `/switch`, `/restart`, and `/update-cli` for full HA integration telemetry & account switching.

## 0.2.0

- Switched base image to `ghcr.io/home-assistant/base-debian:trixie` for parity with all Home Assistant add-ons.
- Pre-installed HA integration & add-on dev tools (`ruff`, `mypy`, `pytest`, `pytest-homeassistant-custom-component`, `yamllint`, `shellcheck`, `/usr/local/bin/ha-dev`).
- Added configurable integrated Home Assistant Dev Test Instance (`enable_ha_dev_instance`, `ha_dev_port`, `ha_dev_config_dir`).

## 0.1.0

- Initial release based on `yottabit42/antigravity_headless`.
- Replaces deprecated `.unsupported/antigravity-server`.
