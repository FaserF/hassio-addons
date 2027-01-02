# DBF (DB-Infoscreen)

> [!CAUTION]
> **EDGE/DEVELOPMENT BUILD**
>
> You are viewing the `edge` branch. This version is built locally from source
> and may contain bugs or incomplete features. For stable releases, switch to
> the `master` branch or use the stable repository URL.



<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/dbf/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=edfe50eb_dbf)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-1.1.22-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-dbf)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Railway departure display (formerly db-fakescreen) as a Home Assistant App.

📖 [Documentation](https://faserf.github.io/hassio-addons/store/dbf/) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/dbf/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

<!-- companion:start -->
> **Paired Integration (Auto-installed companion):** [`FaserF/ha-db_infoscreen`](https://faserf.github.io/ha-db_infoscreen/) (domain `db_infoscreen`) — [Docs](https://faserf.github.io/ha-db_infoscreen/) · [Issues](https://github.com/FaserF/ha-db_infoscreen/issues) · [Repository](https://github.com/FaserF/ha-db_infoscreen) <!-- eco:keep --> · Auto-installed on startup.
<!-- companion:end -->

**DBF (DB-Infoscreen)** is a web application that displays railway departures for public transit stops. It provides detailed information including delay reasons, service limitations, wagon orders, and expected train types.

This add-on brings the powerful `db-infoscreen` software to Home Assistant, allowing you to have a professional departure board in your smart home.

## Features

- 🚉 **Real-time Departures**: Accurate information from various backends (IRIS, HAFAS).
- 🕒 **Delay Tracking**: See actual delays and reasons.
- 🚋 **Wagon Orders**: View the composition of IC/ICE trains.
- 🎨 **Customizable**: Multiple display modes including a dedicated "Infoscreen" mode.
- 🔒 **Privacy First**: Self-hosted and privacy-focused.
- 🧩 **Automatic Integration**: Automatically installs and updates the [DB Infoscreen Integration](https://faserf.github.io/ha-db_infoscreen/).

## Home Assistant Integration

This add-on is designed to work seamlessly with the **DB Infoscreen Integration**.

- **Auto-Installation**: When you start this add-on, it will automatically check if the integration is installed in your `custom_components` folder. If missing or outdated, it will dynamically fetch and install the latest release directly from GitHub.
- **Manual Control**: You can also find the source code and report issues for the integration at: [github.com/FaserF/ha-db_infoscreen](https://faserf.github.io/ha-db_infoscreen/).

## Installation

1. Add this repository to your Home Assistant Supervisor.
2. Search for "DBF" in the Add-on Store.
3. Install the add-on.
4. Start the add-on and open the Web UI via Ingress.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
auto_install_integration: true
github_token: ''
imprint_address: ''
imprint_name: ''
log_level: info
lookahead: 180
privacy_policy_url: ''
worker_accepts: 500
worker_clients: 20
worker_spare: 1
workers: 2
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
