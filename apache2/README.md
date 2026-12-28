# Apache2

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/apache2/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_apache2)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-3.5.0-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-apache2)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Open Source Webserver with PHP and MariaDB.

📖 [Documentation](https://faserf.github.io/hassio-addons/store/apache2/) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/apache2/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

<!-- companion:start -->
> **Paired Integration (Auto-installed companion):** [`FaserF/ha-webserver`](https://faserf.github.io/ha-webserver/) (domain `webserver_app`) — [Docs](https://faserf.github.io/ha-webserver/) · [Issues](https://github.com/FaserF/ha-webserver/issues) · [Repository](https://github.com/FaserF/ha-webserver) <!-- eco:keep --> · Auto-installed on startup.
<!-- companion:end -->

## 📖 About

Apache HTTP Server is a powerful, flexible, and robust open-source web server. This App provides a pre-configured Apache2 environment with full PHP support and MariaDB client integration, making it ideal for hosting dynamic websites and PHP-based applications (like WordPress or custom dashboards) directly within Home Assistant.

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
oauth2_proxy:
  bypass_paths: /api,/webhook,/mcp,/ws,/health
  enabled: false
  oidc_auto_configure: true
  proxy_url: http://127.0.0.1:4180
php_ini: default
ssl: true
website_name: web.local
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
