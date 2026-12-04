# Changelog

## 0.1.2-dev-20261204-0540-98c73d0 (2026-12-04)

> 🚀 **Latest Edge Update Trigger:** **⬆️ Update dependency google-auth to v2.63.3 ([#1446](https://github.com/FaserF/hassio-addons/issues/1446))** ([`98c73d01`](https://github.com/FaserF/hassio-addons/commit/98c73d01))

### ✨ New Features

- Add mcp[server]>=2.1.1 dependency to EntraMirror add-on ([00a16bdf](https://github.com/FaserF/hassio-addons/commit/00a16bdf))
- Move in-development add-ons to .dev/ directory to hide from stable repository in Home Assistant ([2e804917](https://github.com/FaserF/hassio-addons/commit/2e804917))
- **antigravity:** Add interactive web sign-in and remove hardcoded credentials ([ec6caba8](https://github.com/FaserF/hassio-addons/commit/ec6caba8))
- **antigravity:** Add interactive 1-click Google OAuth device login and remove demo mode ([8598baac](https://github.com/FaserF/hassio-addons/commit/8598baac))

### 🐛 Bug Fixes

- **changelog,release:** Fix .dev/googlehome edge changelog, rebuild all edge changelogs, add hotfix & paired sync ([c8086964](https://github.com/FaserF/hassio-addons/commit/c8086964))
- Fix docker build ([42911899](https://github.com/FaserF/hassio-addons/commit/42911899))
- **antigravity:** Add shellcheck shell=bash directive to s6 run scripts ([21ee2b7f](https://github.com/FaserF/hassio-addons/commit/21ee2b7f))
- **antigravity:** Fix s6-rc oneshot structure and uvicorn log level mapping ([8af58638](https://github.com/FaserF/hassio-addons/commit/8af58638))
- **antigravity:** Use with-contenv bashio shebang in s6-rc service scripts ([86d66303](https://github.com/FaserF/hassio-addons/commit/86d66303))

### 🎨 UI / Translations

- Apply ruff, mypy, and redacted-placeholder fixes across addons and scripts ([a9368d72](https://github.com/FaserF/hassio-addons/commit/a9368d72))
- Ruff format python scripts ([734b4a50](https://github.com/FaserF/hassio-addons/commit/734b4a50))
- Format repository files with prettier ([91331581](https://github.com/FaserF/hassio-addons/commit/91331581))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))
- Regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([b667eef9](https://github.com/FaserF/hassio-addons/commit/b667eef9))

### ♻️ Code Improvements

- Remove config options available in ui ([a7fb1af4](https://github.com/FaserF/hassio-addons/commit/a7fb1af4))

### 🔧 Maintenance

- ⬆️ Update dependency google-auth to v2.63.3 ([#1446](https://github.com/FaserF/hassio-addons/issues/1446)) ([98c73d01](https://github.com/FaserF/hassio-addons/commit/98c73d01))
- ⬆️ Update dependency google-auth to v2.63.2 ([a04966ce](https://github.com/FaserF/hassio-addons/commit/a04966ce))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/issues/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))
- ⬆️ Update dependency httpx to v0.29.0 ([#1413](https://github.com/FaserF/hassio-addons/issues/1413)) ([154b9a81](https://github.com/FaserF/hassio-addons/commit/154b9a81))
- ⬆️ Update dependency uvicorn to v0.55.0 ([#1420](https://github.com/FaserF/hassio-addons/issues/1420)) ([e6a8dc2f](https://github.com/FaserF/hassio-addons/commit/e6a8dc2f))
- ⬆️ Update dependency google-auth to v2.63.1 ([4277ece8](https://github.com/FaserF/hassio-addons/commit/4277ece8))
- ⬆️ Update dependency google-auth to v2.63.0 ([#1387](https://github.com/FaserF/hassio-addons/issues/1387)) ([50804337](https://github.com/FaserF/hassio-addons/commit/50804337))
- ⬆️ Update dependency fastapi to v0.165.0 ([4d371c6d](https://github.com/FaserF/hassio-addons/commit/4d371c6d))
- ⬆️ Update dependency pydantic to v2.14.4 ([#1372](https://github.com/FaserF/hassio-addons/issues/1372)) ([29a1c2be](https://github.com/FaserF/hassio-addons/commit/29a1c2be))
- ⬆️ Update dependency fastapi to v0.164.0 ([#1362](https://github.com/FaserF/hassio-addons/issues/1362)) ([fb0db6ac](https://github.com/FaserF/hassio-addons/commit/fb0db6ac))
- ⬆️ Update dependency fastapi to v0.163.2 ([#1355](https://github.com/FaserF/hassio-addons/issues/1355)) ([5f695a2f](https://github.com/FaserF/hassio-addons/commit/5f695a2f))
- ⬆️ Update dependency fastapi to v0.163.1 ([2d19d3bc](https://github.com/FaserF/hassio-addons/commit/2d19d3bc))
- ⬆️ Update dependency google-auth to v2.62.2 ([69e65dc2](https://github.com/FaserF/hassio-addons/commit/69e65dc2))
- ⬆️ Update dependency fastapi to v0.162.5 ([2eff482a](https://github.com/FaserF/hassio-addons/commit/2eff482a))
- ⬆️ Update Add-on base images ([126087ce](https://github.com/FaserF/hassio-addons/commit/126087ce), [a71a0f24](https://github.com/FaserF/hassio-addons/commit/a71a0f24), [835dff8e](https://github.com/FaserF/hassio-addons/commit/835dff8e))
- ⬆️ Update dependency fastapi to v0.162.2 ([#1294](https://github.com/FaserF/hassio-addons/issues/1294)) ([1591d2c0](https://github.com/FaserF/hassio-addons/commit/1591d2c0))
- ⬆️ Update dependency pydantic to v2.14.3 ([#1286](https://github.com/FaserF/hassio-addons/issues/1286)) ([f7d55112](https://github.com/FaserF/hassio-addons/commit/f7d55112))
- ⬆️ Update dependency google-auth to v2.62.1 ([#1272](https://github.com/FaserF/hassio-addons/issues/1272)) ([67f9800c](https://github.com/FaserF/hassio-addons/commit/67f9800c))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) ([#1249](https://github.com/FaserF/hassio-addons/issues/1249)) ([9e8edc58](https://github.com/FaserF/hassio-addons/commit/9e8edc58))
- ⬆️ Update dependency pydantic to v2.14.2 ([#1258](https://github.com/FaserF/hassio-addons/issues/1258)) ([a879e6ee](https://github.com/FaserF/hassio-addons/commit/a879e6ee))
- ⬆️ Update dependency starlette to v1.10.0 ([#1241](https://github.com/FaserF/hassio-addons/issues/1241)) ([d28ac1c4](https://github.com/FaserF/hassio-addons/commit/d28ac1c4))
- ⬆️ Update dependency fastapi to v0.162.0 ([#1231](https://github.com/FaserF/hassio-addons/issues/1231)) ([8d303f2b](https://github.com/FaserF/hassio-addons/commit/8d303f2b))
- ⬆️ Update dependency fastapi to v0.161.1 ([#1223](https://github.com/FaserF/hassio-addons/issues/1223)) ([cbb3b5a6](https://github.com/FaserF/hassio-addons/commit/cbb3b5a6))
- ⬆️ Update dependency fastapi to v0.159.1 ([#1213](https://github.com/FaserF/hassio-addons/issues/1213)) ([575087d4](https://github.com/FaserF/hassio-addons/commit/575087d4))
- ⬆️ Update dependency fastapi to v0.157.0 ([#1209](https://github.com/FaserF/hassio-addons/issues/1209)) ([6842ed95](https://github.com/FaserF/hassio-addons/commit/6842ed95))
- ⬆️ Update dependency fastapi to v0.156.8 ([#1208](https://github.com/FaserF/hassio-addons/issues/1208)) ([3ad18bc8](https://github.com/FaserF/hassio-addons/commit/3ad18bc8))
- ⬆️ Update dependency fastapi to v0.156.4 ([#1204](https://github.com/FaserF/hassio-addons/issues/1204)) ([9e9c5314](https://github.com/FaserF/hassio-addons/commit/9e9c5314))
- ⬆️ Update dependency fastapi to v0.155.0 ([#1203](https://github.com/FaserF/hassio-addons/issues/1203)) ([af5221cf](https://github.com/FaserF/hassio-addons/commit/af5221cf))
- ⬆️ Update dependency fastapi to v0.151.0 ([#1201](https://github.com/FaserF/hassio-addons/issues/1201)) ([86085f71](https://github.com/FaserF/hassio-addons/commit/86085f71))
- ⬆️ Update dependency fastapi to v0.150.0 ([#1199](https://github.com/FaserF/hassio-addons/issues/1199)) ([49ac326e](https://github.com/FaserF/hassio-addons/commit/49ac326e))

### 📦 Other Changes

- Standardize log_level configuration and handling across all add-ons ([7ddda206](https://github.com/FaserF/hassio-addons/commit/7ddda206))

## 0.1.1 (2026-12-02)

### ✨ New Features

- Add mcp[server]>=2.1.1 dependency to EntraMirror add-on ([00a16bdf](https://github.com/FaserF/hassio-addons/commit/00a16bdf))

### 🐛 Bug Fixes

- CI report fixes ([0f30fc7c](https://github.com/FaserF/hassio-addons/commit/0f30fc7c))
- Small fixes ([cfb82f27](https://github.com/FaserF/hassio-addons/commit/cfb82f27))
- Linter fix ([c7b1c870](https://github.com/FaserF/hassio-addons/commit/c7b1c870))
- Fix docker build ([42911899](https://github.com/FaserF/hassio-addons/commit/42911899))
- Small fix ([a9d2c23c](https://github.com/FaserF/hassio-addons/commit/a9d2c23c))

### ♻️ Code Improvements

- Remove config options available in ui ([a7fb1af4](https://github.com/FaserF/hassio-addons/commit/a7fb1af4))

### 🎨 UI / Translations

- Format repository files with prettier ([91331581](https://github.com/FaserF/hassio-addons/commit/91331581))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([a71a0f24](https://github.com/FaserF/hassio-addons/commit/a71a0f24), [835dff8e](https://github.com/FaserF/hassio-addons/commit/835dff8e))
- ⬆️ Update dependency fastapi to v0.162.0 (#1231) ([8d303f2b](https://github.com/FaserF/hassio-addons/commit/8d303f2b))
- ⬆️ Update dependency fastapi to v0.161.1 (#1223) ([cbb3b5a6](https://github.com/FaserF/hassio-addons/commit/cbb3b5a6))
- ⬆️ Update dependency fastapi to v0.159.1 (#1213) ([575087d4](https://github.com/FaserF/hassio-addons/commit/575087d4))
- ⬆️ Update dependency fastapi to v0.157.0 (#1209) ([6842ed95](https://github.com/FaserF/hassio-addons/commit/6842ed95))
- ⬆️ Update dependency fastapi to v0.156.8 (#1208) ([3ad18bc8](https://github.com/FaserF/hassio-addons/commit/3ad18bc8))
- ⬆️ Update dependency fastapi to v0.156.4 (#1204) ([9e9c5314](https://github.com/FaserF/hassio-addons/commit/9e9c5314))
- ⬆️ Update dependency fastapi to v0.155.0 (#1203) ([af5221cf](https://github.com/FaserF/hassio-addons/commit/af5221cf))
- ⬆️ Update dependency fastapi to v0.151.0 (#1201) ([86085f71](https://github.com/FaserF/hassio-addons/commit/86085f71))
- ⬆️ Update dependency fastapi to v0.150.0 (#1199) ([49ac326e](https://github.com/FaserF/hassio-addons/commit/49ac326e))
- ⬆️ Update dependency fastapi to v0.148.0 (#1197) ([8906294f](https://github.com/FaserF/hassio-addons/commit/8906294f))
- ⬆️ Update dependency fastapi to v0.147.0 (#1196) ([3b0785a7](https://github.com/FaserF/hassio-addons/commit/3b0785a7))
- ⬆️ Update dependency fastapi to v0.146.0 (#1194) ([22ba61a8](https://github.com/FaserF/hassio-addons/commit/22ba61a8))
- ⬆️ Update dependency starlette to v1.9.0 (#1195) ([30c67022](https://github.com/FaserF/hassio-addons/commit/30c67022))
- ⬆️ Update dependency fastapi to v0.144.0 (#1193) ([90ebde09](https://github.com/FaserF/hassio-addons/commit/90ebde09))
- ⬆️ Update dependency fastapi to v0.143.3 (#1183) ([9ee68cd0](https://github.com/FaserF/hassio-addons/commit/9ee68cd0))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([fb91491d](https://github.com/FaserF/hassio-addons/commit/fb91491d))
- ⬆️ Update dependency fastapi to v0.143.2 (#1182) ([175552c5](https://github.com/FaserF/hassio-addons/commit/175552c5))
- ⬆️ Update dependency fastapi to v0.143.1 (#1176) ([f747630c](https://github.com/FaserF/hassio-addons/commit/f747630c))
- ⬆️ Update dependency starlette to v1.8.0 (#1169) ([cdd80e8b](https://github.com/FaserF/hassio-addons/commit/cdd80e8b))
- ⬆️ Update dependency google-auth to v2.62.0 (#1167) ([3135ea11](https://github.com/FaserF/hassio-addons/commit/3135ea11))
- ⬆️ Update dependency pydantic to v2.14.1 (#1162) ([44ca1904](https://github.com/FaserF/hassio-addons/commit/44ca1904))
- ⬆️ Update dependency pydantic to v2.14.0 (#1151) ([f4143c15](https://github.com/FaserF/hassio-addons/commit/f4143c15))
- ⬆️ Update dependency fastapi to v0.143.0 (#1150) ([f870e2be](https://github.com/FaserF/hassio-addons/commit/f870e2be))
- ⬆️ Update dependency google-auth to v2.61.0 (#1146) ([4c3a520e](https://github.com/FaserF/hassio-addons/commit/4c3a520e))
- ⬆️ Update dependency fastapi to v0.142.4 (#1144) ([5a8d213b](https://github.com/FaserF/hassio-addons/commit/5a8d213b))
- ⬆️ Update dependency google-auth to v2.60.0 ([dab84cdc](https://github.com/FaserF/hassio-addons/commit/dab84cdc))
- ⬆️ Update dependency uvicorn to v0.54.0 (#1122) ([2537b119](https://github.com/FaserF/hassio-addons/commit/2537b119))
- ⬆️ Update dependency starlette to v1.7.0 (#1121) ([3035c7b8](https://github.com/FaserF/hassio-addons/commit/3035c7b8))
- ⬆️ Update dependency google-auth to v2.59.1 (#1114) ([f43f3a88](https://github.com/FaserF/hassio-addons/commit/f43f3a88))

## 0.1.0 (2026-08-23)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`cff61763`](https://github.com/FaserF/hassio-addons/commit/cff61763699487bc020cab1735cafd22ebd6f0cf))
