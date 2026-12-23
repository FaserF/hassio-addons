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
[![Documentation](https://img.shields.io/badge/docs-Astro_Starlight-blue.svg?style=flat-square)](https://github.com/apps/faserf-hermes-agent)
<!-- ha-marketplace:exclude-end -->

Curated Home Assistant Supervisor Add-ons — browse the full catalog of all integrations & add-ons at fabiseitz.de/ha.

## 🧭 Quick Links

| | | | |
| :--- | :--- | :--- | :--- |
| [📖 Docs](https://github.com/apps/faserf-hermes-agent) | [✨ Features](#-features) | [📦 Installation](#-installation) | [🐛 Issues](https://github.com/FaserF/hassio-addons/issues) |
| [🏠 All HA Projects](https://fabiseitz.de/ha) | [🤝 Contributing](#-contributing) | [❤️ Support](#-support-this-project) | [📄 License](#-license) |
<!-- readme:header-end -->

<!-- readme:custom-start -->
<!-- readme:header-start -->
<!-- ha-marketplace:exclude-start -->
<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=41bdf5&height=200&section=header&text=FaserF%20Home%20Assistant%20Apps%20%28Add-ons%29&fontSize=44&fontColor=ffffff&fontAlignY=40&desc=Curated%20Home%20Assistant%20Supervisor%20Add-ons%20%E2%80%94%20browse%20the%20full%20catalog%20of%20all%20integrations...&descAlignY=68&descSize=18" alt="FaserF Home Assistant Apps (Add-ons) Banner" width="100%">
</p>
<!-- ha-marketplace:exclude-end -->

# FaserF Home Assistant Apps (Add-ons)

<!-- ha-marketplace:exclude-start -->
<!-- ha-marketplace:exclude-end -->

Curated Home Assistant Supervisor Add-ons — browse the full catalog of all integrations & add-ons at fabiseitz.de/ha.

## 🏗️ Architecture Overview

Curated Home Assistant Supervisor Add-ons — browse the full catalog of all integrations & add-ons at fabiseitz.de/ha.

- **Type:** `ha-addon`
- **Repository:** `https://github.com/FaserF/hassio-addons`
- **Detected API Endpoints:** 2 route(s)
- **Detected CLI Flags:** 20 option(s)

## 📋 Prerequisites

- Home Assistant OS or Supervised installation
- Supervisor Add-on Repository access

## 🚀 Quickstart

1. Add `https://github.com/FaserF/hassio-addons` to **Settings → Apps → App Store → Repositories**.
2. Install and start the add-on, then open the Web UI via Ingress or configured port.

## ⚙️ Configuration

| Flag | Scope | Type | Description |
| :--- | :--- | :--- | :--- |
| `--addon` | `cli` | `option` | Detected CLI option |
| `--addon-slug` | `cli` | `option` | Detected CLI option |
| `--app` | `cli` | `option` | Detected CLI option |
| `--changelog` | `cli` | `option` | Detected CLI option |
| `--changelog-only` | `cli` | `option` | Detected CLI option |
| `--check` | `cli` | `option` | Detected CLI option |
| `--dev` | `cli` | `option` | Detected CLI option |
| `--dry-run` | `cli` | `option` | Detected CLI option |
| `--fix` | `cli` | `option` | Detected CLI option |
| `--from-template` | `cli` | `option` | Detected CLI option |
| `--list` | `cli` | `option` | Detected CLI option |
| `--mcp-config` | `cli` | `option` | Detected CLI option |
| `--message` | `cli` | `option` | Detected CLI option |
| `--no-api` | `cli` | `option` | Detected CLI option |
| `--out-file` | `cli` | `option` | Detected CLI option |
| `--port` | `cli` | `option` | Detected CLI option |
| `--publish` | `cli` | `option` | Detected CLI option |
| `--reason` | `cli` | `option` | Detected CLI option |
| `--replacement-url` | `cli` | `option` | Detected CLI option |
| `--service-name` | `cli` | `option` | Detected CLI option |

## 🔌 Services & Endpoints

**HTTP Routes:** `/api/health`, `/health`

## 🔗 Automatic FaserF Ecosystem Connectors

| Connector | Protocol | Integration |
| :--- | :--- | :--- |
| **Home Assistant Supervisor / Core** | `native` | Standardized `faserf-ha-templates` / `faserf-addon-sdk` lifecycle & repairs |

## 🛠️ Troubleshooting

- Check application / Home Assistant logs with `debug` logging enabled.
- Verify `/api/health` returns `200 OK` (for services/add-ons with a web backend).
- Open an issue at `https://github.com/FaserF/hassio-addons/issues` with redacted diagnostics.

<!-- readme:auto-end -->

<!-- readme:install-start -->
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

More sponsorship options: [https://github.com/sponsors/FaserF](https://github.com/sponsors/FaserF)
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
