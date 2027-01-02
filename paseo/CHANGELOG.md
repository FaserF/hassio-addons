# Changelog

## 0.4.2-dev-20261227-1347-032d526 (2027-01-02)

> 🚀 **Latest Edge Update Trigger:** **docs: Unify FaserF ecosystem store links and add-on metadata** ([`032d52654`](https://github.com/FaserF/hassio-addons/commit/032d52654))

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))

### 🐛 Bug Fixes

- **fleet:** Fix supervisor URLs, add hassio_api/boot_loop_lock, scrub private URLs, tighten privileges ([0b333704b](https://github.com/FaserF/hassio-addons/commit/0b333704b))
- **paseo:** Install opencode-ai package instead of @opencode/cli ([b23e997d4](https://github.com/FaserF/hassio-addons/commit/b23e997d4))
- **paseo:** Add missing English translations for add-on options ([0203816d8](https://github.com/FaserF/hassio-addons/commit/0203816d8))
- **paseo:** Add missing German translations for add-on options ([f42b759e4](https://github.com/FaserF/hassio-addons/commit/f42b759e4))
- **paseo:** Add missing mcphub English translations ([d3710f4b8](https://github.com/FaserF/hassio-addons/commit/d3710f4b8))
- **paseo:** Add missing German translations for MCP options ([d88dfb497](https://github.com/FaserF/hassio-addons/commit/d88dfb497))
- **privacy:** Remove private tailnet IP/domain from paseo/rootfs/usr/local/lib/paseo/opencode_config.sh ([28c44e758](https://github.com/FaserF/hassio-addons/commit/28c44e758))

### 📚 Documentation

- **docs:** Unify FaserF ecosystem store links and add-on metadata ([032d52654](https://github.com/FaserF/hassio-addons/commit/032d52654))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([a115cb5c7](https://github.com/FaserF/hassio-addons/commit/a115cb5c7))

## 0.4.1 (2026-12-23)

### ✨ New Features

- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **version:** Downgrade 5 unbuilt addon versions before release rebuild ([734e9717e](https://github.com/FaserF/hassio-addons/commit/734e9717e))

## 0.4.0 (2026-12-17)

### ✨ New Features

- **addons:** Centralize discovery/OIDC/terminal bootstrap and retire googlehome addon ([56ea84fd5](https://github.com/FaserF/hassio-addons/commit/56ea84fd5))

## 0.3.6 (2026-12-15)

### ✨ New Features

- **paseo:** Parity with antigravity-headless (discovery, mcphub/agy sync, ha_mcp, github_token validation) ([fac19e99d](https://github.com/FaserF/hassio-addons/commit/fac19e99d))

## 0.3.5 (2026-12-10)

### 🐛 Bug Fixes

- **paseo:** Sync OmniRoute config to Kilo Code CLI and add Paseo agentProfiles (v0.3.5) ([607a6f6a](https://github.com/FaserF/hassio-addons/commit/607a6f6a))
- **paseo:** Add make and g++ for arm64 gitnexus native build ([#1416](https://github.com/FaserF/hassio-addons/issues/1416)) ([269a2db4](https://github.com/FaserF/hassio-addons/commit/269a2db4))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 0.3.4 (2026-12-09)

### 🐛 Bug Fixes

- **paseo:** Add make and g++ for arm64 gitnexus native build ([#1416](https://github.com/FaserF/hassio-addons/issues/1416)) ([269a2db4](https://github.com/FaserF/hassio-addons/commit/269a2db4))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 0.3.3 (2026-11-27)

### ✨ Features

- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

### 🐛 Bug Fixes

- install build-essential for arm64 node-gyp native builds ([`87b4bc7e`](https://github.com/FaserF/hassio-addons/commit/87b4bc7e1575c270c359b9b9d87c32f70f5b36e3))
- apply ruff, mypy, and redacted-placeholder fixes across addons and scripts ([`a9368d72`](https://github.com/FaserF/hassio-addons/commit/a9368d726cfd409a55699f5217260b4428e07233))
- enforce patched nginx for CVE-2026-123007 across 10 addons ([`2aa47a45`](https://github.com/FaserF/hassio-addons/commit/2aa47a4566f54f2634f53dd87bfa1f46cf707e7c))

## 0.3.2 (2026-11-27)

### ✨ Features

- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

### 🐛 Bug Fixes

- apply ruff, mypy, and redacted-placeholder fixes across addons and scripts ([`a9368d72`](https://github.com/FaserF/hassio-addons/commit/a9368d726cfd409a55699f5217260b4428e07233))
- enforce patched nginx for CVE-2026-123007 across 10 addons ([`2aa47a45`](https://github.com/FaserF/hassio-addons/commit/2aa47a4566f54f2634f53dd87bfa1f46cf707e7c))

## 0.3.1 (2026-11-21)

### ✨ Features

- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

### 🐛 Bug Fixes

- enforce patched nginx for CVE-2026-123007 across 10 addons ([`2aa47a45`](https://github.com/FaserF/hassio-addons/commit/2aa47a4566f54f2634f53dd87bfa1f46cf707e7c))

### 📌 Release Note

- Security: enforce patched nginx (>=1.28.3-r8 / >=1.30.7-r0 / >=1.26.3-3+deb13u11) against CVE-2026-123007

## 0.3.0 (2026-11-18)

### ✨ Features

- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

## 0.1.9 (2026-11-18)

- Moved addon from `.dev/` to stable root channel.
- Fix SSRF vulnerability in `/send_image` route.

## 0.1.7 (2026-10-16)

- reconcile serverId mismatch, auto-seed last workspace, and fix websocket upgrade

## 0.1.6 (2026-10-16)

### 🐛 Bug Fixes

- Fix "Invalid Host header" error under Home Assistant Ingress and external reverse proxies
- Export `PASEO_HOSTNAMES="true"` and `PASEO_ALLOWED_HOSTS="true"` in daemon environment
- Patch `hostnames.js` and `bootstrap.js` in Paseo server to bypass DNS rebinding check in Ingress
- Forward `Host 127.0.0.1:6767` with `X-Forwarded-Host` preservation in Ingress Nginx proxy

## 0.1.5 (2026-10-16)

- Release version 0.1.5

## 0.1.4 (2026-10-16)

- Release version 0.1.4

## 0.1.3 (2026-10-16)

- Align OmniRoute cascades, remote MCP servers (playwright, mcphub, openwiki, dell-paseo), and central Web UI

## 0.1.2 (2026-10-16)

### ✨ Features

- Add Paseo AI Code Studio add-on with native Ingress, OmniRoute integration, and developer recommendations

### 🐛 Bug Fixes

- Fix daemon runtime command to `paseo daemon run` with persistent home directory `/root/.paseo`
- Pre-configure `features.webUi.enabled: true` and listener for Home Assistant Ingress rendering
- Add `@kilocode/cli` and `openwiki` globally to mirror Oracle Cloud developer tooling
