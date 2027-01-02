# Changelog

## 2.5.1-dev-20261231-1941-ba1c8b6 (2027-01-02)

> 🚀 **Latest Edge Update Trigger:** **security: Add request timeouts, drop shell=True, fix dead doc links ([#1667](https://github.com/FaserF/hassio-addons/issues/1667))** ([`a3c0ee0fb`](https://github.com/FaserF/hassio-addons/commit/a3c0ee0fb))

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
- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))

## 2.5.0 (2026-12-17)

- Manual release via Orchestrator

## 2.4.11 (2026-12-09)

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/pull/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 2.4.10 (2026-11-21)

### 🐛 Bug Fixes

- enforce patched nginx for CVE-2026-123007 across 10 addons ([`2aa47a45`](https://github.com/FaserF/hassio-addons/commit/2aa47a4566f54f2634f53dd87bfa1f46cf707e7c))

### 📌 Release Note

- Security: enforce patched nginx (>=1.28.3-r8 / >=1.30.7-r0 / >=1.26.3-3+deb13u11) against CVE-2026-123007

## 2.4.9 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 2.4.8 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

## 2.4.7 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 2.4.6 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 2.4.5 (2026-10-05)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))

## 2.4.4 (2026-08-28)

### 🐛 Bug Fixes

- migrate user bundles from s6-rc.d to user-bundles.d to fix deprecation warning ([`73156ded`](https://github.com/FaserF/hassio-addons/commit/73156ded6152ca7cab2e34950ec95461dd4fb4dd))
- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.3](https://github.com/hassio-addons/addon-base/releases/tag/21.0.3) ([`00265df2`](https://github.com/FaserF/hassio-addons/commit/00265df231b32c916e0470852ef907b2d942b8d4))

### 🚀 Other

- Standardize log_level configuration and handling across all add-ons ([`7ddda206`](https://github.com/FaserF/hassio-addons/commit/7ddda206529ef9453a58d36af03969ed975a8e66))

## 2.4.3 (2026-08-19)

### ✨ Features

- add Google Antigravity Usage monitor addon ([`81495c890`](https://github.com/FaserF/hassio-addons/commit/81495c890a4d15605f44d0ac5c30ff2b85db4dd0))

### 🐛 Bug Fixes

- convert pseudo-PNG jpeg images to genuine PNG format and improve autofix ([`9803f56c2`](https://github.com/FaserF/hassio-addons/commit/9803f56c2606138cf0e41de1c02368cf2b32566c))
- replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([`e74d22d66`](https://github.com/FaserF/hassio-addons/commit/e74d22d66be715d3ea2efad6e4919b70bf4a81ce))
- harden parameter expansion in startup banner for set -u strict mode ([`cb8ad15bd`](https://github.com/FaserF/hassio-addons/commit/cb8ad15bd5df93dd1da6081ac20ab2332f4d3b29))
- use safe expansion \ for set -u compatibility ([`560bc0fce`](https://github.com/FaserF/hassio-addons/commit/560bc0fce19cd258f025a328ffd5f6addd78f688))
- add restart loop protection to startup banners and fix gt import error ([`da3008348`](https://github.com/FaserF/hassio-addons/commit/da3008348fc12ea389004b10665cbae4d7a8e112))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`cff617636`](https://github.com/FaserF/hassio-addons/commit/cff61763699487bc020cab1735cafd22ebd6f0cf))
- update icons and convert logos to official landscape banners ([`e6d061bd8`](https://github.com/FaserF/hassio-addons/commit/e6d061bd8292ae6ca473fa21a2e55d5e5f4e70ea))

## 2.4.2 (2026-07-31)

### 🐛 Bug Fixes

- CI hadolint linter fixes ([`44ea2cc0`](https://github.com/FaserF/hassio-addons/commit/44ea2cc0151b77d64b24e83eacfe2fff00be618d))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.1](https://github.com/hassio-addons/addon-base/releases/tag/21.0.1) [skip-tests] ([`094ebba0`](https://github.com/FaserF/hassio-addons/commit/094ebba0fdc857838145fd802b3f0fc04af829a1))

## 2.4.1 (2026-07-28)

### 📦 Dependencies

- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.23 [skip-tests] (#924) [skip-tests] ([`893993ef`](https://github.com/FaserF/hassio-addons/commit/893993ef0f8f47167e9d9189fc31806ab91009d1))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.22 [skip-tests] (#923) [skip-tests] ([`c9297b3f`](https://github.com/FaserF/hassio-addons/commit/c9297b3fb79f4a223915ce0723cad5b4e10253ea))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.21 [skip-tests] (#917) [skip-tests] ([`7f9655fe`](https://github.com/FaserF/hassio-addons/commit/7f9655fed0702d05d230ddfe41e68d30bddd89e8))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.20 [skip-tests] (#915) [skip-tests] ([`eaeb33f3`](https://github.com/FaserF/hassio-addons/commit/eaeb33f39a90707398b40c70a32f72e3810630d8))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.19 [skip-tests] (#912) [skip-tests] ([`d49b2b47`](https://github.com/FaserF/hassio-addons/commit/d49b2b47ae38dbd4b719f31d65232f3afde1dfc1))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.18 [skip-tests] (#878) [skip-tests] ([`e666e091`](https://github.com/FaserF/hassio-addons/commit/e666e091ec3973cddde9a1392a9274b52d07fb3e))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.17 [skip-tests] (#865) [skip-tests] ([`8f44ee83`](https://github.com/FaserF/hassio-addons/commit/8f44ee83db26f21a425c705144ae18b323fbc92c))

## 2.4.0 (2026-06-16)

### 📦 Dependencies

- ⬆️ Update Add-on base images to v21 [skip-tests] ([`2efc4ca0`](https://github.com/FaserF/hassio-addons/commit/2efc4ca058bca977cf5667d3778a6232d45b3ab2))

## 2.3.5 (2026-06-15)

### 📦 Dependencies

- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.15 [skip-tests] ([`d8b1dac7`](https://github.com/FaserF/hassio-addons/commit/d8b1dac7934f89b4e8e94142585606489e49179a))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.14 [skip-tests] (#830) [skip-tests] ([`f6818553`](https://github.com/FaserF/hassio-addons/commit/f6818553c83a9d28a9e4e35040f4b1c9b5db360d))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.13 [skip-tests] (#828) [skip-tests] ([`382e1d93`](https://github.com/FaserF/hassio-addons/commit/382e1d9359bdaedd3631f6d8ed0bfd2976a9e15c))

## 2.3.4 (2026-06-04)

### 📦 Dependencies

- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.11 [skip-tests] ([`ef2d7854`](https://github.com/FaserF/hassio-addons/commit/ef2d785446b4906db28cac6d1441bbfc2afdbbc7))

## 2.3.3 (2026-05-21)

### 📦 Dependencies

- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.5 [skip-tests] ([`f57d0ffa`](https://github.com/FaserF/hassio-addons/commit/f57d0ffa6c723821195666d6779d4523dfb667fd))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.1](https://github.com/hassio-addons/addon-base/releases/tag/20.1.1) [skip-tests] ([`c798075a`](https://github.com/FaserF/hassio-addons/commit/c798075ac062595a2e1a91754ab9768b47f20c46))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.3 [skip-tests] (#788) [skip-tests] ([`fd429afa`](https://github.com/FaserF/hassio-addons/commit/fd429afadc4018b6a8d7a5fe53213c0b2445310a))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.0](https://github.com/hassio-addons/addon-base/releases/tag/20.1.0) [skip-tests] ([`709f7882`](https://github.com/FaserF/hassio-addons/commit/709f7882b67adc67ab6f64370f1d900e9a71b2e1))
- fix docker build for musl dependency ([`5c5d45ee`](https://github.com/FaserF/hassio-addons/commit/5c5d45eee91ef4223b5feae85b87011977406dd5))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.3](https://github.com/hassio-addons/addon-base/releases/tag/20.0.3) [skip-tests] ([`d765bff1`](https://github.com/FaserF/hassio-addons/commit/d765bff148faae0ef9dfe1a7a4634b4fdc598592))

### 🚀 Other

- CI supervisor test fixes ([`c5acd8a5`](https://github.com/FaserF/hassio-addons/commit/c5acd8a53079cd4b2d746699c397cc3499e47613))
- fix docker build ([`db25a412`](https://github.com/FaserF/hassio-addons/commit/db25a4124eab24641d43807fc7b97df694d6e758))
- fix docker build in newer alpine version ([`7a040ec8`](https://github.com/FaserF/hassio-addons/commit/7a040ec8304f4f6ffc2a5dbbcc237ef19e9aca10))

## 2.3.2 (2026-04-11)

### 📦 Dependencies

- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.2 [skip-tests] ([`47816cb1`](https://github.com/FaserF/hassio-addons/commit/47816cb12c602a1fc7b2b8f175b32c4eadab3abb))

## 2.3.1 (2026-04-09)

### 🐛 Bug Fixes

- robust ingress auth and restore /apps/ links ([`1ec04eb3`](https://github.com/FaserF/hassio-addons/commit/1ec04eb3bebea8dcbf983d9d6340d303be6af7d7))
- resolve link validation 404s and typos ([`5c06b173`](https://github.com/FaserF/hassio-addons/commit/5c06b17353ff711a1c9f526ac51f4f8631c76007))

### 📦 Dependencies

- ⬆️ Update Add-on base images [skip-tests] (#713) ([`9e108e8f`](https://github.com/FaserF/hassio-addons/commit/9e108e8f57386150d955808ab69abf14fca64c0e))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.1 [skip-tests] (#726) [skip-tests] ([`2c3d00d9`](https://github.com/FaserF/hassio-addons/commit/2c3d00d97085e671e69bf94deb87ad5acde73aab))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.63.0 [skip-tests] (#725) [skip-tests] ([`1e3dace2`](https://github.com/FaserF/hassio-addons/commit/1e3dace2227a52a0abd70d71b51ef46e5f2b0a5b))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.62.2 [skip-tests] (#710) [skip-tests] ([`7428a46e`](https://github.com/FaserF/hassio-addons/commit/7428a46ea448f86e883b74299d8183676e5d8dee))
- update home-assistant.io/addons/ to /apps/ and remove ignore ([`35318ec8`](https://github.com/FaserF/hassio-addons/commit/35318ec8f6d1c5be470aace8f13a1ac617fd9b85))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.62.1 [skip-tests] ([`f0e95f3e`](https://github.com/FaserF/hassio-addons/commit/f0e95f3ebec1a14f7c4fc3e590a61f4a03ab76b6))
- Update README information with support info ([`c70fff01`](https://github.com/FaserF/hassio-addons/commit/c70fff01378d531e3dffc35dc2bf94b49237f541))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.57.0 [skip-tests] (#632) [skip-tests] ([`677bd541`](https://github.com/FaserF/hassio-addons/commit/677bd54134d224a15f46943a293dc93b54549843))

### 🚀 Other

- fix HA list usage ([`e4636cd1`](https://github.com/FaserF/hassio-addons/commit/e4636cd1b2a8e60b1a3c23523b8d08a1a22c24b2))
- HA list interpretation fixes ([`4159d335`](https://github.com/FaserF/hassio-addons/commit/4159d33573e37cd633c097935a3efa47c84f1728))
- Unix LF fixes ([`7ef9b1f5`](https://github.com/FaserF/hassio-addons/commit/7ef9b1f5723dfdbfcca3cbe2de944538bc095fb9))
- app version injection improvements ([`63580a20`](https://github.com/FaserF/hassio-addons/commit/63580a201a16724ac7712b1ed52c4f195ab05fe4))
- remove default config values ([`74346eb7`](https://github.com/FaserF/hassio-addons/commit/74346eb75c99ea420ce8494ad59512c1507cb24f))
- Add stage tags ([`75528e61`](https://github.com/FaserF/hassio-addons/commit/75528e6193a0ce55537d2f89fe6069a703f7da88))
- fixes for new webserver integration ([`5e1439dd`](https://github.com/FaserF/hassio-addons/commit/5e1439dd399069225f4dcbcc9494000134b8efe0))
- more small linter improvements ([`c1c2a452`](https://github.com/FaserF/hassio-addons/commit/c1c2a4528971f3fdc96892b37f5f6af6ae246c43))
- linter fixes & improved default app banner ([`19bc94d9`](https://github.com/FaserF/hassio-addons/commit/19bc94d9e306bb9f425a2a96bbb94dc47809cead))
- addon startup fixes & improvements ([`7ed60f8c`](https://github.com/FaserF/hassio-addons/commit/7ed60f8c8fbfb387fc602398e191ea2846ade746))
- security & docs improvements codeql ([`a4a06f09`](https://github.com/FaserF/hassio-addons/commit/a4a06f09bab3956a81fe1dc81bf3ce991e3c83d1))
- small fixes & linter improvements ([`33150324`](https://github.com/FaserF/hassio-addons/commit/331503241aa11ccfb398a6cbf5b850aeec084ef2))
- replace basio addon with bashio apps ([`2caaf920`](https://github.com/FaserF/hassio-addons/commit/2caaf920939dbb61243d2ed1e8f63518a3199aa9))
- CI & Linter fixes ([`f14e1e62`](https://github.com/FaserF/hassio-addons/commit/f14e1e6259a33a82f6321be9a71b9b41b0e82ea2))
- Follow new Homeassistant Apps naming ([`a63066b1`](https://github.com/FaserF/hassio-addons/commit/a63066b111f275f9b359bf0e1cea3c49a14fb31c))

## 2.3.0 (2026-01-29)

### 📦 Dependencies

- fix App startups after base image update 20.0.0 (#617) [skip-tests] ([`04c90f6d`](https://github.com/FaserF/hassio-addons/commit/04c90f6d2ea1a75af00b8f6d80ed170271f144d1))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.1](https://github.com/hassio-addons/app-base/releases/tag/v20.0.1) [skip-tests] (#618) ([`62a7ed57`](https://github.com/FaserF/hassio-addons/commit/62a7ed5794451961add1f8ec065f5cbe863d1623))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v20 [skip-tests] (#616) ([`09e8340b`](https://github.com/FaserF/hassio-addons/commit/09e8340b06c4263037fab6cf6d90fc913c7f99d5))

### 📝 Documentation

- Readme improvements ([`8a12ebd4`](https://github.com/FaserF/hassio-addons/commit/8a12ebd40149adb39f056b7dc3e10f1dd02853cb))

## 2.2.4 (2026-01-25)

### 📦 Dependencies

- ⬆️ Update filebrowser/filebrowser Docker tag to v2.56.0 [skip-tests] ([`c76b82ec`](https://github.com/FaserF/hassio-addons/commit/c76b82eca2f924fb2b6244b02c117926d8fb8199))
- ⬆️ Update filebrowser/filebrowser Docker tag to v2.55.0 [skip-tests] ([`bda29b1d`](https://github.com/FaserF/hassio-addons/commit/bda29b1d264f0c095336a3010460eaeefc9b6d9a))
- Update config.yaml ([`27d02ee0`](https://github.com/FaserF/hassio-addons/commit/27d02ee03585ec949cbd82b6112266e2282e8816))
- Update run ([`baa022dc`](https://github.com/FaserF/hassio-addons/commit/baa022dc0350a7a15a5a00464f32a43c5ae8df1a))

### 🚀 Other

- App startup fixes ([`38972b60`](https://github.com/FaserF/hassio-addons/commit/38972b60651d998bc02a73f0aeaf78e7b4a1c159))
- fix ShieldFile App start ([`ad0a4c47`](https://github.com/FaserF/hassio-addons/commit/ad0a4c478e3ca06a672f47eb83b3880af84e67bc))
- small startup fixes ([`2b016551`](https://github.com/FaserF/hassio-addons/commit/2b016551c5bd3c895c9b07a86fdd9cd8ffd99259))
- Paperless & ShieldFile startup fixes ([`159b13a1`](https://github.com/FaserF/hassio-addons/commit/159b13a1325ad6ccb66bce6fa309b17672a76d91))
- small fixes ([`3c2e2123`](https://github.com/FaserF/hassio-addons/commit/3c2e2123127a0cdd48d2c16bdd8d71921d794643))
- startup fixes ([`c2605eb4`](https://github.com/FaserF/hassio-addons/commit/c2605eb42df0ea94125946cfcb2cbaaff4b3b674))
- startup fixes ([`5c1befe7`](https://github.com/FaserF/hassio-addons/commit/5c1befe7d74d5eb842ed654d8a9c7ae5a01fee22))

## 2.2.3 (2026-01-21)

### 📦 Dependencies

- ⬆️ Update filebrowser/filebrowser Docker tag to v2.55.0 [skip-tests] ([`bda29b1d`](https://github.com/FaserF/hassio-addons/commit/bda29b1d264f0c095336a3010460eaeefc9b6d9a))
- Update config.yaml ([`27d02ee0`](https://github.com/FaserF/hassio-addons/commit/27d02ee03585ec949cbd82b6112266e2282e8816))
- Update run ([`baa022dc`](https://github.com/FaserF/hassio-addons/commit/baa022dc0350a7a15a5a00464f32a43c5ae8df1a))
- Update config.yaml ([`9ee758a4`](https://github.com/FaserF/hassio-addons/commit/9ee758a4bacdc46fe5af5188b7fbbb1a9082a2d6))
- Update 01-config.sh ([`c62363b6`](https://github.com/FaserF/hassio-addons/commit/c62363b632ce87660f801652d2815f88a06f816a))
- Update 01-config.sh ([`2b3e0e49`](https://github.com/FaserF/hassio-addons/commit/2b3e0e495835d63268721aedaed4410fd174eb9d))
- Update run ([`0cef4e26`](https://github.com/FaserF/hassio-addons/commit/0cef4e2650c4ab7044469e4a4c8aa2b94bcc0da3))

### 🚀 Other

- small startup fixes ([`2b016551`](https://github.com/FaserF/hassio-addons/commit/2b016551c5bd3c895c9b07a86fdd9cd8ffd99259))
- Paperless & ShieldFile startup fixes ([`159b13a1`](https://github.com/FaserF/hassio-addons/commit/159b13a1325ad6ccb66bce6fa309b17672a76d91))
- small fixes ([`3c2e2123`](https://github.com/FaserF/hassio-addons/commit/3c2e2123127a0cdd48d2c16bdd8d71921d794643))
- startup fixes ([`c2605eb4`](https://github.com/FaserF/hassio-addons/commit/c2605eb42df0ea94125946cfcb2cbaaff4b3b674))
- startup fixes ([`5c1befe7`](https://github.com/FaserF/hassio-addons/commit/5c1befe7d74d5eb842ed654d8a9c7ae5a01fee22))

## 2.2.2 (2026-01-19)

### 📦 Dependencies

- ⬆️ Update filebrowser/filebrowser Docker tag to v2.55.0 [skip-tests] ([`bda29b1d`](https://github.com/FaserF/hassio-addons/commit/bda29b1d264f0c095336a3010460eaeefc9b6d9a))
- Update config.yaml ([`27d02ee0`](https://github.com/FaserF/hassio-addons/commit/27d02ee03585ec949cbd82b6112266e2282e8816))
- Update run ([`baa022dc`](https://github.com/FaserF/hassio-addons/commit/baa022dc0350a7a15a5a00464f32a43c5ae8df1a))
- Update config.yaml ([`9ee758a4`](https://github.com/FaserF/hassio-addons/commit/9ee758a4bacdc46fe5af5188b7fbbb1a9082a2d6))
- Update 01-config.sh ([`c62363b6`](https://github.com/FaserF/hassio-addons/commit/c62363b632ce87660f801652d2815f88a06f816a))
- Update 01-config.sh ([`2b3e0e49`](https://github.com/FaserF/hassio-addons/commit/2b3e0e495835d63268721aedaed4410fd174eb9d))
- Update run ([`0cef4e26`](https://github.com/FaserF/hassio-addons/commit/0cef4e2650c4ab7044469e4a4c8aa2b94bcc0da3))

### 🚀 Other

- startup fixes ([`c2605eb4`](https://github.com/FaserF/hassio-addons/commit/c2605eb42df0ea94125946cfcb2cbaaff4b3b674))
- startup fixes ([`5c1befe7`](https://github.com/FaserF/hassio-addons/commit/5c1befe7d74d5eb842ed654d8a9c7ae5a01fee22))
- fix data not being persistent ([`6c82ed03`](https://github.com/FaserF/hassio-addons/commit/6c82ed037bb028cc2aec435e32e97a8c2e763629))
- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))

## 2.2.1 (2026-01-14)

### 📦 Dependencies

- ⬆️ Update filebrowser/filebrowser Docker tag to v2.54.0 [skip-tests] ([`e23174b9`](https://github.com/FaserF/hassio-addons/commit/e23174b9433955ca37383959a10c0415c6c4e883))

### 🚀 Other

- fix data not being persistent ([`6c82ed03`](https://github.com/FaserF/hassio-addons/commit/6c82ed037bb028cc2aec435e32e97a8c2e763629))
- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- handle empty log level variable ([`568bbe5b`](https://github.com/FaserF/hassio-addons/commit/568bbe5bce289563264d87f55e8da35b9d508041))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))
- small fixes ([`60c5ddf4`](https://github.com/FaserF/hassio-addons/commit/60c5ddf4fede8242031082aa8e7fa0d057c0087f))
- small fixes ([`eee371bd`](https://github.com/FaserF/hassio-addons/commit/eee371bd2cdd4bdd588b7bdb88b88da8440bd50b))

## 2.2.0 (2026-01-11)

### 📦 Dependencies

- ⬆️ Update filebrowser/filebrowser Docker tag to v2.54.0 [skip-tests] ([`e23174b9`](https://github.com/FaserF/hassio-addons/commit/e23174b9433955ca37383959a10c0415c6c4e883))

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`cdc7143c`](https://github.com/FaserF/hassio-addons/commit/cdc7143ca2531fdf41778e43e852faee4cd49880))

### 🚀 Other

- handle empty log level variable ([`568bbe5b`](https://github.com/FaserF/hassio-addons/commit/568bbe5bce289563264d87f55e8da35b9d508041))
- more CI fixes & App db reset improvements ([`fc27cc3b`](https://github.com/FaserF/hassio-addons/commit/fc27cc3bee4a9a34fd573f38e870ff921b3f7d3d))
- CI fixes ([`4e31bcdc`](https://github.com/FaserF/hassio-addons/commit/4e31bcdc3025f30797b5ce1f0b220d06b22db35f))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))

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

- auto-fix (markdownlint) ([`76627718`](https://github.com/FaserF/hassio-addons/commit/76627718926bad95b6026be385485648e8e30910))
- auto-fix (prettier,markdownlint) ([`c131116b`](https://github.com/FaserF/hassio-addons/commit/c131116bf2575bad626217b689a41dddcca29313))
- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`ad9c556b`](https://github.com/FaserF/hassio-addons/commit/ad9c556bd9738f7ed077b08e2fbbf19a17acc342))

### 🚀 Other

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

- auto-fix (shfmt, black, isort, prettier, markdownlint) ([`72718f5`](https://github.com/FaserF/hassio-addons/commit/72718f5cfc149f65ec936797326b6782ef996461))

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

## 1.0.15 (2026-01-03)

- Bump version to 1.0.15

## 1.0.14

- Added support for multiple users via list format in configuration.
- **Breaking Change**: The `username` and `password` options have been replaced by the `users` list.
- Improved documentation with multi-user examples.

## 1.0.13

- Fixed `filebrowser users update` syntax error ("accepts 1 arg, received 2").
- Now correctly uses `--password` flag for updates.

## 1.0.12

- Changed Dockerfile `ENTRYPOINT` to `["/run.sh"]` to completely override S6 initialization.

## 1.0.11

- Switched Base Image to standard `ghcr.io/home-assistant/amd64-base:alpine` to
  resolve S6 overlay conflicts.
- This aligns the execution environment with other working Apps (like Solumati).

## 1.0.10

- Added `ENTRYPOINT []` to Dockerfile to guarantee S6 overlay is disabled.

## 1.0.9

- Refactored startup to use direct `CMD` execution instead of S6 services to
  definitively resolve PID 1 errors.
- **Note**: This requires a manual `git push` to take effect.

## 1.0.8

- Added debug logging to verify execution of new script version.

## 1.0.7

- Re-release to ensure manual environment loading fix is propagated.

## 1.0.6

- Implemented manual environment loading to fix PID 1 error while maintaining
  Supervisor API access.

## 1.0.5

- Removed `with-contenv` from shebang to permanently resolve the
  "s6-overlay-suexec: fatal: can only run as pid 1" error.

## 1.0.4

- Refactored startup to use S6 legacy services (services.d) properly,
  fixing PID 1 error.

## 1.0.3

- Fixed s6-overlay-suexec "can only run as pid 1" error by adding `init: false`

## 1.0.1 & 1.0.2

- **Fix**: Critical startup fix. Refactored Container structure (CMD vs S6
  services.d) to resolve s6 loop error.

## 1.0.0

- Initial release
