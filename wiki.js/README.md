# Wiki.JS

> [!CAUTION]
> **EDGE/DEVELOPMENT BUILD**
>
> You are viewing the `edge` branch. This version is built locally from source
> and may contain bugs or incomplete features. For stable releases, switch to
> the `master` branch or use the stable repository URL.



<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/wiki.js/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=edfe50eb_wiki.js)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-4.0.1-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-wiki.js)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> The most powerful and extensible open source Wiki software (Wiki.js v3 with PostgreSQL)

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/wiki.js/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/wiki.js/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

The most powerful and extensible open source Wiki software

## 🏁 First Startup

Wiki.js v3 uses **PostgreSQL 17/18/19** (no web setup wizard). Configure `admin_email` before first boot (Wiki.js 3.11.0 sets the initial password to `12345678` and requires changing it on first login), and choose `db_mode: internal` (embedded PostgreSQL 18) or `db_mode: external`.

When upgrading from Wiki.js v2.x with `core_mariadb` running, the app automatically creates a full MariaDB backup in `/config/backups/` and migrates `groups`, `users`, `userGroups`, `tags`, and `pages` into PostgreSQL.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
admin_email: ''
admin_password: ''
certfile: fullchain.pem
db_host: ''
db_mode: internal
db_name: wiki
db_password: ''
db_port: 5432
db_schema: wiki
db_ssl: false
db_user: wikijs
github_token: ''
keyfile: privkey.pem
log_level: info
reset_database: false
reset_database_confirm: false
ssl: false
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
