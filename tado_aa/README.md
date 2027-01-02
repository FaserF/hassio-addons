# Tado Auto Assist (Deprecated)

> [!CAUTION]
> **EDGE/DEVELOPMENT BUILD**
>
> You are viewing the `edge` branch. This version is built locally from source
> and may contain bugs or incomplete features. For stable releases, switch to
> the `master` branch or use the stable repository URL.



<!-- DEPRECATION_NOTICE -->
> [!CAUTION]
> **DEPRECATED — NO FURTHER UPDATES**
>
> This add-on is deprecated and will no longer receive any updates or bug fixes.
> All functionality has been replaced natively by **[https://faserf.github.io/ha-tado-aa](https://faserf.github.io/ha-tado-aa/)**.
<!-- /DEPRECATION_NOTICE -->

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/tado_aa/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=edfe50eb_tado_aa)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-3.1.0-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-tado_aa)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> [DEPRECATED] No longer maintained. Replaced by the native FaserF/ha-tado-aa Home Assistant integration.

📖 [Documentation](https://faserf.github.io/hassio-addons/store/tado_aa/) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/tado_aa/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

<!-- companion:start -->
> **Paired Integration (Migration target):** [`FaserF/ha-tado-aa`](https://faserf.github.io/ha-tado-aa/) (domain `tado_aa`) — [Docs](https://faserf.github.io/ha-tado-aa/) · [Issues](https://github.com/FaserF/ha-tado-aa/issues) · [Repository](https://github.com/FaserF/ha-tado-aa) <!-- eco:keep -->
<!-- companion:end -->

Tado Auto-Assist for Geofencing and open Window detection

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
accounts: []
github_token: ''
log_level: info
maxTemp: 25
minTemp: 5
password: ''
username: ''
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
