# Alivro

> [!CAUTION]
> **EDGE/DEVELOPMENT BUILD**
>
> You are viewing the `edge` branch. This version is built locally from source
> and may contain bugs or incomplete features. For stable releases, switch to
> the `master` branch or use the stable repository URL.



<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/.dev/Alivro/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=edfe50eb_Alivro)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-0.1.0-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-alivro)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> AI-Powered Mental Health & Well-being Companion.

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/.dev/Alivro/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/.dev/Alivro/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

> [!CAUTION]
> **In-Development App (Edge Channel Only)**
>
> This Home Assistant App is currently in active development and excluded from the stable repository channel.
> While the App wrapper itself may be functional, the underlying upstream software is either in an early development stage or hosted within a private repository.
>
> ## 📦 How to Install via Edge Channel
>
> 1. Click to add the Edge repository:
>    [![Add Edge Repository](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2FFaserF%2Fhassio-addons%23edge)
> 2. Or manually add repository in Home Assistant (**Settings** → **Apps** → **App Store** → **⋮** → **Repositories**):
>
>    ```text
>    https://github.com/FaserF/hassio-addons#edge
>    ```
>
> 3. Refresh the App Store (**⋮** → **Check for updates**), find this App under **FaserF's Home Assistant Apps (Edge)**, and click **Install**.

---

## 📖 About

**Alivro** is a privacy-first, AI-powered companion for mental health, emotional wellness, and personal well-being.

This Home Assistant add-on packages the complete Alivro application (FastAPI backend and modern React web frontend) with seamless Home Assistant Ingress integration and automated setup.

## 🚀 Key Features

- 🧠 **AI Mental Health Companion**: Context-aware guidance, check-ins, and evidence-based mental health support.
- 📊 **Real-time Dashboard & Ingress**: Integrated web interface accessible directly inside Home Assistant.
- 🔒 **Privacy & Data Security**: Full local data persistence with support for SQLite and PostgreSQL.
- ⚡ **Auto-Discovery & Integration**: Automatic companion integration management for Home Assistant.
- 🛠️ **Customizable AI Backends**: Native Google Gemini API integration with multi-model support.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
ai_provider: gemini
database:
  type: sqlite
debug: false
default_locale: en
demo_mode: false
developer_mode: false
environment: production
github_repo: FaserF/Alivro
github_token: ''
log_level: info
project_name: Alivro
release_type: stable
reset_database: false
secret_key: ''
version: latest
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
