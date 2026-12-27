---
title: 'Netboot.xyz'
description: 'PXE-Server to deploy a OS inside your local network'
---

# Netboot.xyz

> PXE-Server to deploy a OS inside your local network

[Store Page](https://faserf.github.io/hassio-addons/store/netboot-xyz/) | [YAML Configurator](/hassio-addons/demo/?addon=netboot-xyz) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_netboot-xyz) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=netboot-xyz) | [Source](https://github.com/FaserF/hassio-addons/tree/master/netboot-xyz)

## Overview & Runtime Metadata

| Property            | Value                 |
| :------------------ | :-------------------- |
| **Slug**            | `netboot-xyz`         |
| **Directory**       | `netboot-xyz`         |
| **Version**         | `2.5.0`               |
| **Category**        | Networking & Security |
| **Stage**           | `stable`              |
| **Architectures**   | `aarch64`, `amd64`    |
| **Ingress**         | Yes (port `3000`)     |
| **Startup / Init**  | `system` / `false`    |
| **Host Network**    | `true`                |
| **Mounted Folders** | `media:rw`            |

## Exposed Ports

| Container Port | Default Host Port | Description                                                                                   |
| :------------- | :---------------- | :-------------------------------------------------------------------------------------------- |
| `85`           | `85`              | NGINX server for hosting boot assets - REQUIRED for PXE boot! (Fixed port, cannot be changed) |
| `3000`         | `3000`            | Web configuration interface - REQUIRED for host_network mode (Fixed port, cannot be changed)  |
| `69/udp`       | `69`              | TFTP Port - REQUIRED for PXE boot! (Fixed port, cannot be changed)                            |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=netboot-xyz).

| Option         | Type                                                       | Default                 | Description                                                                                                                                    |
| :------------- | :--------------------------------------------------------- | :---------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `github_token` | `password?`                                                | `(secret)`              | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |
| `path`         | `str`                                                      | `/media/netboot/image`  | Directory where images are stored.                                                                                                             |
| `path_config`  | `str`                                                      | `/media/netboot/config` | Directory for configuration files.                                                                                                             |
| `dhcp_range`   | `str`                                                      | `192.0.2.200`           | DHCP range for the PXE server.                                                                                                                 |
| `log_level`    | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                  | Controls the verbosity of the app logs.                                                                                                        |
| `menu_version` | `str?`                                                     | `latest`                | Version of the netboot.xyz menus to use (e.g. latest or a specific tag).                                                                       |

## Documentation

PXE-Server to deploy a OS inside your local network.

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
dhcp_range: 192.0.2.200
log_level: info
path: /media/netboot/image
path_config: /media/netboot/config
menu_version: latest
```

- `dhcp_range` (Required): The DHCP range/proxy IP settings.
- `log_level` (Optional): The log level of the addon (e.g. `info`, `debug`, `trace`).
- `path` (Required): The storage path for netboot local assets.
- `path_config` (Required): The storage path for configurations/menus.
- `menu_version` (Optional): The version tag of the netboot.xyz menus and bootloader to use (e.g. `2.0.84` or `latest`). Set this to an older version if you experience keyboard lockup bugs with the latest upstream iPXE release.

### Network Ports

| Port | Protocol | Required | Description                                                                  |
| ---- | -------- | -------- | ---------------------------------------------------------------------------- |
| 85   | TCP      | ✅ Yes   | NGINX server for hosting boot assets. **Must stay at port 85 for PXE boot!** |
| 69   | UDP      | ✅ Yes   | TFTP server. **Must stay at port 69 for PXE boot!**                          |
| 3000 | TCP      | ❌ No    | Web configuration interface (uses Ingress, can be changed)                   |

> ⚠️ **Warning**: Changing ports 85 or 69 will break PXE boot functionality. Only the web UI port (3000) can be safely modified.

### Requirements

> ⚠️ **Important**: this app requires **Protection mode** to be **disabled** because it needs full network access for PXE/DHCP functionality. The app will fail to start if protection mode is enabled.

## 📂 Folder Usage

- `/media`: Used for storing boot images and configuration files. Path and config path are configurable via options:
  - `path`: `/media/netboot/image` (Location for bootable ISOs/images)
  - `path_config`: `/media/netboot/config` (Location for menu and instance configuration)
- `/data`: Used internally by the app for persistent meta-data storage.

## ⚠️ Secure Boot

**IMPORTANT**: netboot.xyz does **NOT** support Secure Boot!

The iPXE binaries used by netboot.xyz are not signed by Microsoft, which means they will fail Secure Boot's signature verification.

### If you see "signature verification failed" errors

1. Enter your computer's BIOS/UEFI settings (usually F2, F10, F12, or Del during boot)
2. Navigate to the Security or Boot settings
3. **Disable Secure Boot**
4. Save changes and reboot
5. Try PXE booting again

### Why is this necessary?

Secure Boot requires all boot loaders to be cryptographically signed by a trusted authority (typically Microsoft). Since netboot.xyz uses open-source iPXE binaries that are not Microsoft-signed, they cannot pass Secure Boot verification.

## Support

For issues and feature requests, please use the GitHub repository issues.

## Recent Changelog

## 2.5.0 (2026-12-17)

- Manual release via Orchestrator

## 2.4.10 (2026-12-09)

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 2.4.9 (2026-11-21)

### ✨ Features

- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

### 🐛 Bug Fixes

- enforce patched nginx for CVE-2026-123007 across 10 addons ([`2aa47a45`](https://github.com/FaserF/hassio-addons/commit/2aa47a4566f54f2634f53dd87bfa1f46cf707e7c))

### 📌 Release Note

- Security: enforce patched nginx (>=1.28.3-r8 / >=1.30.7-r0 / >=1.26.3-3+deb13u11) against CVE-2026-123007

## 2.4.8 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 2.4.7 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

## 2.4.6 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 2.4.5 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 2.4.4 (2026-10-05)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))

## 2.4.3 (2026-08-28)

> Full changelog: [netboot-xyz/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/netboot-xyz/CHANGELOG.md)
