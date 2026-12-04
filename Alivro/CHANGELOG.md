# Changelog

## 0.1.1-dev-20261204-2311-2a406c3 (2026-12-04)

> 🚀 **Latest Edge Update Trigger:** **⬆️ Update dependency sqlalchemy ([#1451](https://github.com/FaserF/hassio-addons/issues/1451))** ([`2a406c39`](https://github.com/FaserF/hassio-addons/commit/2a406c39))

### 🐛 Bug Fixes

- Revert sqlalchemy to 2.0.54 (sqlmodel requires <2.1.0) ([901d74db](https://github.com/FaserF/hassio-addons/commit/901d74db))
- Downgrade sqlalchemy to 2.0.x to resolve pip conflict with sqlmodel ([a2703144](https://github.com/FaserF/hassio-addons/commit/a2703144))
- Ensure docker build cleanup does not fail on non-existent directories ([1b1e626e](https://github.com/FaserF/hassio-addons/commit/1b1e626e))
- Fix docker build ([42911899](https://github.com/FaserF/hassio-addons/commit/42911899))

### 🎨 UI / Translations

- Format repository files with prettier ([91331581](https://github.com/FaserF/hassio-addons/commit/91331581))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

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
- ⬆️ Update dependency fastapi to v0.163.1 ([2d19d3bc](https://github.com/FaserF/hassio-addons/commit/2d19d3bc))
- ⬆️ Update dependency email-validator to v2.4.0 ([#1331](https://github.com/FaserF/hassio-addons/issues/1331)) ([8bcb56c2](https://github.com/FaserF/hassio-addons/commit/8bcb56c2))
- ⬆️ Update dependency authlib to v1.9.6 ([#1330](https://github.com/FaserF/hassio-addons/issues/1330)) ([b917842f](https://github.com/FaserF/hassio-addons/commit/b917842f))
- ⬆️ Update dependency sqlmodel to v0.0.50 ([#1324](https://github.com/FaserF/hassio-addons/issues/1324)) ([c7729d47](https://github.com/FaserF/hassio-addons/commit/c7729d47))
- ⬆️ Update dependency google-genai to v3.3.0 ([f713711f](https://github.com/FaserF/hassio-addons/commit/f713711f))
- ⬆️ Update dependency sqlmodel to v0.0.49 ([88dc5d06](https://github.com/FaserF/hassio-addons/commit/88dc5d06))
- ⬆️ Update dependency psycopg to v3.3.9 ([#1314](https://github.com/FaserF/hassio-addons/issues/1314)) ([e0da24c3](https://github.com/FaserF/hassio-addons/commit/e0da24c3))
- ⬆️ Update dependency fastapi to v0.162.5 ([2eff482a](https://github.com/FaserF/hassio-addons/commit/2eff482a))

## 0.1.0 (2026-08-24)

### ✨ Features

- initial release of Alivro add-on
