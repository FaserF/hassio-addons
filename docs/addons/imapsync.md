---
title: 'Imapsync'
description: 'Sync IMAP accounts easily and reliably.'
---

# Imapsync

> Sync IMAP accounts easily and reliably.

[Store Page](https://faserf.github.io/hassio-addons/store/imapsync/) | [YAML Configurator](/hassio-addons/demo/?addon=imapsync) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_imapsync) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=imapsync) | [Source](https://github.com/FaserF/hassio-addons/tree/master/imapsync)

## Overview & Runtime Metadata

| Property            | Value                     |
| :------------------ | :------------------------ |
| **Slug**            | `imapsync`                |
| **Directory**       | `imapsync`                |
| **Version**         | `0.5.0`                   |
| **Category**        | Messaging & Sync          |
| **Stage**           | `experimental`            |
| **Architectures**   | `aarch64`, `amd64`        |
| **Ingress**         | No                        |
| **Startup / Init**  | `once` / `false`          |
| **Host Network**    | `false`                   |
| **Mounted Folders** | `homeassistant_config:rw` |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=imapsync).

| Option          | Type                                                       | Default                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Description                                                                                                                                    |
| :-------------- | :--------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `sync_interval` | `int(90,)`                                                 | `3600`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | The time in seconds to wait between synchronization cycles.                                                                                    |
| `log_level`     | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Adjust the verbosity of the add-on logs.                                                                                                       |
| `jobs`          | `[object]`                                                 | `[{"source_host":"imap.example.com","source_user":"source@example.com","source_auth_type":"password","source_password":"","source_oauth2_client_id":"","source_oauth2_client_secret":"","source_oauth2_refresh_token":"","source_oauth2_tenant_id":"","destination_host":"imap.example.net","destination_user":"dest@example.net","destination_auth_type":"password","destination_password":"","destination_oauth2_client_id":"","destination_oauth2_client_secret":"","destination_oauth2_refresh_token":"","destination_oauth2_tenant_id":"","delete_after_sync":false,"included_folders":[],"excluded_folders":[],"max_age":0,"max_size":0,"sync_internal_dates":true,"subscribe_folders":true,"sync_gmail_labels":false,"dry_run":false,"additional_cli_args":[]}]` | List of all synchronization tasks. You can add multiple independent sync pairs (e.g. Account A to B, Account C to D).                          |
| `github_token`  | `password?`                                                | `(secret)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

Welcome to the definitive guide for the Home Assistant Imapsync Add-on. This tool is a powerful wrapper around the industry-standard `imapsync` utility, designed for heavy-duty mail migration, backup, and synchronization.

---

## Table of Contents

1. [Core Concepts](#core-concepts)
2. [OAuth2 Authentication (Modern Auth)](#oauth2-authentication-modern-auth)
3. [Global Configuration](#global-configuration)
4. [Job Configuration](#job-configuration)
5. [Multi-Account Sync Example](#multi-account-sync-example)
6. [Provider-Specific Guide (Critical)](#provider-specific-guide)
   - [Gmail](#gmail)
   - [Yahoo Mail](#yahoo-mail)
   - [Outlook / Office 365](#outlook--office-365)
   - [iCloud](#icloud)
   - [GMX / Web.de](#gmx--webde)
   - [Fastmail](#fastmail)
7. [Advanced CLI Flags](#advanced-cli-flags)
8. [Performance & Large Migrations](#performance--large-migrations)
9. [Troubleshooting & FAQ](#troubleshooting--faq)
10. [Security Best Practices](#security-best-practices)

---

## Core Concepts

Imapsync works by connecting to two IMAP servers (Source and Destination) and copying messages between them.

- **Incremental by design**: It tracks which messages have already been copied. Subsequent runs will only sync new or changed messages.
- **One-way sync**: By default, it copies from the **Source** to the **Destination**. It does **not** perform two-way synchronization.
- **Support for multiple accounts**: You can add many independent sync pairs (e.g., A -> B, C -> D).
- **Stateless**: The add-on itself doesn't store your mail; it merely facilitates the transfer.

---

## OAuth2 Authentication (Modern Auth)

This add-on supports OAuth2 for Google (Gmail/Advanced Protection) and Microsoft (Office 365/Outlook). This is the recommended method for these providers as it avoids "Less Secure App" issues.

---

## Global Configuration

Located in the main configuration tab of the add-on.

| Option          | Type    | Default | Description                                                            |
| :-------------- | :------ | :------ | :--------------------------------------------------------------------- |
| `sync_interval` | Integer | `3600`  | Seconds between sync cycles. Minimum: `90` (or `0` for run-once mode). |
| `log_level`     | String  | `info`  | Adjusts verbosity (`debug`, `info`, `warning`, etc.).                  |

> [!NOTE]
> If `sync_interval` is set to `0`, the add-on will execute all defined jobs once and then go into an idle state (run-once mode). You will need to restart the add-on to trigger another sync.

---

## Job Configuration

The `jobs` section is a list (array), meaning you can sync multiple accounts. **This allows you to sync Account A to Account B, and Account C to Account D independently in the same cycle.**

For each job, you must provide:

- `source_host` / `source_user` / `source_password`: The **source** account (where the mail currently is).
- `destination_host` / `destination_user` / `destination_password`: The **destination** account (where the mail should go).
- `delete_after_sync`: (Boolean, Default: `false`) If set to `true`, messages are deleted from the source after a successful transfer. **WARNING: Use with caution as this action is irreversible!**
- `additional_cli_args`: (Optional) Advanced flags for the `imapsync` CLI.

Example:

```yaml
jobs:
  - source_host: imap.source.com
    source_user: user@source.com
    source_password: 'secret123'
    destination_host: imap.dest.com
    destination_user: user@dest.com
    destination_password: 'secret456'
    delete_after_sync: false
```

---

## Multi-Account Sync Example

You can sync completely different accounts in the same add-on run:

```yaml
sync_interval: 3600
jobs:
  - source_host: imap.yahoo.com
    source_user: user1@yahoo.com
    source_password: 'password1'
    destination_host: imap.gmail.com
    destination_user: user1@gmail.com
    destination_password: 'password1'
  - source_host: imap.outlook.com
    source_user: user2@outlook.com
    source_password: 'password2'
    destination_host: imap.fastmail.com
    destination_user: user2@fastmail.com
    destination_password: 'password2'
```

---

## Provider-Specific Guide

Most issues arise from provider security settings. Follow these steps exactly.

### Gmail

- **IMAP Server:** `imap.gmail.com`
- **Enable IMAP:** Settings -> Forwarding and POP/IMAP -> **Enable IMAP**.
- **Password:** You **MUST** use a Google App Password.
  1. Go to Google Account -> Security.
  2. Enable **2-Step Verification**.
  3. Search for **App Passwords**.
  4. Generate one for "Other (Custom Name)" -> "Home Assistant".
- **Limitations:** Google has strict daily bandwidth limits (around 2.5GB for downloading and 500MB for uploading).

#### 🛡️ Google Advanced Protection Program

> [!CAUTION]
> If your Google account is enrolled in the **Advanced Protection Program**, you **cannot** use this add-on with a private OAuth2 project or an App Password.
>
> Google's policy for APP explicitly blocks unverified 3rd-party applications from accessing sensitive data like your Gmail via IMAP. This results in the `400: policy_enforced` error when using private Clients.
>
> **Personal accounts with APP are currently incompatible with imapsync.** Only Workspace accounts where an admin can whitelist the Client ID remain supported.

### Yahoo Mail

- **IMAP Server:** `imap.mail.yahoo.com`
- **Enable IMAP:** Usually enabled by default.
- **Password:** You **MUST** use a Yahoo App Password.
  1. Account Info -> Account Security.
  2. **Generate app password**.
- **Important:** Yahoo often flags "too many logins" if your sync interval is too short.

### Outlook / Office 365

> Full documentation: [Store Page](https://faserf.github.io/hassio-addons/store/imapsync/)

## Recent Changelog

## 0.5.0 (2026-12-17)

- Manual release via Orchestrator

## 0.4.9 (2026-12-09)

### 🎨 UI / Translations

- Apply ruff, mypy, and redacted-placeholder fixes across addons and scripts ([a9368d72](https://github.com/FaserF/hassio-addons/commit/a9368d72))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 0.4.8 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 0.4.7 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

## 0.4.6 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 0.4.5 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 0.4.4 (2026-10-05)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))

## 0.4.3 (2026-08-28)

### ✨ Features

- move in-development add-ons to .dev/ directory to hide from stable repository in Home Assistant ([`2e804917`](https://github.com/FaserF/hassio-addons/commit/2e8049174658ea37ac75009502669b59c49f2404))

### 🐛 Bug Fixes

- migrate user bundles from s6-rc.d to user-bundles.d to fix deprecation warning ([`73156ded`](https://github.com/FaserF/hassio-addons/commit/73156ded6152ca7cab2e34950ec95461dd4fb4dd))
- eliminate duplicate alert blocks and standardize README notice cleaning ([`fdf7b787`](https://github.com/FaserF/hassio-addons/commit/fdf7b787f1450d3e372795a968a68b6b721181a4))
- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))

> Full changelog: [imapsync/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/imapsync/CHANGELOG.md)
