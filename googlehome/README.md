# Google Auth Hub (Deprecated)

<!-- DEPRECATION_NOTICE -->
> [!CAUTION]
> **DEPRECATED — NO FURTHER UPDATES**
>
> This add-on is deprecated and will no longer receive any updates or bug fixes.
> All functionality has been replaced natively by **[FaserF/ha-googlehome](https://github.com/FaserF/ha-googlehome)**.
<!-- /DEPRECATION_NOTICE -->

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/googlehome/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_googlehome)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-2.0.1-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-googlehome)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> [DEPRECATED] No longer maintained. Replaced by native token & FindMy management inside FaserF/ha-googlehome.

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/googlehome/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/googlehome/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

<!-- DEPRECATION_NOTICE -->

<!-- /DEPRECATION_NOTICE -->

> [DEPRECATED] No longer maintained. Replaced by native token & FindMy management inside FaserF/ha-googlehome.

<!-- DEPRECATION_NOTICE -->

<!-- /DEPRECATION_NOTICE -->

> [DEPRECATED] No longer maintained. Replaced by native token & FindMy management inside FaserF/ha-googlehome.

<!-- DEPRECATION_NOTICE -->

<!-- /DEPRECATION_NOTICE -->

> [DEPRECATED] No longer maintained. Replaced by native token & FindMy management inside FaserF/ha-googlehome.

<!-- DEPRECATION_NOTICE -->

<!-- /DEPRECATION_NOTICE -->

> [DEPRECATED] No longer maintained. Replaced by native token & FindMy management inside FaserF/ha-googlehome.

<!-- DEPRECATION_NOTICE -->

<!-- /DEPRECATION_NOTICE -->

> [DEPRECATED] No longer maintained. Replaced by native token & FindMy management inside FaserF/ha-googlehome.

<!-- DEPRECATION_NOTICE -->

<!-- /DEPRECATION_NOTICE -->

> [DEPRECATED] No longer maintained. Replaced by native token & FindMy management inside FaserF/ha-googlehome.

<!-- DEPRECATION_NOTICE -->

<!-- /DEPRECATION_NOTICE -->

> [DEPRECATED] No longer maintained. Replaced by native token & FindMy management inside FaserF/ha-googlehome.

<!-- DEPRECATION_NOTICE -->

<!-- /DEPRECATION_NOTICE -->

> [DEPRECATED] No longer maintained. Replaced by native token & FindMy management inside FaserF/ha-googlehome.

**Google Auth Hub** _(formerly Google Home Token Hub)_ is a zero-touch authentication gateway and token management app for Home Assistant. It extracts permanent Google Master Tokens (`aas_et/...`), mints ADM OAuth tokens, and captures End-to-End Encryption (E2EE) `shared_key` values — either completely headless or via the built-in **Interactive Live Browser** directly inside Home Assistant Ingress.

It powers both **[ha-googlehome](https://github.com/FaserF/ha-googlehome)** (with full Config Flow, 2FA, Reauth, Reconfigure, and hybrid auto-wake parity) and **[BSkando/GoogleFindMy-HA](https://github.com/BSkando/GoogleFindMy-HA)** v1.9+ without external scripts or desktop tools.

## ✨ Features

- 🔑 **In-HA Google Login & 2FA:** Complete Google authentication, 2FA prompts, or manual token sync directly inside `ha-googlehome` or via the Ingress Web UI.
- 🖥️ **Built-in Interactive Live Browser (CDP):** Lightweight click/type browser canvas right inside Ingress whenever Google requests screen-lock confirmation, CAPTCHAs, or interactive verification — no Xvfb or noVNC required.
- 🔌 **Supervisor Auto-Discovery & Hybrid Auto-Wake:** Announces `google_home` discovery to Home Assistant Supervisor (`ha-googlehome` auto-wakes the app on reauth even after auto-stop).
- 📍 **Foolproof Google Find My (`GoogleFindMy-HA` v1.9+) Wizard:**
  - Live readiness checklist validating Email, `aas_token` (`aas_et/...`), ADM token, and 64-character hex `shared_key` (prevents `keys_missing` errors).
  - **1-Click Atomic Deploy** to `/config/custom_components/googlefindmy/Auth/secrets.json` for `GoogleFindMy-HA`'s built-in `SecretsJSONWatcher`.
  - **1-Click Copy, Download `secrets.json`, and Step-by-Step Paste Guide** for effortless manual setup.
- 📦 **Auto-Install & Updates:** Automatically installs and keeps `ha-googlehome` up to date in Home Assistant.

## 🔗 Supported Integrations

1. **[ha-googlehome](https://github.com/FaserF/ha-googlehome)**
   - Custom Home Assistant integration for Google Home / Nest speakers and Cloud devices.
   - Auto-discovered by Supervisor, supports in-HA login/2FA, hybrid auto-wake, and silent token recovery.

2. **[GoogleFindMy-HA (BSkando/GoogleFindMy-HA)](https://github.com/BSkando/GoogleFindMy-HA)**
   - Google Find My Device tracker integration for Home Assistant (v1.9+).
   - Supports both 1-click atomic `secrets.json` deployment (`SecretsJSONWatcher`) and validated copy/download export.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
auto_install_integration: true
auto_stop_timeout: 60
github_token: ''
log_level: info
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
