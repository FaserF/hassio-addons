# Changelog

## 3.5.1-dev-20261231-2311-644d256 (2027-01-02)

> 🚀 **Latest Edge Update Trigger:** **Auto-fix (prettier,markdownlint) + update project manifests** ([`8ea553cb5`](https://github.com/FaserF/hassio-addons/commit/8ea553cb5))

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))

### 🐛 Bug Fixes

- **security:** Address CodeQL alerts and bump minimatch to 11.0.31 ([#1664](https://github.com/FaserF/hassio-addons/issues/1664)) ([644d2564f](https://github.com/FaserF/hassio-addons/commit/644d2564f))
- **security:** Add request timeouts, drop shell=True, fix dead doc links ([#1667](https://github.com/FaserF/hassio-addons/issues/1667)) ([a3c0ee0fb](https://github.com/FaserF/hassio-addons/commit/a3c0ee0fb))
- **security:** Remediate CodeQL alerts ([10e7d84f9](https://github.com/FaserF/hassio-addons/commit/10e7d84f9))
- **fleet:** Fix supervisor URLs, add hassio_api/boot_loop_lock, scrub private URLs, tighten privileges ([0b333704b](https://github.com/FaserF/hassio-addons/commit/0b333704b))
- **update:** Sync bash version normalizer fix from repo-template ([9218cea18](https://github.com/FaserF/hassio-addons/commit/9218cea18))
- **update:** Source-safe integration installer honouring HA_CONFIG_ROOT ([7f977c526](https://github.com/FaserF/hassio-addons/commit/7f977c526))
- **apache2:** Install webserver_app integration into /homeassistant when mounted (refs [#1444](https://github.com/FaserF/hassio-addons/issues/1444)) ([20c565b7f](https://github.com/FaserF/hassio-addons/commit/20c565b7f))

### 🎨 UI / Translations

- **ui:** Migrate addons to @faserf v10.0.0 tokens, remove legacy UI & duplicates ([8cf03097b](https://github.com/FaserF/hassio-addons/commit/8cf03097b))

### 📚 Documentation

- **companions:** Add companion pairing manifest, sync script, matrix, and callouts ([37930d9e8](https://github.com/FaserF/hassio-addons/commit/37930d9e8))
- **docs:** Unify FaserF ecosystem store links and add-on metadata ([032d52654](https://github.com/FaserF/hassio-addons/commit/032d52654))

### ♻️ Code Improvements

- **update:** Unify companion integration installer and release cache ([9e70ce66b](https://github.com/FaserF/hassio-addons/commit/9e70ce66b))

### 🔧 Maintenance

- **deps:** Update all non-major dependencies ([#1655](https://github.com/FaserF/hassio-addons/issues/1655)) ([ba1c8b631](https://github.com/FaserF/hassio-addons/commit/ba1c8b631))
- **ha-addon-base:** Sync heartbeat_mutex and align execution_mode test ([e223d7a02](https://github.com/FaserF/hassio-addons/commit/e223d7a02))
- **version:** Downgrade manual bump before automated release ([a115cb5c7](https://github.com/FaserF/hassio-addons/commit/a115cb5c7))
- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))

## 3.5.0 (2026-12-17)

### ✨ New Features

- **addons:** Centralize discovery/OIDC/terminal bootstrap and retire googlehome addon ([56ea84fd5](https://github.com/FaserF/hassio-addons/commit/56ea84fd5))
- **auth,oidc:** Add optional OIDC SSO, MCP metadata proxy, oauth2-proxy toggles, and remove wealth_ui ([cbf640457](https://github.com/FaserF/hassio-addons/commit/cbf640457))

### 🐛 Bug Fixes

- **apache2:** Unpin APACHE2_VERSION to match Alpine 3.23 packages ([2cffce1e0](https://github.com/FaserF/hassio-addons/commit/2cffce1e0))

## 3.4.15 (2026-12-09)

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/pull/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 3.4.14 (2026-11-25)

### 🐛 Bug Fixes

- Pin `PHP_VERSION` to `8.5` and pull `php85` (`>= 8.5.13-r0`) from Alpine `edge/community` to resolve `PHP2SHELL` / `phpAfterShell` CVEs (Refs FaserF/ha-webserver#6)

## 3.4.13 (2026-11-15)

### 📦 Dependencies

- ⬆️ Update dependency alpine_3_21/apache2 to v2.4.71-r0 ([`b7ddc65d`](https://github.com/FaserF/hassio-addons/commit/b7ddc65d87905409202f69dfc7c81fb719780a9a))

## 3.4.12 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 3.4.11 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

## 3.4.10 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 3.4.9 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 3.4.8 (2026-10-05)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))
- ⬆️ Update dependency alpine_3_21/apache2 to v2.4.69-r0 ([`d1c8c445`](https://github.com/FaserF/hassio-addons/commit/d1c8c445b53c706b46defec13338154662afee34))

### 🎨 Style

- format repository files with prettier ([`91331581`](https://github.com/FaserF/hassio-addons/commit/9133158127d0eb25088334a34b1f22fb9ec834a7))

## 3.4.7 (2026-08-28)

### ✨ Features

- add missing default_ssl_conf assignment in cont-init scripts (#1026) ([`e4ebc965`](https://github.com/FaserF/hassio-addons/commit/e4ebc9657cfacb3aca871973db9c2223bd76db17))

## 3.4.6 (2026-08-28)

### 🐛 Bug Fixes

- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.3](https://github.com/hassio-addons/addon-base/releases/tag/21.0.3) ([`00265df2`](https://github.com/FaserF/hassio-addons/commit/00265df231b32c916e0470852ef907b2d942b8d4))

### 🚀 Other

- Standardize log_level configuration and handling across all add-ons ([`7ddda206`](https://github.com/FaserF/hassio-addons/commit/7ddda206529ef9453a58d36af03969ed975a8e66))

## 3.4.5 (2026-08-19)

### ✨ Features

- add Google Antigravity Usage monitor addon ([`81495c890`](https://github.com/FaserF/hassio-addons/commit/81495c890a4d15605f44d0ac5c30ff2b85db4dd0))
- Github availablity check ([`8a5c7967f`](https://github.com/FaserF/hassio-addons/commit/8a5c7967fe45a835d4763dcde8afa26c8048c502))

### 🐛 Bug Fixes

- replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([`e74d22d66`](https://github.com/FaserF/hassio-addons/commit/e74d22d66be715d3ea2efad6e4919b70bf4a81ce))
- harden parameter expansion in startup banner for set -u strict mode ([`cb8ad15bd`](https://github.com/FaserF/hassio-addons/commit/cb8ad15bd5df93dd1da6081ac20ab2332f4d3b29))
- use safe expansion \ for set -u compatibility ([`560bc0fce`](https://github.com/FaserF/hassio-addons/commit/560bc0fce19cd258f025a328ffd5f6addd78f688))
- add restart loop protection to startup banners and fix gt import error ([`da3008348`](https://github.com/FaserF/hassio-addons/commit/da3008348fc12ea389004b10665cbae4d7a8e112))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`cff617636`](https://github.com/FaserF/hassio-addons/commit/cff61763699487bc020cab1735cafd22ebd6f0cf))
- update icons and convert logos to official landscape banners ([`e6d061bd8`](https://github.com/FaserF/hassio-addons/commit/e6d061bd8292ae6ca473fa21a2e55d5e5f4e70ea))

### 🎨 Style

- auto-format all markdown files with prettier ([`dcb0fdb12`](https://github.com/FaserF/hassio-addons/commit/dcb0fdb122b3a0f84290853ec4d9055daf63446c))

### 🚀 Other

- small docs fixes ([`8a8b58d44`](https://github.com/FaserF/hassio-addons/commit/8a8b58d44760a619a7131f64fc43295115765368))

## 3.4.4 (2026-07-31)

### ✨ Features

- add detailed logging for supervisor discovery registration ([`23938877`](https://github.com/FaserF/hassio-addons/commit/23938877df652a091cf26d4f7f5e3d37f4e533e3))
- trigger supervisor discovery for webserver_app during addon startup ([`bc5834be`](https://github.com/FaserF/hassio-addons/commit/bc5834be812484c75b0aae2deef4bc9e391b6f63))
- add discovery key for webserver_app to webserver config.yaml files ([`0e554dc1`](https://github.com/FaserF/hassio-addons/commit/0e554dc1df72a9c693ff197cf25dcf784adaccff))

### 🐛 Bug Fixes

- CI hadolint linter fixes ([`44ea2cc0`](https://github.com/FaserF/hassio-addons/commit/44ea2cc0151b77d64b24e83eacfe2fff00be618d))
- small fix for integration management ([`dc589881`](https://github.com/FaserF/hassio-addons/commit/dc589881ae3bfc7b0234759f816d2e42963559aa))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.1](https://github.com/hassio-addons/addon-base/releases/tag/21.0.1) [skip-tests] ([`094ebba0`](https://github.com/FaserF/hassio-addons/commit/094ebba0fdc857838145fd802b3f0fc04af829a1))

### 🚀 Other

- replace deprecated map commands ([`13e55395`](https://github.com/FaserF/hassio-addons/commit/13e553958efef24d58296f33f9f9e3893ae8bcf2))

## 3.4.3 (2026-07-10)

### 📦 Dependencies

- ⬆️ Update dependency alpine_3_21/apache2 to v2.4.68-r0 [skip-tests] ([`dfa17d68`](https://github.com/FaserF/hassio-addons/commit/dfa17d6866a28877cf39cd611554b22371e957d6))

## 3.4.2 (2026-06-29)

### 🐛 Bug Fixes

- mod_rewrite & .htaccess usage ([`4bcae452`](https://github.com/FaserF/hassio-addons/commit/4bcae4529e7823d4c0fcc43c66f3d3ab648bd15d))
- fix shellcheck SC2001 & directory check for manifest.json ([`23b985f6`](https://github.com/FaserF/hassio-addons/commit/23b985f617fac95390f6d3ff04130459fee5de1a))

### 📦 Dependencies

- update integration links in standardization script and regenerate readmes ([`3645d7f9`](https://github.com/FaserF/hassio-addons/commit/3645d7f96b6d6890e311acce4b5983da25e0e9c3))
- download integrations from release zips and update workflows ([`d1b640b8`](https://github.com/FaserF/hassio-addons/commit/d1b640b86f729bf90fae51fe101553aa2010d1d0))

## 3.4.1 (2026-06-17)

### 🚀 Other

- fix ssl cert usage in webserver addons #845 ([`052678eb`](https://github.com/FaserF/hassio-addons/commit/052678eb49bd814b8cfcdd9f88f4a5c3446cfa5c))

## 3.4.0 (2026-06-16)

### 📦 Dependencies

- ⬆️ Update Add-on base images to v21 [skip-tests] ([`2efc4ca0`](https://github.com/FaserF/hassio-addons/commit/2efc4ca058bca977cf5667d3778a6232d45b3ab2))

## 3.3.3 (2026-06-04)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.1](https://github.com/hassio-addons/addon-base/releases/tag/20.1.1) [skip-tests] ([`c798075a`](https://github.com/FaserF/hassio-addons/commit/c798075ac062595a2e1a91754ab9768b47f20c46))

### 🚀 Other

- fixed permissions needed for wordpress #808 ([`8c8ac443`](https://github.com/FaserF/hassio-addons/commit/8c8ac4434e60140d5244fb665b19cc69138786f7))
- fix addon integration webserver access ([`6b15dd81`](https://github.com/FaserF/hassio-addons/commit/6b15dd81d4ea1328e1bdbc3a6b8a0b99cd666948))

## 3.3.2 (2026-05-06)

### 📦 Dependencies

- ⬆️ Update dependency alpine_3_21/apache2 to v2.4.67-r0 [skip-tests] ([`69bbe225`](https://github.com/FaserF/hassio-addons/commit/69bbe2259decb5dae5c70aa9788c2d68b5aea5ca))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.0](https://github.com/hassio-addons/addon-base/releases/tag/20.1.0) [skip-tests] ([`709f7882`](https://github.com/FaserF/hassio-addons/commit/709f7882b67adc67ab6f64370f1d900e9a71b2e1))
- fix docker build for musl dependency ([`5c5d45ee`](https://github.com/FaserF/hassio-addons/commit/5c5d45eee91ef4223b5feae85b87011977406dd5))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.3](https://github.com/hassio-addons/addon-base/releases/tag/20.0.3) [skip-tests] ([`d765bff1`](https://github.com/FaserF/hassio-addons/commit/d765bff148faae0ef9dfe1a7a4634b4fdc598592))

### 🚀 Other

- fix docker build ([`db25a412`](https://github.com/FaserF/hassio-addons/commit/db25a4124eab24641d43807fc7b97df694d6e758))
- fix docker build in newer alpine version ([`86bfc25f`](https://github.com/FaserF/hassio-addons/commit/86bfc25fa7528eba34bf57b1eb9a40fb62dba0a5))
- fix docker build in newer alpine version ([`7a040ec8`](https://github.com/FaserF/hassio-addons/commit/7a040ec8304f4f6ffc2a5dbbcc237ef19e9aca10))
- fix docker build in newer alpine version ([`5b16a957`](https://github.com/FaserF/hassio-addons/commit/5b16a9578186b7e8db6093a2bb0d8732a84ee409))
- fix docker build in newer alpine version ([`eda4f94b`](https://github.com/FaserF/hassio-addons/commit/eda4f94b008875be19eb4708ce0969f42f9a1050))

## 3.3.1 (2026-04-09)

### ✨ Features

- New HA Integration for Apache2 & NGINX ([`168b816f`](https://github.com/FaserF/hassio-addons/commit/168b816f5804531e5d7c94eaf4027c422f6771c3))

### 🐛 Bug Fixes

- robust ingress auth and restore /apps/ links ([`1ec04eb3`](https://github.com/FaserF/hassio-addons/commit/1ec04eb3bebea8dcbf983d9d6340d303be6af7d7))
- resolve link validation 404s and typos ([`5c06b173`](https://github.com/FaserF/hassio-addons/commit/5c06b17353ff711a1c9f526ac51f4f8631c76007))

### 📦 Dependencies

- ⬆️ Update Add-on base images [skip-tests] (#713) ([`9e108e8f`](https://github.com/FaserF/hassio-addons/commit/9e108e8f57386150d955808ab69abf14fca64c0e))
- update home-assistant.io/addons/ to /apps/ and remove ignore ([`35318ec8`](https://github.com/FaserF/hassio-addons/commit/35318ec8f6d1c5be470aace8f13a1ac617fd9b85))
- Update README information with support info ([`c70fff01`](https://github.com/FaserF/hassio-addons/commit/c70fff01378d531e3dffc35dc2bf94b49237f541))

### 🚀 Other

- fix HA list usage ([`e4636cd1`](https://github.com/FaserF/hassio-addons/commit/e4636cd1b2a8e60b1a3c23523b8d08a1a22c24b2))
- HA list interpretation fixes ([`4159d335`](https://github.com/FaserF/hassio-addons/commit/4159d33573e37cd633c097935a3efa47c84f1728))
- app version injection improvements ([`63580a20`](https://github.com/FaserF/hassio-addons/commit/63580a201a16724ac7712b1ed52c4f195ab05fe4))
- use docker WORKDIR ([`928d223a`](https://github.com/FaserF/hassio-addons/commit/928d223a27fbdae3e6e0db8a5d37ef13416e6d6b))
- remove default config values ([`74346eb7`](https://github.com/FaserF/hassio-addons/commit/74346eb75c99ea420ce8494ad59512c1507cb24f))
- Add stage tags ([`75528e61`](https://github.com/FaserF/hassio-addons/commit/75528e6193a0ce55537d2f89fe6069a703f7da88))
- Webserver Integration improvements ([`3fb4a0e6`](https://github.com/FaserF/hassio-addons/commit/3fb4a0e6b86829f056f3c74fdc0127c314afa674))
- fix integration deployment ([`e27dd2c5`](https://github.com/FaserF/hassio-addons/commit/e27dd2c59c529886d7aa4513010aebf66c9c9815))
- track apache2 releases ([`d41941f4`](https://github.com/FaserF/hassio-addons/commit/d41941f47d91bc8b82fb3c2ab94f142d3bc99fe8))
- fixes for new webserver integration ([`5e1439dd`](https://github.com/FaserF/hassio-addons/commit/5e1439dd399069225f4dcbcc9494000134b8efe0))
- app code quality improvements ([`f25fbc72`](https://github.com/FaserF/hassio-addons/commit/f25fbc72ebd57406b16f106c94497e3510ac6bff))
- more small linter improvements ([`c1c2a452`](https://github.com/FaserF/hassio-addons/commit/c1c2a4528971f3fdc96892b37f5f6af6ae246c43))
- linter fixes & improved default app banner ([`19bc94d9`](https://github.com/FaserF/hassio-addons/commit/19bc94d9e306bb9f425a2a96bbb94dc47809cead))
- security & docs improvements codeql ([`a4a06f09`](https://github.com/FaserF/hassio-addons/commit/a4a06f09bab3956a81fe1dc81bf3ce991e3c83d1))
- small fixes & linter improvements ([`33150324`](https://github.com/FaserF/hassio-addons/commit/331503241aa11ccfb398a6cbf5b850aeec084ef2))

## 3.3.0 (2026-01-29)

### 📦 Dependencies

- fix App startups after base image update 20.0.0 (#617) [skip-tests] ([`04c90f6d`](https://github.com/FaserF/hassio-addons/commit/04c90f6d2ea1a75af00b8f6d80ed170271f144d1))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.1](https://github.com/hassio-addons/app-base/releases/tag/v20.0.1) [skip-tests] (#618) ([`62a7ed57`](https://github.com/FaserF/hassio-addons/commit/62a7ed5794451961add1f8ec065f5cbe863d1623))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v20 [skip-tests] (#616) ([`09e8340b`](https://github.com/FaserF/hassio-addons/commit/09e8340b06c4263037fab6cf6d90fc913c7f99d5))

### 📝 Documentation

- Readme improvements ([`8a12ebd4`](https://github.com/FaserF/hassio-addons/commit/8a12ebd40149adb39f056b7dc3e10f1dd02853cb))

### 🚀 Other

- fix log level var ([`7f85096a`](https://github.com/FaserF/hassio-addons/commit/7f85096a73b11ea48fa87150def32425ea1e4807))
- standardized log level handling between Apps ([`cf4bc264`](https://github.com/FaserF/hassio-addons/commit/cf4bc264edca7956fb4ae13ae76b22c8c5afafac))

## 3.2.1 (2026-01-14)

### 🚀 Other

- fix /media access for apache2 #583 ([`2ef9e134`](https://github.com/FaserF/hassio-addons/commit/2ef9e134882919bc263954438e8c279a75eb2532))
- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))
- small fixes ([`60c5ddf4`](https://github.com/FaserF/hassio-addons/commit/60c5ddf4fede8242031082aa8e7fa0d057c0087f))

## 3.2.0 (2026-01-11)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`1838d16f`](https://github.com/FaserF/hassio-addons/commit/1838d16fd800bde467c70b033ad03e9e600e2891))
- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`cdc7143c`](https://github.com/FaserF/hassio-addons/commit/cdc7143ca2531fdf41778e43e852faee4cd49880))

### ✨ Features

- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))

### 🚀 Other

- Improved database reset logic and resolved CI pipeline issues ([`fc27cc3b`](https://github.com/FaserF/hassio-addons/commit/fc27cc3bee4a9a34fd573f38e870ff921b3f7d3d))
- Resolved CI workflow deployment errors ([`4e31bcdc`](https://github.com/FaserF/hassio-addons/commit/4e31bcdc3025f30797b5ce1f0b220d06b22db35f))

### 📌 Release Note

- new db reset option & log level improved/added

## 3.1.4 (2026-01-10)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`b8c86b04`](https://github.com/FaserF/hassio-addons/commit/b8c86b04f6c1aa1763bf7c7c57072bd2b7591b10))

### 🚀 Other

- General maintenance and configuration refinements ([`60c5ddf4`](https://github.com/FaserF/hassio-addons/commit/60c5ddf4fede8242031082aa8e7fa0d057c0087f))

### 📌 Release Note

- general background fixes and stability improvements

## 3.1.3 (2026-01-10)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`ad9c556b`](https://github.com/FaserF/hassio-addons/commit/ad9c556bd9738f7ed077b08e2fbbf19a17acc342))

### 🚀 Other

- Fixed CI build pipeline issues ([`97345da9`](https://github.com/FaserF/hassio-addons/commit/97345da944580528955f6e0d0263cd86e2c27cc4))

### 📌 Release Note

- general App improvements & startup fixes

## 3.1.2 (2026-01-09)

### 📦 Dependencies

- 🚀 release(n8n): version bump [skip-tests] ([`09fb196`](https://github.com/FaserF/hassio-addons/commit/09fb1968338774fcd193caa4e33f80a7cb5cad81))

### 📌 Release Note

- bug fixes and startup improvements

## 3.1.1 (2026-01-09)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`72718f5`](https://github.com/FaserF/hassio-addons/commit/72718f5cfc149f65ec936797326b6782ef996461))

### 📌 Release Note

- General App structure improvements and startup bug fixes

## 3.1.0 (2026-01-06)

### 📦 Dependencies

- Update run.sh ([`b3fc648`](https://github.com/FaserF/hassio-addons/commit/b3fc648923c63183c25fd720abd47c88112bc5b3))

### 📌 Release Note

- Manual release via Orchestrator

## 3.0.0 (2026-01-03)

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
