# tuya-convert BETA

> [!CAUTION]
> **UNSUPPORTED ADD-ON**
>
> This add-on is no longer maintained and has been moved to the `unsupported` branch.
> It is provided for archival purposes only.
> **USE AT YOUR OWN RISK.**
>


<!-- DEPRECATION_NOTICE -->
> [!CAUTION]
> **DEPRECATED — NO FURTHER UPDATES**
>
> This add-on is deprecated and will no longer receive any updates or bug fixes.
<!-- /DEPRECATION_NOTICE -->

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/.unsupported/tuya-convert/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_tuya-convert)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-0.2.0-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-tuya-convert)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Unsupported - Tuya-Convert flash utility (Tuya patched vulnerability, no longer works) (Unsupported)

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/.unsupported/tuya-convert/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/.unsupported/tuya-convert/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

> [!CAUTION]
> **Experimental / Beta Status**
>
> This App is still in development and/or primarily developed for personal use.
> It is not extensively tested yet, but is expected to work fundamentally.

---

## 📖 About

Tuya-Convert is a specialized firmware flashing utility for Tuya-based IoT devices without opening the device.

### ⚠️ Important Notice

* Many newer Tuya devices manufactured after 2020 have patched bootloaders that block OTA flashing.
* Use with compatible legacy devices or hardware UART flashing if OTA fails.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
accept_eula: 'false'
backup_path: /share/tuya-convert/
firmware: ''
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
