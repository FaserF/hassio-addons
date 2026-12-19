<!-- readme:header-start -->
<!-- ha-marketplace:exclude-start -->
<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=41bdf5&height=200&section=header&text=FaserF%20Home%20Assistant%20Apps%20%28Add-ons%29&fontSize=44&fontColor=ffffff&fontAlignY=40&desc=Curated%20Home%20Assistant%20Supervisor%20Add-ons%20%E2%80%94%20browse%20the%20full%20catalog%20of%20all%20integrations...&descAlignY=68&descSize=18" alt="FaserF Home Assistant Apps (Add-ons) Banner" width="100%">
</p>
<!-- ha-marketplace:exclude-end -->

# FaserF Home Assistant Apps (Add-ons)

<!-- ha-marketplace:exclude-start -->
[![CI](https://github.com/FaserF/hassio-addons/actions/workflows/ci.yml/badge.svg)](https://github.com/FaserF/hassio-addons/actions/workflows/ci.yml)
[![Last Commit](https://img.shields.io/github/last-commit/FaserF/hassio-addons?style=flat-square)](https://github.com/FaserF/hassio-addons/commits)
[![License](https://img.shields.io/github/license/FaserF/hassio-addons.svg?style=flat-square)](LICENSE)
[![Hermes Agent](https://img.shields.io/badge/managed_by-Hermes_Fleet_AI-blue.svg)](https://github.com/apps/faserf-hermes-agent)
[![Documentation](https://img.shields.io/badge/docs-All_HA_Projects-blue.svg?style=flat-square)](https://fabiseitz.de/ha)
<!-- ha-marketplace:exclude-end -->

Curated Home Assistant Supervisor Add-ons — browse the full catalog of all integrations & add-ons at fabiseitz.de/ha.

## 🧭 Quick Links

| | | | |
| :--- | :--- | :--- | :--- |
| [📖 Docs](https://fabiseitz.de/ha) | [✨ Features](#-features) | [📦 Installation](#-installation) | [🐛 Issues](https://github.com/FaserF/hassio-addons/issues) |
| [🏠 All HA Projects](https://fabiseitz.de/ha) | [🤝 Contributing](#-contributing) | [❤️ Support](#-support-this-project) | [📄 License](#-license) |
<!-- readme:header-end -->

<!-- readme:custom-start -->
This repository contains a collection of custom **Home Assistant Apps** (formerly known as Add-ons)
maintained by FaserF.

> [!IMPORTANT]
> **Detailed documentation for all apps can be found here:** [hassio-addons.fabiseitz.de](https://hassio-addons.fabiseitz.de/)

> [!NOTE]
> These apps are primarily intended for my own private use. I strive to fix bugs or implement feature requests, but I cannot guarantee it. Apps that I no longer use myself receive poorer support from me.

## Installation 🚀

### 📦 Stable Channel (Recommended)

Pre-built Docker images from official releases. Best for general use.
_Note: In-development Apps are excluded from the stable channel._

1. Click to add the stable repository:

2. Or manually add in Home Assistant (**Settings** → **Apps** → **App Store** → **⋮** → **Repositories**):

   ```text
   https://github.com/FaserF/hassio-addons
   ```

### 🚧 Edge Channel (Development & Bleeding-Edge)

Required for **in-development Apps** (such as Alivro, Solumati, SwitchCraft, Wiki.js V3) and bleeding-edge builds.

1. Click to add the Edge repository:

2. Or manually add in Home Assistant:
   - Navigate to **Settings** → **Apps** → **App Store** → **⋮** → **Repositories**
   - Enter repository URL:

     ```text
     https://github.com/FaserF/hassio-addons#edge
     ```

   - Click **Add** and refresh the App Store (**⋮** → **Check for updates**).
   - Find the App under **FaserF's Home Assistant Apps (Edge)** and click **Install**.

> [!WARNING]
> **Edge builds are built locally on your device** directly from the Dockerfile source code.
> This takes longer and uses more resources than pre-built images.
> In-development Apps may contain experimental features or undergo rapid changes.

| Channel         | Included Apps                  | Pre-built Images    | Update Speed | Stability |
| --------------- | ------------------------------ | ------------------- | ------------ | --------- |
| **Stable**      | Stable Releases only           | ✅ Yes              | Fast         | 🟢 High   |
| **Edge**        | **All Apps** (Stable + In-Dev) | ❌ No (local build) | Slow         | 🟡 Medium |
| **Unsupported** | Archived & Deprecated only     | ❌ No (local build) | N/A          | 🔴 None   |

## Apps List 📦

The table below shows **all apps** in this repository, including unsupported ones.

<!-- markdownlint-disable MD060 -->

| Name                                                            | Description                                                                      | Status | Added   |
| :-------------------------------------------------------------- | :------------------------------------------------------------------------------- | :----- | :------ |
| **[AegisBot](AegisBot)**                                        | Telegram Bot Management Server                                                   | ⚠️     | 2026-01 |
| **[Alivro](.dev/Alivro)**                                       | AI-Powered Mental Health & Well-being Companion                                  | ⚠️     | 2026-08 |
| **[Antigravity Headless](antigravity-headless)**                | Headless Google Antigravity CLI (`agy`) with Remote Control, tmux & ttyd Ingress | ⚠️     | 2026-12 |
| **[Apache2](apache2)**                                          | Webserver with PHP and MariaDB                                                   | ✅     | 2023-03 |
| **[Apache2 Minimal](apache2-minimal)**                          | Webserver (Minimal, no PHP)                                                      | ✅     | 2023-03 |
| **[Apache2 Minimal + MariaDB](apache2-minimal-mariadb)**        | Webserver with MariaDB and PHP                                                   | ✅     | 2023-03 |
| **[BentoPDF](bentopdf)**                                        | Self-hosted PDF toolkit (Privacy-First)                                          | ⚠️     | 2026-01 |
| **[DBF (DB-Infoscreen)](dbf)**                                  | Railway departure display board                                                  | ✅     | 2026-04 |
| **[EntraMirror](EntraMirror)**                                  | Entra ID Backup, Restore & Sync                                                  | ⚠️     | 2026-08 |
| **[ER-Startseite (Dashboard)](er-dashboard)**                   | Modern Dashboard with Neon Aesthetic                                             | ⚠️     | 2026-01 |
| **[NGINX](nginx)**                                              | High-performance NGINX App (PHP 8.5, MariaDB & Stream Gateway)                   | ⚠️     | 2026-01 |
| **[Bash Script Executer](bash_script_executer)**                | Execute bash scripts in HA OS                                                    | ✅     | 2023-05 |
| **[BT MQTT Gateway](.unsupported/bt-mqtt-gateway)**             | Bluetooth MQTT Gateway (Unsupported)                                             | ❌     | 2023-05 |
| **[Freenom DNS Updater](.unsupported/freenom-dns-updater)**     | Dynamic DNS Updater (Unsupported)                                                | ❌     | 2023-05 |
| **[Google Auth Hub](googlehome)**                               | Unified Google Auth, Master Token & Find My E2EE Hub                             | ❌     | 2026-08 |
| **[Home Assistant Test Instance](homeassistant-test-instance)** | Nested Home Assistant for Testing                                                | ⚠️     | 2026-01 |
| **[Imapsync](imapsync)**                                        | Sync IMAP accounts easily and reliably.                                          | ⚠️     | 2026-02 |
| **[Komodo](komodo)**                                            | Build and deploy software on many servers                                        | ⚠️     | 2026-01 |
| **[Matterbridge](.unsupported/matterbridge)**                   | Simple chat bridge (Unsupported)                                                 | ❌     | 2023-05 |
| **[Netboot.xyz](netboot-xyz)**                                  | PXE Booting Service                                                              | ✅     | 2023-05 |
| **[OpenSSL](openssl)**                                          | Self-signed certificate generator                                                | ❌     | 2023-05 |
| **[Pterodactyl Panel](pterodactyl-panel)**                      | GameServer Panel (Beta)                                                          | ⚠️     | 2023-05 |
| **[Pterodactyl Wings](pterodactyl-wings)**                      | GameServer Wings Daemon                                                          | ✅     | 2023-05 |
| **[Planka](planka)**                                            | Project Tracking Tool                                                            | ⚠️     | 2026-01 |
| **[Paseo](paseo)**                                              | Autonomous AI Code Studio & Web IDE                                              | ⚠️     | 2026-10 |
| **[SAP ABAP Cloud Dev](.unsupported/sap-abap-cloud-dev)**       | SAP ABAP Platform Trial (deprecated by vendor)                                   | ❌     | 2026-01 |
| **[ShieldDNS](ShieldDNS)**                                      | DNS-over-HTTPS & TLS Server                                                      | ✅     | 2026-01 |
| **[ShieldFile](ShieldFile)**                                    | Secure File Sharing                                                              | ✅     | 2026-01 |
| **[Solumati](.dev/solumati)**                                   | Solar Panel & Energy Optimization                                                | ✅     | 2026-01 |
| **[Switch LAN Play](switch_lan_play)**                          | Nintendo Switch LAN Play Client                                                  | ✅     | 2023-05 |
| **[Switch LAN Play Server](switch_lan_play_server)**            | Nintendo Switch LAN Play Server                                                  | ✅     | 2023-05 |
| **[SwitchCraft](.dev/switchcraft)**                             | Packaging assistant for IT Professionals                                         | ⚠️     | 2026-01 |
| **[Tado Auto Assist](tado_aa)**                                 | Auto-adjust heating based on presence                                            | ❌     | 2023-05 |
| **[Tiny Tiny RSS](tt-rss)**                                     | RSS Feed Aggregator                                                              | ⚠️     | 2026-01 |
| **[Trade Republic](traderepublic)**                             | Headless Browser & Session Provider                                              | ❌     | 2026-08 |
| **[Tuya Convert](.unsupported/tuya-convert)**                   | Flash Tuya devices OTA (Unsupported/Beta)                                        | ❌     | 2023-05 |
| **[WhatsApp](whatsapp)**                                        | Home Assistant WhatsApp Backend                                                  | ✅     | 2026-01 |
| **[Wiki.js](wiki.js)**                                          | Wiki.js (Stable)                                                                 | ✅     | 2023-05 |
| **[Wiki.js V3](.dev/wiki.js3)**                                 | Wiki.js V3 (Beta)                                                                | ⚠️     | 2026-01 |
| **[Wordpress](wordpress)**                                      | The most popular publication platform                                            | ⚠️     | 2026-01 |
| **[xqrepack](.unsupported/xqrepack)**                           | MiWifi Firmware Modifier (Unsupported)                                           | ❌     | 2023-05 |

**Dropped HA Apps**: N8N, Paperless. [Get it here instead.](https://github.com/fabio-garavini/hassio-addons)

<!-- markdownlint-enable MD060 -->
<!-- markdownlint-disable MD028 -->

> **Legend:**
>
> - ✅ = Stable (version ≥ 1.0.0)
> - ⚠️ = Beta (version < 1.0.0, functional but in development)
> - ❌ = Unsupported (no longer maintained)

<!-- markdownlint-enable MD028 -->

---

## ❤️ Support This Project

> I maintain all these add-ons in my **free time alongside a regular job**. Test devices cost money, and every donation helps me stay independent and invest more time into open-source work.
>
> Donations are completely voluntary — but the more support I receive, the less I depend on other income and the more time I can dedicate to these projects.

<div align="center">

</div>

---

Found a bug? [Open an issue](https://github.com/FaserF/hassio-addons/issues).
Tested on **amd64** architecture.

---

<!-- START_HA_INTEGRATIONS -->

## 🧩 Other Home Assistant Integrations

In addition to my apps, I also maintain several other Home Assistant integrations that you might find useful. Here is an overview of my other projects:

| Integration                                                                       | Description                                                                                                                                                                                                                                                                         | Created | Status |
| :-------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ | :----- |
| **[NintendoSwitchCFW](https://github.com/FaserF/ha-NintendoSwitchCFW)**           | Homeassistant Integration to integrate a Nintento Switch with Custom Firmware into Homeassistant                                                                                                                                                                                    | 2026-03 | ❌     |
| **[Aegisbot](https://github.com/FaserF/ha-aegisbot)**                             | Official AegisBot Homeassistant Integration                                                                                                                                                                                                                                         | 2026-04 | ✅     |
| **[Aldi](https://github.com/FaserF/ha-aldi)**                                     | Home Assistant custom component to track weekly offers, upcoming deals, and preview flyers from Hofer, ALDI SÜD & ALDI NORD without web scraping.                                                                                                                                   | 2026-07 | ✅     |
| **[Alpaca Markets](https://github.com/FaserF/ha-alpaca-markets)**                 | 📈 Home Assistant integration for Alpaca Markets: real-time portfolio tracking, positions, market status, order automation, and paper & live trading support.                                                                                                                       | 2026-10 | ✅     |
| **[Bahnvorhersage](https://github.com/FaserF/ha-bahnvorhersage)**                 | bahnvorhersage.de Homeassistant fetching                                                                                                                                                                                                                                            | 2025-01 | ❌     |
| **[Boulderwelt](https://github.com/FaserF/ha-boulderwelt)**                       | Fetch Boulderwelt full utilization for Homeassistant                                                                                                                                                                                                                                | 2024-08 | ✅     |
| **[Chefkoch](https://github.com/FaserF/ha-chefkoch)**                             | Homeassistant Integration for Chefkoch.de reciepes fetching                                                                                                                                                                                                                         | 2023-08 | ✅     |
| **[Cloudflare](https://github.com/FaserF/ha-cloudflare)**                         | Homeassistant Integration to interact with Cloudflare Cloud with advanced features over official integration                                                                                                                                                                        | 2026-04 | ✅     |
| **[Crunchyroll](https://github.com/FaserF/ha-crunchyroll)**                       | Home Assistant custom integration for Crunchyroll - monitor watch progress, watchlists, simulcasts, and release calendar schedules with native API automations and actions.                                                                                                         | 2026-09 | ✅     |
| **[Ctgpdx](https://github.com/FaserF/ha-ctgpdx)**                                 | Homeassistant Integration for fetching latest ctgpdx version                                                                                                                                                                                                                        | 2025-10 | ✅     |
| **[Db_Infoscreen](https://github.com/FaserF/ha-db_infoscreen)**                   | db-infoscreen Homeassistant fetching (superior of ha-deutschebahn)                                                                                                                                                                                                                  | 2025-01 | ✅     |
| **[Deutschebahn](https://github.com/FaserF/ha-deutschebahn)**                     | Unofficial HA DB Integration, due to removal as of Home Assistant 2022.11                                                                                                                                                                                                           | 2022-09 | ❌     |
| **[Dhl](https://github.com/FaserF/ha-dhl)**                                       | Home Assistant custom component for DHL tracking (DE focused) with keyless REST polling, token auth, rate-limit guards, and calendar integration.                                                                                                                                   | 2026-10 | ✅     |
| **[Dieliga](https://github.com/FaserF/ha-dieliga)**                               | Homeassistant integration for "dieLiga" based ranking sites                                                                                                                                                                                                                         | 2024-10 | ✅     |
| **[Edeka](https://github.com/FaserF/ha-edeka)**                                   | Home Assistant integration for EDEKA weekly offers & Bonus deals. Connects to the official EDEKA Mobile API with auto-discovery, location-based market detection, and anti-ban protection.                                                                                          | 2026-07 | ✅     |
| **[Eversports](https://github.com/FaserF/ha-eversports)**                         | Homeassistant Integration to get eversports sports data                                                                                                                                                                                                                             | 2025-10 | ✅     |
| **[Finanzfluss](https://github.com/FaserF/ha-finanzfluss)**                       | A Home Assistant custom integration for Finanzfluss (Copilot), allowing you to track your financial accounts, net worth, investments, budget buckets, cashflow, and inflation data.                                                                                                 | 2026-07 | ✅     |
| **[Fints](https://github.com/FaserF/ha-fints)**                                   | Enhanced FinTS integration for Home Assistant with config flow, options flow, and sync button                                                                                                                                                                                       | 2026-10 | ✅     |
| **[Foodsharing](https://github.com/FaserF/ha-foodsharing)**                       | Homeassistant Integration for foodsharing.de                                                                                                                                                                                                                                        | 2022-06 | ✅     |
| **[Github Release Tracker](https://github.com/FaserF/ha-github-release-tracker)** | Homeassistant Integration to track latest Repository releases                                                                                                                                                                                                                       | 2024-10 | ❌     |
| **[Googlehome](https://github.com/FaserF/ha-googlehome)**                         | Complete Google Home & Nest ecosystem for Home Assistant: Local speaker control (alarms, timers), full Cloud device mapping (fans, lights, switches, media players), routines & household presence.                                                                                 | 2026-08 | ✅     |
| **[Grocery Deals](https://github.com/FaserF/ha-grocery-deals)**                   | Compare deals & track discounts across REWE, Lidl, EDEKA, ALDI and Norma integration - all in one Home Assistant integration.                                                                                                                                                       | 2026-08 | ✅     |
| **[Gsa](https://github.com/FaserF/ha-gsa)**                                       | Homeassistant Integration for fetching latest Global Secure Access client version                                                                                                                                                                                                   | 2025-10 | ❌     |
| **[Headscale](https://github.com/FaserF/ha-headscale)**                           | Home Assistant integration for Headscale and Tailscale mesh VPN control planes.                                                                                                                                                                                                     | 2026-10 | ✅     |
| **[Hermes Agent](https://github.com/FaserF/ha-hermes-agent)**                     | No description provided.                                                                                                                                                                                                                                                            | 2026-10 | ✅     |
| **[Jules](https://github.com/FaserF/ha-jules)**                                   | No description provided.                                                                                                                                                                                                                                                            | 2026-10 | ✅     |
| **[Kadermanager](https://github.com/FaserF/ha-kadermanager)**                     | HA Kadermanager integration, to view Kadermanager events                                                                                                                                                                                                                            | 2024-06 | ✅     |
| **[Keyforsteam](https://github.com/FaserF/ha-keyforsteam)**                       | Homeassistant integration to track keyforsteam game prices                                                                                                                                                                                                                          | 2024-10 | ✅     |
| **[Lidl](https://github.com/FaserF/ha-lidl)**                                     | A Home Assistant integration that fetches weekly offers, discounts, upcoming deal previews, active coupons, and digital receipts for your local Lidl store directly from the official Lidl Plus API.                                                                                | 2026-07 | ✅     |
| **[Mcphub](https://github.com/FaserF/ha-mcphub)**                                 | Home Assistant custom integration for MCPHub - Model Context Protocol gateway and dynamic tool entities                                                                                                                                                                             | 2026-10 | ✅     |
| **[Moneymanager](https://github.com/FaserF/ha-moneymanager)**                     | Home Assistant integration for MoneyManager (Realbyte PC Manager) with offline caching, period breakdowns, savings rates, and transaction management.                                                                                                                               | 2026-08 | ✅     |
| **[Norma](https://github.com/FaserF/ha-norma)**                                   | 🛒 Home Assistant custom integration for NORMA weekly offers, discounts, digital coupons, and store details. Includes loyalty QR code generator and optional auto-activation.                                                                                                       | 2026-08 | ✅     |
| **[Omniroute](https://github.com/FaserF/ha-omniroute)**                           | Home Assistant custom integration for OmniRoute and Hermes AI (Conversation, AI Task, TTS, STT & Sensors)                                                                                                                                                                           | 2026-10 | ✅     |
| **[Openwrt](https://github.com/FaserF/ha-openwrt)**                               | Home Assistant integration for OpenWrt devices                                                                                                                                                                                                                                      | 2026-03 | ✅     |
| **[Oraclecloud](https://github.com/FaserF/ha-oraclecloud)**                       | Homeassistant Integration to interact with Oracle Cloud and manage VMs                                                                                                                                                                                                              | 2026-03 | ✅     |
| **[Paseo](https://github.com/FaserF/ha-paseo)**                                   | Home Assistant custom integration for Paseo AI Code Studio & Autonomous Agent Daemon                                                                                                                                                                                                | 2026-10 | ✅     |
| **[Payback](https://github.com/FaserF/ha-payback)**                               | Home Assistant custom integration for PAYBACK Deutschland to track points, active coupons, and automatically activate deals with built-in anti-ban safeguards.                                                                                                                      | 2026-08 | ✅     |
| **[Penny](https://github.com/FaserF/ha-penny)**                                   | Home Assistant integration for PENNY Deutschland: track digital receipts (eBons) with PDF item breakdown, loyalty points, store opening hours, and direct links to current & upcoming weekly brochures.                                                                             | 2026-09 | ✅     |
| **[Pepper](https://github.com/FaserF/ha-pepper)**                                 | An unofficial Home Assistant integration for Pepper deal sharing platforms (MyDealz, HotUKDeals, Chollometro, Dealabs, and more) utilizing the private internal GraphQL API. Track top deals, monitor custom keywords, and configure temperature alerts natively on your dashboard. | 2026-07 | ✅     |
| **[Phoenixbad](https://github.com/FaserF/ha-phoenixbad)**                         | Homeassistant Integration for Phönix Bad Ottobrunn occupancy                                                                                                                                                                                                                        | 2024-10 | ✅     |
| **[Rewe](https://github.com/FaserF/ha-rewe)**                                     | Rewe Discounts Homeassistant Integration                                                                                                                                                                                                                                            | 2022-08 | ✅     |
| **[Shielddns](https://github.com/FaserF/ha-shielddns)**                           | ShieldDNS Homeassistant Integration to control your ShieldDNS instance                                                                                                                                                                                                              | 2026-03 | ✅     |
| **[Speedport](https://github.com/FaserF/ha-speedport)**                           | Home Assistant integration for Telekom Speedport Modem/Router                                                                                                                                                                                                                       | 2026-04 | ✅     |
| **[Tasmota Fwupdate](https://github.com/FaserF/ha-tasmota-fwupdate)**             | Clone of the official HA tasmota integration with extended firmware update functionality                                                                                                                                                                                            | 2024-09 | ✅     |
| **[Tasmota Update](https://github.com/FaserF/ha-tasmota-update)**                 | Tasmota Firmware update custom Homeassistant Integration                                                                                                                                                                                                                            | 2026-04 | ✅     |
| **[Traderepublic](https://github.com/FaserF/ha-traderepublic)**                   | A strictly read-only Home Assistant custom integration for Trade Republic. Monitor your portfolio net value, cash balance, total return, and active savings plans directly in your dashboard.                                                                                       | 2026-07 | ❌     |
| **[Trading212](https://github.com/FaserF/ha-trading212)**                         | Home Assistant integration for Trading 212. Monitor portfolio value, cash, positions, pies, performance, and orders with automated scope checking.                                                                                                                                  | 2026-10 | ❌     |
| **[Webserver](https://github.com/FaserF/ha-webserver)**                           | HA integration to interact with webserver HA Apps (Apache2,nginx) for FaserF/hassio-addons                                                                                                                                                                                          | 2026-06 | ✅     |
| **[Whatsapp](https://github.com/FaserF/ha-whatsapp)**                             | Homeassistant Integration to interact with WhatsApp                                                                                                                                                                                                                                 | 2025-12 | ✅     |

> **Status Legend:**
>
> - ✅ = Maintained (Active development or stable)
> - ❌ = Archived (No longer maintained, read-only repository)

<!-- END_HA_INTEGRATIONS -->

---

## 🪦 Unsupported Apps Info

To install them, you must add this repository again but point to the `unsupported` branch:

1. Click to add the unsupported repository:

2. Or manually add:

   ```text
   https://github.com/FaserF/hassio-addons#unsupported
   ```

> [!CAUTION]
> **UNSUPPORTED / LEGACY SOFTWARE**
>
> The `unsupported` branch contains apps that are **no longer maintained**, deprecated, or broken.
> They are provided "as-is" for archival purposes.
> Updates are rare, and functionality is not guaranteed.
> **These builds are performed locally on your device.**

<!-- separator -->

> [!WARNING]
> Unsupported apps are **NOT MAINTAINED**. Use them strictly at your own risk.

## 🏆 Platinum Standard Quality

This repository adheres to a **Platinum Standard** for Home Assistant Apps, ensuring robust stability, security, and code quality.

Every app in this repository undergoes extensive CI/CD verification, including:

- **Automated Builds:** Verified across multiple architectures.
- **Security Scanning:** Proactive checks with [Zizmor](https://github.com/zizmorcore/zizmor) and [Hadolint](https://github.com/hadolint/hadolint).
- **Strict Linting:** Enforced by [App Linter](https://developers.home-assistant.io/docs/apps/testing/), [Actionlint](https://github.com/rhysd/actionlint), [MarkdownLint](https://github.com/DavidAnson/markdownlint), and [ShellCheck](https://github.com/koalaman/shellcheck).
- **Code Consistency:** Automated formatting via [Prettier](https://prettier.io/), [Black](https://github.com/psf/black), and [isort](https://github.com/PyCQA/isort).
- **Local Verification:** Universal testing scripts aimed at reproducible results on any machine.

We strive to provide apps that are not just functional, but also secure, maintainable, and reliable.

---

## 🛠️ For Developers: Local Testing

To test apps locally and mirror the GitHub Actions CI pipeline, we provide a dedicated PowerShell script. This is the fastest way to verify builds and test run behavior before committing:

1. Open PowerShell and navigate to the root of this repository.
2. Run the test script for your specific app:

   ```powershell
   .\.scripts\verify_addons\verify_test_addons.ps1 -Addon "your_app_slug"
   ```

   _Example: `.\.scripts\verify_addons\verify_test_addons.ps1 -Addon "wiki.js"`_

This script performs full validation, linting, Docker builds, and runs the container to ensure the app functions identically to the automated CI checks.

---

## 📄 License

This project is licensed under the MIT License (c) 2019–2026 FaserF.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
<!-- readme:custom-end -->

<!-- readme:install-start -->
## 📦 Installation

### Stable Channel (Recommended)

[![Add Stable Repository](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2FFaserF%2Fhassio-addons)

Or add `https://github.com/FaserF/hassio-addons` under **Settings → Apps → App Store → ⋮ → Repositories**.

### Edge Channel (Beta / Dev)

Add `https://github.com/FaserF/hassio-addons#edge` for pre-release builds.

> 💡 **Browse all FaserF Home Assistant integrations & add-ons:** [https://fabiseitz.de/ha](https://fabiseitz.de/ha)
<!-- readme:install-end -->

<!-- readme:support-start -->
## ❤️ Support This Project

> I maintain this project in my **free time** — bug hunting, new features, and testing on real hardware. Every donation helps keep open-source projects independent and 100% free.

<div align="center">

[![GitHub Sponsors](https://img.shields.io/badge/Sponsor%20on-GitHub-%23EA4AAA?style=for-the-badge&logo=github-sponsors&logoColor=white)](https://github.com/sponsors/FaserF)&nbsp;&nbsp;
[![PayPal](https://img.shields.io/badge/Donate%20via-PayPal-%2300457C?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/FaserF)

</div>

More sponsorship options: [https://fabiseitz.de/sponsor.html](https://fabiseitz.de/sponsor.html)
<!-- readme:support-end -->

<!-- readme:footer-start -->
## 🤖 Autonomous Agent Commands

Interact with `faserf-hermes-agent[bot]` in issues and pull requests:

- `@faserf-hermes-agent review` — Request an on-demand automated code review.
- `@faserf-hermes-agent resolve` — Request autonomous investigation and bugfix PR generation.
- `@faserf-hermes-agent help` — Display supported commands and capabilities.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome via the [issues page](https://github.com/FaserF/hassio-addons/issues).

## 📄 License

Distributed under the [MIT License](LICENSE).
<!-- readme:footer-end -->
