# Antigravity Headless

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/antigravity-headless/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_antigravity-headless)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-1.1.0-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-antigravity-headless)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Headless Google Antigravity CLI (agy) on HA Trixie base with pre-installed HA integration/addon dev tools, optional integrated HA dev test instance, and ttyd Ingress.

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
additional_packages: []
allow_turbo_mode: false
auto_backup_before_edit: true
auto_install_integration: true
auto_resume_tasks: true
auto_start_remote_control: false
config_sync_repo: ''
config_sync_subpath: ''
cpu_priority: low
enable_ha_dev_instance: false
enable_ha_mcp: true
enable_safety_hooks: true
enable_supervisor_helpers: true
enable_terminal_tab: true
execution_mode: default
gemini_api_key: ''
ha_dev_config_dir: /data/ha-dev-test
ha_dev_port: 8124
ha_mcp_token: ''
ha_mcp_url: ''
log_level: info
max_memory_mb: 0
working_directory: /homeassistant
```

---

## 👨‍💻 Credits & License

- **[`zackruce/antigravity-token-guard`](https://github.com/zackruce/antigravity-token-guard)** — 5-layer zero-quality-loss token-saving & prompt-cache pipeline (`atg` CLI, hooks, `idle_compact.py`).
- **[`blx10/AGY-Context-Plugin`](https://github.com/blx10/AGY-Context-Plugin)** — 100% local SQLite & transcript telemetry (context window, cache efficiency, burn-rate ETA, cost).
- **[`ahmetdotsh/agy-context`](https://github.com/ahmetdotsh/agy-context)** — Original Antigravity context inspection plugin.
- **[`yottabit42/antigravity_headless`](https://github.com/yottabit42/antigravity_headless)** — Foundational headless Antigravity container concept.
- **[`tsl0922/ttyd`](https://github.com/tsl0922/ttyd)** — Web Terminal for Home Assistant Ingress & Standalone Docker.

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
