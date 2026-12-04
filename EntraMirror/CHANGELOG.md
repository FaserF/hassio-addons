# Changelog

## 0.1.3-dev-20261204-2311-2a406c3 (2026-12-04)

> 🚀 **Latest Edge Update Trigger:** **⬆️ Update dependency sqlalchemy ([#1451](https://github.com/FaserF/hassio-addons/issues/1451))** ([`2a406c39`](https://github.com/FaserF/hassio-addons/commit/2a406c39))

### ✨ New Features

- Add mcp[server]>=2.1.1 dependency to EntraMirror add-on ([00a16bdf](https://github.com/FaserF/hassio-addons/commit/00a16bdf))
- **migration:** Add automated cross-channel data migration helpers for in-dev add-ons ([3fd0f62a](https://github.com/FaserF/hassio-addons/commit/3fd0f62a))
- Move in-development add-ons to .dev/ directory to hide from stable repository in Home Assistant ([2e804917](https://github.com/FaserF/hassio-addons/commit/2e804917))

### 🐛 Bug Fixes

- **entramirror:** Restore FIRST_ADMIN_PASSWORD env export accidentally redacted ([564c2632](https://github.com/FaserF/hassio-addons/commit/564c2632))
- **entramirror:** Make host port optional and restore admin password env export (Fixes [#1406](https://github.com/FaserF/hassio-addons/issues/1406)) ([af4283e7](https://github.com/FaserF/hassio-addons/commit/af4283e7))
- Revert sqlalchemy to 2.0.54 (sqlmodel requires <2.1.0) ([901d74db](https://github.com/FaserF/hassio-addons/commit/901d74db))
- Downgrade sqlalchemy to 2.0.x to resolve pip conflict with sqlmodel ([a2703144](https://github.com/FaserF/hassio-addons/commit/a2703144))
- Ensure docker build cleanup does not fail on non-existent directories ([1b1e626e](https://github.com/FaserF/hassio-addons/commit/1b1e626e))
- Fix docker build ([42911899](https://github.com/FaserF/hassio-addons/commit/42911899))

### 🔒 Security

- Fix dependabot alerts [#68](https://github.com/FaserF/hassio-addons/issues/68), [#69](https://github.com/FaserF/hassio-addons/issues/69), [#70](https://github.com/FaserF/hassio-addons/issues/70) ([02443ebc](https://github.com/FaserF/hassio-addons/commit/02443ebc))

### 🎨 UI / Translations

- Format repository files with prettier ([91331581](https://github.com/FaserF/hassio-addons/commit/91331581))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update dependency sqlalchemy ([#1451](https://github.com/FaserF/hassio-addons/issues/1451)) ([2a406c39](https://github.com/FaserF/hassio-addons/commit/2a406c39))
- ⬆️ Update dependency pydantic-settings to v2.16.4 ([#1447](https://github.com/FaserF/hassio-addons/issues/1447)) ([96db700f](https://github.com/FaserF/hassio-addons/commit/96db700f))
- ⬆️ Update dependency bcrypt to v5.1.0 ([#1430](https://github.com/FaserF/hassio-addons/issues/1430)) ([b498916b](https://github.com/FaserF/hassio-addons/commit/b498916b))
- ⬆️ Update dependency cryptography to v51 ([7f4423a0](https://github.com/FaserF/hassio-addons/commit/7f4423a0))
- ⬆️ Update dependency httpx to v0.29.0 ([#1413](https://github.com/FaserF/hassio-addons/issues/1413)) ([154b9a81](https://github.com/FaserF/hassio-addons/commit/154b9a81))
- ⬆️ Update dependency uvicorn to v0.55.0 ([#1420](https://github.com/FaserF/hassio-addons/issues/1420)) ([e6a8dc2f](https://github.com/FaserF/hassio-addons/commit/e6a8dc2f))
- ⬆️ Update dependency PyYAML to v6.0.4 ([d853e6f4](https://github.com/FaserF/hassio-addons/commit/d853e6f4))
- ⬆️ Update dependency pymdown-extensions to v13.1.2 ([cbc14a17](https://github.com/FaserF/hassio-addons/commit/cbc14a17))
- ⬆️ Update dependency pymdown-extensions to v13.1.1 ([746d3e97](https://github.com/FaserF/hassio-addons/commit/746d3e97))
- ⬆️ Update dependency mkdocs-material to v9.8.2 ([#1375](https://github.com/FaserF/hassio-addons/issues/1375)) ([40c6753f](https://github.com/FaserF/hassio-addons/commit/40c6753f))
- ⬆️ Update dependency fastapi to v0.165.0 ([4d371c6d](https://github.com/FaserF/hassio-addons/commit/4d371c6d))
- ⬆️ Update dependency pydantic to v2.14.4 ([#1372](https://github.com/FaserF/hassio-addons/issues/1372)) ([29a1c2be](https://github.com/FaserF/hassio-addons/commit/29a1c2be))
- ⬆️ Update dependency fastapi to v0.164.0 ([#1362](https://github.com/FaserF/hassio-addons/issues/1362)) ([fb0db6ac](https://github.com/FaserF/hassio-addons/commit/fb0db6ac))
- ⬆️ Update dependency fastapi to v0.163.2 ([#1355](https://github.com/FaserF/hassio-addons/issues/1355)) ([5f695a2f](https://github.com/FaserF/hassio-addons/commit/5f695a2f))
- ⬆️ Update dependency sqlalchemy ([#1345](https://github.com/FaserF/hassio-addons/issues/1345)) ([7a50c143](https://github.com/FaserF/hassio-addons/commit/7a50c143))
- ⬆️ Update dependency python-multipart to v0.0.34 ([abe30e62](https://github.com/FaserF/hassio-addons/commit/abe30e62))
- ⬆️ Update dependency pydantic-settings to v2.16.3 ([#1323](https://github.com/FaserF/hassio-addons/issues/1323)) ([c5ac32ab](https://github.com/FaserF/hassio-addons/commit/c5ac32ab))
- ⬆️ Update dependency fastapi to v0.163.1 ([2d19d3bc](https://github.com/FaserF/hassio-addons/commit/2d19d3bc))
- ⬆️ Update dependency sqlmodel to v0.0.50 ([#1324](https://github.com/FaserF/hassio-addons/issues/1324)) ([c7729d47](https://github.com/FaserF/hassio-addons/commit/c7729d47))
- ⬆️ Update dependency pymdown-extensions to v13.1 ([#1321](https://github.com/FaserF/hassio-addons/issues/1321)) ([dfa31cc7](https://github.com/FaserF/hassio-addons/commit/dfa31cc7))
- ⬆️ Update dependency sqlmodel to v0.0.49 ([88dc5d06](https://github.com/FaserF/hassio-addons/commit/88dc5d06))
- ⬆️ Update dependency fastapi to v0.162.5 ([2eff482a](https://github.com/FaserF/hassio-addons/commit/2eff482a))
- ⬆️ Update dependency pymdown-extensions to v13 ([#1299](https://github.com/FaserF/hassio-addons/issues/1299)) ([f5562ee7](https://github.com/FaserF/hassio-addons/commit/f5562ee7))
- ⬆️ Update dependency fastapi to v0.162.2 ([#1294](https://github.com/FaserF/hassio-addons/issues/1294)) ([1591d2c0](https://github.com/FaserF/hassio-addons/commit/1591d2c0))
- ⬆️ Update ghcr.io/home-assistant/base-python Docker tag to v3.15 ([#1292](https://github.com/FaserF/hassio-addons/issues/1292)) ([cf363e81](https://github.com/FaserF/hassio-addons/commit/cf363e81))
- ⬆️ Update dependency mkdocs-material to v9.8.1 ([#1295](https://github.com/FaserF/hassio-addons/issues/1295)) ([f1a02e3c](https://github.com/FaserF/hassio-addons/commit/f1a02e3c))
- ⬆️ Update dependency pydantic to v2.14.3 ([#1286](https://github.com/FaserF/hassio-addons/issues/1286)) ([f7d55112](https://github.com/FaserF/hassio-addons/commit/f7d55112))
- ⬆️ Update dependency sqlalchemy ([#1277](https://github.com/FaserF/hassio-addons/issues/1277)) ([86c33e9b](https://github.com/FaserF/hassio-addons/commit/86c33e9b))
- ⬆️ Update dependency sqlalchemy ([#1275](https://github.com/FaserF/hassio-addons/issues/1275)) ([936230b3](https://github.com/FaserF/hassio-addons/commit/936230b3))
- ⬆️ Update dependency python-multipart to v0.0.33 ([#1262](https://github.com/FaserF/hassio-addons/issues/1262)) ([3cdd1032](https://github.com/FaserF/hassio-addons/commit/3cdd1032))

## 0.1.2 (2026-11-25)

### 🐛 Bug Fixes

- Make host port `8094/tcp` optional (`null` by default) to avoid address-already-in-use errors while keeping Ingress enabled on port `8094` (Fixes #1406)

## 0.1.1 (2026-08-22)

### ✨ Features

- add Google Antigravity Usage monitor addon ([`81495c89`](https://github.com/FaserF/hassio-addons/commit/81495c890a4d15605f44d0ac5c30ff2b85db4dd0))

### 🐛 Bug Fixes

- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))
- fixed port mapping ([`6af3d9b1`](https://github.com/FaserF/hassio-addons/commit/6af3d9b1c6e8cda77bb7d647482d22353ff2e95f))
- replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([`e74d22d6`](https://github.com/FaserF/hassio-addons/commit/e74d22d66be715d3ea2efad6e4919b70bf4a81ce))

### 📦 Dependencies

- ⬆️ Update dependency pymdown-extensions to v11.0.2 ([`cb5dc16c`](https://github.com/FaserF/hassio-addons/commit/cb5dc16ceb02ebfc37414fc78fc7852294306894))
- ⬆️ Update dependency uvicorn to v0.52.4 ([`650cd95f`](https://github.com/FaserF/hassio-addons/commit/650cd95f28daf01ea5cf29c61add4f1fab763764))
- update icons and convert logos to official landscape banners ([`e6d061bd`](https://github.com/FaserF/hassio-addons/commit/e6d061bd8292ae6ca473fa21a2e55d5e5f4e70ea))
- remove passlib dependency ([`a0eae588`](https://github.com/FaserF/hassio-addons/commit/a0eae588d670a77140609d93cb25c200be34dd8e))
- ⬆️ Update dependency pydantic-settings to v2.15.0 ([`3c8965f0`](https://github.com/FaserF/hassio-addons/commit/3c8965f04ed8bcf00a2cf5c88fee3641ddcf60a1))
- ⬆️ Update dependency sqlmodel to v0.0.39 ([`d79774c2`](https://github.com/FaserF/hassio-addons/commit/d79774c254bccef56d1d74275bb41cda57040672))
- ⬆️ Update dependency sqlalchemy to v2.0.52 ([`8dbd67fe`](https://github.com/FaserF/hassio-addons/commit/8dbd67feb1aad742b14c46b208ce3f88bf3420b8))
- small dependency fix ([`67c45f4b`](https://github.com/FaserF/hassio-addons/commit/67c45f4bee3119ca50b1f7e85bf4b5e5338fabc3))

### 🚀 Other

- Standardize log_level configuration and handling across all add-ons ([`7ddda206`](https://github.com/FaserF/hassio-addons/commit/7ddda206529ef9453a58d36af03969ed975a8e66))
- remove host_network access ([`113d8c57`](https://github.com/FaserF/hassio-addons/commit/113d8c570dd59d936b368edcf69288678effaa75))
- small fix ([`f1365448`](https://github.com/FaserF/hassio-addons/commit/f13654481c0f0ceb4cd8aab6993cf6eb0f4f13bb))

## 0.1.0 (2026-08-19)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`cff61763`](https://github.com/FaserF/hassio-addons/commit/cff61763699487bc020cab1735cafd22ebd6f0cf))
