---
title: 'Paseo'
description: 'Autonomous AI Code Studio & Web IDE powered by OmniRoute and OpenCode.'
---

# Paseo

> Autonomous AI Code Studio & Web IDE powered by OmniRoute and OpenCode.

[Open in Interactive App Store](/hassio-addons/demo/?addon=paseo) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_paseo) | [Source on GitHub](https://github.com/FaserF/hassio-addons/tree/master/paseo)

## Overview & Runtime Metadata

| Property            | Value                                                                                  |
| :------------------ | :------------------------------------------------------------------------------------- |
| **Slug**            | `paseo`                                                                                |
| **Directory**       | `paseo`                                                                                |
| **Version**         | `0.4.1`                                                                                |
| **Category**        | AI & Automation                                                                        |
| **Stage**           | `experimental`                                                                         |
| **Architectures**   | `aarch64`, `amd64`                                                                     |
| **Ingress**         | Yes                                                                                    |
| **Startup / Init**  | `services` / `false`                                                                   |
| **Host Network**    | `false`                                                                                |
| **Mounted Folders** | `homeassistant_config:rw`, `share:rw`, `ssl:rw`, `local_apps:rw`, `all_app_configs:rw` |

## Exposed Ports

| Container Port | Default Host Port | Description                                                      |
| :------------- | :---------------- | :--------------------------------------------------------------- |
| `6767/tcp`     | `6767`            | Direct Web & MCP Agent API Port (for remote control / Tailscale) |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=paseo).

| Option                      | Type                                                       | Default                            | Description                                                                                                                                                                                           |
| :-------------------------- | :--------------------------------------------------------- | :--------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `omniroute_url`             | `str`                                                      | `https://omniroute.example.com/v1` | The base URL of your OmniRoute instance (e.g., <https://omniroute.example.com/v1>).                                                                                                                   |
| `omniroute_api_key`         | `password?`                                                | `(secret)`                         | API key used to authenticate with your OmniRoute instance.                                                                                                                                            |
| `model`                     | `str`                                                      | `omniroute/coding-cascade`         | Main model cascade for complex coding, bug fixing, and automation generation (e.g., omniroute/coding-cascade).                                                                                        |
| `small_model`               | `str`                                                      | `omniroute/fast-cascade`           | Fast model cascade for syntax checks and rapid edits (e.g., omniroute/fast-cascade).                                                                                                                  |
| `workspace`                 | `str`                                                      | `/homeassistant`                   | The root directory to open inside the Paseo editor (defaults to /config).                                                                                                                             |
| `developer_recommendations` | `bool?`                                                    | `false`                            | Pre-configure Paseo with the recommended multi-agent suite from the add-on developer (supervisor, coder, reviewer, explorer, searcher, tester, security-auditor, browser-qa, and OmniRoute cascades). |
| `remote_access`             | `bool`                                                     | `true`                             | Expose direct port 6767 for external agent control from your Oracle Cloud VM, Hermes, or Tailscale.                                                                                                   |
| `enable_ha_mcp`             | `bool?`                                                    | `true`                             | Enable integration with the Home Assistant MCP server.                                                                                                                                                |
| `ha_mcp_url`                | `str?`                                                     | `""`                               | Optional URL to the Home Assistant MCP server.                                                                                                                                                        |
| `ha_mcp_token`              | `password?`                                                | `(secret)`                         | Optional bearer token for the Home Assistant MCP server.                                                                                                                                              |
| `auto_sync_integrations`    | `bool?`                                                    | `true`                             | Automatically synchronize integrations on startup.                                                                                                                                                    |
| `mcphub_url`                | `str?`                                                     | `""`                               | Optional base URL of an external MCPHub instance.                                                                                                                                                     |
| `mcphub_api_key`            | `password?`                                                | `(secret)`                         | Optional API key for authenticating with the external MCPHub instance.                                                                                                                                |
| `agy_url`                   | `str?`                                                     | `""`                               | Optional base URL of the Antigravity gateway.                                                                                                                                                         |
| `agy_api_key`               | `password?`                                                | `(secret)`                         | Optional API key for authenticating with the Antigravity gateway.                                                                                                                                     |
| `github_token`              | `password?`                                                | `(secret)`                         | Optional GitHub token for repository access.                                                                                                                                                          |
| `max_memory_mb`             | `int?`                                                     | `0`                                | Maximum RAM allocated to the Node.js/Paseo process (0 = Auto-detect dynamic maximum safely reserving RAM for Home Assistant OS).                                                                      |
| `cpu_priority`              | `list(normal\|low\|idle)?`                                 | `low`                              | CPU niceness level (low: nice 10, normal: nice 0, idle: nice 19) guaranteeing Home Assistant Core processes are never starved.                                                                        |
| `log_level`                 | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                             | Controls the verbosity of add-on logging (info, debug, warning, error).                                                                                                                               |

## Documentation

Autonomous AI Code Studio & Web IDE powered by OmniRoute and OpenCode, running natively inside Home Assistant OS.

## 📋 Features

- **Native Ingress Experience**: Fully integrated into the Home Assistant web interface and sidebar with zero VNC lag.
- **Home Assistant `/config` Workspace**: Automatically opens `/config` by default, giving you and your AI coding agents direct access to `configuration.yaml`, automations, scripts, and blueprints.
- **OmniRoute Integration**: Native connection to OmniRoute (`coding-cascade`, `fast-cascade`, `reasoning-latest`) for intelligent automation generation, refactoring, and bug fixing.
- **Remote Orchestration**: Optional port `6767` exposure allows controlling and steering the agent remotely from the central Oracle Cloud VM (`https://code.example.com`), Hermes Telegram bot, or over Tailscale.

## ⚙️ Configuration

Configure the add-on via the **Configuration** tab in Home Assistant.

### Example Configuration

```yaml
omniroute_url: 'https://omniroute.example.com/v1'
omniroute_api_key: ''
model: 'omniroute/coding-cascade'
small_model: 'omniroute/fast-cascade'
workspace: '/config'
remote_access: true
log_level: 'info'
```

### Options

- `omniroute_url`: Base URL of the OmniRoute API proxy (e.g., `https://omniroute.example.com/v1`).
- `omniroute_api_key`: API key for OmniRoute authentication.
- `model`: Primary model or cascade for complex coding, automation fixes, and refactoring (`omniroute/coding-cascade`).
- `small_model`: Fast model for rapid syntax checking and quick file edits (`omniroute/fast-cascade`).
- `workspace`: Root folder to open in the IDE (default `/config`).
- `developer_recommendations`: Pre-configure Paseo with the recommended multi-agent suite from the add-on developer (`supervisor`, `coder`, `reviewer`, `explorer`, `searcher`, `tester`, `security-auditor`, `browser-qa`, and all OmniRoute cascades). Default: `false`.
- `remote_access`: Enable direct port `6767` for external API and agent control.
- `max_memory_mb`: Maximum memory allocated to Paseo (default: `0` for dynamic auto-detection; safely reserves at least 1–1.5 GB for Home Assistant OS and Supervisor).
- `cpu_priority`: CPU scheduling priority (`low` [nice 10], `normal` [nice 0], `idle` [nice 19]) guaranteeing that Home Assistant Core automations never freeze.
- `log_level`: Add-on logging verbosity (`info`, `debug`, `warning`, `error`).

## 📂 Storage Mappings

- `/config`: Home Assistant configuration, automations, scripts, blueprints.
- `/share`: Shared storage for datasets and shared artifacts.
- `/ssl`: SSL certificates for secure communication.
- `/addons`: Local custom add-ons repository.

## Recent Changelog

## 0.4.1 (2026-12-23)

### ✨ New Features

- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **version:** Downgrade 5 unbuilt addon versions before release rebuild ([734e9717e](https://github.com/FaserF/hassio-addons/commit/734e9717e))

## 0.4.0 (2026-12-17)

### ✨ New Features

- **addons:** Centralize discovery/OIDC/terminal bootstrap and retire googlehome addon ([56ea84fd5](https://github.com/FaserF/hassio-addons/commit/56ea84fd5))

## 0.3.6 (2026-12-15)

### ✨ New Features

- **paseo:** Parity with antigravity-headless (discovery, mcphub/agy sync, ha_mcp, github_token validation) ([fac19e99d](https://github.com/FaserF/hassio-addons/commit/fac19e99d))

## 0.3.5 (2026-12-10)

### 🐛 Bug Fixes

- **paseo:** Sync OmniRoute config to Kilo Code CLI and add Paseo agentProfiles (v0.3.5) ([607a6f6a](https://github.com/FaserF/hassio-addons/commit/607a6f6a))
- **paseo:** Add make and g++ for arm64 gitnexus native build ([#1416](https://github.com/FaserF/hassio-addons/issues/1416)) ([269a2db4](https://github.com/FaserF/hassio-addons/commit/269a2db4))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 0.3.4 (2026-12-09)

### 🐛 Bug Fixes

- **paseo:** Add make and g++ for arm64 gitnexus native build ([#1416](https://github.com/FaserF/hassio-addons/issues/1416)) ([269a2db4](https://github.com/FaserF/hassio-addons/commit/269a2db4))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 0.3.3 (2026-11-27)

### ✨ Features

- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

> Full changelog: [paseo/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/paseo/CHANGELOG.md)
