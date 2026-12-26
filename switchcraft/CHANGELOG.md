# Changelog

## 0.3.2-dev-20261209-1026-9b44667 (2026-12-26)

> 🚀 **Latest Edge Update Trigger:** **antigravity-headless: Family ToS/quota sync, Pro Trial limits, READMEs & workflows** ([`ec6da6a7c`](https://github.com/FaserF/hassio-addons/commit/ec6da6a7c))

### ✨ New Features

- **migration:** Add automated cross-channel data migration helpers for in-dev add-ons ([3fd0f62a0](https://github.com/FaserF/hassio-addons/commit/3fd0f62a0))
- Move in-development add-ons to .dev/ directory to hide from stable repository in Home Assistant ([2e8049174](https://github.com/FaserF/hassio-addons/commit/2e8049174))

### 🐛 Bug Fixes

- **ci,docs:** Resolve ShellCheck SC2336, markdownlint, broken links, hermes-bot permissions, and Python 3.15/3.14 fallback ([86effcfd2](https://github.com/FaserF/hassio-addons/commit/86effcfd2))
- **switchcraft:** Pin fastapi<0.150.0 and patch flet_web openapi_prefix ([8cb58b1fb](https://github.com/FaserF/hassio-addons/commit/8cb58b1fb))
- Revert "fix(switchcraft,paseo): pin fastapi for flet and allow paseo server listening verification" ([4b5dfd5e9](https://github.com/FaserF/hassio-addons/commit/4b5dfd5e9))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b4](https://github.com/FaserF/hassio-addons/commit/2b4a263b4))
- Regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([b667eef9f](https://github.com/FaserF/hassio-addons/commit/b667eef9f))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b4466750](https://github.com/FaserF/hassio-addons/commit/9b4466750))
- ⬆️ Update ghcr.io/hassio-addons/debian-base Docker tag to v[9.5.2](https://github.com/hassio-addons/addon-debian-base/releases/tag/9.5.2) ([8c105198b](https://github.com/FaserF/hassio-addons/commit/8c105198b))
- ⬆️ Update Add-on base images ([a71a0f24f](https://github.com/FaserF/hassio-addons/commit/a71a0f24f), [835dff8e7](https://github.com/FaserF/hassio-addons/commit/835dff8e7))
- Deactivate dev sync workflow, delete local dev branch, and point in-dev notices exclusively to Edge channel ([eb3f45de1](https://github.com/FaserF/hassio-addons/commit/eb3f45de1))

### 📦 Other Changes

- Standardize log_level configuration and handling across all add-ons ([7ddda2065](https://github.com/FaserF/hassio-addons/commit/7ddda2065))

## 0.3.1 (2026-08-19)

### ✨ Features

- add Google Antigravity Usage monitor addon ([`81495c890`](https://github.com/FaserF/hassio-addons/commit/81495c890a4d15605f44d0ac5c30ff2b85db4dd0))

### 🐛 Bug Fixes

- resolve translation schema validation, hadolint shell warnings and alpine build dependencies ([`adf2c0b85`](https://github.com/FaserF/hassio-addons/commit/adf2c0b85dbc3a27915a67344edafad3db436546))
- replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([`e74d22d66`](https://github.com/FaserF/hassio-addons/commit/e74d22d66be715d3ea2efad6e4919b70bf4a81ce))
- harden parameter expansion in startup banner for set -u strict mode ([`cb8ad15bd`](https://github.com/FaserF/hassio-addons/commit/cb8ad15bd5df93dd1da6081ac20ab2332f4d3b29))
- use safe expansion \ for set -u compatibility ([`560bc0fce`](https://github.com/FaserF/hassio-addons/commit/560bc0fce19cd258f025a328ffd5f6addd78f688))
- add restart loop protection to startup banners and fix gt import error ([`da3008348`](https://github.com/FaserF/hassio-addons/commit/da3008348fc12ea389004b10665cbae4d7a8e112))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`cff617636`](https://github.com/FaserF/hassio-addons/commit/cff61763699487bc020cab1735cafd22ebd6f0cf))
- update icons and convert logos to official landscape banners ([`e6d061bd8`](https://github.com/FaserF/hassio-addons/commit/e6d061bd8292ae6ca473fa21a2e55d5e5f4e70ea))

### 🔧 Configuration

- CI hadolint linter fixes ([`44ea2cc01`](https://github.com/FaserF/hassio-addons/commit/44ea2cc0151b77d64b24e83eacfe2fff00be618d))
- fix ruff linting errors ([`38963dcaf`](https://github.com/FaserF/hassio-addons/commit/38963dcaf44e5d8918507ed18e200d5d8eee1ba2))

### 🚀 Other

- improved debug logging ([`5d4e8eaca`](https://github.com/FaserF/hassio-addons/commit/5d4e8eaca22e75584a761193f49096de486d0995))

## 0.3.0 (2026-06-16)

### 🚀 Other

- fixed homeassistant app base image links ([`99f50367`](https://github.com/FaserF/hassio-addons/commit/99f503679e9b461f86de82e91555442c700f843d))
- link fixes ([`cf26f7ef`](https://github.com/FaserF/hassio-addons/commit/cf26f7efead0d32df2ce6d7594a0ba7a7fcc5a93))
- fix my ha links ([`e0387870`](https://github.com/FaserF/hassio-addons/commit/e0387870696279537f82d97a1593931c3367e1ca))
- Switch to HA unified docker base image ([`18674601`](https://github.com/FaserF/hassio-addons/commit/186746015e5d7921b65fa205f9a669383e2a5a61))

## 0.2.1 (2026-04-09)

### 🐛 Bug Fixes

- robust ingress auth and restore /apps/ links ([`1ec04eb3`](https://github.com/FaserF/hassio-addons/commit/1ec04eb3bebea8dcbf983d9d6340d303be6af7d7))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/debian-base/amd64 Docker tag to v[9.3.0](https://github.com/hassio-addons/app-debian-base/releases/tag/v9.3.0) [skip-tests] ([`3a7c8859`](https://github.com/FaserF/hassio-addons/commit/3a7c8859254672301e169ab959c32f913a6cd8b8))
- Update patch_switchcraft.py ([`6786e2b3`](https://github.com/FaserF/hassio-addons/commit/6786e2b34d7ba565727277a650ff0631bd51dfcc))
- ⬆️ Update ghcr.io/hassio-addons/debian-base/aarch64 Docker tag to v[9.3.0](https://github.com/hassio-addons/app-debian-base/releases/tag/v9.3.0) [skip-tests] ([`31cad42b`](https://github.com/FaserF/hassio-addons/commit/31cad42b5c0174bb0586cd350295d6cca2174b6a))
- update home-assistant.io/addons/ to /apps/ and remove ignore ([`35318ec8`](https://github.com/FaserF/hassio-addons/commit/35318ec8f6d1c5be470aace8f13a1ac617fd9b85))
- Update README information with support info ([`c70fff01`](https://github.com/FaserF/hassio-addons/commit/c70fff01378d531e3dffc35dc2bf94b49237f541))
- ⬆️ Update ghcr.io/hassio-addons/debian-base/amd64 Docker tag to v[9.2.0](https://github.com/hassio-addons/app-debian-base/releases/tag/v9.2.0) [skip-tests] (#625) [skip-tests] ([`c5614ab3`](https://github.com/FaserF/hassio-addons/commit/c5614ab301e79dd3e1cfa4f462e1f1b26c1c9482))
- ⬆️ Update ghcr.io/hassio-addons/debian-base/aarch64 Docker tag to v[9.2.0](https://github.com/hassio-addons/app-debian-base/releases/tag/v9.2.0) [skip-tests] (#624) [skip-tests] ([`dcf52e6e`](https://github.com/FaserF/hassio-addons/commit/dcf52e6e0c7581c897c891b353f35d20c767757c))

### 🚀 Other

- fix HA list usage ([`e4636cd1`](https://github.com/FaserF/hassio-addons/commit/e4636cd1b2a8e60b1a3c23523b8d08a1a22c24b2))
- HA list interpretation fixes ([`4159d335`](https://github.com/FaserF/hassio-addons/commit/4159d33573e37cd633c097935a3efa47c84f1728))
- docker build fixes ([`f0638b5e`](https://github.com/FaserF/hassio-addons/commit/f0638b5e069e1a7151c28a2004ecde64ee71e2d1))
- CI Test fixes ([`5d9969b0`](https://github.com/FaserF/hassio-addons/commit/5d9969b06c47352cdd4ce1703ced2903bc370fdb))
- Add stage tags ([`75528e61`](https://github.com/FaserF/hassio-addons/commit/75528e6193a0ce55537d2f89fe6069a703f7da88))
- more small linter improvements ([`c1c2a452`](https://github.com/FaserF/hassio-addons/commit/c1c2a4528971f3fdc96892b37f5f6af6ae246c43))
- linter fixes & improved default app banner ([`19bc94d9`](https://github.com/FaserF/hassio-addons/commit/19bc94d9e306bb9f425a2a96bbb94dc47809cead))
- security & docs improvements codeql ([`a4a06f09`](https://github.com/FaserF/hassio-addons/commit/a4a06f09bab3956a81fe1dc81bf3ce991e3c83d1))
- small fixes & linter improvements ([`33150324`](https://github.com/FaserF/hassio-addons/commit/331503241aa11ccfb398a6cbf5b850aeec084ef2))
- replace basio addon with bashio apps ([`2caaf920`](https://github.com/FaserF/hassio-addons/commit/2caaf920939dbb61243d2ed1e8f63518a3199aa9))
- Follow new Homeassistant Apps naming ([`a63066b1`](https://github.com/FaserF/hassio-addons/commit/a63066b111f275f9b359bf0e1cea3c49a14fb31c))
- Link fixes ([`80a29ecd`](https://github.com/FaserF/hassio-addons/commit/80a29ecd14061b993f8fcde6d8c1865d15cce14e))

## 0.2.0 (2026-01-29)

### 📦 Dependencies

- fix App startups after base image update 20.0.0 (#617) [skip-tests] ([`04c90f6d`](https://github.com/FaserF/hassio-addons/commit/04c90f6d2ea1a75af00b8f6d80ed170271f144d1))

### 📝 Documentation

- Readme improvements ([`8a12ebd4`](https://github.com/FaserF/hassio-addons/commit/8a12ebd40149adb39f056b7dc3e10f1dd02853cb))

### 🚀 Other

- fixed translation ([`8bac7951`](https://github.com/FaserF/hassio-addons/commit/8bac7951804437f731887294776534d5a8282a3f))

## 0.1.0 (2026-01-25)

### 📦 Dependencies

- Update config.yaml ([`81101855`](https://github.com/FaserF/hassio-addons/commit/811018555121a9d944744b81c034215db96ebfee))
- Update switchcraft/rootfs/etc/s6-overlay/s6-rc.d/switchcraft/run ([`05f85640`](https://github.com/FaserF/hassio-addons/commit/05f8564011ce66c06e1af93dbfc0241d8fe66241))
- Update Dockerfile ([`11cb6891`](https://github.com/FaserF/hassio-addons/commit/11cb6891bebfd5496c8882c27de2ab3a0160e1fd))

### 🚀 Other

- App startup fixes ([`73b94671`](https://github.com/FaserF/hassio-addons/commit/73b946716792bc436f0ae9873aadfda22c408dd8))
- another App startup fix ([`d0854324`](https://github.com/FaserF/hassio-addons/commit/d08543246e722adf571278229106b59a769e7e3d))
- fix App start ([`bd5bf2fb`](https://github.com/FaserF/hassio-addons/commit/bd5bf2fbab8bd530f3dc69b3c893dbd4323f7805))
- log level var fix ([`d2bd46e1`](https://github.com/FaserF/hassio-addons/commit/d2bd46e147f1e8d1e9d6a301071a2f4249f77a87))
- New App: SwitchCraft ([`0814735e`](https://github.com/FaserF/hassio-addons/commit/0814735e2e3f8dff7f47c6a998ee865bb7e4a0df))

### 📌 Release Note

- Initial release

## 0.0.1

- Initial release
