# EntraMirror

> [!CAUTION]
> **EDGE/DEVELOPMENT BUILD**
>
> You are viewing the `edge` branch. This version is built locally from source
> and may contain bugs or incomplete features. For stable releases, switch to
> the `master` branch or use the stable repository URL.



<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/EntraMirror/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=edfe50eb_EntraMirror)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-0.3.1-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-entramirror)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Microsoft Entra ID Tenant Backup, Restore, Synchronization & Cloning for Home Assistant.

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/EntraMirror/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/EntraMirror/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

> [!CAUTION]
> **Experimental / Beta Status**
>
> This App is still in development and/or primarily developed for personal use.
> It is not extensively tested yet, but is expected to work fundamentally.

---

## 📖 About

EntraMirror provides tenant backup, restore, sync and disaster recovery capabilities for Microsoft Entra ID environments.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
debug: false
developer_mode: false
github_repo: FaserF/EntraMirror
github_token: ''
log_level: info
mcp_auth_mode: hybrid
mcp_oidc_default_scope: entramirror:read
mcp_resource_uri: ''
oidc_client_id: ''
oidc_client_secret: ''
oidc_enabled: false
oidc_force_sso: false
oidc_issuer_url: ''
oidc_provider_name: SSO via OIDC
oidc_redirect_uri: ''
oidc_seamless_sso: true
reset_database: false
secret_key: ''
sso_client_id: ''
sso_enabled: false
sso_tenant_id: common
version: latest
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
