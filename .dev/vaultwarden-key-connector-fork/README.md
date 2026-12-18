# Vaultwarden (Key Connector Fork)

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/.dev/vaultwarden-key-connector-fork/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_vaultwarden-key-connector-fork)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-0.1.0-dev-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-vaultwarden-key-connector-fork)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Temporary edge/dev Vaultwarden fork (PR #7419) with Key Connector SSO support

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/.dev/vaultwarden-key-connector-fork/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/.dev/vaultwarden-key-connector-fork/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

> [!CAUTION]
> **Experimental / Beta Status**
>
> This App is still in development and/or primarily developed for personal use.
> It is not extensively tested yet, but is expected to work fundamentally.

---

## 📖 About

Based 1:1 on the official Home Assistant Vaultwarden app, using `ghcr.io/acul021/vaultwarden:testing` (Vaultwarden `1.36.0` + Bitwarden Web Vault `v2026.11.0` + PR #7419) on port `7278` for parallel testing with **Vaultwarden Key Connector**.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
certfile: fullchain.pem
env_vars: []
key_connector_enabled: false
key_connector_org_name: ''
key_connector_url: ''
keyfile: privkey.pem
log_level: info
request_size_limit: 10485760
ssl: true
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
