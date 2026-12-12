# Changelog

## 0.1.1-dev-20261212-0831-4e0b155 (2026-12-12)

> 🚀 **Latest Edge Update Trigger:** **⬆️ Update dependency fastapi to v0.168.0 ([#1483](https://github.com/FaserF/hassio-addons/issues/1483))** ([`4e0b1551`](https://github.com/FaserF/hassio-addons/commit/4e0b1551))

### ✨ New Features

- **addons:** Pre-bake private-repo products via BuildKit secrets and graduate AegisBot & EntraMirror ([fb590780](https://github.com/FaserF/hassio-addons/commit/fb590780))

### 🐛 Bug Fixes

- **ci,docs:** Resolve ShellCheck SC2336, markdownlint, broken links, hermes-bot permissions, and Python 3.15/3.14 fallback ([86effcfd](https://github.com/FaserF/hassio-addons/commit/86effcfd))
- Revert sqlalchemy to 2.0.54 (sqlmodel requires <2.1.0) ([901d74db](https://github.com/FaserF/hassio-addons/commit/901d74db))
- Downgrade sqlalchemy to 2.0.x to resolve pip conflict with sqlmodel ([a2703144](https://github.com/FaserF/hassio-addons/commit/a2703144))
- Ensure docker build cleanup does not fail on non-existent directories ([1b1e626e](https://github.com/FaserF/hassio-addons/commit/1b1e626e))
- Fix docker build ([42911899](https://github.com/FaserF/hassio-addons/commit/42911899))

### 🎨 UI / Translations

- Format repository files with prettier ([91331581](https://github.com/FaserF/hassio-addons/commit/91331581))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update dependency fastapi to v0.168.0 ([#1483](https://github.com/FaserF/hassio-addons/issues/1483)) ([4e0b1551](https://github.com/FaserF/hassio-addons/commit/4e0b1551))
- ⬆️ Update dependency google-genai to v3.9.0 ([#1477](https://github.com/FaserF/hassio-addons/issues/1477)) ([33f95d7c](https://github.com/FaserF/hassio-addons/commit/33f95d7c))
- ⬆️ Update dependency google-genai to v3.8.0 ([#1464](https://github.com/FaserF/hassio-addons/issues/1464)) ([6773a915](https://github.com/FaserF/hassio-addons/commit/6773a915))
- ⬆️ Update dependency fastapi to v0.166.0 ([#1445](https://github.com/FaserF/hassio-addons/issues/1445)) ([835d910b](https://github.com/FaserF/hassio-addons/commit/835d910b))
- ⬆️ Update Node.js to v26 ([#1458](https://github.com/FaserF/hassio-addons/issues/1458)) ([bdb66201](https://github.com/FaserF/hassio-addons/commit/bdb66201))
- ⬆️ Update dependency uvicorn to v0.56.0 ([#1467](https://github.com/FaserF/hassio-addons/issues/1467)) ([a10bab0b](https://github.com/FaserF/hassio-addons/commit/a10bab0b))
- ⬆️ Update dependency cryptography to v51.0.1 - abandoned ([#1450](https://github.com/FaserF/hassio-addons/issues/1450)) ([3cf45473](https://github.com/FaserF/hassio-addons/commit/3cf45473))
- ⬆️ Update dependency psycopg to v3.3.10 ([#1466](https://github.com/FaserF/hassio-addons/issues/1466)) ([5a7690ea](https://github.com/FaserF/hassio-addons/commit/5a7690ea))
- ⬆️ Update dependency sqlalchemy ([#1451](https://github.com/FaserF/hassio-addons/issues/1451)) ([2a406c39](https://github.com/FaserF/hassio-addons/commit/2a406c39))
- ⬆️ Update dependency pydantic-settings to v2.16.4 ([#1447](https://github.com/FaserF/hassio-addons/issues/1447)) ([96db700f](https://github.com/FaserF/hassio-addons/commit/96db700f))
- ⬆️ Update dependency bcrypt to v5.1.0 ([#1430](https://github.com/FaserF/hassio-addons/issues/1430)) ([b498916b](https://github.com/FaserF/hassio-addons/commit/b498916b))
- ⬆️ Update dependency google-genai to v3.7.0 ([#1441](https://github.com/FaserF/hassio-addons/issues/1441)) ([d255554b](https://github.com/FaserF/hassio-addons/commit/d255554b))
- ⬆️ Update dependency cryptography to v51 ([7f4423a0](https://github.com/FaserF/hassio-addons/commit/7f4423a0))
- ⬆️ Update dependency authlib to v1.9.11 ([81c28433](https://github.com/FaserF/hassio-addons/commit/81c28433))
- ⬆️ Update dependency httpx to v0.29.0 ([#1413](https://github.com/FaserF/hassio-addons/issues/1413)) ([154b9a81](https://github.com/FaserF/hassio-addons/commit/154b9a81))
- ⬆️ Update dependency uvicorn to v0.55.0 ([#1420](https://github.com/FaserF/hassio-addons/issues/1420)) ([e6a8dc2f](https://github.com/FaserF/hassio-addons/commit/e6a8dc2f))
- ⬆️ Update dependency authlib to v1.9.10 ([#1378](https://github.com/FaserF/hassio-addons/issues/1378)) ([505c1418](https://github.com/FaserF/hassio-addons/commit/505c1418))
- ⬆️ Update dependency mkdocs-material to v9.8.2 ([#1375](https://github.com/FaserF/hassio-addons/issues/1375)) ([40c6753f](https://github.com/FaserF/hassio-addons/commit/40c6753f))
- ⬆️ Update dependency fastapi to v0.165.0 ([4d371c6d](https://github.com/FaserF/hassio-addons/commit/4d371c6d))
- ⬆️ Update dependency google-genai to v3.6.1 ([#1374](https://github.com/FaserF/hassio-addons/issues/1374)) ([f84a9438](https://github.com/FaserF/hassio-addons/commit/f84a9438))
- ⬆️ Update dependency pydantic to v2.14.4 ([#1372](https://github.com/FaserF/hassio-addons/issues/1372)) ([29a1c2be](https://github.com/FaserF/hassio-addons/commit/29a1c2be))
- ⬆️ Update dependency fastapi to v0.164.0 ([#1362](https://github.com/FaserF/hassio-addons/issues/1362)) ([fb0db6ac](https://github.com/FaserF/hassio-addons/commit/fb0db6ac))
- ⬆️ Update dependency google-genai to v3.5.0 ([b00355ef](https://github.com/FaserF/hassio-addons/commit/b00355ef))
- ⬆️ Update dependency fastapi to v0.163.2 ([#1355](https://github.com/FaserF/hassio-addons/issues/1355)) ([5f695a2f](https://github.com/FaserF/hassio-addons/commit/5f695a2f))
- ⬆️ Update dependency authlib to v1.9.9 ([fc4910f9](https://github.com/FaserF/hassio-addons/commit/fc4910f9))
- ⬆️ Update dependency google-genai to v3.4.0 ([#1348](https://github.com/FaserF/hassio-addons/issues/1348)) ([04e665bc](https://github.com/FaserF/hassio-addons/commit/04e665bc))
- ⬆️ Update dependency sqlalchemy ([#1345](https://github.com/FaserF/hassio-addons/issues/1345)) ([7a50c143](https://github.com/FaserF/hassio-addons/commit/7a50c143))
- ⬆️ Update dependency python-multipart to v0.0.34 ([abe30e62](https://github.com/FaserF/hassio-addons/commit/abe30e62))
- ⬆️ Update dependency authlib to v1.9.8 ([2f9cf44f](https://github.com/FaserF/hassio-addons/commit/2f9cf44f))
- ⬆️ Update dependency pydantic-settings to v2.16.3 ([#1323](https://github.com/FaserF/hassio-addons/issues/1323)) ([c5ac32ab](https://github.com/FaserF/hassio-addons/commit/c5ac32ab))

## 0.1.0 (2026-08-24)

### ✨ Features

- initial release of Alivro add-on
