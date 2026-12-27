# Cevlon TV OS

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/cevlon/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_cevlon)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-0.1.0-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-cevlon)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Ultra-minimal Wayland HDMI TV OS launcher reusing the canonical cevlon-launcher.deb package with Intel VA-API, PipeWire audio, Companion :8765 remote, and auto HA Supervisor link.

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/cevlon/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/cevlon/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

> [!CAUTION]
> **Experimental / Beta Status**
>
> This App is still in development and/or primarily developed for personal use.
> It is not extensively tested yet, but is expected to work fundamentally.

---

## 📖 About

Ultra-minimal Wayland HDMI TV OS launcher for Home Assistant OS.

## Overview

This add-on launches Cevlon TV OS on HDMI displays using a minimal Wayland stack with Intel VA-API acceleration, PipeWire audio, and Companion remote integration.

## Installation

Add this repository and install the `cevlon` add-on from the add-on store.

## Development

- Base image: Debian 13 (Trixie) slim
- Runtime dependencies: cage, wlr-randr, libmpv2, intel-media-va-driver, mesa-vulkan-drivers
- Launcher: cevlon-launcher.deb package from GitHub Releases
- Audio: PipeWire with HDMI sink preference

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
companion_port: 8765
enable_cec: true
enable_oobe: false
hdmi_only: true
hub_token: ''
hub_url: ''
idle_sleep_minutes: 5
language: auto
log_level: info
max_heap_mb: 384
preset: default
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
