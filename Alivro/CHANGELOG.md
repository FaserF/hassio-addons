# Changelog

## 0.1.1-dev-20261216-2315-751cdde (2026-12-19)

> 🚀 **Latest Edge Update Trigger:** **⬆️ Update dependency sqlmodel to v0.0.51 ([#1552](https://github.com/FaserF/hassio-addons/issues/1552))** ([`751cdde13`](https://github.com/FaserF/hassio-addons/commit/751cdde13))

### ✨ New Features

- **addons:** Pre-bake private-repo products via BuildKit secrets and graduate AegisBot & EntraMirror ([fb590780a](https://github.com/FaserF/hassio-addons/commit/fb590780a))

### 🐛 Bug Fixes

- **ci,docs:** Resolve ShellCheck SC2336, markdownlint, broken links, hermes-bot permissions, and Python 3.15/3.14 fallback ([86effcfd2](https://github.com/FaserF/hassio-addons/commit/86effcfd2))
- Revert sqlalchemy to 2.0.54 (sqlmodel requires <2.1.0) ([901d74db6](https://github.com/FaserF/hassio-addons/commit/901d74db6))
- Downgrade sqlalchemy to 2.0.x to resolve pip conflict with sqlmodel ([a27031448](https://github.com/FaserF/hassio-addons/commit/a27031448))
- Ensure docker build cleanup does not fail on non-existent directories ([1b1e626ea](https://github.com/FaserF/hassio-addons/commit/1b1e626ea))
- Fix docker build ([42911899f](https://github.com/FaserF/hassio-addons/commit/42911899f))

### 🎨 UI / Translations

- Format repository files with prettier ([913315812](https://github.com/FaserF/hassio-addons/commit/913315812))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b4](https://github.com/FaserF/hassio-addons/commit/2b4a263b4))

### 🔧 Maintenance

- ⬆️ Update dependency sqlmodel to v0.0.51 ([#1552](https://github.com/FaserF/hassio-addons/issues/1552)) ([751cdde13](https://github.com/FaserF/hassio-addons/commit/751cdde13))
- ⬆️ Update dependency google-genai to v3.11.0 ([#1551](https://github.com/FaserF/hassio-addons/issues/1551)) ([454274b94](https://github.com/FaserF/hassio-addons/commit/454274b94))
- ⬆️ Update dependency authlib to v1.9.12 ([#1545](https://github.com/FaserF/hassio-addons/issues/1545)) ([a4f7e8448](https://github.com/FaserF/hassio-addons/commit/a4f7e8448))
- ⬆️ Update dependency uvicorn to v0.58.0 ([#1544](https://github.com/FaserF/hassio-addons/issues/1544)) ([1f85a27ea](https://github.com/FaserF/hassio-addons/commit/1f85a27ea))
- ⬆️ Update dependency google-genai to v3.10.0 ([#1540](https://github.com/FaserF/hassio-addons/issues/1540)) ([955ae4e49](https://github.com/FaserF/hassio-addons/commit/955ae4e49))
- ⬆️ Update dependency fastapi to v0.168.1 ([#1514](https://github.com/FaserF/hassio-addons/issues/1514)) ([628fc0b44](https://github.com/FaserF/hassio-addons/commit/628fc0b44))
- ⬆️ Update dependency uvicorn to v0.57.0 ([#1511](https://github.com/FaserF/hassio-addons/issues/1511)) ([441345562](https://github.com/FaserF/hassio-addons/commit/441345562))
- ⬆️ Update dependency fastapi to v0.168.0 ([#1483](https://github.com/FaserF/hassio-addons/issues/1483)) ([4e0b1551d](https://github.com/FaserF/hassio-addons/commit/4e0b1551d))
- ⬆️ Update dependency google-genai to v3.9.0 ([#1477](https://github.com/FaserF/hassio-addons/issues/1477)) ([33f95d7cb](https://github.com/FaserF/hassio-addons/commit/33f95d7cb))
- ⬆️ Update dependency google-genai to v3.8.0 ([#1464](https://github.com/FaserF/hassio-addons/issues/1464)) ([6773a9159](https://github.com/FaserF/hassio-addons/commit/6773a9159))
- ⬆️ Update dependency fastapi to v0.166.0 ([#1445](https://github.com/FaserF/hassio-addons/issues/1445)) ([835d910ba](https://github.com/FaserF/hassio-addons/commit/835d910ba))
- ⬆️ Update Node.js to v26 ([#1458](https://github.com/FaserF/hassio-addons/issues/1458)) ([bdb662019](https://github.com/FaserF/hassio-addons/commit/bdb662019))
- ⬆️ Update dependency uvicorn to v0.56.0 ([#1467](https://github.com/FaserF/hassio-addons/issues/1467)) ([a10bab0bc](https://github.com/FaserF/hassio-addons/commit/a10bab0bc))
- ⬆️ Update dependency cryptography to v51.0.1 - abandoned ([#1450](https://github.com/FaserF/hassio-addons/issues/1450)) ([3cf454730](https://github.com/FaserF/hassio-addons/commit/3cf454730))
- ⬆️ Update dependency psycopg to v3.3.10 ([#1466](https://github.com/FaserF/hassio-addons/issues/1466)) ([5a7690eab](https://github.com/FaserF/hassio-addons/commit/5a7690eab))
- ⬆️ Update dependency sqlalchemy ([#1451](https://github.com/FaserF/hassio-addons/issues/1451)) ([2a406c39a](https://github.com/FaserF/hassio-addons/commit/2a406c39a))
- ⬆️ Update dependency pydantic-settings to v2.16.4 ([#1447](https://github.com/FaserF/hassio-addons/issues/1447)) ([96db700f0](https://github.com/FaserF/hassio-addons/commit/96db700f0))
- ⬆️ Update dependency bcrypt to v5.1.0 ([#1430](https://github.com/FaserF/hassio-addons/issues/1430)) ([b498916ba](https://github.com/FaserF/hassio-addons/commit/b498916ba))
- ⬆️ Update dependency google-genai to v3.7.0 ([#1441](https://github.com/FaserF/hassio-addons/issues/1441)) ([d255554b0](https://github.com/FaserF/hassio-addons/commit/d255554b0))
- ⬆️ Update dependency cryptography to v51 ([7f4423a05](https://github.com/FaserF/hassio-addons/commit/7f4423a05))
- ⬆️ Update dependency authlib to v1.9.11 ([81c28433a](https://github.com/FaserF/hassio-addons/commit/81c28433a))
- ⬆️ Update dependency httpx to v0.29.0 ([#1413](https://github.com/FaserF/hassio-addons/issues/1413)) ([154b9a815](https://github.com/FaserF/hassio-addons/commit/154b9a815))
- ⬆️ Update dependency uvicorn to v0.55.0 ([#1420](https://github.com/FaserF/hassio-addons/issues/1420)) ([e6a8dc2f8](https://github.com/FaserF/hassio-addons/commit/e6a8dc2f8))
- ⬆️ Update dependency authlib to v1.9.10 ([#1378](https://github.com/FaserF/hassio-addons/issues/1378)) ([505c14182](https://github.com/FaserF/hassio-addons/commit/505c14182))
- ⬆️ Update dependency mkdocs-material to v9.8.2 ([#1375](https://github.com/FaserF/hassio-addons/issues/1375)) ([40c6753f2](https://github.com/FaserF/hassio-addons/commit/40c6753f2))
- ⬆️ Update dependency fastapi to v0.165.0 ([4d371c6dc](https://github.com/FaserF/hassio-addons/commit/4d371c6dc))
- ⬆️ Update dependency google-genai to v3.6.1 ([#1374](https://github.com/FaserF/hassio-addons/issues/1374)) ([f84a94387](https://github.com/FaserF/hassio-addons/commit/f84a94387))
- ⬆️ Update dependency pydantic to v2.14.4 ([#1372](https://github.com/FaserF/hassio-addons/issues/1372)) ([29a1c2bee](https://github.com/FaserF/hassio-addons/commit/29a1c2bee))
- ⬆️ Update dependency fastapi to v0.164.0 ([#1362](https://github.com/FaserF/hassio-addons/issues/1362)) ([fb0db6acc](https://github.com/FaserF/hassio-addons/commit/fb0db6acc))
- ⬆️ Update dependency google-genai to v3.5.0 ([b00355eff](https://github.com/FaserF/hassio-addons/commit/b00355eff))

## 0.1.0 (2026-08-24)

### ✨ Features

- initial release of Alivro add-on
