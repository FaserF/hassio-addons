# Home Assistant Test Instance

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/homeassistant-test-instance/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_homeassistant-test-instance)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-1.1.0-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-homeassistant-test-instance)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> A standalone Home Assistant Core instance (beta-ready) with isolated prod-to-dev sync, MariaDB support, and dev control API.

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/homeassistant-test-instance/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/homeassistant-test-instance/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

A standalone, beta-ready Home Assistant Core instance for testing integrations, dashboards, and add-ons in isolation — while keeping your **production Home Assistant instance as the single source of truth** (read-only `/homeassistant:ro` sync, isolated SQLite or `mariadb_addon` database, automations off by default, on-demand idle auto-stop, and optional **SSO-only OIDC login** with no separate dev accounts via [hass-oidc-auth](https://github.com/christiaangoossens/hass-oidc-auth)).

- **Read Full Guide & SSO Setup:** [DOCS.md](https://github.com/FaserF/hassio-addons/blob/master/homeassistant-test-instance/DOCS.md)
- **GitHub CI Live-Test Workflow:** [reusable-ha-dev-live-test.yml](https://github.com/FaserF/hassio-addons/blob/master/.github/workflows/reusable-ha-dev-live-test.yml)
- **How SSO Works:** Production HA remains authoritative for users and MFA (Passkeys/TOTP). Setting `custom_integrations` (`christiaangoossens/hass-oidc-auth`), `extra_configuration_yaml` (`auth_oidc:`), and `disable_password_auth: true` removes password logins in Dev while keeping **OIDC SSO** and **Long-Lived Access Tokens (LLAT)** for CI/MCPHub/API fully active.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
copy_host_data: false
custom_db_url: ''
custom_integrations: []
database_type: sqlite
dev_admin_enabled: true
dev_admin_username: devadmin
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
  - ha_sentinel
  - webauthn_mfa
disable_password_auth: false
enable_automations: false
enable_dev_control_api: false
external_url: ''
extra_configuration_yaml: ''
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
sync_max_age_hours: 24
sync_mode: 'off'
sync_schedule: 0 3 * * *
trusted_proxies:
  - 127.0.0.1
  - ::1
  - 172.30.32.0/23
  - 100.64.0.0/10
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
