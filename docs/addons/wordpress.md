---
title: 'Wordpress'
description: 'The most popular publication platform on the Web.'
---

# Wordpress

> The most popular publication platform on the Web.

[Store Page](https://faserf.github.io/hassio-addons/store/wordpress/) | [YAML Configurator](/hassio-addons/demo/?addon=wordpress) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_wordpress) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=wordpress) | [Source](https://github.com/FaserF/hassio-addons/tree/master/wordpress)

## Overview & Runtime Metadata

| Property            | Value                |
| :------------------ | :------------------- |
| **Slug**            | `wordpress`          |
| **Directory**       | `wordpress`          |
| **Version**         | `0.5.1`              |
| **Category**        | Web & Publishing     |
| **Stage**           | `experimental`       |
| **Architectures**   | `aarch64`, `amd64`   |
| **Ingress**         | Yes (port `80`)      |
| **Startup / Init**  | `services` / `false` |
| **Host Network**    | `false`              |
| **Mounted Folders** | `ssl:rw`             |

## Exposed Ports

| Container Port | Default Host Port | Description         |
| :------------- | :---------------- | :------------------ |
| `80/tcp`       | `8099`            | Web Interface HTTP  |
| `443/tcp`      | `8449`            | Web Interface HTTPS |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=wordpress).

| Option                   | Type                                                       | Default                  | Description                                                                                                                                    |
| :----------------------- | :--------------------------------------------------------- | :----------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `wordpress_title`        | `str`                                                      | `My Blog`                | Title of your WordPress site.                                                                                                                  |
| `wordpress_admin_user`   | `str`                                                      | `admin`                  | Username for the generic admin account.                                                                                                        |
| `wordpress_admin_email`  | `email`                                                    | `admin@example.com`      | Email address for the generic admin account.                                                                                                   |
| `wordpress_url`          | `str?`                                                     | `http://wordpress.local` | The URL where the WordPress site will be accessible.                                                                                           |
| `ssl`                    | `bool`                                                     | `false`                  | Enable SSL/HTTPS for the site.                                                                                                                 |
| `certfile`               | `str`                                                      | `fullchain.pem`          | Name of the SSL certificate file.                                                                                                              |
| `keyfile`                | `str`                                                      | `privkey.pem`            | Name of the private SSL key file.                                                                                                              |
| `log_level`              | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                   | Adjust the verbosity of the logs.                                                                                                              |
| `reset_database`         | `bool?`                                                    | `false`                  | Enable this option to reset the database. WARNING - Deletes all data!                                                                          |
| `reset_database_confirm` | `bool?`                                                    | `false`                  | Confirm the database reset. Both options must be enabled.                                                                                      |
| `github_token`           | `password?`                                                | `(secret)`               | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## About & Usage

> The most popular publication platform on the Web.

📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/master/wordpress/CHANGELOG.md) | 🐛 [Report Issue](https://github.com/FaserF/hassio-addons/issues)

---

> [!CAUTION]
> **Experimental / Beta Status**
>
> This App is still in development and/or primarily developed for personal use.
> It is not extensively tested yet, but is expected to work fundamentally.

---

## 📖 About

WordPress is the world's most popular open-source content management and blogging platform.

### ✨ Features

- **Pre-configured Environment**: Built on Apache with PHP and MariaDB database connectivity.
- **Extensible & Customizable**: Full access to themes, plugins, and custom PHP scripts.
- **Ingress & Direct Access**: Accessible through Home Assistant Ingress and dedicated web ports.

---

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
certfile: fullchain.pem
github_token: ''
keyfile: privkey.pem
log_level: info
ssl: false
wordpress_admin_email: admin@example.com
wordpress_admin_user: admin
wordpress_title: My Blog
wordpress_url: http://wordpress.local
```

---

## 👨‍💻 Credits & License

This project is open-source and available under the MIT License.
Maintained by **FaserF**.

## Recent Changelog

## 0.5.1 (2026-12-26)

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))

### 🐛 Bug Fixes

- **fleet:** Fix supervisor URLs, add hassio_api/boot_loop_lock, scrub private URLs, tighten privileges ([0b333704b](https://github.com/FaserF/hassio-addons/commit/0b333704b))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([a115cb5c7](https://github.com/FaserF/hassio-addons/commit/a115cb5c7))
- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))

## 0.5.0 (2026-12-17)

- Manual release via Orchestrator

## 0.4.10 (2026-12-09)

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 0.4.9 (2026-11-21)

### 🐛 Bug Fixes

- enforce patched nginx for CVE-2026-123007 across 10 addons ([`2aa47a45`](https://github.com/FaserF/hassio-addons/commit/2aa47a4566f54f2634f53dd87bfa1f46cf707e7c))

### 📌 Release Note

- Security: enforce patched nginx (>=1.28.3-r8 / >=1.30.7-r0 / >=1.26.3-3+deb13u11) against CVE-2026-123007

## 0.4.8 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 0.4.7 (2026-11-02)

### 🐛 Bug Fixes

- upgrade PHP references to php85 and enhance supervisor ingress test fallback ([`8cb29149`](https://github.com/FaserF/hassio-addons/commit/8cb29149141b7b641aa276a3ba2c06704ed51916))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

> Full changelog: [wordpress/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/wordpress/CHANGELOG.md)
