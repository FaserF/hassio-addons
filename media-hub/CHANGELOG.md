# Changelog

## 2.0.6 (2026-12-24)

### 🐛 Bug Fixes

- **media-hub:** Export ADDON_API_TOKEN from /data/.api_token in run.sh ([35c25b7cf](https://github.com/FaserF/hassio-addons/commit/35c25b7cf))

### 📌 Release Note

- fix(media-hub): export ADDON_API_TOKEN from /data/.api_token and route /api/v1/status to media_hub

## 2.0.5 (2026-12-24)

### 📌 Release Note

- fix(gateway,auth): route /api/v1/status to media_hub and fall back to .api_token file

## 2.0.4 (2026-12-24)

- Manual release via Orchestrator

## 2.0.3 (2026-12-24)

### 📌 Release Note

- Route /api/v1/extensions/ to media_hub and bundle latest smarthome-launcher-hub (v0.5.6)

## 2.0.2 (2026-12-24)

### 🐛 Bug Fixes

- **media-hub:** Persist auto-generated HUB_SESSION_SECRET for hermes_hub ([3aa51d9f2](https://github.com/FaserF/hassio-addons/commit/3aa51d9f2))

## 2.0.1 (2026-12-24)

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))
- **media-hub:** Redirect web Store UI to SmartHome Launcher Store ([#1640](https://github.com/FaserF/hassio-addons/issues/1640)) ([66fe76f4d](https://github.com/FaserF/hassio-addons/commit/66fe76f4d))
- **mcp:** Add opt-in Streamable HTTP MCP servers to antigravity-headless and media-hub ([9f6f119a5](https://github.com/FaserF/hassio-addons/commit/9f6f119a5))

### 🐛 Bug Fixes

- **ci,docs:** Sync shared addon UI base, restore PHP <8.6 Renovate rule, and escape pipes in docs tables ([52cf5770f](https://github.com/FaserF/hassio-addons/commit/52cf5770f))

### 🎨 UI / Translations

- Sync shared sw-custom.js and ruff-format v8.8.0 scripts ([c72521262](https://github.com/FaserF/hassio-addons/commit/c72521262))

### ♻️ Code Improvements

- **media-hub:** Migrate ha-revera refs to ha-smarthome-launcher ([#1636](https://github.com/FaserF/hassio-addons/issues/1636)) ([ae11f0b14](https://github.com/FaserF/hassio-addons/commit/ae11f0b14))

### 🔧 Maintenance

- **deps:** Update dependency faserf-ha-templates to v8.5.1 ([#1635](https://github.com/FaserF/hassio-addons/issues/1635)) ([6bdd620ad](https://github.com/FaserF/hassio-addons/commit/6bdd620ad))

## 2.0.0 (2026-12-23)

### ✨ New Features

- **media-hub:** Rebuild as thin Smart Home Launcher Hub wrapper v2.0.0 ([9932ca2f9](https://github.com/FaserF/hassio-addons/commit/9932ca2f9))
- **media-hub:** Integrate OmniRoute AI music recommendations and playlist API ([fc250cc5a](https://github.com/FaserF/hassio-addons/commit/fc250cc5a))
- **media-hub:** Add audio-prefs, tv/pair, and handoff routes with launcher hardening ([65e02026f](https://github.com/FaserF/hassio-addons/commit/65e02026f))
- **media-hub:** Add offline sync outbox, extension bundle manifest, and android-tv deprecation ([#1623](https://github.com/FaserF/hassio-addons/issues/1623)) ([5ce6bead6](https://github.com/FaserF/hassio-addons/commit/5ce6bead6))

### 🐛 Bug Fixes

- **media-hub:** Format AI music files, add pytest sys.path, and drop sk- prefix in tests ([dd446d659](https://github.com/FaserF/hassio-addons/commit/dd446d659))
- **update:** Sync bash version normalizer fix from repo-template ([9218cea18](https://github.com/FaserF/hassio-addons/commit/9218cea18))
- **media-hub:** Handle paho-mqtt v2 ReasonCode in _on_connect ([#1631](https://github.com/FaserF/hassio-addons/issues/1631)) ([4d468e6c4](https://github.com/FaserF/hassio-addons/commit/4d468e6c4))
- **media-hub:** Copy web/package*.json in Dockerfile ([fe9d9c052](https://github.com/FaserF/hassio-addons/commit/fe9d9c052))
- **media-hub:** Add missing allow_guest_mode German translation ([e31e373b7](https://github.com/FaserF/hassio-addons/commit/e31e373b7))
- **media-hub:** Add missing allow_guest_mode English translation ([3749c5121](https://github.com/FaserF/hassio-addons/commit/3749c5121))
- **update:** Source-safe integration installer honouring HA_CONFIG_ROOT ([7f977c526](https://github.com/FaserF/hassio-addons/commit/7f977c526))

### 🎨 UI / Translations

- **ui:** Migrate media-hub/web and whatsapp/web off vendored .shared to @faserf/* packages ([76e9e86ef](https://github.com/FaserF/hassio-addons/commit/76e9e86ef))

### ♻️ Code Improvements

- **update:** Unify companion integration installer and release cache ([9e70ce66b](https://github.com/FaserF/hassio-addons/commit/9e70ce66b))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([0c2be7bf1](https://github.com/FaserF/hassio-addons/commit/0c2be7bf1))

## 1.5.0 (2026-12-23)

- Manual release via Orchestrator

## 1.4.0 (2026-12-22)

### ✨ New Features

- **media-hub:** Add MQTT mutual discovery, Jellyfin/IPTV/Seerr broker, and launcher backups ([c01abeada](https://github.com/FaserF/hassio-addons/commit/c01abeada))

### 🐛 Bug Fixes

- **media-hub:** Transcode HLS streams via ffmpeg, unify mobile player/dock stack, persist SSO-bound providers ([34113f523](https://github.com/FaserF/hassio-addons/commit/34113f523))

### 🔧 Maintenance

- **deps:** Update dependency androidx.appcompat:appcompat to v1.8.0 ([#1593](https://github.com/FaserF/hassio-addons/issues/1593)) ([0918e987f](https://github.com/FaserF/hassio-addons/commit/0918e987f))
- **deps:** Update dependency androidx.media:media to v1.8.0 ([#1594](https://github.com/FaserF/hassio-addons/issues/1594)) ([4d40ebd89](https://github.com/FaserF/hassio-addons/commit/4d40ebd89))

### 📦 Other Changes

- Bump parse5 ([#1616](https://github.com/FaserF/hassio-addons/issues/1616)) ([7a8c9d374](https://github.com/FaserF/hassio-addons/commit/7a8c9d374))

## 1.3.2 (2026-12-22)

### 🐛 Bug Fixes

- **media-hub:** Transcode HLS streams via ffmpeg, unify mobile player/dock stack, persist SSO-bound providers ([34113f523](https://github.com/FaserF/hassio-addons/commit/34113f523))

### 🔧 Maintenance

- **deps:** Update dependency androidx.appcompat:appcompat to v1.8.0 ([#1593](https://github.com/FaserF/hassio-addons/issues/1593)) ([0918e987f](https://github.com/FaserF/hassio-addons/commit/0918e987f))
- **deps:** Update dependency androidx.media:media to v1.8.0 ([#1594](https://github.com/FaserF/hassio-addons/issues/1594)) ([4d40ebd89](https://github.com/FaserF/hassio-addons/commit/4d40ebd89))

### 📦 Other Changes

- Bump parse5 ([#1616](https://github.com/FaserF/hassio-addons/issues/1616)) ([7a8c9d374](https://github.com/FaserF/hassio-addons/commit/7a8c9d374))

## 1.3.1 (2026-12-22)

### ✨ New Features

- **media-hub:** Integrate centralized AIO Android auto-updater, WorkManager, and full ADB control router ([9b527935c](https://github.com/FaserF/hassio-addons/commit/9b527935c))

### 🐛 Bug Fixes

- **media-hub:** Accept dotted audio.source for auto guest mode, animate NonLinearLoader, backoff TV QR poll ([144bd8114](https://github.com/FaserF/hassio-addons/commit/144bd8114))
- **media-hub:** Pin core-ktx 1.15.0 and webkit 1.12.1 for compileSdk 35 / AGP 8.13 ([8c05841b6](https://github.com/FaserF/hassio-addons/commit/8c05841b6))

### 🔧 Maintenance

- **media-hub:** Rebuild dist bundle with v8.0.6 tokens ([eebf297d9](https://github.com/FaserF/hassio-addons/commit/eebf297d9))
- **addons:** Sync vendored FaserF tokens to v8.0.6 in media-hub and whatsapp ([2dee92d70](https://github.com/FaserF/hassio-addons/commit/2dee92d70))

## 1.3.0 (2026-12-21)

### ✨ New Features

- **media-hub:** Tabbed Settings with Store, 3-tab glass dock, upgraded UpdateBanner, NCS defaults, auto guest mode ([f1e760096](https://github.com/FaserF/hassio-addons/commit/f1e760096))
- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### 🐛 Bug Fixes

- **media-hub:** Vendor pure @faserf/ui-core entry into web/src/shared for Docker build ([43b46774c](https://github.com/FaserF/hassio-addons/commit/43b46774c))
- **media-hub:** Align vitest @faserf/ui-core aliases with vite config ([9b466011d](https://github.com/FaserF/hassio-addons/commit/9b466011d))
- **media-hub:** Return native SSO handoff directly with Android intent fallback and dedupe login ([2b1af7666](https://github.com/FaserF/hassio-addons/commit/2b1af7666))

### ♻️ Code Improvements

- **media-hub:** Split SettingsView and exempt generated manifests (<=500L) ([c38bd09de](https://github.com/FaserF/hassio-addons/commit/c38bd09de))
- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- Commit pending local quota_service and web dist updates ([071868504](https://github.com/FaserF/hassio-addons/commit/071868504))

## 1.2.6 (2026-12-21)

### ✨ New Features

- **media-hub:** V1.2.4 Revera store, iOS motion, local Cast dedup, external HA SSO ([f23641df9](https://github.com/FaserF/hassio-addons/commit/f23641df9))

### 🐛 Bug Fixes

- **media-hub:** Fix Android bridge invoke, CDP stream initial frame, native-handoff json import (v1.2.6) ([f21aa9122](https://github.com/FaserF/hassio-addons/commit/f21aa9122))
- **media-hub:** Stage synced addon_ui hooks.ts and pin AndroidX deps for compileSdk 35 ([1fc862701](https://github.com/FaserF/hassio-addons/commit/1fc862701))

### 🔧 Maintenance

- ⬆️ Update dependency androidx.webkit:webkit to v1.18.0 ([#1582](https://github.com/FaserF/hassio-addons/issues/1582)) ([694e9d961](https://github.com/FaserF/hassio-addons/commit/694e9d961))
- ⬆️ Update dependency androidx.core:core-ktx to v1.20.0 ([#1581](https://github.com/FaserF/hassio-addons/issues/1581)) ([9eb77ec49](https://github.com/FaserF/hassio-addons/commit/9eb77ec49))

## 1.2.5 (2026-12-21)

### ✨ New Features

- **media-hub:** V1.2.4 Revera store, iOS motion, local Cast dedup, external HA SSO ([f23641df9](https://github.com/FaserF/hassio-addons/commit/f23641df9))

### 🐛 Bug Fixes

- **media-hub:** Stage synced addon_ui hooks.ts and pin AndroidX deps for compileSdk 35 ([1fc862701](https://github.com/FaserF/hassio-addons/commit/1fc862701))

### 🔧 Maintenance

- ⬆️ Update dependency androidx.webkit:webkit to v1.18.0 ([#1582](https://github.com/FaserF/hassio-addons/issues/1582)) ([694e9d961](https://github.com/FaserF/hassio-addons/commit/694e9d961))
- ⬆️ Update dependency androidx.core:core-ktx to v1.20.0 ([#1581](https://github.com/FaserF/hassio-addons/issues/1581)) ([9eb77ec49](https://github.com/FaserF/hassio-addons/commit/9eb77ec49))

## 1.2.4 (2026-12-21)

### ✨ New Features

- **ui,template:** Add draggable iOS Liquid Glass `FloatingDock` pill scrubbing with haptics, `EqualizerBars`, `SchemaSettingsForm`, and `UpdateBanner` (centralized in `FaserF/repo-template`)
- **store:** Overhaul Extension Store with real icons, full descriptions, clickable repository/homepage links, capability badges, schema-driven settings (toggles, masked secrets, choices, defaults, reset), overview tab, repo removal, `check-updates`, and `update-all`
- **motion:** Add global `animation_intensity` (`full` | `reduced` | `off`), `<MotionConfig>`, tab `AnimatePresence` transitions, swipe-to-skip `MobileMiniPlayer`, and swipe-down `ImmersivePlayer` with play/pause artwork spring bounce
- **accounts:** Add `GET /api/v1/auth/providers`, **Linked Server Media Accounts** section in `ProfileSheet` with 1-click **Link Spotify** / **Link YT Music**, and preserve active HA SSO session cookies when linking media providers

### 🐛 Bug Fixes

- **cast:** Run `pychromecast >= 14` discovery via `asyncio.to_thread` using `cast_info.friendly_name` (fixes `EventLoopBlocked`), deduplicate HA `media_player.*` entities (**local Cast always wins**), and hide virtual HA browser entities by default with 1-tap toggle in `CastModal`
- **tv-ui:** Add missing `@keyframes faserf-nonlinear-spin` / `faserf-nonlinear-pulse` definitions (centralized in `repo-template` token generator and `index.css`) so the TV login gate loader animates cleanly
- **oidc-native:** Implement RFC 8252 external-browser HA SSO for Android APK with `revera://auth-callback` single-use handoff (`GET /api/v1/auth/native-handoff` & `GET /api/v1/auth/native-claim`), `CookieManager.setAcceptCookie`/`setAcceptThirdPartyCookies`, and `shouldOverrideUrlLoading` redirect for `/oidc/authorize`

## 1.2.3 (2026-12-20)

### 🐛 Bug Fixes

- **media-hub:** Fix HA OIDC SSO fallback and add TV QR login flow (v1.2.3) ([93f650dd2](https://github.com/FaserF/hassio-addons/commit/93f650dd2))
- **media-hub:** Enable freshhome shelves, pin AndroidX deps, pass strict UX compliance (v1.2.2) ([caa26507a](https://github.com/FaserF/hassio-addons/commit/caa26507a))
- **media-hub:** Migrate android-tv jvmTarget to Kotlin compilerOptions DSL ([4dd985e44](https://github.com/FaserF/hassio-addons/commit/4dd985e44))

## 1.2.2 (2026-12-20)

### 🐛 Bug Fixes

- **media-hub:** Enable freshhome shelves, pin AndroidX deps, pass strict UX compliance (v1.2.2) ([caa26507a](https://github.com/FaserF/hassio-addons/commit/caa26507a))
- **media-hub:** Migrate android-tv jvmTarget to Kotlin compilerOptions DSL ([4dd985e44](https://github.com/FaserF/hassio-addons/commit/4dd985e44))
- **media-hub:** Use node:24 + npm ci in Dockerfile and fix workflow permissions (v1.2.1) ([6a81ecc04](https://github.com/FaserF/hassio-addons/commit/6a81ecc04))

## 1.2.1 (2026-12-20)

### ✨ New Features

- **media-hub:** Overhaul Glass-UI 3-pane PWA, modular backend, tests & Android MediaSession (v1.2.0) ([7b957ac65](https://github.com/FaserF/hassio-addons/commit/7b957ac65))
- **ui,pwa:** Sync repo-template v3.0.0 and migrate whatsapp + media-hub to PWA ([4a3f420a6](https://github.com/FaserF/hassio-addons/commit/4a3f420a6))
- **automorph:** Add Alpine HA add-on with Ingress and sync shared ETag/mutex SDK ([6e33dd2f3](https://github.com/FaserF/hassio-addons/commit/6e33dd2f3))

### 🐛 Bug Fixes

- **media-hub:** Use node:24 + npm ci in Dockerfile and fix workflow permissions (v1.2.1) ([6a81ecc04](https://github.com/FaserF/hassio-addons/commit/6a81ecc04))

### 🎨 UI / Translations

- **ui:** Adopt @faserf/tokens & @faserf/addon-ui ^2.1.0 in web UIs ([8191fbb11](https://github.com/FaserF/hassio-addons/commit/8191fbb11))

## 1.2.0 (2026-12-20)

### ✨ New Features

- **media-hub:** Overhaul Glass-UI 3-pane PWA, modular backend, tests & Android MediaSession (v1.2.0) ([7b957ac65](https://github.com/FaserF/hassio-addons/commit/7b957ac65))
- **ui,pwa:** Sync repo-template v3.0.0 and migrate whatsapp + media-hub to PWA ([4a3f420a6](https://github.com/FaserF/hassio-addons/commit/4a3f420a6))
- **automorph:** Add Alpine HA add-on with Ingress and sync shared ETag/mutex SDK ([6e33dd2f3](https://github.com/FaserF/hassio-addons/commit/6e33dd2f3))
- **auth:** Unify UI auth + OIDC into ui_auth_mode (disabled|oidc|password|both) ([b38041a00](https://github.com/FaserF/hassio-addons/commit/b38041a00))
- **media-hub:** Sync shared addon_ui tokens and rebuild web dist ([92d04d5d9](https://github.com/FaserF/hassio-addons/commit/92d04d5d9))
- **media-hub:** Complete ha-revera installer, tap/trackinfo/romanization hooks & store catalog ([57cf0583b](https://github.com/FaserF/hassio-addons/commit/57cf0583b))
- **media-hub:** Overhaul UI/UX, CDP stream login, search, QR, Cast/AirPlay & settings ([6b3766b4e](https://github.com/FaserF/hassio-addons/commit/6b3766b4e))

### 🐛 Bug Fixes

- **media-hub:** Fix noVNC websockify path, cookie scope, and Force SSO profile modal hijack ([3eefda2ab](https://github.com/FaserF/hassio-addons/commit/3eefda2ab))
- **media-hub:** Centralize OIDC via ha_addon_base and remove duplicate oidc_auth mount ([bfd8db2dc](https://github.com/FaserF/hassio-addons/commit/bfd8db2dc))

### 🎨 UI / Translations

- **ui:** Adopt @faserf/tokens & @faserf/addon-ui ^2.1.0 in web UIs ([8191fbb11](https://github.com/FaserF/hassio-addons/commit/8191fbb11))
- **ui:** Sync updated addon-ui + co-located fonts and rebuild whatsapp & media-hub UIs ([d26e8290a](https://github.com/FaserF/hassio-addons/commit/d26e8290a))

### 🔧 Maintenance

- **media-hub:** Sync centralized addon_auth from repo-template ([684597187](https://github.com/FaserF/hassio-addons/commit/684597187))

## 1.1.5 (2026-12-18)

### ✨ New Features

- **media-hub:** Complete ha-revera installer, tap/trackinfo/romanization hooks & store catalog ([57cf0583b](https://github.com/FaserF/hassio-addons/commit/57cf0583b))
- **media-hub:** Overhaul UI/UX, CDP stream login, search, QR, Cast/AirPlay & settings ([6b3766b4e](https://github.com/FaserF/hassio-addons/commit/6b3766b4e))

### 🐛 Bug Fixes

- **media-hub:** Fix noVNC websockify path, cookie scope, and Force SSO profile modal hijack ([3eefda2ab](https://github.com/FaserF/hassio-addons/commit/3eefda2ab))
- **media-hub:** Centralize OIDC via ha_addon_base and remove duplicate oidc_auth mount ([bfd8db2dc](https://github.com/FaserF/hassio-addons/commit/bfd8db2dc))

### 🔧 Maintenance

- **media-hub:** Sync centralized addon_auth from repo-template ([684597187](https://github.com/FaserF/hassio-addons/commit/684597187))

## 1.1.4 (2026-12-17)

### 🐛 Bug Fixes

- Fix noVNC websockify path, cookie scope, and Force SSO profile modal hijack ([3eefda2ab](https://github.com/FaserF/hassio-addons/commit/3eefda2ab))
- Centralize OIDC via `ha_addon_base` and remove duplicate `oidc_auth` mount ([bfd8db2dc](https://github.com/FaserF/hassio-addons/commit/bfd8db2dc))

### 🔧 Maintenance

- Sync centralized `addon_auth` from `repo-template` ([684597187](https://github.com/FaserF/hassio-addons/commit/684597187))

## 1.1.3 (2026-12-17)

### 🔧 Maintenance

- ⬆️ Replace dependency framer-motion with motion ^15.0.0 ([#1564](https://github.com/FaserF/hassio-addons/issues/1564)) ([553be54f2](https://github.com/FaserF/hassio-addons/commit/553be54f2))

## 1.1.2 (2026-12-17)

### 🔄 CI / CD

- ⬆️ Update dependency lucide-react to v1 ([#1565](https://github.com/FaserF/hassio-addons/issues/1565)) ([7ab81f25d](https://github.com/FaserF/hassio-addons/commit/7ab81f25d))

## 1.1.1 (2026-12-17)

### 🔧 Maintenance

- ⬆️ Update dependency framer-motion to v15 ([#1563](https://github.com/FaserF/hassio-addons/issues/1563)) ([4fefb6e68](https://github.com/FaserF/hassio-addons/commit/4fefb6e68))

## 1.1.0 (2026-12-17)

### 🐛 Bug Fixes

- **security:** Resolve Dependabot and Code Scanning alerts across add-ons ([c08dbf8e6](https://github.com/FaserF/hassio-addons/commit/c08dbf8e6))

## 1.0.11 (2026-12-16)

### 🔧 Maintenance

- ⬆️ Update dependency androidx.core:core-ktx to v1.20.0 ([#1550](https://github.com/FaserF/hassio-addons/issues/1550)) ([d86184592](https://github.com/FaserF/hassio-addons/commit/d86184592))

## 1.0.10 (2026-12-16)

### 🔧 Maintenance

- ⬆️ Update plugin org.jetbrains.kotlin.android to v2.5.0 ([#1549](https://github.com/FaserF/hassio-addons/issues/1549)) ([3d0863522](https://github.com/FaserF/hassio-addons/commit/3d0863522))

## 1.0.9 (2026-12-16)

### ✨ New Features

- **media-hub:** Auto-resolve GitHub/GitLab plugin repos and schedule 6h auto-updates ([1427c3b2f](https://github.com/FaserF/hassio-addons/commit/1427c3b2f))

### 🐛 Bug Fixes

- **media-hub:** Silence harmless aiomysql DDL warnings and Chromium DBus noise ([3c8cb0e89](https://github.com/FaserF/hassio-addons/commit/3c8cb0e89))

## 1.0.8 (2026-12-16)

### 🐛 Bug Fixes

- **media-hub:** Add missing en/de translations for all config options ([4b8a6bdb4](https://github.com/FaserF/hassio-addons/commit/4b8a6bdb4))

## 1.0.7 (2026-12-16)

- Manual release via Orchestrator

## 1.0.6 (2026-12-16)

### 🐛 Bug Fixes

- **media-hub:** Widen group_sessions token column to VARCHAR(512) ([9d268c852](https://github.com/FaserF/hassio-addons/commit/9d268c852))

## 1.0.5 (2026-12-16)

### ✨ New Features

- **media-hub,tv:** Adopt repo-template@v1.5.2 TvShell, tokens & TV/mobile polish ([c267f25cf](https://github.com/FaserF/hassio-addons/commit/c267f25cf))
- **media-hub,tv:** 1:1 Revera TvApp + TvNowPlaying + TvShell & repo-template@v1.5.1 ([051682493](https://github.com/FaserF/hassio-addons/commit/051682493))

### 🐛 Bug Fixes

- **media-hub:** Use state.db.backend in debug diagnostics ([1b34533fd](https://github.com/FaserF/hassio-addons/commit/1b34533fd))

### ⚡ Performance

- **media-hub:** Offload QuickJS/CDP calls to threadpool & return search results ([4e5e159c9](https://github.com/FaserF/hassio-addons/commit/4e5e159c9))

## 1.0.4 (2026-12-15)

### ✨ New Features

- **media-hub:** Add structured debug diagnostics for APK, PWA & backend ([a2876af37](https://github.com/FaserF/hassio-addons/commit/a2876af37))
- **media-hub-apk:** Add AdbDebugReceiver, intent extras & portrait phone orientation ([adfb459ca](https://github.com/FaserF/hassio-addons/commit/adfb459ca))

### 🐛 Bug Fixes

- **media-hub:** Align PWA and backend API routes (/home, /resolve/audio, /lyrics, /recent) ([98e83d4ec](https://github.com/FaserF/hassio-addons/commit/98e83d4ec))

## 1.0.3 (2026-12-15)

### 🐛 Bug Fixes

- **media-hub:** Use str? for optional OIDC URL schema fields ([9df1b03ba](https://github.com/FaserF/hassio-addons/commit/9df1b03ba))

### ⚡ Performance

- **media-hub:** Pool noVNC HTTP proxy and make provider-login/start instant ([041c2dfad](https://github.com/FaserF/hassio-addons/commit/041c2dfad))

## 1.0.2 (2026-12-15)

### ✨ New Features

- **media-hub:** Add OIDC SSO and non-blocking CDP provider login modal ([ca22745e9](https://github.com/FaserF/hassio-addons/commit/ca22745e9))
- **auth,oidc:** Add optional OIDC SSO, MCP metadata proxy, oauth2-proxy toggles, and remove wealth_ui ([cbf640457](https://github.com/FaserF/hassio-addons/commit/cbf640457))

## 1.0.1 (2026-12-15)

### ✨ New Features

- **media-hub,ci:** Add Revera HomeSpeedDial spring grid and fix root pytest deps ([80c91f0e2](https://github.com/FaserF/hassio-addons/commit/80c91f0e2))
- **media-hub:** 1:1 Revera OLED/Glass UI and real Spotify/YouTube CDP login ([23742fbbc](https://github.com/FaserF/hassio-addons/commit/23742fbbc))

### 🐛 Bug Fixes

- **ci,mypy:** Exclude duplicate addon app bases and fix Pillow typing ([1e0f79791](https://github.com/FaserF/hassio-addons/commit/1e0f79791))
- **media-hub,ci:** Resolve ruff UP035/UP041 and private IPv4 check ([2e3e73529](https://github.com/FaserF/hassio-addons/commit/2e3e73529))

## 1.0.0 (2026-12-15)

### ✨ New Features

- **android-aio,pwa:** Add HA-grade error recovery UI, MediaStyle notifications, Android 17 edge-to-edge, and offline-first SW ([56f2462dc](https://github.com/FaserF/hassio-addons/commit/56f2462dc))
- **media-hub,addons:** Add 120Hz React 19 PWA, Android TV/AIO APK + CI, and roll out ha_addon_base ([84c910bac](https://github.com/FaserF/hassio-addons/commit/84c910bac))

### 🐛 Bug Fixes

- **android-aio:** Use Theme.AppCompat, universal io.github.faserf.revera id, and custom server URL prompt ([df4f31629](https://github.com/FaserF/hassio-addons/commit/df4f31629))
- **media-hub:** Count sandbox 'bug' outcome toward 3-error auto-disable rule ([79387d727](https://github.com/FaserF/hassio-addons/commit/79387d727))

### 🎨 UI / Translations

- **media-hub:** Unify brand assets via generate_brand_assets.py ([66be948da](https://github.com/FaserF/hassio-addons/commit/66be948da))

### 🔧 Maintenance

- **android-aio,pwa:** Use de.fabiseitz.mediahub package and v1.0.0 ([96566541c](https://github.com/FaserF/hassio-addons/commit/96566541c))
- **media-hub:** Set official initial release version to 1.0.0 ([74b1ddb20](https://github.com/FaserF/hassio-addons/commit/74b1ddb20))
