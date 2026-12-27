---
title: 'Bash Script Executer'
description: 'Execute your own bash scripts inside this Homeassistant App environment.'
---

# Bash Script Executer

> Execute your own bash scripts inside this Homeassistant App environment.

[Store Page](https://faserf.github.io/hassio-addons/store/bashscriptexecuter/) | [YAML Configurator](/hassio-addons/demo/?addon=bashscriptexecuter) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_bashscriptexecuter) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=bashscriptexecuter) | [Source](https://github.com/FaserF/hassio-addons/tree/master/bash_script_executer)

## Overview & Runtime Metadata

| Property            | Value                                 |
| :------------------ | :------------------------------------ |
| **Slug**            | `bashscriptexecuter`                  |
| **Directory**       | `bash_script_executer`                |
| **Version**         | `2.6.0`                               |
| **Category**        | AI & Automation                       |
| **Stage**           | `stable`                              |
| **Architectures**   | `aarch64`, `amd64`                    |
| **Ingress**         | No                                    |
| **Startup / Init**  | `once` / `false`                      |
| **Host Network**    | `false`                               |
| **Mounted Folders** | `share:rw`, `homeassistant_config:rw` |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=bashscriptexecuter).

| Option              | Type                                                       | Default                          | Description                                                                                                                                    |
| :------------------ | :--------------------------------------------------------- | :------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `script_path`       | `str`                                                      | `/share/scripts/mycoolscript.sh` | Path to the first bash script to execute.                                                                                                      |
| `script_content`    | `str?`                                                     | `""`                             | Inline content for the first script. Used if Script Path is not set.                                                                           |
| `script_argument1`  | `str?`                                                     | `""`                             | First argument for the first script.                                                                                                           |
| `script_argument2`  | `str?`                                                     | `""`                             | Second argument for the first script.                                                                                                          |
| `script_argument3`  | `str?`                                                     | `""`                             | Third argument for the first script.                                                                                                           |
| `script_path2`      | `str`                                                      | `false`                          | Path to the second bash script to execute.                                                                                                     |
| `script2_content`   | `str?`                                                     | `""`                             | Inline content for the second script.                                                                                                          |
| `script2_argument1` | `str?`                                                     | `""`                             | First argument for the second script.                                                                                                          |
| `script2_argument2` | `str?`                                                     | `""`                             | Second argument for the second script.                                                                                                         |
| `script2_argument3` | `str?`                                                     | `""`                             | Third argument for the second script.                                                                                                          |
| `script_path3`      | `str`                                                      | `false`                          | Path to the third bash script to execute.                                                                                                      |
| `script3_content`   | `str?`                                                     | `""`                             | Inline content for the third script.                                                                                                           |
| `script3_argument1` | `str?`                                                     | `""`                             | First argument for the third script.                                                                                                           |
| `script3_argument2` | `str?`                                                     | `""`                             | Second argument for the third script.                                                                                                          |
| `script3_argument3` | `str?`                                                     | `""`                             | Third argument for the third script.                                                                                                           |
| `log_level`         | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                           | Controls the verbosity of the app logs.                                                                                                        |
| `github_token`      | `password?`                                                | `(secret)`                       | Optional GitHub API token for higher rate limits (5,000 req/h). If HA Sentinel is installed and connected to GitHub, it is used automatically. |

## Documentation

Execute your own bash scripts inside this Homeassistant App environment.

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
script_path: /share/scripts/mycoolscript.sh
script_content: |
  echo "Hello World"
```

## 🔘 Native Start Button

The addon automatically installs a Home Assistant integration that provides a button to start the addon. After the first run, a **Home Assistant restart** is required.

## 📂 Folder Usage

- `/share`: Used to store your bash scripts. This is the primary directory where the app looks for scripts to execute.
- `/data`: Used internally by the app for persistent storage.

## Support

For issues and feature requests, please use the GitHub repository issues.

## Recent Changelog

## 2.6.0 (2026-12-17)

- Manual release via Orchestrator

## 2.5.9 (2026-12-09)

### 🐛 Bug Fixes

- Add googlehome healthcheck, renovate rules, and HA discovery import ([ea5575af](https://github.com/FaserF/hassio-addons/commit/ea5575af))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 2.5.8 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 2.5.7 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

## 2.5.6 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 2.5.5 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 2.5.4 (2026-10-05)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))

## 2.5.3 (2026-08-28)

### 🐛 Bug Fixes

- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.3](https://github.com/hassio-addons/addon-base/releases/tag/21.0.3) ([`00265df2`](https://github.com/FaserF/hassio-addons/commit/00265df231b32c916e0470852ef907b2d942b8d4))

### 🚀 Other

> Full changelog: [bash_script_executer/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/bash_script_executer/CHANGELOG.md)
