# NGINX

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/nginx/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_nginx)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-0.5.4-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-nginx)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Open Source Webserver with PHP and MariaDB (with optional OIDC SSO, Rclone Cloud Mount, and Media Stream Gateway).

📖 [Documentation](https://faserf.github.io/hassio-addons/store/nginx/) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/nginx/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

> [!CAUTION]
> **Experimental / Beta Status**
>
> This App is still in development and/or primarily developed for personal use.
> It is not extensively tested yet, but is expected to work fundamentally.

---

<!-- companion:start -->
> **Paired Integration (Auto-installed companion):** [`FaserF/ha-webserver`](https://faserf.github.io/ha-webserver/) (domain `webserver_app`) — [Docs](https://faserf.github.io/ha-webserver/) · [Issues](https://github.com/FaserF/ha-webserver/issues) · [Repository](https://github.com/FaserF/ha-webserver) <!-- eco:keep --> · Auto-installed on startup.
<!-- companion:end -->

## 📖 About

NGINX is a high-performance HTTP server and reverse proxy renowned for its stability, rich feature set, and low resource consumption. This Home Assistant App provides NGINX with PHP-FPM 8.5, MariaDB client support, and an optional **Media Stream Gateway** with Rclone VFS proxy and hardware-accelerated (`VAAPI`) / `libx264` live transcoding.

### ✨ Key Features

- **⚡ High-Performance Webserver**: NGINX 1.30 with HTTP/HTTPS (`80`/`8324`), Home Assistant Ingress, and full PHP 8.5 + MariaDB client support.
- **🎬 Media Stream Gateway (`stream_gateway`)**: Optional high-throughput proxy on port `8097` with disk chunk caching and Rclone VFS cloud remote streaming.
- **🔄 Live On-the-Fly Transcoder**: Built-in `/transcode/` FFmpeg H.264 + AAC transcoding endpoint (`VAAPI` hardware acceleration with automatic `libx264` CPU fallback).
- **🏠 Webserver App Integration**: Automatic Home Assistant discovery and configuration sync.

---

## 🏠 Home Assistant Integration

This Home Assistant App supports the **Webserver App** integration for Home Assistant.
The integration is automatically installed/updated when the App starts.

For more information and configuration details, please refer to the [Integration Documentation](https://faserf.github.io/ha-webserver/).

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
certfile: fullchain.pem
cloud_mount:
  dir_cache_time: 60s
  enabled: false
  mode: auto
  mount_point: /mnt/cloud_mount
  nfs_cache_type: disk
  nfs_port: 2049
  rclone_config: /share/rclone/rclone.conf
  rclone_remote: ''
  smb_enabled: false
  smb_password: ''
  smb_share_name: cloud_mount
  smb_username: rclone
  vfs_cache_max_age: 24h
  vfs_cache_max_size: 4G
  vfs_cache_mode: full
  vfs_write_back: 5s
default_conf: default
default_ssl_conf: default
document_root: /share/htdocs
github_token: ''
init_commands: []
keyfile: privkey.pem
log_level: notice
oauth2_proxy:
  bypass_paths: /api,/webhook,/mcp,/ws,/health
  enabled: false
  oidc_auto_configure: true
  proxy_url: http://127.0.0.1:4180
php_enabled: true
php_ini: default
public_microcache_proxies: []
ssl: false
stream_gateway:
  buffer_size: 32M
  cache_dir: /data/rclone_cache
  cache_enabled: true
  cache_path: /share/nginx/stream_cache
  cache_size: 10g
  enabled: false
  port: 8097
  rclone_config: /share/rclone/rclone.conf
  rclone_enabled: false
  rclone_remote: 'cloud_pool_crypt:'
  transcode_enabled: false
  transcode_hwaccel: auto
  transcode_port: 8099
  upstream_url: ''
  vfs_cache_max_age: 24h
  vfs_cache_max_size: 10G
  vfs_cache_mode: full
  vfs_read_ahead: 64M
  vfs_read_chunk_size: 8M
  vfs_read_chunk_size_limit: 64M
website_name: web.local
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
