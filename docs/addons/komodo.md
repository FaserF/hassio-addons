---
title: 'Komodo'
description: 'A tool to build and deploy software on many servers'
---

# Komodo

> A tool to build and deploy software on many servers

[Store Page](https://faserf.github.io/hassio-addons/store/komodo/) | [YAML Configurator](/hassio-addons/demo/?addon=komodo) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_komodo) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=komodo) | [Source](https://github.com/FaserF/hassio-addons/tree/master/komodo)

## Overview & Runtime Metadata

| Property           | Value                |
| :----------------- | :------------------- |
| **Slug**           | `komodo`             |
| **Directory**      | `komodo`             |
| **Version**        | `0.3.1`              |
| **Category**       | DevOps & Gaming      |
| **Stage**          | `experimental`       |
| **Architectures**  | `amd64`              |
| **Ingress**        | Yes (port `9120`)    |
| **Startup / Init** | `services` / `false` |
| **Host Network**   | `false`              |

## Exposed Ports

| Container Port | Default Host Port | Description   |
| :------------- | :---------------- | :------------ |
| `9120/tcp`     | `9120`            | Web Interface |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=komodo).

| Option         | Type                                                       | Default    | Description                                                                                                                                    |
| :------------- | :--------------------------------------------------------- | :--------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `log_level`    | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`     | Controls the verbosity of the log output.                                                                                                      |
| `github_token` | `password?`                                                | `(secret)` | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## About & Usage

> A tool to build and deploy software on many servers

📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/komodo/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

> [!CAUTION]
> **Experimental / Beta Status**
>
> This App is still in development and/or primarily developed for personal use.
> It is not extensively tested yet, but is expected to work fundamentally.

---

## 📖 About

Komodo is an intuitive software build, deployment, and server orchestration management tool.

### ✨ Features

- **Multi-Server Management**: Connect and manage deployments across multiple servers and nodes.
- **Automated Builds & Sync**: Trigger builds, manage containerized services, and monitor deployment health.
- **Modern Web Interface**: Built-in responsive UI directly accessible via Home Assistant Ingress.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
github_token: ''
log_level: info
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.

## Recent Changelog

## 0.3.1 (2026-12-23)

### ✨ New Features

- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### 🔧 Maintenance

- **version:** Downgrade 5 unbuilt addon versions before release rebuild ([734e9717e](https://github.com/FaserF/hassio-addons/commit/734e9717e))

## 0.3.0 (2026-12-17)

- Manual release via Orchestrator

## 0.2.11 (2026-12-11)

### 🔧 Maintenance

- ⬆️ Update ghcr.io/moghtech/komodo-core Docker tag to v2.4.0 ([#1490](https://github.com/FaserF/hassio-addons/issues/1490)) ([867669d2](https://github.com/FaserF/hassio-addons/commit/867669d2))
- ⬆️ Update dependency moghtech/komodo to v2.4.0 ([#1489](https://github.com/FaserF/hassio-addons/issues/1489)) ([c805d4cf](https://github.com/FaserF/hassio-addons/commit/c805d4cf))

## 0.2.10 (2026-12-09)

### 🐛 Bug Fixes

- **ci,docs:** Resolve ShellCheck SC2336, markdownlint, broken links, hermes-bot permissions, and Python 3.15/3.14 fallback ([86effcfd](https://github.com/FaserF/hassio-addons/commit/86effcfd))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 0.2.9 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/debian-base Docker tag to v[9.5.2](https://github.com/hassio-addons/app-debian-base/releases/tag/v9.5.2) ([`8c105198`](https://github.com/FaserF/hassio-addons/commit/8c105198be3d3a3a8b205eaf5f3c10338e8bc487))

## 0.2.8 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 0.2.7 (2026-10-23)

### 📦 Dependencies

- ⬆️ Update dependency moghtech/komodo to v2.3.4 (#1221) ([`153a0764`](https://github.com/FaserF/hassio-addons/commit/153a076454a9e2e4f68c35e88776d735e7d86ecb))
- ⬆️ Update ghcr.io/moghtech/komodo-core Docker tag to v2.3.4 (#1222) ([`42d79745`](https://github.com/FaserF/hassio-addons/commit/42d7974597a59fae45ae2de160fc7cb6dad08f23))

## 0.2.6 (2026-10-05)

### ✨ Features

- move in-development add-ons to .dev/ directory to hide from stable repository in Home Assistant ([`2e804917`](https://github.com/FaserF/hassio-addons/commit/2e8049174658ea37ac75009502669b59c49f2404))

> Full changelog: [komodo/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/komodo/CHANGELOG.md)
