# Changelog

## 0.3.2-dev-20270101-1938-85f9c6a (2027-01-02)

> 🚀 **Latest Edge Update Trigger:** **antigravity-headless: Stop QuotaNap cross-account switch loop ([#1684](https://github.com/FaserF/hassio-addons/issues/1684))** ([`85f9c6aa3`](https://github.com/FaserF/hassio-addons/commit/85f9c6aa3))

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))

### 🐛 Bug Fixes

- **security:** Add request timeouts, drop shell=True, fix dead doc links ([#1667](https://github.com/FaserF/hassio-addons/issues/1667)) ([a3c0ee0fb](https://github.com/FaserF/hassio-addons/commit/a3c0ee0fb))
- **fleet:** Fix supervisor URLs, add hassio_api/boot_loop_lock, scrub private URLs, tighten privileges ([0b333704b](https://github.com/FaserF/hassio-addons/commit/0b333704b))

### 📚 Documentation

- **docs:** Unify FaserF ecosystem store links and add-on metadata ([032d52654](https://github.com/FaserF/hassio-addons/commit/032d52654))

### 🔧 Maintenance

- **deps:** Update all non-major dependencies ([#1655](https://github.com/FaserF/hassio-addons/issues/1655)) ([ba1c8b631](https://github.com/FaserF/hassio-addons/commit/ba1c8b631))
- **version:** Downgrade manual bump before automated release ([a115cb5c7](https://github.com/FaserF/hassio-addons/commit/a115cb5c7))

## 0.3.1 (2026-12-23)

### ✨ New Features

- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### 🐛 Bug Fixes

- **addons:** Add missing EntraMirror OIDC translations and serialize agy usage probes ([8464275ad](https://github.com/FaserF/hassio-addons/commit/8464275ad))
- **addons:** Fix EntraMirror SC2164 and AegisBot missing translations ([4dfa7279e](https://github.com/FaserF/hassio-addons/commit/4dfa7279e))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **version:** Downgrade 5 unbuilt addon versions before release rebuild ([734e9717e](https://github.com/FaserF/hassio-addons/commit/734e9717e))
- **deps:** Update dependency mcp to v2.4.0 ([#1587](https://github.com/FaserF/hassio-addons/issues/1587)) ([09fd6a3ab](https://github.com/FaserF/hassio-addons/commit/09fd6a3ab))
- **deps:** Update dependency cryptography to v51 ([#1595](https://github.com/FaserF/hassio-addons/issues/1595)) ([8c81d119a](https://github.com/FaserF/hassio-addons/commit/8c81d119a))
- ⬆️ Update dependency python-multipart to v0.0.37 ([#1559](https://github.com/FaserF/hassio-addons/issues/1559)) ([743903e10](https://github.com/FaserF/hassio-addons/commit/743903e10))
- **deps:** Update dependency sqlalchemy to v2.1.10 ([#1590](https://github.com/FaserF/hassio-addons/issues/1590)) ([b0535ec48](https://github.com/FaserF/hassio-addons/commit/b0535ec48))
- **deps:** Update dependency apscheduler to v3.11.4 ([#1605](https://github.com/FaserF/hassio-addons/issues/1605)) ([5fc3536e4](https://github.com/FaserF/hassio-addons/commit/5fc3536e4))
- ⬆️ Update dependency pymdown-extensions to v14.0.1 ([#1578](https://github.com/FaserF/hassio-addons/issues/1578)) ([22f12062c](https://github.com/FaserF/hassio-addons/commit/22f12062c))
- ⬆️ Update dependency fastapi to v0.168.3 ([#1566](https://github.com/FaserF/hassio-addons/issues/1566)) ([5e5d92967](https://github.com/FaserF/hassio-addons/commit/5e5d92967))
- ⬆️ Update dependency mkdocs-material to v9.8.3 ([#1575](https://github.com/FaserF/hassio-addons/issues/1575)) ([3eae67147](https://github.com/FaserF/hassio-addons/commit/3eae67147))

## 0.3.0 (2026-12-17)

### 🔧 Maintenance

- ⬆️ Update dependency sqlmodel to v0.0.51 ([#1552](https://github.com/FaserF/hassio-addons/issues/1552)) ([751cdde13](https://github.com/FaserF/hassio-addons/commit/751cdde13))
- ⬆️ Update dependency uvicorn to v0.58.0 ([#1544](https://github.com/FaserF/hassio-addons/issues/1544)) ([1f85a27ea](https://github.com/FaserF/hassio-addons/commit/1f85a27ea))

## 0.2.4 (2026-12-16)

### ✨ New Features

- **auth,oidc:** Add optional OIDC SSO, MCP metadata proxy, oauth2-proxy toggles, and remove wealth_ui ([cbf640457](https://github.com/FaserF/hassio-addons/commit/cbf640457))

### 🔧 Maintenance

- ⬆️ Update dependency PyYAML to v6.0.5 ([#1516](https://github.com/FaserF/hassio-addons/issues/1516)) ([1d79d4c10](https://github.com/FaserF/hassio-addons/commit/1d79d4c10))
- ⬆️ Update dependency fastapi to v0.168.1 ([#1514](https://github.com/FaserF/hassio-addons/issues/1514)) ([628fc0b44](https://github.com/FaserF/hassio-addons/commit/628fc0b44))
- ⬆️ Update dependency pymdown-extensions to v14 ([#1500](https://github.com/FaserF/hassio-addons/issues/1500)) ([bc17534f4](https://github.com/FaserF/hassio-addons/commit/bc17534f4))
- ⬆️ Update dependency uvicorn to v0.57.0 ([#1511](https://github.com/FaserF/hassio-addons/issues/1511)) ([441345562](https://github.com/FaserF/hassio-addons/commit/441345562))

### 📌 Release Note

- Rebuild add-on with upstream FaserF/EntraMirror v1.0.2

## 0.2.3 (2026-12-12)

### 🔧 Maintenance

- ⬆️ Update dependency msal to v1.40.0 ([#1474](https://github.com/FaserF/hassio-addons/issues/1474)) ([e17be50a](https://github.com/FaserF/hassio-addons/commit/e17be50a))

## 0.2.2 (2026-12-12)

### 🔧 Maintenance

- ⬆️ Update dependency fastapi to v0.168.0 ([#1483](https://github.com/FaserF/hassio-addons/issues/1483)) ([4e0b1551](https://github.com/FaserF/hassio-addons/commit/4e0b1551))

### 🔄 CI / CD

- **ci:** Repair failing workflow run [#48799461664](https://github.com/FaserF/hassio-addons/actions/runs/48799461664) ([#1488](https://github.com/FaserF/hassio-addons/issues/1488)) ([b8227fbf](https://github.com/FaserF/hassio-addons/commit/b8227fbf))

## 0.2.1 (2026-12-09)

### 🐛 Bug Fixes

- **build:** Pin EntraMirror cryptography<51 for msal, use npm ci in solumati, and upgrade libcrypto3/libssl3 in pterodactyl-panel ([dded081a](https://github.com/FaserF/hassio-addons/commit/dded081a))
- **entramirror:** Replace bash array with positional params in Dockerfile for hadolint SC3054 ([b1fd0114](https://github.com/FaserF/hassio-addons/commit/b1fd0114))
- **ci,docs:** Resolve ShellCheck SC2336, markdownlint, broken links, hermes-bot permissions, and Python 3.15/3.14 fallback ([86effcfd](https://github.com/FaserF/hassio-addons/commit/86effcfd))

### 🔧 Maintenance

- ⬆️ Update dependency fastapi to v0.166.0 ([#1445](https://github.com/FaserF/hassio-addons/issues/1445)) ([835d910b](https://github.com/FaserF/hassio-addons/commit/835d910b))
- ⬆️ Update Node.js to v26 ([#1458](https://github.com/FaserF/hassio-addons/issues/1458)) ([bdb66201](https://github.com/FaserF/hassio-addons/commit/bdb66201))
- ⬆️ Update dependency uvicorn to v0.56.0 ([#1467](https://github.com/FaserF/hassio-addons/issues/1467)) ([a10bab0b](https://github.com/FaserF/hassio-addons/commit/a10bab0b))
- ⬆️ Update dependency cryptography to v51.0.1 - abandoned ([#1450](https://github.com/FaserF/hassio-addons/issues/1450)) ([3cf45473](https://github.com/FaserF/hassio-addons/commit/3cf45473))

## 0.2.0 (2026-12-07)

### 📌 Release Note

- Graduate EntraMirror to main repository with pre-baked v1.0.1 product image

## 0.1.2 (2026-12-07)

### ✨ New Features

- **addons:** Pre-bake private-repo products via BuildKit secrets and graduate AegisBot & EntraMirror ([fb590780](https://github.com/FaserF/hassio-addons/commit/fb590780))

### 🐛 Bug Fixes

- **entramirror:** Restore FIRST_ADMIN_PASSWORD env export accidentally redacted ([564c2632](https://github.com/FaserF/hassio-addons/commit/564c2632))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update dependency sqlalchemy ([#1451](https://github.com/FaserF/hassio-addons/issues/1451)) ([2a406c39](https://github.com/FaserF/hassio-addons/commit/2a406c39))
- ⬆️ Update dependency pydantic-settings to v2.16.4 ([#1447](https://github.com/FaserF/hassio-addons/issues/1447)) ([96db700f](https://github.com/FaserF/hassio-addons/commit/96db700f))
- ⬆️ Update dependency bcrypt to v5.1.0 ([#1430](https://github.com/FaserF/hassio-addons/issues/1430)) ([b498916b](https://github.com/FaserF/hassio-addons/commit/b498916b))
- ⬆️ Update dependency cryptography to v51 ([7f4423a0](https://github.com/FaserF/hassio-addons/commit/7f4423a0))
- ⬆️ Update dependency httpx to v0.29.0 ([#1413](https://github.com/FaserF/hassio-addons/pull/1413)) ([154b9a81](https://github.com/FaserF/hassio-addons/commit/154b9a81))
- ⬆️ Update dependency uvicorn to v0.55.0 ([#1420](https://github.com/FaserF/hassio-addons/issues/1420)) ([e6a8dc2f](https://github.com/FaserF/hassio-addons/commit/e6a8dc2f))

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
