# Vaultwarden (Dev / Custom)

> [!CAUTION]
> **EDGE/DEVELOPMENT BUILD**
>
> You are viewing the `edge` branch. This version is built locally from source
> and may contain bugs or incomplete features. For stable releases, switch to
> the `master` branch or use the stable repository URL.



<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/.dev/vaultwarden-dev/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=edfe50eb_vaultwarden-dev)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-0.1.0-dev-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-vaultwarden-dev)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Flexible edge/dev Vaultwarden app for testing custom forks, upstream PRs, Key Connector SSO, and external DBs

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/.dev/vaultwarden-dev/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/.dev/vaultwarden-dev/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

> [!CAUTION]
> **Experimental / Beta Status**
>
> This App is still in development and/or primarily developed for personal use.
> It is not extensively tested yet, but is expected to work fundamentally.

---

## 📖 About

Based 1:1 on the official Home Assistant Vaultwarden app, with a configurable `VAULTWARDEN_IMAGE` build argument (currently `ghcr.io/acul021/vaultwarden:testing`), port `7278` for parallel testing, and generic `env_vars` + Key Connector options.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
certfile: fullchain.pem
custom_fork_image: ''
database_url: ''
env_vars: []
key_connector_enabled: false
key_connector_exempt_admins: true
key_connector_org_name: ''
key_connector_url: ''
keyfile: privkey.pem
log_level: info
overwrite_from_official_app: false
request_size_limit: 10485760
reset_database: false
reset_database_confirm: false
ssl: true
sso_trusted_device_encryption: false
use_key_connector_fork: false
vaultwarden_version: 1.38.0
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
