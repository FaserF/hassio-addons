# Apache2 Minimal with MariaDB Client

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/apache2-minimal-mariadb/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_apache2-minimal-mariadb)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-3.5.0-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-apache2-minimal-mariadb)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Open Source Webserver with MariaDB Client and some PHP Modules.

📖 [Documentation](https://faserf.github.io/hassio-addons/store/apache2-minimal-mariadb/) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/apache2-minimal-mariadb/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

<!-- companion:start -->
> **Paired Integration (Auto-installed companion):** [`FaserF/ha-webserver`](https://faserf.github.io/ha-webserver/) (domain `webserver_app`) — [Docs](https://faserf.github.io/ha-webserver/) · [Issues](https://github.com/FaserF/ha-webserver/issues) · [Repository](https://github.com/FaserF/ha-webserver) <!-- eco:keep --> · Auto-installed on startup.
<!-- companion:end -->

## 📖 About

This version of the Apache web server strikes a balance between performance and functionality. It includes the MariaDB client and essential PHP modules needed for database communication, while remaining more lightweight than the full Apache2 App. Recommended for database-driven applications that don't require the full suite of Apache modules.

### Apache2 Variant Comparison

| Feature | Apache2 (Full) | Apache2 Minimal | Apache2 Minimal + MariaDB |
| :--- | :--- | :--- | :--- |
| **PHP Support** | ✅ Yes (Full) | ❌ No | ✅ Yes (Basic) |
| **MariaDB Client** | ✅ Yes | ❌ No | ✅ Yes |
| **Footprint** | 🖥️ Large | ⚡ Smallest | ⚖️ Medium |
| **Best For** | WordPress, Full CMS | Static Sites | Simple PHP Apps |

---

## 🏠 Home Assistant Integration

This Home Assistant App supports the **Webserver App** integration for Home Assistant.
The integration is automatically installed/updated when the App starts.

For more information and configuration details, please refer to the [Integration Documentation](https://faserf.github.io/ha-webserver/).

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
certfile: fullchain.pem
default_conf: default
default_ssl_conf: default
document_root: /share/htdocs
github_token: ''
init_commands: []
keyfile: privkey.pem
log_level: info
php_ini: default
ssl: true
website_name: web.local
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
