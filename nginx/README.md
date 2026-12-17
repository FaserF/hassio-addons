# NGINX

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/master/nginx/logo.png" width="100" alt="Logo" />

[![Open your Home Assistant instance and show the app dashboard.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_nginx)
[![Home Assistant App](https://img.shields.io/badge/home%20assistant-app-blue.svg)](https://www.home-assistant.io/apps/)
[![Docker Image](https://img.shields.io/badge/docker-0.5.2-blue.svg?logo=docker&style=flat-square)](https://github.com/FaserF/hassio-addons/pkgs/container/hassio-addons-nginx)
![Project Maintenance](https://img.shields.io/badge/maintainer-FaserF-blue?style=flat-square)

> Open Source Webserver with PHP 8.5 and MariaDB Client — with optional OIDC SSO, Rclone Cloud Mount, and Media Stream Gateway.

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/master/nginx/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/nginx/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

## 📖 About

**NGINX** is a high-performance, general-purpose open-source web server and reverse proxy. Similar to the **Apache2** app, its primary focus is providing a reliable, universal web server environment for hosting static websites, custom dashboards, PHP 8.5 applications, and reverse-proxy setups directly within Home Assistant.

Out of the box, it runs cleanly as a standard web server. Advanced capabilities—such as **OIDC / OAuth2 Proxy SSO**, **Encrypted Rclone Cloud Mount**, and the **Media Stream Gateway**—are completely **optional** and disabled by default.

### ✨ Core Webserver Features

- **⚡ Universal Webserver**: NGINX 1.30 on HTTP (`80`) and optional HTTPS (`8324`), with Home Assistant Ingress support.
- **🐘 Full PHP 8.5 & MariaDB Client**: Ready for dynamic PHP applications, CMS setups, and database-backed dashboards.
- **🛠️ Fully Customizable**: Bring your own `nginx.conf` / SSL vhost configs (`default_conf`, `default_ssl_conf`), custom `php.ini`, and startup `init_commands`.
- **🏠 Webserver App Integration**: Automatic Home Assistant discovery and status/configuration sync via [ha-webserver](https://github.com/FaserF/ha-webserver).

### 🧩 Optional Add-On Features (Opt-In, Disabled by Default)

- **🔐 OIDC / OAuth2 Proxy SSO (`oauth2_proxy`)**: Protect externally exposed sites with Single Sign-On (`hass-oidc-server` auto-configuration supported), while leaving Home Assistant Ingress unaffected.
- **☁️ Rclone Cloud Mount (`cloud_mount`)**: Mount encrypted or remote `rclone` storage (`mode: auto` selects FUSE3 + optional SMB3, or userspace NFSv3 fallback when `/dev/fuse` is unavailable).
- **🎬 Media Stream Gateway & Live Transcoder (`stream_gateway`)**: Optional high-throughput proxy on port `8097` with Rclone VFS disk caching and on-the-fly FFmpeg `VAAPI`/`libx264` transcoding.

---

## 🏠 Home Assistant Integration

This Home Assistant App supports the **Webserver App** integration for Home Assistant.
The integration is automatically installed/updated when the App starts.

For more information and configuration details, please refer to the [Integration README](https://github.com/FaserF/ha-webserver).

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Core Webserver Options

```yaml
document_root: /share/htdocs
website_name: web.local
ssl: false
certfile: fullchain.pem
keyfile: privkey.pem
default_conf: default
default_ssl_conf: default
php_ini: default
log_level: notice
init_commands: []
```

### Optional Features (All Disabled by Default)

```yaml
oauth2_proxy:
  enabled: false
  oidc_auto_configure: true
  proxy_url: http://127.0.0.1:4180
  bypass_paths: /api,/webhook,/mcp,/ws,/health

cloud_mount:
  enabled: false
  mode: auto
  rclone_config: /share/rclone/rclone.conf
  rclone_remote: ''
  mount_point: /mnt/cloud_mount
  vfs_cache_mode: full
  vfs_cache_max_size: 4G
  vfs_cache_max_age: 24h
  vfs_write_back: 5s
  dir_cache_time: 60s
  nfs_port: 2049
  nfs_cache_type: disk
  smb_enabled: false
  smb_share_name: cloud_mount
  smb_username: rclone
  smb_password: ''

stream_gateway:
  enabled: false
  port: 8097
  rclone_enabled: false
  rclone_config: /share/rclone/rclone.conf
  rclone_remote: 'cloud_pool_crypt:'
  cache_enabled: true
  cache_path: /share/nginx/stream_cache
  cache_size: 10g
  upstream_url: ''
  vfs_cache_mode: full
  cache_dir: /data/rclone_cache
  vfs_cache_max_size: 10G
  vfs_cache_max_age: 24h
  vfs_read_chunk_size: 8M
  vfs_read_chunk_size_limit: 64M
  buffer_size: 32M
  vfs_read_ahead: 64M
  transcode_enabled: false
  transcode_hwaccel: auto
  transcode_port: 8099
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.
