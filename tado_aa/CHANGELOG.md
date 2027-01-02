# Changelog

## 3.1.1-dev-20261227-1347-ff4270d (2027-01-02)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://faserf.github.io/ha-tado-aa/](https://faserf.github.io/ha-tado-aa/)

> 🚀 **Latest Edge Update Trigger:** **Auto-fix (shfmt,ruff,prettier,markdownlint) + update project manifests** ([`73f4e4e8d`](https://github.com/FaserF/hassio-addons/commit/73f4e4e8d))

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))

### 📚 Documentation

- **companions:** Add companion pairing manifest, sync script, matrix, and callouts ([37930d9e8](https://github.com/FaserF/hassio-addons/commit/37930d9e8))
- **docs:** Unify FaserF ecosystem store links and add-on metadata ([032d52654](https://github.com/FaserF/hassio-addons/commit/032d52654))

## 3.1.0 (2026-12-17)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-tado_aa](https://github.com/FaserF/ha-tado_aa)

### 📚 Documentation

- **docs:** Strip duplicate DEPRECATION_NOTICE and Unsupported blocks in standardize_readmes.py ([f9140eced](https://github.com/FaserF/hassio-addons/commit/f9140eced))

## 3.0.1 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-tado_aa](https://github.com/FaserF/ha-tado_aa)

- Manual release via Orchestrator

## 3.0.0 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-tado_aa](https://github.com/FaserF/ha-tado_aa)

### 🐛 Bug Fixes

- **deprecation:** Detect [DEPRECATED] in name/description in addition to stage: deprecated ([44ea97c36](https://github.com/FaserF/hassio-addons/commit/44ea97c36))

## 2.6.0 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> Please migrate to the native replacement: [https://github.com/FaserF/ha-tado_aa](https://github.com/FaserF/ha-tado_aa)

### ✨ New Features

- **tado_aa:** Add multi-account support; fix(dbf): stabilize hypnotoad workers and healthcheck ([9620ed264](https://github.com/FaserF/hassio-addons/commit/9620ed264))

### 🎨 UI / Translations

- Apply ruff, mypy, and redacted-placeholder fixes across addons and scripts ([a9368d726](https://github.com/FaserF/hassio-addons/commit/a9368d726))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b4](https://github.com/FaserF/hassio-addons/commit/2b4a263b4))

### 🔧 Maintenance

- Deprecate tado_aa, openssl, and standardize traderepublic deprecation -> ha-fints ([5ca41c369](https://github.com/FaserF/hassio-addons/commit/5ca41c369))
- ⬆️ Update ghcr.io/home-assistant/base-python Docker tag to v3.15 ([#1292](https://github.com/FaserF/hassio-addons/issues/1292)) ([cf363e815](https://github.com/FaserF/hassio-addons/commit/cf363e815))

## 2.5.0 (2026-12-07)

### ✨ New Features

- **tado_aa:** Add multi-account support; fix(dbf): stabilize hypnotoad workers and healthcheck ([9620ed26](https://github.com/FaserF/hassio-addons/commit/9620ed26))
- Configure specific startup phases and integration discovery for relevant addons ([2f939fbd](https://github.com/FaserF/hassio-addons/commit/2f939fbd))

### 🐛 Bug Fixes

- Replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([e74d22d6](https://github.com/FaserF/hassio-addons/commit/e74d22d6))
- **bash:** Harden parameter expansion in startup banner for set -u strict mode ([cb8ad15b](https://github.com/FaserF/hassio-addons/commit/cb8ad15b))
- **bash:** Use safe expansion \ for set -u compatibility ([560bc0fc](https://github.com/FaserF/hassio-addons/commit/560bc0fc))
- **addons:** Add restart loop protection to startup banners and fix gt import error ([da300834](https://github.com/FaserF/hassio-addons/commit/da300834))

### 🎨 UI / Translations

- Apply ruff, mypy, and redacted-placeholder fixes across addons and scripts ([a9368d72](https://github.com/FaserF/hassio-addons/commit/a9368d72))
- **branding:** Update icons and convert logos to official landscape banners ([e6d061bd](https://github.com/FaserF/hassio-addons/commit/e6d061bd))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))
- Regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([b667eef9](https://github.com/FaserF/hassio-addons/commit/b667eef9))

### 🔧 Maintenance

- ⬆️ Update ghcr.io/home-assistant/base-python Docker tag to v3.15 ([#1292](https://github.com/FaserF/hassio-addons/issues/1292)) ([cf363e81](https://github.com/FaserF/hassio-addons/commit/cf363e81))

### 📦 Other Changes

- Standardize log_level configuration and handling across all add-ons ([7ddda206](https://github.com/FaserF/hassio-addons/commit/7ddda206))

## 2.4.2 (2026-10-27)

### ✨ Features

- add Google Antigravity Usage monitor addon ([`81495c89`](https://github.com/FaserF/hassio-addons/commit/81495c890a4d15605f44d0ac5c30ff2b85db4dd0))
- configure specific startup phases and integration discovery for relevant addons ([`2f939fbd`](https://github.com/FaserF/hassio-addons/commit/2f939fbd8771f1d02798081dff4759e5c67fcc88))
- add restart loop protection to startup banners and fix gt import error ([`da300834`](https://github.com/FaserF/hassio-addons/commit/da3008348fc12ea389004b10665cbae4d7a8e112))

### 🐛 Bug Fixes

- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))
- replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([`e74d22d6`](https://github.com/FaserF/hassio-addons/commit/e74d22d66be715d3ea2efad6e4919b70bf4a81ce))
- harden parameter expansion in startup banner for set -u strict mode ([`cb8ad15b`](https://github.com/FaserF/hassio-addons/commit/cb8ad15bd5df93dd1da6081ac20ab2332f4d3b29))
- use safe expansion \ for set -u compatibility ([`560bc0fc`](https://github.com/FaserF/hassio-addons/commit/560bc0fce19cd258f025a328ffd5f6addd78f688))
- CI hadolint linter fixes ([`44ea2cc0`](https://github.com/FaserF/hassio-addons/commit/44ea2cc0151b77d64b24e83eacfe2fff00be618d))
- CI workflow improvements & linter fixes ([`5498c4d1`](https://github.com/FaserF/hassio-addons/commit/5498c4d1eced756473db6d63f5f38b7931bcca7f))

### 📦 Dependencies

- bump versions for all addons with updated base image ([`9b1b24c1`](https://github.com/FaserF/hassio-addons/commit/9b1b24c1a8d83d7161d2264f52cf4e4118d821bd))
- update icons and convert logos to official landscape banners ([`e6d061bd`](https://github.com/FaserF/hassio-addons/commit/e6d061bd8292ae6ca473fa21a2e55d5e5f4e70ea))

### 🚀 Other

- Standardize log_level configuration and handling across all add-ons ([`7ddda206`](https://github.com/FaserF/hassio-addons/commit/7ddda206529ef9453a58d36af03969ed975a8e66))

## 2.4.0 (2026-08-19)

### ✨ Features

- add Google Antigravity Usage monitor addon ([`81495c890`](https://github.com/FaserF/hassio-addons/commit/81495c890a4d15605f44d0ac5c30ff2b85db4dd0))
- configure specific startup phases and integration discovery for relevant addons ([`2f939fbd8`](https://github.com/FaserF/hassio-addons/commit/2f939fbd8771f1d02798081dff4759e5c67fcc88))

### 🐛 Bug Fixes

- replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([`e74d22d66`](https://github.com/FaserF/hassio-addons/commit/e74d22d66be715d3ea2efad6e4919b70bf4a81ce))
- harden parameter expansion in startup banner for set -u strict mode ([`cb8ad15bd`](https://github.com/FaserF/hassio-addons/commit/cb8ad15bd5df93dd1da6081ac20ab2332f4d3b29))
- use safe expansion \ for set -u compatibility ([`560bc0fce`](https://github.com/FaserF/hassio-addons/commit/560bc0fce19cd258f025a328ffd5f6addd78f688))
- add restart loop protection to startup banners and fix gt import error ([`da3008348`](https://github.com/FaserF/hassio-addons/commit/da3008348fc12ea389004b10665cbae4d7a8e112))

### 📦 Dependencies

- update icons and convert logos to official landscape banners ([`e6d061bd8`](https://github.com/FaserF/hassio-addons/commit/e6d061bd8292ae6ca473fa21a2e55d5e5f4e70ea))

### 🔧 Configuration

- CI hadolint linter fixes ([`44ea2cc01`](https://github.com/FaserF/hassio-addons/commit/44ea2cc0151b77d64b24e83eacfe2fff00be618d))
- CI workflow improvements & linter fixes ([`5498c4d1e`](https://github.com/FaserF/hassio-addons/commit/5498c4d1eced756473db6d63f5f38b7931bcca7f))

## 2.3.1 (2026-04-09)

### 🐛 Bug Fixes

- robust ingress auth and restore /apps/ links ([`1ec04eb3`](https://github.com/FaserF/hassio-addons/commit/1ec04eb3bebea8dcbf983d9d6340d303be6af7d7))
- resolve link validation 404s and typos ([`5c06b173`](https://github.com/FaserF/hassio-addons/commit/5c06b17353ff711a1c9f526ac51f4f8631c76007))

### 📦 Dependencies

- update home-assistant.io/addons/ to /apps/ and remove ignore ([`35318ec8`](https://github.com/FaserF/hassio-addons/commit/35318ec8f6d1c5be470aace8f13a1ac617fd9b85))
- Update README information with support info ([`c70fff01`](https://github.com/FaserF/hassio-addons/commit/c70fff01378d531e3dffc35dc2bf94b49237f541))

### 🚀 Other

- fix HA list usage ([`e4636cd1`](https://github.com/FaserF/hassio-addons/commit/e4636cd1b2a8e60b1a3c23523b8d08a1a22c24b2))
- HA list interpretation fixes ([`4159d335`](https://github.com/FaserF/hassio-addons/commit/4159d33573e37cd633c097935a3efa47c84f1728))
- app version injection improvements ([`63580a20`](https://github.com/FaserF/hassio-addons/commit/63580a201a16724ac7712b1ed52c4f195ab05fe4))
- remove default config values ([`74346eb7`](https://github.com/FaserF/hassio-addons/commit/74346eb75c99ea420ce8494ad59512c1507cb24f))
- Add stage tags ([`75528e61`](https://github.com/FaserF/hassio-addons/commit/75528e6193a0ce55537d2f89fe6069a703f7da88))
- fixes for new webserver integration ([`5e1439dd`](https://github.com/FaserF/hassio-addons/commit/5e1439dd399069225f4dcbcc9494000134b8efe0))
- app code quality improvements ([`f25fbc72`](https://github.com/FaserF/hassio-addons/commit/f25fbc72ebd57406b16f106c94497e3510ac6bff))
- more small linter improvements ([`c1c2a452`](https://github.com/FaserF/hassio-addons/commit/c1c2a4528971f3fdc96892b37f5f6af6ae246c43))
- linter fixes & improved default app banner ([`19bc94d9`](https://github.com/FaserF/hassio-addons/commit/19bc94d9e306bb9f425a2a96bbb94dc47809cead))
- linter fixes ([`d7d58edb`](https://github.com/FaserF/hassio-addons/commit/d7d58edb062be3e14d26048492852e9d26173544))
- security & docs improvements codeql ([`a4a06f09`](https://github.com/FaserF/hassio-addons/commit/a4a06f09bab3956a81fe1dc81bf3ce991e3c83d1))
- small fixes & linter improvements ([`33150324`](https://github.com/FaserF/hassio-addons/commit/331503241aa11ccfb398a6cbf5b850aeec084ef2))
- replace basio addon with bashio apps ([`2caaf920`](https://github.com/FaserF/hassio-addons/commit/2caaf920939dbb61243d2ed1e8f63518a3199aa9))
- Linter fixes ([`5fa8fca4`](https://github.com/FaserF/hassio-addons/commit/5fa8fca4bfabea6d9334340f98ff57bb89ea9ed5))
- CI & Linter fixes ([`f14e1e62`](https://github.com/FaserF/hassio-addons/commit/f14e1e6259a33a82f6321be9a71b9b41b0e82ea2))

## 2.3.0 (2026-01-29)

### 📦 Dependencies

- fix App startups after base image update 20.0.0 (#617) [skip-tests] ([`04c90f6d`](https://github.com/FaserF/hassio-addons/commit/04c90f6d2ea1a75af00b8f6d80ed170271f144d1))

### 📝 Documentation

- Readme improvements ([`8a12ebd4`](https://github.com/FaserF/hassio-addons/commit/8a12ebd40149adb39f056b7dc3e10f1dd02853cb))

### 🚀 Other

- fix log level var ([`7f85096a`](https://github.com/FaserF/hassio-addons/commit/7f85096a73b11ea48fa87150def32425ea1e4807))
- standardized log level handling between Apps ([`cf4bc264`](https://github.com/FaserF/hassio-addons/commit/cf4bc264edca7956fb4ae13ae76b22c8c5afafac))

## 2.2.1 (2026-01-14)

### 🚀 Other

- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))
- more App fixes ([`4caaec4b`](https://github.com/FaserF/hassio-addons/commit/4caaec4b6ea5d3eb5be2829e0d2f941c37b8e7f3))
- more App fixes ([`070c421a`](https://github.com/FaserF/hassio-addons/commit/070c421a5d01917939f6b0a37eb7e62a1e0c5c17))

## 2.2.0 (2026-01-11)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) (commits [`1838d16f`](https://github.com/FaserF/hassio-addons/commit/1838d16fd800bde467c70b033ad03e9e600e2891), [`cdc7143c`](https://github.com/FaserF/hassio-addons/commit/cdc7143ca2531fdf41778e43e852faee4cd49880))

### 🚀 Other

- more CI fixes & App db reset improvements ([`fc27cc3b`](https://github.com/FaserF/hassio-addons/commit/fc27cc3bee4a9a34fd573f38e870ff921b3f7d3d))
- CI fixes ([`4e31bcdc`](https://github.com/FaserF/hassio-addons/commit/4e31bcdc3025f30797b5ce1f0b220d06b22db35f))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))

### 📌 Release Note

- new db reset option & log level improved/added

## 2.1.4 (2026-01-10)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`b8c86b04`](https://github.com/FaserF/hassio-addons/commit/b8c86b04f6c1aa1763bf7c7c57072bd2b7591b10))

### 📌 Release Note

- general background fixes and stability improvements

## 2.1.3 (2026-01-10)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`33ae28f8`](https://github.com/FaserF/hassio-addons/commit/33ae28f8207916318cc9a4e306c6b460e771c809))

### 🚀 Other

- CI fixes ([`97345da9`](https://github.com/FaserF/hassio-addons/commit/97345da944580528955f6e0d0263cd86e2c27cc4))
- More App stability fixes ([`4caaec4b`](https://github.com/FaserF/hassio-addons/commit/4caaec4b6ea5d3eb5be2829e0d2f941c37b8e7f3), [`070c421a`](https://github.com/FaserF/hassio-addons/commit/070c421a5d01917939f6b0a37eb7e62a1e0c5c17))

### 📌 Release Note

- general App improvements & startup fixes

## 2.1.2 (2026-01-09)

### 📦 Dependencies

- 🚀 release(n8n): version bump [skip-tests] ([`09fb196`](https://github.com/FaserF/hassio-addons/commit/09fb1968338774fcd193caa4e33f80a7cb5cad81))

### 📌 Release Note

- bug fixes and startup improvements

## 2.1.1 (2026-01-09)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`72718f5`](https://github.com/FaserF/hassio-addons/commit/72718f5cfc149f65ec936797326b6782ef996461))

### 📌 Release Note

- General App structure improvements and startup bug fixes

## 2.1.0 (2026-01-06)

### 📦 Dependencies

- Update run.sh ([`b3fc648`](https://github.com/FaserF/hassio-addons/commit/b3fc648923c63183c25fd720abd47c88112bc5b3))

### 📌 Release Note

- Manual release via Orchestrator

## 2.0.0 (2026-01-03)

🎉 **Happy New Year 2026!** 🎉

### 🎉 Major Release - Unified App Update

All Apps have been unified, updated, and many bugs have been fixed. Many Apps have been partially or completely rewritten to improve stability, performance, and maintainability.

#### Important Information

- **Edge Branch (Beta)**: A new `edge` branch is now available for those who want to test the latest features and improvements before they are released to the stable channel.
- **Unsupported Branch**: A new `unsupported` branch has been created for Apps that no longer receive direct manual support. These Apps are still maintained but may have limited support compared to the main Apps.
- **Bug Reports**: If you encounter any new issues, please report them on GitHub as usual. Your feedback helps us improve the Apps.

This release represents a significant effort to standardize and improve all Apps in the repository.

---

### 📦 Dependencies

- 📝 release(apache2-minimal): update changelog [skip-tests] ([`476e2f5`](https://github.com/FaserF/hassio-addons/commit/476e2f5ff7c65d67eb19d251f2d3fa778cc15f2f))

### 📋 Major Release - Changes (Continued)

- **Bug Reports**: If you encounter any new issues, please report them on GitHub as usual. Your feedback helps us improve the Apps. (Manual)
- **Unsupported Branch**: A new `unsupported` branch has been created for Apps that no longer receive direct manual support. These Apps are still maintained but may have limited support compared to the main Apps. (Manual)
- **Edge Branch (Beta)**: A new `edge` branch is now available for those who want to test the latest features and improvements before they are released to the stable channel. (Manual)

### 📌 Release Note

- Manual release via Orchestrator

## 1.7.2 (2026-01-03)

- Bump version to 1.7.2

## 1.7.1

- Automatically updated addon-base to version v19.0.0

## 1.7.0

- Automatically updated addon-base to version v19.0.0
- Drop support for armhf, armv7, and i386 systems

## 1.6.10

- Test

## 1.6.9

- Automatically updated addon-base to version v18.2.1

## 1.6.8

- fix unable to exec bashio

## 1.6.7

- Bump python-tado to v0.19.2

## 1.6.6

- Fixed an error while updating / installing the latest version
  - This happened due to a faulty image building process
  - Since this issue has been in the last few updates, I have stopped the
    automatic update and release workflow for now

## 1.6.5

- Automatically updated addon-base to version v17.2.5

## 1.6.4

- Automatically updated addon-base to version v17.2.2

## 1.6.3

- Automatically updated addon-base to version v17.2.1

## 1.6.2

- Automatically updated addon-base to version v17.2.1

## 1.6.1

- enabled the usage of own GitHub images

## 1.6.0

- Prepared using own GitHub image for backups & App building
  -> This lowers the backup sizes for this App
  -> Not yet activated, only everything has been prepared

## 1.5.6

- Automatically updated addon-base to version v17.2.1

## 1.5.5

- automatically update addon-base to version v17.0.1

## 1.5.4

- automatically update addon-base to version v17.0.0

## 1.5.3

- automatically update addon-base to version v16.3.6

## 1.5.2

- automatically update addon-base to version v16.3.5

## 1.5.1

- automatically update addon-base to version v16.3.4

## 1.5.0

- automatically update addon-base to version v16.3.3

## 1.4.9

- automatically update addon-base to version v16.3.2

## 1.4.8

- automatically update addon-base to version v16.3.1

## 1.4.7

- automatically update addon-base to version v16.3.0

## 1.4.6

- automatically update addon-base to version v16.2.1

## 1.4.5

- automatically update addon-base to version v16.1.3

## 1.4.3

- display more terminal output by default
- new log_level option

## 1.4.2

- automatically update addon-base to version v16.0.0

## 1.4.1

- bump hassio-addon-base to version v15.0.8

## 1.4.0

- update hassio-addon-base to version v15.0.4
- bump python-tado to version 0.17.3
- Switch python to venv to allow pip moduls on newer App base version

## 1.3.9

- fix min & maxtemp options in GUI and config file
- this fixes that new users could not see the App
- automatically update hassio-addon-base to version v14.3.2

## 1.3.8

- Fix: Do not allow unsupported min/max temp values
- update tado_aa python module to the latest version

## 1.3.7

- automatically update hassio-addon-base to version v14.3.1

## 1.3.6

- automatically update hassio-addon-base to version v14.2.2

## 1.3.5

- automatically update hassio-addon-base to version v14.1.3

## 1.3.4

- automatically update hassio-addon-base to version v14.0.8

## 1.3.3

- automatically update hassio-addon-base to version v14.0.8

## 1.3.2

- automatically update hassio-addon-base to the latest version

## 1.3.1

- automatically update hassio-addon-base to the latest version

## 1.3.0

- bump hassio-addon-base to V14.0.0
- autorelease new version updates on App base updates
- auto bump dependency updates for tado-aa python module

## 1.2.0

- bump hassio-addon-base to the latest version
- update tado-aa python module
- new feature: define min temp
- new feature: define max temp

## 1.1.0

- Bump App Base to V10.0.0

## 1.0.1

- Implement new username password detection from base python source

## 1.0.0

- Initial release
