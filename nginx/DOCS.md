# NGINX App Documentation

<!-- companion:start -->

> **Paired Integration (Auto-installed companion):** [`FaserF/ha-webserver`](https://faserf.github.io/ha-webserver/) (domain `webserver_app`) — [Docs](https://faserf.github.io/ha-webserver/) · [Issues](https://github.com/FaserF/ha-webserver/issues) · [Repository](https://github.com/FaserF/ha-webserver) <!-- eco:keep --> · Auto-installed on startup.

<!-- companion:end -->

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
- dom
- exif
- fileinfo
- ftp
- gd
- gettext
- iconv
- intl
- ldap
- mbstring
- mysqli
- mysqlnd
- pcntl
- pdo
- pdo_mysql
- pdo_sqlite
- pecl-apcu
- pecl-imagick
- pecl-imap
- pecl-redis
- phar
- posix
- session
- shmop
- simplexml
- soap
- sockets
- sodium
- sqlite3
- sysvmsg
- sysvsem
- sysvshm
- tokenizer
- xml
- xmlreader
- xmlwriter
- zip

<!-- PHP_INFO_END -->

---

## ☁️ Optional Encrypted Rclone Cloud Mount (`cloud_mount`, Opt-In)

When `cloud_mount.enabled` is set to `true` (default `false`), the add-on exposes any configured `rclone` remote (including `crypt` remotes) with a bounded VFS write-back cache (`vfs_cache_max_size`). Under `mode: auto` (default), it uses FUSE3 + optional internal SMB3 (`smb_enabled: true`, container port `445`) when `/dev/fuse` is available, or automatically falls back to userspace NFSv3 (`rclone serve nfs` on `nfs_port: 2049`) on hosts without `/dev/fuse` (e.g. LXC containers).

- **Universal & App-Agnostic**: Works with any `rclone` backend (`crypt`, `drive`, `s3`, `webdav`, `union`) configured in `rclone_config`.
- **Health Endpoint**: When `stream_gateway.enabled` is active, `/mount-health` on port `8097` returns live Rclone VFS cache and upload queue telemetry (`127.0.0.1:5576/vfs/stats`).
- **HA Network Storage & App `storage_mounts`**: Other add-ons or Home Assistant Network Storage can mount the internal SMB3 share using the add-on's internal Docker hostname (e.g. `<addon_slug>.local.hass.io`) or Supervisor bridge IP, `smb_share_name`, `smb_username`, and `smb_password`.

---

## 💬 Support & Links

- 📖 [App Overview (`README.md`)](https://faserf.github.io/hassio-addons/store/nginx/)
- 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/nginx/CHANGELOG.md)
- 🏠 [Webserver App Integration](https://faserf.github.io/ha-webserver/)
- 🐛 [Report an Issue](https://github.com/FaserF/hassio-addons/issues)
