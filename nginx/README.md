# NGINX

> [!CAUTION]
> **EDGE/DEVELOPMENT BUILD**
>
> You are viewing the `edge` branch. This version is built locally from source
> and may contain bugs or incomplete features. For stable releases, switch to
> the `master` branch or use the stable repository URL.



<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/nginx/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=edfe50eb_nginx)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-0.4.20-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-nginx)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> High-performance NGINX App with PHP 8.5, MariaDB client, and optional Media Stream Gateway & Live Transcoder.

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/nginx/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/nginx/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

> [!CAUTION]
> **Experimental / Beta Status**
>
> This App is still in development and/or primarily developed for personal use.
> It is not extensively tested yet, but is expected to work fundamentally.

---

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

For more information and configuration details, please refer to the [Integration README](https://github.com/FaserF/ha-webserver).

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
certfile: fullchain.pem
default_conf: default
default_ssl_conf: default
document_root: /share/htdocs
init_commands: []
keyfile: privkey.pem
log_level: notice
php_ini: default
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
wealth_ui:
  base_path: /wealth
  db_host: core-mariadb
  db_name: fints_wealth
  db_password: ''
  db_port: 3306
  db_user: fints
  enabled: false
  github_ref: main
  port: 0
website_name: web.local
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
