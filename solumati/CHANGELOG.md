# Changelog

## 2.4.1-dev-20261221-1414-0ea6baf (2026-12-26)

> 🚀 **Latest Edge Update Trigger:** **Auto-fix (shfmt,ruff,prettier,markdownlint) + update project manifests** ([`b6b1ab652`](https://github.com/FaserF/hassio-addons/commit/b6b1ab652))

### ✨ New Features

- **addons:** Pre-bake private-repo products via BuildKit secrets and graduate AegisBot & EntraMirror ([fb590780a](https://github.com/FaserF/hassio-addons/commit/fb590780a))
- Move in-development add-ons to .dev/ directory to hide from stable repository in Home Assistant ([2e8049174](https://github.com/FaserF/hassio-addons/commit/2e8049174))
- **antigravity:** Add Google Antigravity Usage monitor addon ([81495c890](https://github.com/FaserF/hassio-addons/commit/81495c890))

### 🐛 Bug Fixes

- **build:** Pin EntraMirror cryptography<51 for msal, use npm ci in solumati, and upgrade libcrypto3/libssl3 in pterodactyl-panel ([dded081ad](https://github.com/FaserF/hassio-addons/commit/dded081ad))
- **ci,docs:** Resolve ShellCheck SC2336, markdownlint, broken links, hermes-bot permissions, and Python 3.15/3.14 fallback ([86effcfd2](https://github.com/FaserF/hassio-addons/commit/86effcfd2))
- Replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([e74d22d66](https://github.com/FaserF/hassio-addons/commit/e74d22d66))
- **bash:** Harden parameter expansion in startup banner for set -u strict mode ([cb8ad15bd](https://github.com/FaserF/hassio-addons/commit/cb8ad15bd))
- **bash:** Use safe expansion \ for set -u compatibility ([560bc0fce](https://github.com/FaserF/hassio-addons/commit/560bc0fce))
- **addons:** Add restart loop protection to startup banners and fix gt import error ([da3008348](https://github.com/FaserF/hassio-addons/commit/da3008348))

### 🎨 UI / Translations

- Format repository files with prettier ([913315812](https://github.com/FaserF/hassio-addons/commit/913315812))
- **branding:** Update icons and convert logos to official landscape banners ([e6d061bd8](https://github.com/FaserF/hassio-addons/commit/e6d061bd8))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b4](https://github.com/FaserF/hassio-addons/commit/2b4a263b4))
- Regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([b667eef9f](https://github.com/FaserF/hassio-addons/commit/b667eef9f))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))
- Improved debug logging ([5d4e8eaca](https://github.com/FaserF/hassio-addons/commit/5d4e8eaca))

### 🔧 Maintenance

- ⬆️ Update Node.js to v26 ([#1458](https://github.com/FaserF/hassio-addons/issues/1458)) ([bdb662019](https://github.com/FaserF/hassio-addons/commit/bdb662019))
- ⬆️ Update ghcr.io/home-assistant/base-python Docker tag to v3.15 ([#1292](https://github.com/FaserF/hassio-addons/issues/1292)) ([cf363e815](https://github.com/FaserF/hassio-addons/commit/cf363e815))
- Deactivate dev sync workflow, delete local dev branch, and point in-dev notices exclusively to Edge channel ([eb3f45de1](https://github.com/FaserF/hassio-addons/commit/eb3f45de1))

### 📦 Other Changes

- Standardize log_level configuration and handling across all add-ons ([7ddda2065](https://github.com/FaserF/hassio-addons/commit/7ddda2065))

## 2.4.0 (2026-08-19)

### ✨ Features

- add Google Antigravity Usage monitor addon ([`81495c890`](https://github.com/FaserF/hassio-addons/commit/81495c890a4d15605f44d0ac5c30ff2b85db4dd0))

### 🐛 Bug Fixes

- replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([`e74d22d66`](https://github.com/FaserF/hassio-addons/commit/e74d22d66be715d3ea2efad6e4919b70bf4a81ce))
- harden parameter expansion in startup banner for set -u strict mode ([`cb8ad15bd`](https://github.com/FaserF/hassio-addons/commit/cb8ad15bd5df93dd1da6081ac20ab2332f4d3b29))
- use safe expansion \ for set -u compatibility ([`560bc0fce`](https://github.com/FaserF/hassio-addons/commit/560bc0fce19cd258f025a328ffd5f6addd78f688))
- add restart loop protection to startup banners and fix gt import error ([`da3008348`](https://github.com/FaserF/hassio-addons/commit/da3008348fc12ea389004b10665cbae4d7a8e112))

### 📦 Dependencies

- update icons and convert logos to official landscape banners ([`e6d061bd8`](https://github.com/FaserF/hassio-addons/commit/e6d061bd8292ae6ca473fa21a2e55d5e5f4e70ea))

### 🔧 Configuration

- CI hadolint linter fixes ([`44ea2cc01`](https://github.com/FaserF/hassio-addons/commit/44ea2cc0151b77d64b24e83eacfe2fff00be618d))

### 🚀 Other

- improved debug logging ([`5d4e8eaca`](https://github.com/FaserF/hassio-addons/commit/5d4e8eaca22e75584a761193f49096de486d0995))

## 2.3.1 (2026-04-09)

### 🐛 Bug Fixes

- robust ingress auth and restore /apps/ links ([`1ec04eb3`](https://github.com/FaserF/hassio-addons/commit/1ec04eb3bebea8dcbf983d9d6340d303be6af7d7))

### 📦 Dependencies

- update home-assistant.io/addons/ to /apps/ and remove ignore ([`35318ec8`](https://github.com/FaserF/hassio-addons/commit/35318ec8f6d1c5be470aace8f13a1ac617fd9b85))
- Update README information with support info ([`c70fff01`](https://github.com/FaserF/hassio-addons/commit/c70fff01378d531e3dffc35dc2bf94b49237f541))
- Update auth_bypass.patch ([`3be861f1`](https://github.com/FaserF/hassio-addons/commit/3be861f133316fc071c07f9674c433d4a1e847a1))
- Update auth_bypass.patch ([`2931443e`](https://github.com/FaserF/hassio-addons/commit/2931443e5101f6b34bb0bca2ed4d13b6ed7da3a3))
- Update Dockerfile ([`f814cfad`](https://github.com/FaserF/hassio-addons/commit/f814cfad81b0be6a445b99b2179f0e6661404869))
- Update Dockerfile ([`34edbde3`](https://github.com/FaserF/hassio-addons/commit/34edbde3aee42cbd904ff41578acd09ef4b9a09d))

### 🚀 Other

- fix HA list usage ([`e4636cd1`](https://github.com/FaserF/hassio-addons/commit/e4636cd1b2a8e60b1a3c23523b8d08a1a22c24b2))
- HA list interpretation fixes ([`4159d335`](https://github.com/FaserF/hassio-addons/commit/4159d33573e37cd633c097935a3efa47c84f1728))
- app version injection improvements ([`63580a20`](https://github.com/FaserF/hassio-addons/commit/63580a201a16724ac7712b1ed52c4f195ab05fe4))
- remove default config values ([`74346eb7`](https://github.com/FaserF/hassio-addons/commit/74346eb75c99ea420ce8494ad59512c1507cb24f))
- Add stage tags ([`75528e61`](https://github.com/FaserF/hassio-addons/commit/75528e6193a0ce55537d2f89fe6069a703f7da88))
- fixes for new webserver integration ([`5e1439dd`](https://github.com/FaserF/hassio-addons/commit/5e1439dd399069225f4dcbcc9494000134b8efe0))
- add missing translations ([`52097c11`](https://github.com/FaserF/hassio-addons/commit/52097c11d51d28992ae6b53d3e195702eba9cd24))
- app code quality improvements ([`f25fbc72`](https://github.com/FaserF/hassio-addons/commit/f25fbc72ebd57406b16f106c94497e3510ac6bff))
- more small linter improvements ([`c1c2a452`](https://github.com/FaserF/hassio-addons/commit/c1c2a4528971f3fdc96892b37f5f6af6ae246c43))
- linter fixes & improved default app banner ([`19bc94d9`](https://github.com/FaserF/hassio-addons/commit/19bc94d9e306bb9f425a2a96bbb94dc47809cead))
- security & docs improvements codeql ([`a4a06f09`](https://github.com/FaserF/hassio-addons/commit/a4a06f09bab3956a81fe1dc81bf3ce991e3c83d1))
- add better debugging for SV test ([`96f3f54b`](https://github.com/FaserF/hassio-addons/commit/96f3f54b1f4abbfacacf5a05c6d25e6f49255e91))
- small fix ([`ede074b4`](https://github.com/FaserF/hassio-addons/commit/ede074b45c5bc12410b58e4adb263df90a89d4db))
- fix patch ([`c5339f06`](https://github.com/FaserF/hassio-addons/commit/c5339f0612a5c0c856b1de356aca28f59452b141))
- test fixes ([`6aa2141b`](https://github.com/FaserF/hassio-addons/commit/6aa2141b7932f265222ed644f78d0b49b54fcae0))

## 2.3.0 (2026-01-29)

### 📦 Dependencies

- fix App startups after base image update 20.0.0 (#617) [skip-tests] ([`04c90f6d`](https://github.com/FaserF/hassio-addons/commit/04c90f6d2ea1a75af00b8f6d80ed170271f144d1))

### 📝 Documentation

- Readme improvements ([`8a12ebd4`](https://github.com/FaserF/hassio-addons/commit/8a12ebd40149adb39f056b7dc3e10f1dd02853cb))

### 🚀 Other

- fix log level var ([`7f85096a`](https://github.com/FaserF/hassio-addons/commit/7f85096a73b11ea48fa87150def32425ea1e4807))

## 2.2.1 (2026-01-14)

### 🚀 Other

- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- handle empty log level variable ([`568bbe5b`](https://github.com/FaserF/hassio-addons/commit/568bbe5bce289563264d87f55e8da35b9d508041))
- small fixes ([`60c5ddf4`](https://github.com/FaserF/hassio-addons/commit/60c5ddf4fede8242031082aa8e7fa0d057c0087f))
- small fixes ([`fdea4f47`](https://github.com/FaserF/hassio-addons/commit/fdea4f47070299d2847baa237b82c2a876125ec7))
- small fixes ([`eee371bd`](https://github.com/FaserF/hassio-addons/commit/eee371bd2cdd4bdd588b7bdb88b88da8440bd50b))
- small improvements ([`71225476`](https://github.com/FaserF/hassio-addons/commit/712254766409609febf6ab80d451bc580216d990))

## 2.2.0 (2026-01-11)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`5e6ebbf2`](https://github.com/FaserF/hassio-addons/commit/5e6ebbf2398fcf8db79dea411c701782712868c5))
- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`cdc7143c`](https://github.com/FaserF/hassio-addons/commit/cdc7143ca2531fdf41778e43e852faee4cd49880))

### 🚀 Other

- handle empty log level variable ([`568bbe5b`](https://github.com/FaserF/hassio-addons/commit/568bbe5bce289563264d87f55e8da35b9d508041))
- CI fixes ([`4e31bcdc`](https://github.com/FaserF/hassio-addons/commit/4e31bcdc3025f30797b5ce1f0b220d06b22db35f))

### 📌 Release Note

- new db reset option & log level improved/added

## 2.1.4 (2026-01-10)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`b8c86b04`](https://github.com/FaserF/hassio-addons/commit/b8c86b04f6c1aa1763bf7c7c57072bd2b7591b10))

### 🚀 Other

- small fixes ([`60c5ddf4`](https://github.com/FaserF/hassio-addons/commit/60c5ddf4fede8242031082aa8e7fa0d057c0087f))

### 📌 Release Note

- general background fixes and stability improvements

## 2.1.3 (2026-01-10)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`c22433eb`](https://github.com/FaserF/hassio-addons/commit/c22433ebd6a5336875755cd16b7b9e0e3564a1aa))

### 🚀 Other

- CI fixes ([`97345da9`](https://github.com/FaserF/hassio-addons/commit/97345da944580528955f6e0d0263cd86e2c27cc4))
- small fixes ([`fdea4f47`](https://github.com/FaserF/hassio-addons/commit/fdea4f47070299d2847baa237b82c2a876125ec7))
- small fixes ([`eee371bd`](https://github.com/FaserF/hassio-addons/commit/eee371bd2cdd4bdd588b7bdb88b88da8440bd50b))
- small improvements ([`71225476`](https://github.com/FaserF/hassio-addons/commit/712254766409609febf6ab80d451bc580216d990))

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

- Update orchestrator-release.yaml ([`4774494`](https://github.com/FaserF/hassio-addons/commit/477449414ddf817f9297c2ac38ade8009b69ae12))

### 📋 Major Release - Changes

- **Bug Reports**: If you encounter any new issues, please report them on GitHub as usual. Your feedback helps us improve the Apps. (Manual)
- **Unsupported Branch**: A new `unsupported` branch has been created for Apps that no longer receive direct manual support. These Apps are still maintained but may have limited support compared to the main Apps. (Manual)
- **Edge Branch (Beta)**: A new `edge` branch is now available for those who want to test the latest features and improvements before they are released to the stable channel. (Manual)

### 📌 Release Note

- Manual release via Orchestrator

## 1.5.11

- General App improvements

## 1.5.9

- Automatically updated Solumati to version v2025.12.3b1

## 1.5.8

- Improved build script robustness: now checks for `vite.config.ts` or
  `vite.config.js` automatically.
- Enhanced API URL replacement to handle different syntax variations.

## 1.5.7

- Fixed connection refused error by correcting build script to target `vite.config.ts`.
- Fixed API URL replacement in frontend config.

## 1.5.6

- Automatically updated Solumati to version v2025.12.3b1

## 1.5.5

- Fixed build error by targeting correct `vite.config.js` filename.

## 1.5.4

- Switched to local build (removed pre-built image dependency)

## 1.5.3

- Improved Ingress support with relative paths and dynamic port handling

## 1.5.2

- Automatically updated Solumati to version vv2025.12.3b0

## 1.5.1

- Updated Solumati to vv2025.12.3b0

## 1.5.0

- Updated Solumati to v2025.12.2-b6
- new dev option to use main branch

## 1.4.4

- Updated Solumati to v2025.12.2-b5

## 1.4.3

- Updated Solumati to v2025.12.2-b4
- **NEW**: Enable Marketing Page Option

## 1.4.1

- **NEW**: Factory Reset option (⚠️ Danger Zone) - Completely wipes all data (database, images, settings) - 5-second delay before reset to allow cancellation - Must be manually disabled after reset
- **REMOVED**: OAuth/project_name options (these are configured in Admin Panel,
  not env vars)
- Updated documentation with factory reset warnings
- Updated Solumati to v2025.12.2-b3

## 1.4.0

- **NEW**: Home Assistant Ingress support (secure sidebar access)
- **NEW**: Configurable options in HA UI: - `app_base_url` - Auto-detected from Ingress or manually set - `project_name` - Custom app name - `github_client_id` - GitHub OAuth - `google_client_id` - Google OAuth - `microsoft_client_id` - Microsoft OAuth
- Improved startup logging with environment info
- Updated documentation
- update Solumati to v2025.12.2-b2

## 1.3.14

- updated Solumati to v2025.12.1-b11

## 1.3.12

- updated Solumati to v2025.12.1-b10

## 1.3.10

- updated Solumati to v2025.12.1-b9

## 1.3.8

- updated Solumati to v2025.12.1-b8

## 1.3.6

- updated Solumati to v2025.12.1-b7

## 1.3.4

- updated Solumati to v2025.12.1-b6

## 1.3.2

- updated Solumati to v2025.12.1-b5

## 1.3.1

- updated Solumati to v2025.12.1-b4

## 1.2.0

- New features
- Bug fixes

## 1.1.0

- New features
- Bug fixes

## 1.0.0

- Initial release
