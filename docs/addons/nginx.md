---
title: 'NGINX'
description: 'Open Source Webserver with PHP and MariaDB (with optional OIDC SSO, Rclone Cloud Mount, and Media Stream Gateway).'
---

# NGINX

> Open Source Webserver with PHP and MariaDB (with optional OIDC SSO, Rclone Cloud Mount, and Media Stream Gateway).

[Store Page](https://faserf.github.io/hassio-addons/store/nginx/) | [YAML Configurator](/hassio-addons/demo/?addon=nginx) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_nginx) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=nginx) | [Source](https://github.com/FaserF/hassio-addons/tree/master/nginx)

<!-- companion:start -->

> **Paired Integration (Auto-installed companion):** [`FaserF/ha-webserver`](https://faserf.github.io/ha-webserver/) (domain `webserver_app`) — [Docs](https://faserf.github.io/ha-webserver/) · [Issues](https://github.com/FaserF/ha-webserver/issues) · [Repository](https://github.com/FaserF/ha-webserver) <!-- eco:keep --> · Auto-installed on startup.

<!-- companion:end -->

## Overview & Runtime Metadata

| Property            | Value                                           |
| :------------------ | :---------------------------------------------- |
| **Slug**            | `nginx`                                         |
| **Directory**       | `nginx`                                         |
| **Version**         | `0.5.4`                                         |
| **Category**        | Web & Publishing                                |
| **Stage**           | `experimental`                                  |
| **Architectures**   | `aarch64`, `amd64`                              |
| **Ingress**         | Yes (port `80`)                                 |
| **Startup / Init**  | `services` / `false`                            |
| **Host Network**    | `false`                                         |
| **Mounted Folders** | `ssl:rw`, `share:rw`, `homeassistant_config:rw` |

## Exposed Ports

| Container Port | Default Host Port | Description                         |
| :------------- | :---------------- | :---------------------------------- |
| `80/tcp`       | `80`              | Web interface http                  |
| `443/tcp`      | `8324`            | SSL Web interface                   |
| `8097/tcp`     | `8097`            | Media stream gateway & rclone proxy |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=nginx).

| Option                      | Type                                                       | Default           | Description                                                                                                                                          |
| :-------------------------- | :--------------------------------------------------------- | :---------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- |
| `document_root`             | `str`                                                      | `/share/htdocs`   | Directory where the websites are located.                                                                                                            |
| `php_ini`                   | `str`                                                      | `default`         | Name of the PHP configuration file to use.                                                                                                           |
| `php_enabled`               | `bool?`                                                    | `true`            | Php Enabled                                                                                                                                          |
| `default_conf`              | `str`                                                      | `default`         | Name of the NGINX configuration file to use.                                                                                                         |
| `default_ssl_conf`          | `str`                                                      | `default`         | Name of the NGINX SSL configuration file to use.                                                                                                     |
| `website_name`              | `str`                                                      | `web.local`       | Name of the website.                                                                                                                                 |
| `username`                  | `str?`                                                     | `""`              | Username for Basic Authentication.                                                                                                                   |
| `password`                  | `password?`                                                | `(secret)`        | Password for Basic Authentication.                                                                                                                   |
| `ssl`                       | `bool`                                                     | `false`           | Enable SSL support.                                                                                                                                  |
| `certfile`                  | `str`                                                      | `fullchain.pem`   | Name of the certificate file.                                                                                                                        |
| `keyfile`                   | `str`                                                      | `privkey.pem`     | Name of the private key file.                                                                                                                        |
| `log_level`                 | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `notice`          | Controls the verbosity of the app logs.                                                                                                              |
| `init_commands`             | `[str?]`                                                   | `[]`              | List of custom commands to run at startup.                                                                                                           |
| `public_microcache_proxies` | `[object]`                                                 | `[]`              | Public Microcache Proxies                                                                                                                            |
| `stream_gateway`            | `object`                                                   | `[object Object]` | Media streaming gateway and optional rclone proxy configuration.                                                                                     |
| `oauth2_proxy`              | `object`                                                   | `[object Object]` | Optional OAuth2/OIDC reverse-proxy authentication settings.                                                                                          |
| `cloud_mount`               | `object`                                                   | `[object Object]` | Optional FUSE mount for any configured rclone remote (including crypt remotes) with an internal SMB3 share for other add-ons and HA Network Storage. |
| `github_token`              | `password?`                                                | `(secret)`        | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically.       |

## Documentation

General-purpose, high-performance **NGINX** web server and reverse proxy for Home Assistant OS with PHP 8.5 and MariaDB client support. Optional add-on modules (**OIDC / OAuth2 Proxy SSO**, **Rclone Cloud Mount**, and **Media Stream Gateway & Live Transcoder**) can be enabled individually as needed.

---

## 🌐 Network Ports

| Container Port | Default Host Port | Protocol | Purpose                                                                  |
| :------------- | :---------------- | :------- | :----------------------------------------------------------------------- |
| `80/tcp`       | `80`              | HTTP     | Primary web server & Ingress backend                                     |
| `443/tcp`      | `8324`            | HTTPS    | TLS web server (avoids host port `443` conflicts)                        |
| `8097/tcp`     | `8097`            | HTTP     | _(Optional)_ Media Stream Gateway (`/stream/`, `/transcode/`, `/health`) |

---

## 🔒 SSL / HTTPS Configuration

> [!IMPORTANT]
> SSL is **disabled by default** (`ssl: false`) so the App can start cleanly before certificates exist.

1. Place your TLS certificates inside `/ssl`:
   - Certificate chain: `/ssl/fullchain.pem`
   - Private key: `/ssl/privkey.pem`
2. Enable SSL in the App **Configuration** tab:

   ```yaml
   ssl: true
   certfile: fullchain.pem
   keyfile: privkey.pem
   ```

3. Restart the App to apply changes.

### Local Access & Certificate Warning Troubleshooting

- **Local testing via IP (`https://192.168.x.x:8324`):** Browsers show `NET::ERR_CERT_COMMON_NAME_INVALID` because public certificates are issued for domain names, not LAN IPs. Use `ssl: false` on HTTP port `80` for plain LAN testing.
- **Production / remote access:** Access your instance using the exact domain matching your certificate (e.g. `https://your-domain.example:8324`).

---

## 🔐 Optional OIDC / OAuth2 Proxy SSO (`oauth2_proxy`, Opt-In)

When `oauth2_proxy.enabled: true` is configured, NGINX injects an `auth_request` snippet for external domain access while keeping Home Assistant Ingress unaffected:

- **`oidc_auto_configure: true`:** Automatically registers/syncs an OIDC client via `hass-oidc-server` and writes `/data/oauth2_proxy.env`.
- **`proxy_url`:** Upstream `oauth2-proxy` endpoint (default `http://127.0.0.1:4180`).
- **`bypass_paths`:** Comma-separated path prefixes excluded from authentication (default `/api,/webhook,/mcp,/ws,/health`).

---

## 🎬 Optional Media Stream Gateway & Live Transcoder (`stream_gateway`, Opt-In)

When `stream_gateway.enabled: true` is set, NGINX runs an optimized high-throughput streaming proxy on port `8097` (and TLS `:8324`):

- **Rclone VFS Backend (`rclone_enabled`):** Streams directly from cloud remotes (`rclone_remote`) with configurable chunk scaling (`vfs_read_chunk_size`, `vfs_read_chunk_size_limit`, `vfs_read_ahead`) and sparse disk cache (`vfs_cache_mode: full`).
- **Live On-the-Fly Transcoding (`transcode_enabled`):** Exposes `/transcode/<path>` backed by `ffmpeg`, automatically transcoding incompatible codecs (e.g. AV1, Hi10P, VC-1) to `H.264 (yuv420p)` + `AAC 2.0` Matroska using hardware acceleration (`vaapi` on `/dev/dri/renderD128` when available) with automatic `libx264` CPU fallback and paced initial burst buffering (`-readrate 2.0 -readrate_initial_burst 10`).

---

## ⚙️ Configuration Options

```yaml
document_root: /share/htdocs
php_ini: default
default_conf: default
default_ssl_conf: default
website_name: 'web.local'
ssl: false
certfile: fullchain.pem
keyfile: privkey.pem
log_level: 'notice'
init_commands: []
stream_gateway:
  enabled: false
  port: 8097
  rclone_enabled: false
  rclone_config: '/share/rclone/rclone.conf'
  rclone_remote: 'cloud_pool_crypt:'
  cache_enabled: true
  cache_path: '/share/nginx/stream_cache'
  cache_size: '10g'
  upstream_url: ''
  vfs_cache_mode: 'full'
  cache_dir: '/data/rclone_cache'
  vfs_cache_max_size: '10G'
  vfs_cache_max_age: '24h'
  vfs_read_chunk_size: '8M'
  vfs_read_chunk_size_limit: '64M'
  buffer_size: '32M'
  vfs_read_ahead: '64M'
  transcode_enabled: false
  transcode_hwaccel: 'auto'
  transcode_port: 8099
oauth2_proxy:
  enabled: false
  oidc_auto_configure: true
  proxy_url: 'http://127.0.0.1:4180'
  bypass_paths: '/api,/webhook,/mcp,/ws,/health'
cloud_mount:
  enabled: false
  mode: 'auto'
  rclone_config: '/share/rclone/rclone.conf'
  rclone_remote: ''
  mount_point: '/mnt/cloud_mount'
  vfs_cache_mode: 'full'
  vfs_cache_max_size: '4G'
  vfs_cache_max_age: '24h'
  vfs_write_back: '5s'
  dir_cache_time: '60s'
  nfs_port: 2049
  nfs_cache_type: 'disk'
  smb_enabled: false
  smb_share_name: 'cloud_mount'
  smb_username: 'rclone'
  smb_password: ''
```

---

## 📂 Mapped Folders

| Folder    | Purpose                                                                                          |
| :-------- | :----------------------------------------------------------------------------------------------- |
| `/share`  | Website files (`document_root`, default `/share/htdocs`), custom `rclone.conf`, and stream cache |
| `/ssl`    | TLS certificates (`certfile` and `keyfile`) when `ssl: true`                                     |
| `/config` | Home Assistant configuration directory (for Webserver App integration sync)                      |
| `/data`   | Internal persistent App state and `rclone` sparse VFS cache                                      |

<!-- PHP_INFO_START -->

## 🐘 PHP Information

**PHP Version**: 8.5

**Available PHP Modules**:

- bcmath
- bz2
- calendar
- ctype
- curl

> Full documentation: [Store Page](https://faserf.github.io/hassio-addons/store/nginx/)

## Recent Changelog

## 0.5.4 (2026-12-23)

### ✨ New Features

- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **version:** Downgrade 5 unbuilt addon versions before release rebuild ([734e9717e](https://github.com/FaserF/hassio-addons/commit/734e9717e))
- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))

## 0.5.3 (2026-12-17)

### 📚 Documentation

- **nginx:** Center README/DOCS on universal webserver and document optional features ([6e2e643fb](https://github.com/FaserF/hassio-addons/commit/6e2e643fb))

## 0.5.2 (2026-12-17)

### ✨ New Features

- **nginx:** Add userspace NFSv3 fallback for cloud_mount (v0.5.2) ([553becb85](https://github.com/FaserF/hassio-addons/commit/553becb85))

## 0.5.1 (2026-12-17)

### ✨ New Features

- **nginx:** Bump to 0.5.1 after upstream 0.5.0 merge ([37befd9a2](https://github.com/FaserF/hassio-addons/commit/37befd9a2))
- **nginx:** Add opt-in universal rclone cloud_mount and internal SMB3 share (v0.5.0) ([52bdd1a2e](https://github.com/FaserF/hassio-addons/commit/52bdd1a2e))
- **addons:** Centralize discovery/OIDC/terminal bootstrap and retire googlehome addon ([56ea84fd5](https://github.com/FaserF/hassio-addons/commit/56ea84fd5))

### 🐛 Bug Fixes

- **security:** Resolve Dependabot and Code Scanning alerts across add-ons ([c08dbf8e6](https://github.com/FaserF/hassio-addons/commit/c08dbf8e6))

## 0.5.0 (2026-12-17)

### ✨ New Features

- **addons:** Centralize discovery/OIDC/terminal bootstrap and retire googlehome addon ([56ea84fd5](https://github.com/FaserF/hassio-addons/commit/56ea84fd5))

### 🐛 Bug Fixes

- **security:** Resolve Dependabot and Code Scanning alerts across add-ons ([c08dbf8e6](https://github.com/FaserF/hassio-addons/commit/c08dbf8e6))

## 0.4.21 (2026-12-16)

### ✨ New Features

- **auth,oidc:** Add optional OIDC SSO, MCP metadata proxy, oauth2-proxy toggles, and remove wealth_ui ([cbf640457](https://github.com/FaserF/hassio-addons/commit/cbf640457))
- **nginx:** Add optional collapsible wealth_ui integration ([bf389800e](https://github.com/FaserF/hassio-addons/commit/bf389800e))

### 🔧 Maintenance

- ⬆️ Update dependency alpine_edge/nginx to v1.30.9-r1 ([#1519](https://github.com/FaserF/hassio-addons/issues/1519)) ([5a1326610](https://github.com/FaserF/hassio-addons/commit/5a1326610))

> Full changelog: [nginx/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/nginx/CHANGELOG.md)
