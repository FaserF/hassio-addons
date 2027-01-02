# Changelog

## 3.3.10-dev-20270101-0025-5126658 (2027-01-02)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

> 🚀 **Latest Edge Update Trigger:** **Auto-fix (shfmt,ruff,prettier,markdownlint) + update project manifests** ([`8a28be77b`](https://github.com/FaserF/hassio-addons/commit/8a28be77b))

- Edge development build tracking `master` toward `3.3.10` ([`8a28be77b`](https://github.com/FaserF/hassio-addons/commit/8a28be77b))

## 3.3.9 (2027-01-01)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### 🐛 Bug Fixes

- **security:** Add request timeouts, drop shell=True, fix dead doc links ([#1667](https://github.com/FaserF/hassio-addons/issues/1667)) ([a3c0ee0fb](https://github.com/FaserF/hassio-addons/commit/a3c0ee0fb))

### 🔧 Maintenance

- **deps:** Update all non-major dependencies ([#1655](https://github.com/FaserF/hassio-addons/issues/1655)) ([ba1c8b631](https://github.com/FaserF/hassio-addons/commit/ba1c8b631))

## 3.3.8 (2026-12-30)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### 🐛 Bug Fixes

- **traderepublic:** Persist CDP WebSocket session so Chrome UA metadata stays active ([42c80f917](https://github.com/FaserF/hassio-addons/commit/42c80f917))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([23fabec7a](https://github.com/FaserF/hassio-addons/commit/23fabec7a))

## 3.3.7 (2026-12-30)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### 🐛 Bug Fixes

- **traderepublic:** Switch to chromium-headless-shell to eliminate Alpine SIGSEGV ([7d6bacdb5](https://github.com/FaserF/hassio-addons/commit/7d6bacdb5))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([fd34b22b1](https://github.com/FaserF/hassio-addons/commit/fd34b22b1))

## 3.3.6 (2026-12-30)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### 🐛 Bug Fixes

- **traderepublic:** Set Chrome/Home Assistant UA metadata and switch timeline to timelineTransactions ([4b09dc5e0](https://github.com/FaserF/hassio-addons/commit/4b09dc5e0))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([911bb3872](https://github.com/FaserF/hassio-addons/commit/911bb3872))

## 3.3.5 (2026-12-30)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### 🐛 Bug Fixes

- **traderepublic:** Add 300s Chromium restart cooldown and widen CDP timeouts ([ca9555280](https://github.com/FaserF/hassio-addons/commit/ca9555280))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([5fe902876](https://github.com/FaserF/hassio-addons/commit/5fe902876))

## 3.3.4 (2026-12-30)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### 🐛 Bug Fixes

- **traderepublic:** Add CDP renderer liveness probe and auto-recovery ([c660fbc7a](https://github.com/FaserF/hassio-addons/commit/c660fbc7a))

### 📚 Documentation

- **companions:** Add companion pairing manifest, sync script, matrix, and callouts ([37930d9e8](https://github.com/FaserF/hassio-addons/commit/37930d9e8))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([452e8c6b6](https://github.com/FaserF/hassio-addons/commit/452e8c6b6))

## 3.3.3 (2026-12-28)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([d5c3d7438](https://github.com/FaserF/hassio-addons/commit/d5c3d7438))

## 3.3.2 (2026-12-27)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### 🐛 Bug Fixes

- **traderepublic:** Add ha_addon_ensure_integration wrapper and point shim to ha-finance-hub ([4992fa1f5](https://github.com/FaserF/hassio-addons/commit/4992fa1f5))
- **traderepublic:** Register both finance_hub and traderepublic Supervisor discovery services ([b1ed10ba9](https://github.com/FaserF/hassio-addons/commit/b1ed10ba9))

### 🎨 UI / Translations

- **ui:** Migrate addons to @faserf v10.0.0 tokens, remove legacy UI & duplicates ([8cf03097b](https://github.com/FaserF/hassio-addons/commit/8cf03097b))

### 📚 Documentation

- **docs:** Unify FaserF ecosystem store links and add-on metadata ([032d52654](https://github.com/FaserF/hassio-addons/commit/032d52654))

## 3.3.1 (2026-12-24)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))

### 🐛 Bug Fixes

- **update:** Sync bash version normalizer fix from repo-template ([9218cea18](https://github.com/FaserF/hassio-addons/commit/9218cea18))
- **privacy:** Remove private tailnet IP/domain from traderepublic/translations/en.yaml ([1eaa6d450](https://github.com/FaserF/hassio-addons/commit/1eaa6d450))
- **privacy:** Remove private tailnet IP/domain from traderepublic/translations/de.yaml ([e4c3ea237](https://github.com/FaserF/hassio-addons/commit/e4c3ea237))
- **update:** Source-safe integration installer honouring HA_CONFIG_ROOT ([7f977c526](https://github.com/FaserF/hassio-addons/commit/7f977c526))

### 🔧 Maintenance

- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))

## 3.3.0 (2026-12-22)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### ✨ New Features

- **traderepublic:** V3.3.0 remove deprecated notices, advertise finance_hub discovery and note ha-traderepublic is obsolete ([9df07dc8c](https://github.com/FaserF/hassio-addons/commit/9df07dc8c))
- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### 🐛 Bug Fixes

- **traderepublic:** Disable deprecated exit banner so companion add-on starts (v3.2.1) ([8571eb0e3](https://github.com/FaserF/hassio-addons/commit/8571eb0e3))

### 🎨 UI / Translations

- **ui:** Modernize ShieldDNS endpoint & Trade Republic sunset card to FaserF v8 tokens ([df8bdc9f5](https://github.com/FaserF/hassio-addons/commit/df8bdc9f5))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

## 3.2.1 (2026-12-20)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### ✨ New Features

- **traderepublic:** Export api_token/ws_keepalive_enabled & add translations ([350d16abc](https://github.com/FaserF/hassio-addons/commit/350d16abc))
- **traderepublic:** Modernize as optional Finance Hub companion keeper (v3.2.0) ([966345cb8](https://github.com/FaserF/hassio-addons/commit/966345cb8))

### 🐛 Bug Fixes

- **traderepublic:** Disable deprecated exit banner so companion add-on starts (v3.2.1) ([8571eb0e3](https://github.com/FaserF/hassio-addons/commit/8571eb0e3))

## 3.2.0 (2026-12-20)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### ✨ New Features

- **traderepublic:** Modernize as optional Finance Hub companion keeper (v3.2.0) ([966345cb8](https://github.com/FaserF/hassio-addons/commit/966345cb8))

## 3.1.0 (2026-12-17)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-finance-hub](https://github.com/FaserF/ha-finance-hub)

### ✨ New Features

- **ingress:** Prefer X-Forwarded-Prefix with X-Ingress-Path fallback ([036e97072](https://github.com/FaserF/hassio-addons/commit/036e97072))

### 🎨 UI / Translations

- **ui:** Align googlehome, ShieldDNS, and traderepublic add-on UIs with faserf-tokens glassmorphism ([d3db74b42](https://github.com/FaserF/hassio-addons/commit/d3db74b42))

### 📚 Documentation

- **docs:** Strip duplicate DEPRECATION_NOTICE and Unsupported blocks in standardize_readmes.py ([f9140eced](https://github.com/FaserF/hassio-addons/commit/f9140eced))

## 3.0.1 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-finance-hub](https://github.com/FaserF/ha-finance-hub)

- Manual release via Orchestrator

## 3.0.0 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-finance-hub](https://github.com/FaserF/ha-finance-hub)

- Manual release via Orchestrator

## 2.0.0 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-finance-hub](https://github.com/FaserF/ha-finance-hub)

### ✨ New Features

- **workflows:** Universal deprecated add-on auto-install, staging, and stop-on-start ([e718ddcb7](https://github.com/FaserF/hassio-addons/commit/e718ddcb7))

### 🐛 Bug Fixes

- **deprecation:** Detect [DEPRECATED] in name/description in addition to stage: deprecated ([44ea97c36](https://github.com/FaserF/hassio-addons/commit/44ea97c36))

### 📚 Documentation

- **traderepublic:** Update integration links to FaserF/ha-finance-hub ([ece49a384](https://github.com/FaserF/hassio-addons/commit/ece49a384))
- **traderepublic:** Point deprecation notice to unified FaserF/ha-fints ([3c879131d](https://github.com/FaserF/hassio-addons/commit/3c879131d))

### 🔧 Maintenance

- **traderepublic:** Set stage: deprecated, APP_UNSUPPORTED=true, url -> ha-fints ([e3d4cb76e](https://github.com/FaserF/hassio-addons/commit/e3d4cb76e))

### 📌 Release Note

- Synchronized release with FaserF/ha-traderepublic v2.0.0

## 1.2.7 (2026-12-11)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### 🐛 Bug Fixes

- **traderepublic:** Fix token rotation cookie poisoning and WS keeper race (v1.2.7) ([05d8c000](https://github.com/FaserF/hassio-addons/commit/05d8c000))
- **traderepublic:** Rotate session token every 210s before 300s JWT expiry ([ed2425e3](https://github.com/FaserF/hassio-addons/commit/ed2425e3))
- **traderepublic:** Proactive 10m token rotation and preserve Chromium cookies on 401 ([0bdedc2d](https://github.com/FaserF/hassio-addons/commit/0bdedc2d))
- **traderepublic:** Retry QR code extraction on slow login page renders ([8804beea](https://github.com/FaserF/hassio-addons/commit/8804beea))
- **traderepublic:** Stop 401 rotation loop, fix post-login race, crypto tickers and Chromium resource usage ([1faa6d06](https://github.com/FaserF/hassio-addons/commit/1faa6d06))

### 🎨 UI / Translations

- Apply ruff, mypy, and redacted-placeholder fixes across addons and scripts ([a9368d72](https://github.com/FaserF/hassio-addons/commit/a9368d72))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))
- **traderepublic:** Clarify QR camera scan vs phone login in i18n ([97640ff3](https://github.com/FaserF/hassio-addons/commit/97640ff3))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/pull/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))
- **traderepublic:** Clarify smartphone app vs addon in i18n texts ([b163ee7a](https://github.com/FaserF/hassio-addons/commit/b163ee7a))

## 1.2.6 (2026-12-09)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### 🐛 Bug Fixes

- **traderepublic:** Retry QR code extraction on slow login page renders ([8804beea](https://github.com/FaserF/hassio-addons/commit/8804beea))
- **traderepublic:** Stop 401 rotation loop, fix post-login race, crypto tickers and Chromium resource usage ([1faa6d06](https://github.com/FaserF/hassio-addons/commit/1faa6d06))

### 🎨 UI / Translations

- Apply ruff, mypy, and redacted-placeholder fixes across addons and scripts ([a9368d72](https://github.com/FaserF/hassio-addons/commit/a9368d72))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))
- **traderepublic:** Clarify QR camera scan vs phone login in i18n ([97640ff3](https://github.com/FaserF/hassio-addons/commit/97640ff3))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/pull/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))
- **traderepublic:** Clarify smartphone app vs addon in i18n texts ([b163ee7a](https://github.com/FaserF/hassio-addons/commit/b163ee7a))

## 1.2.5 (2026-11-21)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### ✨ Features

- unify QR code and credentials into single setup step ([`5a2e2f9a`](https://github.com/FaserF/hassio-addons/commit/5a2e2f9a337f62dc2ccc9bfb060eb18eb7ae5995))

### 🐛 Bug Fixes

- resolve black QR code display and prioritize phone login (fixes #1380) ([`5054f966`](https://github.com/FaserF/hassio-addons/commit/5054f96692b255964351f4e64360d5d6e0145ad5))
- clear stale storage to ensure fresh QR code on login page ([`b4f9f744`](https://github.com/FaserF/hassio-addons/commit/b4f9f744246ae3dbfe6f9a538cf612af0678aa89))

### 🚀 Other

- small fix ([`5e2c1305`](https://github.com/FaserF/hassio-addons/commit/5e2c13057a7e2995efbcbca53bdfc897cd8022d4))

## 1.2.4 (2026-11-21)

> [!CAUTION]
> **RE-AUTHENTICATION REQUIRED:** After every add-on update or restart, you MUST re-authenticate in the Trade Republic Web UI to sync your session.

### 🐛 Bug Fixes

- resolve black QR code display and prioritize phone login (fixes #1380) ([`5054f966`](https://github.com/FaserF/hassio-addons/commit/5054f96692b255964351f4e64360d5d6e0145ad5))
- clear stale storage to ensure fresh QR code on login page ([`b4f9f744`](https://github.com/FaserF/hassio-addons/commit/b4f9f744246ae3dbfe6f9a538cf612af0678aa89))

### 🚀 Other

- small fix ([`5e2c1305`](https://github.com/FaserF/hassio-addons/commit/5e2c13057a7e2995efbcbca53bdfc897cd8022d4))

## 1.2.3 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))
- bump version to 2.5.11 (ShieldDNS v1.12.4) ([`d6d2c51c`](https://github.com/FaserF/hassio-addons/commit/d6d2c51c11effc4b5c8c96244d6027451d3dc893))

## 1.2.2 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

### 🎨 Style

- ruff format python scripts ([`734b4a50`](https://github.com/FaserF/hassio-addons/commit/734b4a50470ba7b22275445c567c05642b7c3abf))

## 1.2.1 (2026-10-24)

### 🐛 Bug Fixes

- restore persistent session via automatic Chromium token rotation on 401 ([`9359ea83`](https://github.com/FaserF/hassio-addons/commit/9359ea83a96042c948d602b81526bb6cf0712b41))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 1.2.0 (2026-10-18)

### ✨ Features

- make phone and pin primary login option and qr secondary ([`8140e1f9`](https://github.com/FaserF/hassio-addons/commit/8140e1f9d74d9d8d4cc5ea1a579bc7864e78bd4a))
- fix savings subscription, price cache, reauth tabs, and add timeline endpoint ([`52cbf51f`](https://github.com/FaserF/hassio-addons/commit/52cbf51fffae53845ef7ecd1771fe2acf3426667))
- add native outbound webhook support for orders, dividends, and price triggers ([`8bf5e377`](https://github.com/FaserF/hassio-addons/commit/8bf5e3771c0af978efbbd72a06a9c191aa4ab184))

### 🐛 Bug Fixes

- fix Vue 3 PIN/QR selectors, trusted CDP input, and fast QR refresh ([`b15c01e5`](https://github.com/FaserF/hassio-addons/commit/b15c01e5142118a5b64e6d9874452986733df6fc))
- schema webhook_url str? to allow empty string default ([`d1c84521`](https://github.com/FaserF/hassio-addons/commit/d1c845216af0ea792653e4e26c2eec7f9a29950c))

## 1.1.4 (2026-10-15)

### ✨ Features

- add required headers and WAF token to v2 web auth request (#1039) ([`b2b8329c`](https://github.com/FaserF/hassio-addons/commit/b2b8329c2e17487a973effdccb80a6b6baec6243))

### 🐛 Bug Fixes

- prevent premature 401 WebSocket disconnect abort (#1166) (#1174) ([`cdd08589`](https://github.com/FaserF/hassio-addons/commit/cdd0858976d59bfb59b397bba846ab703391525b))
- extract dynamic tax exemption order values from cash stream (FaserF/ha-traderepublic#14) ([`36e3b766`](https://github.com/FaserF/hassio-addons/commit/36e3b766421092c97b8be5daf377835be87329ed))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 1.1.3 (2026-10-05)

### ✨ Features

- improve QR code detection by excluding logos and adding CDP clip fallback ([`918349b7`](https://github.com/FaserF/hassio-addons/commit/918349b7ff3f40d3bbc487b118a40a7bbe7cd3ab))
- add QR-code login endpoint and UI tabs as primary authentication method ([`e541332b`](https://github.com/FaserF/hassio-addons/commit/e541332b989c93444f7ce7b9ac10e4994937d89a))
- add form.requestSubmit and mouse events for React login button triggers (refs #1039) ([`8484964f`](https://github.com/FaserF/hassio-addons/commit/8484964f8c2737dca4c945a74b77559a1d86f980))
- add CDP step diagnostics and explicit login stage verification (refs #1039) ([`5bc8acda`](https://github.com/FaserF/hassio-addons/commit/5bc8acda278a0fe79565e929b789a7191086b87e))
- add optional 4-digit code input in 2FA UI (refs #1039) ([`d205ba92`](https://github.com/FaserF/hassio-addons/commit/d205ba924d16b9bd387b38b7f5d0c9a33098b53b))

### 🐛 Bug Fixes

- auto-refresh expired QR overlay with native CDP click and interval ([`595c7735`](https://github.com/FaserF/hassio-addons/commit/595c77359c21e4a52545df9d5c0417f8510e7e20))
- support loginV2 QR code matrix and refine tab target selection ([`db0751c1`](https://github.com/FaserF/hassio-addons/commit/db0751c16c6ddfe3bf5db628b30dd0b46cb74885))
- resolve YAML parsing and UTF-8 BOM linter errors (#1049) ([`75acb8ee`](https://github.com/FaserF/hassio-addons/commit/75acb8eefde521e241ac325f0b9e8021321bb5ec))
- resolve media thumbnail failure and track send errors (#1077) ([`6d47a9f9`](https://github.com/FaserF/hassio-addons/commit/6d47a9f92d14b4f0dc73fa521f53c6f58df813f2))
- support 4-box PIN inputs and prioritize v2 login endpoint ([`44680638`](https://github.com/FaserF/hassio-addons/commit/44680638a60796674e18f0e4542a0299611c5a32))
- click expired QR reload overlay icon and refresh code ([`685b146c`](https://github.com/FaserF/hassio-addons/commit/685b146cd12b3d3d25d484274c9eeb62d691b3b7))
- improve QR code capture heuristics and container detection ([`fe1e073a`](https://github.com/FaserF/hassio-addons/commit/fe1e073a79aad22022265875cb6d8e9953573fca))
- return png screenshot or canvas for qr code to support markdown rendering ([`c9e313a1`](https://github.com/FaserF/hassio-addons/commit/c9e313a1f472197f7b483654589a6074ca5100f0))
- strip country prefix if already selected in TR web input ([`457f2c43`](https://github.com/FaserF/hassio-addons/commit/457f2c4367afa4fbe241cabf8f780fbf9546a249))
- extract SVG QR code directly instead of capturing input form box ([`e6e250ff`](https://github.com/FaserF/hassio-addons/commit/e6e250ff329b19636b1fc2986f2ed1d4de910392))
- ensure QR challenge exclusion and phone login mode switch ([`dc876dd3`](https://github.com/FaserF/hassio-addons/commit/dc876dd3d71f7f8f3cf6ab667d28913dd378e2b3))
- update access log filter for login endpoints ([`aac803c2`](https://github.com/FaserF/hassio-addons/commit/aac803c2f69a4b28e868f3ca3124bd1aa6468a34))
- improve QR code capture, auto-refresh and phone login flow ([`b23edaf3`](https://github.com/FaserF/hassio-addons/commit/b23edaf33650cdf7e0a313265ff2eb7fba2e4e2c))
- detect and switch QR challenge mode to phone login on login page ([`f212e85e`](https://github.com/FaserF/hassio-addons/commit/f212e85e424a0be75d0c86ff95b1ba2a703c2abe))
- fix session duration and logout time preservation across restarts, improve login button clicking ([`befc9afb`](https://github.com/FaserF/hassio-addons/commit/befc9afbf3f4856168a94a52e879cd93b54c94f3))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))

### 🎨 Style

- format repository files with prettier ([`91331581`](https://github.com/FaserF/hassio-addons/commit/9133158127d0eb25088334a34b1f22fb9ec834a7))

### 🚀 Other

- diag(traderepublic): log TR network calls and page URL after PIN submit to identify WAF block ([`6e1cd43f`](https://github.com/FaserF/hassio-addons/commit/6e1cd43f5800246c01b944457c554c98708cadc2))

## 1.1.2 (2026-08-29)

### 🐛 Bug Fixes

- comprehensive token extraction across getAllCookies and all storage objects ([`e0eef449`](https://github.com/FaserF/hassio-addons/commit/e0eef449dbc17286891a4df6ec01b8d56ee95cb7))
- remove duplicate Enter and form submit events in login script ([`60e70ef4`](https://github.com/FaserF/hassio-addons/commit/60e70ef44c107be16c002e2573f6246b996753a1))
- preserve actual disconnect reason and avoid false restart reason ([`b90857a1`](https://github.com/FaserF/hassio-addons/commit/b90857a1b0bb562a1a74d1fd2fc78010f69caff2))
- broaden token extraction across all CDP cookies and storage (#1039) ([`255301c4`](https://github.com/FaserF/hassio-addons/commit/255301c4a7a50c81c8fe4135333055a7f34db612))
- update 2FA text to in-app approval, prevent unauthenticated log spamming and fix WAF header flow (#1039) ([`5a397fc6`](https://github.com/FaserF/hassio-addons/commit/5a397fc6aeec33d39a35e3c54ed37eca14cbf848))

### 📦 Dependencies

- Update to ShieldDNS 1.10.5 & golang 1.27 ([`4b6e31ad`](https://github.com/FaserF/hassio-addons/commit/4b6e31ad0453bbb90e9f85d7f56959e835e78f1d))

## 1.0.1-dev-20260824-2009-fdf7b78 (2026-08-24)

### ✨ Features

- link version pills to their respective GitHub repositories ([`15b1896a2`](https://github.com/FaserF/hassio-addons/commit/15b1896a27e4586ba8a7de68707b2dcfd9761bcc))
- display local add-on and integration versions in UI footer ([`ad91e7ab5`](https://github.com/FaserF/hassio-addons/commit/ad91e7ab56c5c97bd3aafc04565f9354942d7965))

### 🐛 Bug Fixes

- eliminate duplicate alert blocks and standardize README notice cleaning ([`fdf7b787f`](https://github.com/FaserF/hassio-addons/commit/fdf7b787f1450d3e372795a968a68b6b721181a4))
- prevent session drop by shortening keepalive to 120s and auto-rotating tokens via Chromium on WebSocket 401 ([`e66900258`](https://github.com/FaserF/hassio-addons/commit/e66900258350fa7767f7c15dcaeaf5025425c323))
- auto-recover fresh session token from Chromium on WebSocket 401 disconnect ([`e120c41a7`](https://github.com/FaserF/hassio-addons/commit/e120c41a7fbd53a0d6f46e4ece160b9bdf34316d))
- resolve Jinja2 TemplateSyntaxError in script block and fix ws_keeper exceptions ([`a2aad06f3`](https://github.com/FaserF/hassio-addons/commit/a2aad06f3bed2925c26f7edfb83eabe16f8ebffc))
- move versions to clean footer, fix header layout wrap ([`2541f08b4`](https://github.com/FaserF/hassio-addons/commit/2541f08b41c4191ce33757aa1b489dda6c55d636))
- dynamically inject supervisor add-on version into s6 runtime environment ([`5761c2475`](https://github.com/FaserF/hassio-addons/commit/5761c2475889f1be7dc1a8f72bbe5c1fda8fee60))
- resolve dynamic add-on version via supervisor API, format version tags ([`bfe0d66f2`](https://github.com/FaserF/hassio-addons/commit/bfe0d66f2cfe941cc9f53fa262b8a6082a26bd30))
- restore missing step-login opening tags and remove duplicate footer versions ([`acaa8a66c`](https://github.com/FaserF/hassio-addons/commit/acaa8a66c3c4867162a60d9670d3da4723bab886))
- restrict phone/pin input types, improve restart notification ([`dd594a6cb`](https://github.com/FaserF/hassio-addons/commit/dd594a6cbbdc5a93df23c1cafa67a7be261dc7f5))

## 1.0.0 (2026-08-24)

### ✨ Features

- pre-rotate session token in headless Chromium on startup to ensure restart persistence ([`4bae7c57`](https://github.com/FaserF/hassio-addons/commit/4bae7c5786aec372c2b1ac3f3c142143b9b0a52b))
- add localized info tooltips for all metrics and status fields ([`d3926aaf`](https://github.com/FaserF/hassio-addons/commit/d3926aafc396d049d9d259489a2ff4eae1343e9e))
- auto-renew web JWT session cookies via background Chromium navigation ([`5e8431ae`](https://github.com/FaserF/hassio-addons/commit/5e8431aece19f3ea8bba9c40a6781080f7eae88b))
- add interactive web sign-in and remove hardcoded credentials ([`ec6caba8`](https://github.com/FaserF/hassio-addons/commit/ec6caba82ccbd3c8b6a1529a81a145563c691c44))
- correctly format logged out since duration in UI and add i18n support ([`6fa17ab5`](https://github.com/FaserF/hassio-addons/commit/6fa17ab5fbd6c36eaf1cfb115e1d58c401b43f52))
- add session uptime tracking, disconnect reason, and auto-retry on reconnect ([`7659fc89`](https://github.com/FaserF/hassio-addons/commit/7659fc891c69297c2c484bf39465596afe3c2e6c))
- add prominent note about restart session invalidation in Web UI and i18n ([`c17a259a`](https://github.com/FaserF/hassio-addons/commit/c17a259afdec090b70e566eb92ab1bda22f5c41b))
- add periodic active category subscription refresh loop to keep data fresh ([`52b8ea75`](https://github.com/FaserF/hassio-addons/commit/52b8ea75206f38ea32c6daf170a9ae322940dc3c))
- synchronize and extract refreshed tokens from browser on startup before connecting ws keeper ([`15c48e44`](https://github.com/FaserF/hassio-addons/commit/15c48e4451ba56e0f89c5f9108d5d888dabcaf44))

### 🐛 Bug Fixes

- modernize dashboard metrics layout and fix login timestamp reset ([`b2286d44`](https://github.com/FaserF/hassio-addons/commit/b2286d44dd455d679bd3e7b8fe5ac9ec06688c2b))
- include authorization bearer header in primary websocket handshake ([`994027c9`](https://github.com/FaserF/hassio-addons/commit/994027c923ff9077a5d1f8db563600ad47c6b01c))
- update last_token_update_time when keepalive confirms active session ([`b127c631`](https://github.com/FaserF/hassio-addons/commit/b127c631e76f5a139e0ad365d9326f700f75bedf))
- fix javascript syntax error in index.html toggleRelogin ([`171d4e9f`](https://github.com/FaserF/hassio-addons/commit/171d4e9f8625dcd5b248a3ed09e914e607af9151))
- restore 2FA view on UI reload and enhance form submission for phone approval ([`fdc488e5`](https://github.com/FaserF/hassio-addons/commit/fdc488e502c4e077b7b82481fa9533ccb12b336f))
- prevent false positive connected status on startup before keeper authenticates ([`49e83dd1`](https://github.com/FaserF/hassio-addons/commit/49e83dd168b6e8e12fbb121e57a1a949e1293349))
- preserve previous session duration and logout time across restarts ([`966dae0c`](https://github.com/FaserF/hassio-addons/commit/966dae0c4a178fe98c3dcb8debbb45c30e05152e))
- fix try-except indentation and block scoping in ws_keeper_connect ([`6606a91a`](https://github.com/FaserF/hassio-addons/commit/6606a91a03f195063989ece64b3c4cc62787a196))
- verify extracted browser cookies before updating session and restart keeper ([`535216c7`](https://github.com/FaserF/hassio-addons/commit/535216c70b2bb92d775ab2b43a7816469f9d7e25))
- synchronize and unify browser and websocket user agent ([`555dde02`](https://github.com/FaserF/hassio-addons/commit/555dde02df1f5192a424603ac7cead9534ded86c))
- dynamically link is_logged_in to ws_keeper status and prevent false unauth in UI ([`3b3ad199`](https://github.com/FaserF/hassio-addons/commit/3b3ad199e3658093f8df4a28f988c06108fef966))
- align WS upgrade headers to cookies-only first to prevent 401 on restart ([`a62e37bb`](https://github.com/FaserF/hassio-addons/commit/a62e37bb915830479acbb0a73e21bd2b5e771a3b))

### 📦 Dependencies

- update project manifests and format files ([`7d601d44`](https://github.com/FaserF/hassio-addons/commit/7d601d447c535d79e3f3f944726a5f11fe424d58))

### 🚀 Other

- Make cache retention duration configurable in Trade Republic add-on ([`23a7cdc1`](https://github.com/FaserF/hassio-addons/commit/23a7cdc164d14955d0f58aada653ecc64810e3d8))

### 📌 Release Note

- Initial stable release

## 0.1.0 (Initial Release)

- Initial release of Trade Republic Headless Browser session provider add-on.
- Built-in Ingress UI for 2FA login.
- Playwright Chromium engine for AWS WAF challenge bypass.
- REST API endpoint for integration token discovery.
