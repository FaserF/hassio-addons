# Trade Republic Session Keeper (Finance Hub Companion)

> [!CAUTION]
> **EDGE/DEVELOPMENT BUILD**
>
> You are viewing the `edge` branch. This version is built locally from source
> and may contain bugs or incomplete features. For stable releases, switch to
> the `master` branch or use the stable repository URL.



<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/traderepublic/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=edfe50eb_traderepublic)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-3.3.9-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-traderepublic)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Active 24/7 Trade Republic WebSocket & token keeper companion for FaserF/ha-finance-hub (standalone ha-traderepublic integration is obsolete).

📖 [Documentation](https://faserf.github.io/hassio-addons/store/traderepublic/) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/traderepublic/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

<!-- companion:start -->
> **Paired Integration (Companion integration):** [`FaserF/ha-finance-hub`](https://faserf.github.io/ha-finance-hub/) (domain `finance_hub`) — [Docs](https://faserf.github.io/ha-finance-hub/) · [Issues](https://github.com/FaserF/ha-finance-hub/issues) · [Repository](https://github.com/FaserF/ha-finance-hub) <!-- eco:keep -->
<!-- companion:end -->

This Home Assistant App provides an automated headless browser service powered by Chromium & Playwright. It solves AWS WAF Bot Control challenges and maintains persistent, auto-refreshed sessions for Trade Republic inside **Finance & Banking Hub**.

## ✨ Features

- 🛡️ **AWS WAF Solving:** Solves Cloudflare / AWS WAF Bot challenges natively using Alpine Chromium via Chrome DevTools Protocol (CDP).
- 📲 **QR-First & In-Integration Setup:** Complete authentication (QR scan, Credentials + In-App Approval / SMS) directly from `FaserF/ha-finance-hub` or the App Web UI.
- 📱 **Modern Ingress Dashboard:** Clean Web UI with live connection health, Home Assistant query counters, diagnostic error alerts, and 1-click In-App verification.
- 🔄 **Keep-Alive & Auto-Renewal:** Keeps the browser session alive and automatically refreshes tokens in the background.
- 🔌 **Home Assistant Auto-Discovery & Zero-Touch Connect:** Automatically discovered by **[FaserF/ha-finance-hub](https://faserf.github.io/ha-finance-hub/)** (port `8095`) as the default Trade Republic auth mode.
- 🌍 **Full International Support:** Formats and validates all international country codes (+49, +33, +34, +43, +41, etc.) and German national 01... numbers.
- 📦 **Legacy Option:** `auto_install_integration` is kept disabled by default because the standalone `ha-traderepublic` integration is obsolete (use `FaserF/ha-finance-hub` instead).

## 🚀 Installation & Setup

1. Add this repository to your Home Assistant App Store: <https://faserf.github.io/hassio-addons/store/>.
2. Install **Trade Republic Headless Browser** and start the app.
3. Open **Settings → Devices & Services** in Home Assistant:
   - The Trade Republic integration will automatically discover the App!
   - If already logged in, it connects with 1 click without needing phone or PIN.
   - Otherwise, follow the guided prompt to log in and confirm on your smartphone.
4. _Optional:_ Open the App's **Web UI** via Ingress to monitor status, review query activity, or re-authenticate.

## ℹ️ Session Persistence & Add-on Restarts

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
api_token: ''
auto_install_integration: false
cache_retention_hours: 12
github_token: ''
keep_alive_interval: 60
log_level: info
webhook_enabled: false
webhook_token: ''
webhook_url: ''
ws_keepalive_enabled: true
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
