# Changelog

## 2.0.1 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-googlehome](https://github.com/FaserF/ha-googlehome)

- Manual release via Orchestrator

## 2.0.0 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-googlehome](https://github.com/FaserF/ha-googlehome)

### ✨ New Features

- **workflows:** Universal deprecated add-on auto-install, staging, and stop-on-start ([e718ddcb7](https://github.com/FaserF/hassio-addons/commit/e718ddcb7))

### 🐛 Bug Fixes

- **deprecation:** Detect [DEPRECATED] in name/description in addition to stage: deprecated ([44ea97c36](https://github.com/FaserF/hassio-addons/commit/44ea97c36))

## 1.1.0 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> Please migrate to the native replacement: [https://github.com/FaserF/ha-googlehome](https://github.com/FaserF/ha-googlehome)

### ⚠️ Deprecation

- **DEPRECATED**: Replaced by native Master Token verification, `GoogleFindMy-HA` `secrets.json` export, and embedded Auth Hub panel inside `FaserF/ha-googlehome`.
- Added prominent red deprecation banner in the Web UI, startup logs, and documentation.

## 1.0.2 (2026-12-10)

### 🐛 Bug Fixes

- **googlehome:** Replace BaseHTTPMiddleware with pure ASGI IngressPrefixMiddleware ([81bdaf2f](https://github.com/FaserF/hassio-addons/commit/81bdaf2f))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 1.0.1 (2026-12-09)

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 1.0.0 (2026-12-08)

### ✨ New Features

- Graduate **Google Auth Hub** _(formerly Google Home Token Hub)_ from Edge to Stable channel (`ghcr.io/faserf/hassio-addons-googlehome-{arch}`).
- Add lightweight **CDP Interactive Live Browser** inside Ingress (click, text, keyboard, and scroll controls over Chromium) for screen-lock, CAPTCHA, and 2FA fallback without Xvfb/noVNC.
- Upgrade **Google Find My (`BSkando/GoogleFindMy-HA` v1.9+)** tab to a validated 3-step wizard with live readiness checklist, 1-click atomic deploy (`SecretsJSONWatcher`), 1-click Copy/Download `secrets.json`, and numbered paste instructions.
- Add `/api/v1/token/verify`, `/api/v1/findmy/download`, and `/api/v1/browser/*` endpoints with full `require_auth` protection.

### 🐛 Bug Fixes

- Fix Supervisor discovery service name (`googlehome` -> `google_home`) and announce dynamic container hostname/slug via `/addons/self/info` for seamless `ha-googlehome` auto-discovery.
- Modularize backend into focused modules (`<= 600` lines per file) and eliminate blocking Supervisor HTTP calls.
- Fix `copyFindMySecrets()` in Web UI to copy the actual `secrets.json` bundle instead of the API response wrapper.

## 0.1.4 (2026-12-02)

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([a71a0f24](https://github.com/FaserF/hassio-addons/commit/a71a0f24))

## 0.1.3

- Automatically handle Google password re-authentication challenges during E2EE Shared Key extraction without user interaction
- Auto-generate Find My ADM Token immediately upon acquiring Master Token
- Preserve active password in memory for background security unlocks
- Forward credentials to `/api/findmy/extract-shared-key` from frontend if entered
- Add `filling_password` stepper state in frontend and i18n translations

## 0.1.2

- Add live progress stepper and loading indicator for Google Find My E2EE Shared Key extraction
- Add `/api/findmy/extract-status` endpoint for polling extraction stages
- Detect and report Google password / screen-lock security challenge during auto-extraction
- Fix token parameter passing during automated background extraction callback

## 0.1.1

- Fix Find My E2EE key auto-extraction: sign headless browser in via master token (works without prior Google Home browser login)
- Register unlock-page JS bridge before page load so the vault key callback is no longer missed
- Add diagnostic warnings when extraction fails

## 0.1.0

- Initial release of Google Home Token Hub Add-on.
