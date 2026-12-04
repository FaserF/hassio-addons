# Changelog

## 0.1.5-dev-20261202-1327-2b4a263 (2026-12-04)

> 🚀 **Latest Edge Update Trigger:** **Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder** ([`2b4a263b`](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🐛 Bug Fixes

- **changelog,release:** Fix .dev/googlehome edge changelog, rebuild all edge changelogs, add hotfix & paired sync ([c8086964](https://github.com/FaserF/hassio-addons/commit/c8086964))
- Add googlehome healthcheck, renovate rules, and HA discovery import ([ea5575af](https://github.com/FaserF/hassio-addons/commit/ea5575af))

### 🎨 UI / Translations

- Apply ruff, mypy, and redacted-placeholder fixes across addons and scripts ([a9368d72](https://github.com/FaserF/hassio-addons/commit/a9368d72))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))
- **marketplace:** Update HACS references to Home Assistant Marketplace ([a2fac9c1](https://github.com/FaserF/hassio-addons/commit/a2fac9c1))

### 🔧 Maintenance

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))
- ⬆️ Update Add-on base images ([126087ce](https://github.com/FaserF/hassio-addons/commit/126087ce))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) ([#1249](https://github.com/FaserF/hassio-addons/issues/1249)) ([9e8edc58](https://github.com/FaserF/hassio-addons/commit/9e8edc58))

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
