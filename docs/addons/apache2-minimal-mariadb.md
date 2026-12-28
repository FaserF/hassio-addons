---
title: 'Apache2 Minimal with MariaDB Client'
description: 'Open Source Webserver with MariaDB Client and some PHP Modules.'
---

# Apache2 Minimal with MariaDB Client

> Open Source Webserver with MariaDB Client and some PHP Modules.

[Store Page](https://faserf.github.io/hassio-addons/store/apache2-minimal-mariadb/) | [YAML Configurator](/hassio-addons/demo/?addon=apache2-minimal-mariadb) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_apache2-minimal-mariadb) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=apache2-minimal-mariadb) | [Source](https://github.com/FaserF/hassio-addons/tree/master/apache2-minimal-mariadb)

<!-- companion:start -->

> **Paired Integration (Auto-installed companion):** [`FaserF/ha-webserver`](https://faserf.github.io/ha-webserver/) (domain `webserver_app`) — [Docs](https://faserf.github.io/ha-webserver/) · [Issues](https://github.com/FaserF/ha-webserver/issues) · [Repository](https://github.com/FaserF/ha-webserver) <!-- eco:keep --> · Auto-installed on startup.

<!-- companion:end -->

## Overview & Runtime Metadata

| Property            | Value                                                       |
| :------------------ | :---------------------------------------------------------- |
| **Slug**            | `apache2-minimal-mariadb`                                   |
| **Directory**       | `apache2-minimal-mariadb`                                   |
| **Version**         | `3.5.0`                                                     |
| **Category**        | Web & Publishing                                            |
| **Stage**           | `stable`                                                    |
| **Architectures**   | `aarch64`, `amd64`                                          |
| **Ingress**         | Yes (port `80`)                                             |
| **Startup / Init**  | `services` / `false`                                        |
| **Host Network**    | `false`                                                     |
| **Mounted Folders** | `ssl:rw`, `media:rw`, `share:rw`, `homeassistant_config:rw` |

## Exposed Ports

| Container Port | Default Host Port | Description        |
| :------------- | :---------------- | :----------------- |
| `80/tcp`       | `80`              | Web interface http |
| `443/tcp`      | `8324`            | SSL Web interface  |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=apache2-minimal-mariadb).

| Option             | Type                                                       | Default         | Description                                                                                                                                    |
| :----------------- | :--------------------------------------------------------- | :-------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `document_root`    | `str`                                                      | `/share/htdocs` | Directory where the websites are located.                                                                                                      |
| `php_ini`          | `str`                                                      | `default`       | Name of the PHP configuration file to use.                                                                                                     |
| `default_conf`     | `str`                                                      | `default`       | Name of the Apache configuration file to use.                                                                                                  |
| `default_ssl_conf` | `str`                                                      | `default`       | Name of the Apache SSL configuration file to use.                                                                                              |
| `website_name`     | `str`                                                      | `web.local`     | Name of the website.                                                                                                                           |
| `username`         | `str?`                                                     | `""`            | Username for Basic Authentication.                                                                                                             |
| `password`         | `password?`                                                | `(secret)`      | Password for Basic Authentication.                                                                                                             |
| `ssl`              | `bool`                                                     | `true`          | Enable SSL support.                                                                                                                            |
| `certfile`         | `str`                                                      | `fullchain.pem` | Name of the certificate file.                                                                                                                  |
| `keyfile`          | `str`                                                      | `privkey.pem`   | Name of the private key file.                                                                                                                  |
| `log_level`        | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`          | Controls the verbosity of the app logs.                                                                                                        |
| `init_commands`    | `[str?]`                                                   | `[]`            | List of custom commands to run at startup.                                                                                                     |
| `github_token`     | `password?`                                                | `(secret)`      | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

Open Source Webserver with MariaDB Client and some PHP Modules.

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
php_ini: default
ssl: true
website_name: null
```

## 📂 Folder Usage

- `/share`: Used to store your website files. The default location is `/share/htdocs`. This allows you to easily edit your website files from outside the app container.
- `/ssl`: Used for SSL certificates (`certfile` and `keyfile`). Required if `ssl: true` is enabled.
- `/data`: Used internally by the app for persistent storage.

<!-- PHP_INFO_START -->

## 🐘 PHP Information

**PHP Version**: 8.5

**Available PHP Modules**:

- curl
- mbstring
- mysqli
- openssl
- zip

<!-- PHP_INFO_END -->

## Support

For issues and feature requests, please use the GitHub repository issues.

## Recent Changelog

## 3.5.0 (2026-12-17)

- Manual release via Orchestrator

## 3.4.15 (2026-12-09)

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 3.4.14 (2026-11-25)

### 🐛 Bug Fixes

- Pin `PHP_VERSION` to `8.5` and pull `php85` (`>= 8.5.13-r0`) from Alpine `edge/community` to resolve `PHP2SHELL` / `phpAfterShell` CVEs (Refs FaserF/ha-webserver#6)

## 3.4.13 (2026-11-15)

### 📦 Dependencies

- ⬆️ Update dependency alpine_3_21/apache2 to v2.4.71-r0 ([`b7ddc65d`](https://github.com/FaserF/hassio-addons/commit/b7ddc65d87905409202f69dfc7c81fb719780a9a))

## 3.4.12 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 3.4.11 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

## 3.4.10 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 3.4.9 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 3.4.8 (2026-10-05)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))
- ⬆️ Update dependency alpine_3_21/apache2 to v2.4.69-r0 ([`d1c8c445`](https://github.com/FaserF/hassio-addons/commit/d1c8c445b53c706b46defec13338154662afee34))

### 🎨 Style

> Full changelog: [apache2-minimal-mariadb/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/apache2-minimal-mariadb/CHANGELOG.md)
