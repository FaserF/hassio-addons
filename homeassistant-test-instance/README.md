# Home Assistant Test Instance

> [!CAUTION]
> **EDGE/DEVELOPMENT BUILD**
>
> You are viewing the `edge` branch. This version is built locally from source
> and may contain bugs or incomplete features. For stable releases, switch to
> the `master` branch or use the stable repository URL.



<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/homeassistant-test-instance/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=edfe50eb_homeassistant-test-instance)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-1.5.0-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-homeassistant-test-instance)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> A standalone Home Assistant Core instance (beta-ready) with isolated prod-to-dev sync, MariaDB support, and dev control API.

📖 [Documentation](https://faserf.github.io/hassio-addons/store/ha_test_instance/) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/homeassistant-test-instance/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

<!-- companion:start -->
> **Paired Integration (CI / Dev tooling):** [`FaserF/repo-template`](https://faserf.github.io/repo-template/) — [Docs](https://faserf.github.io/repo-template/) · [Issues](https://github.com/FaserF/repo-template/issues) · [Repository](https://github.com/FaserF/repo-template) <!-- eco:keep -->
<!-- companion:end -->

- **How SSO Works:** Production HA remains authoritative for users and MFA (Passkeys/TOTP). Setting `custom_integrations` (`christiaangoossens/hass-oidc-auth`), `extra_configuration_yaml` (`auth_oidc:`), and `disable_password_auth: true` removes password logins in Dev while keeping **OIDC SSO** and **Long-Lived Access Tokens (LLAT)** for CI/MCPHub/API fully active.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
auto_install_sentinel: true
copy_host_data: false
custom_db_url: ''
custom_integrations: []
database_type: sqlite
dev_admin_enabled: true
dev_admin_username: devadmin
dev_branding_color: '#d97706'
dev_branding_label: DEV
dev_control_token: ''
disable_domain_bound_mfa: true
disable_integrations:
  - telegram_bot
  - whatsapp
  - mobile_app
  - cloud
  - smtp
  - mail
  - oidc_provider
  - rclone_backup
  - cloudflare
  - cloudflare_advanced
  - hermes
  - hermes_agent
  - webauthn_mfa
disable_password_auth: false
enable_automations: false
enable_dev_branding: true
enable_dev_control_api: false
external_url: ''
extra_configuration_yaml: ''
github_token: ''
idle_timeout_minutes: 0
instance_name: Home Assistant (Dev)
internal_url: ''
ip_ban_enabled: true
isolate_recorder: true
log_level: info
login_attempts_threshold: 5
mariadb_database: homeassistant_dev
mariadb_password: ''
mariadb_username: ''
preserve_dev_auth: true
sentinel_issue_reporting_dry_run: true
sentinel_notify_services: []
sentinel_rclone_offload_enabled: false
sentinel_ref: latest
sentinel_update_manager_dry_run: false
sentinel_update_manager_enabled: true
sentinel_update_manager_preset: smart_autonomous
sync_max_age_hours: 24
sync_mode: 'off'
sync_schedule: 0 3 * * *
trusted_proxies:
  - 127.0.0.1
  - ::1
  - 172.30.32.0/23
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
