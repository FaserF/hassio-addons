# Antigravity Headless

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/antigravity-headless/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_antigravity-headless)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-1.1.0-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-antigravity-headless)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Headless Google Antigravity CLI (`agy`) on HA Trixie base with pre-installed HA integration/addon dev tools, `AGY-Context-Plugin` local telemetry, optional integrated HA dev test instance, and `ttyd` Ingress.

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

Headless Google Antigravity CLI (`agy`) with Remote Control, persistent `tmux`, `apt` package persistence, [`blx10/AGY-Context-Plugin`](https://github.com/blx10/AGY-Context-Plugin) local telemetry, and `ttyd` Web Terminal Ingress (plus `:7681` in Standalone Docker).

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
additional_packages: []
auto_install_integration: true
auto_start_remote_control: true
config_sync_repo: ""
config_sync_subpath: ""
cpu_priority: low
enable_ha_dev_instance: false
enable_supervisor_helpers: true
ha_dev_config_dir: /data/ha-dev-test
ha_dev_port: 8124
log_level: info
max_memory_mb: 0
```

See [DOCS.md](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/DOCS.md) for the `config_sync_repo` directory structure and Google Account sign-in guide.

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
