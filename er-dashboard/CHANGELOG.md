# Changelog

## 1.5.1-dev-20261231-1941-ba1c8b6 (2027-01-02)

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

## 1.5.0 (2026-12-17)

- Manual release via Orchestrator

## 1.4.17 (2026-12-09)

### 🐛 Bug Fixes

- **ci,er-dashboard:** Fix multi-service boot-loop protection and supervisor CI timeouts ([b13d101f](https://github.com/FaserF/hassio-addons/commit/b13d101f))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/pull/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 1.4.16 (2026-11-21)

### 🐛 Bug Fixes

- enforce patched nginx for CVE-2026-123007 across 10 addons ([`2aa47a45`](https://github.com/FaserF/hassio-addons/commit/2aa47a4566f54f2634f53dd87bfa1f46cf707e7c))

### 📌 Release Note

- Security: enforce patched nginx (>=1.28.3-r8 / >=1.30.7-r0 / >=1.26.3-3+deb13u11) against CVE-2026-123007

## 1.4.15 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 1.4.14 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))
- ⬆️ Update ER-Startseite to v2026.10.2 (#1248) ([`ee546a0c`](https://github.com/FaserF/hassio-addons/commit/ee546a0cf20318f3647ccce1497c9d9f3ed8a299))

## 1.4.13 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 1.4.12 (2026-10-23)

### 📦 Dependencies

- ⬆️ Update ER-Startseite to v2026.10.1 (#1226) ([`ed243b18`](https://github.com/FaserF/hassio-addons/commit/ed243b18a4fa58488ec14dc874cf74ff45d597d0))

## 1.4.11 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 1.4.10 (2026-10-05)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))

## 1.4.9 (2026-08-28)

### 🐛 Bug Fixes

- migrate user bundles from s6-rc.d to user-bundles.d to fix deprecation warning ([`73156ded`](https://github.com/FaserF/hassio-addons/commit/73156ded6152ca7cab2e34950ec95461dd4fb4dd))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.3](https://github.com/hassio-addons/addon-base/releases/tag/21.0.3) ([`00265df2`](https://github.com/FaserF/hassio-addons/commit/00265df231b32c916e0470852ef907b2d942b8d4))

## 1.4.8 (2026-08-23)

### ✨ Features

- added missing build dependencies ([`3d59c3f0`](https://github.com/FaserF/hassio-addons/commit/3d59c3f02d9268ba16747e8fc931bf034711e9fe))

### 🐛 Bug Fixes

- fix docker build ([`8e2241ab`](https://github.com/FaserF/hassio-addons/commit/8e2241ab0e45aca34b401ffb4805525ec412b8ee))
- fix docker build ([`124f0852`](https://github.com/FaserF/hassio-addons/commit/124f0852fa757d0e2e761ea44a54b6e224c4507d))
- pass PGPASSWORD to pg_upgrade ([`d7a15a98`](https://github.com/FaserF/hassio-addons/commit/d7a15a9854c208923007c5290b5d1ffb8ae0746e))
- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))

### 📦 Dependencies

- ⬆️ Update ER-Startseite to v2026.8.5 (#1004) ([`d358807f`](https://github.com/FaserF/hassio-addons/commit/d358807fa91694dca01285916ffc98e84e8b4894))

### 🚀 Other

- Standardize log_level configuration and handling across all add-ons ([`7ddda206`](https://github.com/FaserF/hassio-addons/commit/7ddda206529ef9453a58d36af03969ed975a8e66))

## 1.4.7 (2026-08-19)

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
- ⬆️ Update ER-Startseite to v2026.8.4 (#964) ([`137124113`](https://github.com/FaserF/hassio-addons/commit/13712411389e119c0536e38cf1f7f742e225bf5c))
- ⬆️ Update ER-Startseite to v2026.8.3 (#957) ([`b75293d8c`](https://github.com/FaserF/hassio-addons/commit/b75293d8cd5b98d03f157ca1ba3cf3fcaee3f51d))

### 🚀 Other

- docker build fixes ([`cbd59e1eb`](https://github.com/FaserF/hassio-addons/commit/cbd59e1eb580a004fee7bc6451d76e6a23ec3a49))

## 1.4.6 (2026-08-04)

### 📦 Dependencies

- ⬆️ Update ER-Startseite to v2026.8.2 (#950) ([`4cfe6d2e`](https://github.com/FaserF/hassio-addons/commit/4cfe6d2e911eaf0cc3f3d64656e9939ba1930a6b))

## 1.4.5 (2026-08-01)

### 📦 Dependencies

- ⬆️ Update ER-Startseite to v2026.8.1 (#949) ([`b27aeb54`](https://github.com/FaserF/hassio-addons/commit/b27aeb5497d8aa31cf9f48e5e411243a77f3616b))

## 1.4.4 (2026-08-01)

### 📦 Dependencies

- ⬆️ Update ER-Startseite to v2026.7.9 ([`a12491c8`](https://github.com/FaserF/hassio-addons/commit/a12491c89446516aa369c8d2be5d3016fa1e97fb))

## 1.4.3 (2026-07-31)

### 🐛 Bug Fixes

- small workflow fixes ([`8bd241d9`](https://github.com/FaserF/hassio-addons/commit/8bd241d974c7a7e5d3df19857de3b4bab1ceb211))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.1](https://github.com/hassio-addons/addon-base/releases/tag/21.0.1) [skip-tests] ([`094ebba0`](https://github.com/FaserF/hassio-addons/commit/094ebba0fdc857838145fd802b3f0fc04af829a1))
- ⬆️ Update ER-Startseite to v2026.7.8 [skip-tests] (#941) [skip-tests] ([`67515916`](https://github.com/FaserF/hassio-addons/commit/67515916f503906dba13565bbad007c6a4cb3630))

## 1.4.2 (2026-07-30)

### 📦 Dependencies

- ⬆️ Update ER-Startseite to v2026.7.7 [skip-tests] (#935) ([`aa144c6e`](https://github.com/FaserF/hassio-addons/commit/aa144c6eea24e48baa617ffb4edb10c922a0fa60))

## 1.4.1 (2026-07-28)

### 📦 Dependencies

- ⬆️ Update ER-Startseite to v2026.7.6 [skip-tests] (#920) ([`fd92416c`](https://github.com/FaserF/hassio-addons/commit/fd92416cdb99663c6293ae8f968025face95cae8))
- ⬆️ Update ER-Startseite to v2026.7.5 [skip-tests] (#916) ([`95f9d9d9`](https://github.com/FaserF/hassio-addons/commit/95f9d9d94deda9e7e9e76d8797a1aed899ec2aa6))
- ⬆️ Update ER-Startseite to v2026.7.3 [skip-tests] (#914) ([`1309e168`](https://github.com/FaserF/hassio-addons/commit/1309e168f5a6660819d5de82f2cdd062c4840134))
- ⬆️ Update ER-Startseite to v2026.7.1 (#913) [skip-tests] ([`ebfd7c4e`](https://github.com/FaserF/hassio-addons/commit/ebfd7c4e79ba0c50aba5a040ba7461500e2121b3))
- small fixes after alpine 3.24 update ([`26f71655`](https://github.com/FaserF/hassio-addons/commit/26f71655a41e1302e9de47e51c2d488c497b0a09))

## 1.4.0 (2026-06-16)

### 📦 Dependencies

- ⬆️ Update Add-on base images to v21 [skip-tests] ([`2efc4ca0`](https://github.com/FaserF/hassio-addons/commit/2efc4ca058bca977cf5667d3778a6232d45b3ab2))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.1](https://github.com/hassio-addons/addon-base/releases/tag/20.1.1) [skip-tests] ([`c798075a`](https://github.com/FaserF/hassio-addons/commit/c798075ac062595a2e1a91754ab9768b47f20c46))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.0](https://github.com/hassio-addons/addon-base/releases/tag/20.1.0) [skip-tests] ([`709f7882`](https://github.com/FaserF/hassio-addons/commit/709f7882b67adc67ab6f64370f1d900e9a71b2e1))
- fix docker build for musl dependency ([`5c5d45ee`](https://github.com/FaserF/hassio-addons/commit/5c5d45eee91ef4223b5feae85b87011977406dd5))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.3](https://github.com/hassio-addons/addon-base/releases/tag/20.0.3) [skip-tests] ([`d765bff1`](https://github.com/FaserF/hassio-addons/commit/d765bff148faae0ef9dfe1a7a4634b4fdc598592))

### 🚀 Other

- CI supervisor test fixes ([`c5acd8a5`](https://github.com/FaserF/hassio-addons/commit/c5acd8a53079cd4b2d746699c397cc3499e47613))
- fix docker build ([`db25a412`](https://github.com/FaserF/hassio-addons/commit/db25a4124eab24641d43807fc7b97df694d6e758))
- fix docker build in newer alpine version ([`86bfc25f`](https://github.com/FaserF/hassio-addons/commit/86bfc25fa7528eba34bf57b1eb9a40fb62dba0a5))

## 1.3.2 (2026-04-09)

### 🐛 Bug Fixes

- robust ingress auth and restore /apps/ links ([`1ec04eb3`](https://github.com/FaserF/hassio-addons/commit/1ec04eb3bebea8dcbf983d9d6340d303be6af7d7))
- resolve link validation 404s and typos ([`5c06b173`](https://github.com/FaserF/hassio-addons/commit/5c06b17353ff711a1c9f526ac51f4f8631c76007))

### 📦 Dependencies

- ⬆️ Update Add-on base images [skip-tests] (#713) ([`9e108e8f`](https://github.com/FaserF/hassio-addons/commit/9e108e8f57386150d955808ab69abf14fca64c0e))
- update home-assistant.io/addons/ to /apps/ and remove ignore ([`35318ec8`](https://github.com/FaserF/hassio-addons/commit/35318ec8f6d1c5be470aace8f13a1ac617fd9b85))

### 🚀 Other

- fix HA list usage ([`e4636cd1`](https://github.com/FaserF/hassio-addons/commit/e4636cd1b2a8e60b1a3c23523b8d08a1a22c24b2))
- HA list interpretation fixes ([`4159d335`](https://github.com/FaserF/hassio-addons/commit/4159d33573e37cd633c097935a3efa47c84f1728))
- app version injection improvements ([`63580a20`](https://github.com/FaserF/hassio-addons/commit/63580a201a16724ac7712b1ed52c4f195ab05fe4))
- remove default config values ([`74346eb7`](https://github.com/FaserF/hassio-addons/commit/74346eb75c99ea420ce8494ad59512c1507cb24f))
- Add stage tags ([`75528e61`](https://github.com/FaserF/hassio-addons/commit/75528e6193a0ce55537d2f89fe6069a703f7da88))
- improved DB reset option ([`01cb6fed`](https://github.com/FaserF/hassio-addons/commit/01cb6fed05abe9406223d3b93a5a7b9f968d0f95))
- more small linter improvements ([`c1c2a452`](https://github.com/FaserF/hassio-addons/commit/c1c2a4528971f3fdc96892b37f5f6af6ae246c43))
- linter fixes & improved default app banner ([`19bc94d9`](https://github.com/FaserF/hassio-addons/commit/19bc94d9e306bb9f425a2a96bbb94dc47809cead))

## 1.3.1 (2026-03-12)

### 📦 Dependencies

- ⬆️ Update ER-Startseite to v2026.2.1 [skip-tests] ([`2f89c0e5`](https://github.com/FaserF/hassio-addons/commit/2f89c0e50a4cb5247c9e819869f8503eeb06e10a))
- Update README information with support info ([`c70fff01`](https://github.com/FaserF/hassio-addons/commit/c70fff01378d531e3dffc35dc2bf94b49237f541))

### 🚀 Other

- security & docs improvements codeql ([`a4a06f09`](https://github.com/FaserF/hassio-addons/commit/a4a06f09bab3956a81fe1dc81bf3ce991e3c83d1))
- small fixes & linter improvements ([`33150324`](https://github.com/FaserF/hassio-addons/commit/331503241aa11ccfb398a6cbf5b850aeec084ef2))
- replace basio addon with bashio apps ([`2caaf920`](https://github.com/FaserF/hassio-addons/commit/2caaf920939dbb61243d2ed1e8f63518a3199aa9))
- Linter fixes ([`5fa8fca4`](https://github.com/FaserF/hassio-addons/commit/5fa8fca4bfabea6d9334340f98ff57bb89ea9ed5))
- Follow new Homeassistant Apps naming ([`a63066b1`](https://github.com/FaserF/hassio-addons/commit/a63066b111f275f9b359bf0e1cea3c49a14fb31c))
- Link fixes ([`80a29ecd`](https://github.com/FaserF/hassio-addons/commit/80a29ecd14061b993f8fcde6d8c1865d15cce14e))

## 1.3.0 (2026-01-29)

### 📦 Dependencies

- fix App startups after base image update 20.0.0 (#617) [skip-tests] ([`04c90f6d`](https://github.com/FaserF/hassio-addons/commit/04c90f6d2ea1a75af00b8f6d80ed170271f144d1))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.1](https://github.com/hassio-addons/app-base/releases/tag/v20.0.1) [skip-tests] (#618) ([`62a7ed57`](https://github.com/FaserF/hassio-addons/commit/62a7ed5794451961add1f8ec065f5cbe863d1623))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v20 [skip-tests] (#616) ([`09e8340b`](https://github.com/FaserF/hassio-addons/commit/09e8340b06c4263037fab6cf6d90fc913c7f99d5))

### 📝 Documentation

- Readme improvements ([`8a12ebd4`](https://github.com/FaserF/hassio-addons/commit/8a12ebd40149adb39f056b7dc3e10f1dd02853cb))

### 🚀 Other

- fix log level var ([`7f85096a`](https://github.com/FaserF/hassio-addons/commit/7f85096a73b11ea48fa87150def32425ea1e4807))
- standardized log level handling between Apps ([`cf4bc264`](https://github.com/FaserF/hassio-addons/commit/cf4bc264edca7956fb4ae13ae76b22c8c5afafac))

## 1.2.1 (2026-01-14)

### 📦 Dependencies

- ⬆️ Update ER-Startseite to v2026.1.10 [skip-tests] (#585) [skip-tests] ([`c12873e1`](https://github.com/FaserF/hassio-addons/commit/c12873e1737e3127f170b6b3173ef692b6aa23db))
- ⬆️ Update ER-Startseite to v2026.1.7 [skip-tests] (#579) [skip-tests] ([`a5a2fd18`](https://github.com/FaserF/hassio-addons/commit/a5a2fd184e5ea1fbc9e43e40a8634688fe8099ee))
- ⬆️ Update ER-Startseite to v2026.1.6 [skip-tests] (#574) [skip-tests] ([`6f73c9c8`](https://github.com/FaserF/hassio-addons/commit/6f73c9c853a650cb6b3200f8209bd6b34d0fee58))

### 🚀 Other

- use App name in data path ([`77dfa357`](https://github.com/FaserF/hassio-addons/commit/77dfa3575c7d7ed6bfac1cb2181fe0025a937f60))
- fix data not being persistent ([`6c82ed03`](https://github.com/FaserF/hassio-addons/commit/6c82ed037bb028cc2aec435e32e97a8c2e763629))
- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))
- more small improvements ([`c6795db7`](https://github.com/FaserF/hassio-addons/commit/c6795db72e0c61bf187781ae186f53eb0bc8a108))

## 1.2.0 (2026-01-12)

### 📦 Dependencies

- ⬆️ Update ER-Startseite to v2026.1.7 [skip-tests] (#579) [skip-tests] ([`a5a2fd18`](https://github.com/FaserF/hassio-addons/commit/a5a2fd184e5ea1fbc9e43e40a8634688fe8099ee))
- ⬆️ Update ER-Startseite to v2026.1.6 [skip-tests] (#574) [skip-tests] ([`6f73c9c8`](https://github.com/FaserF/hassio-addons/commit/6f73c9c853a650cb6b3200f8209bd6b34d0fee58))
- ⬆️ Update ghcr.io/eidolf/er-startseite/frontend Docker tag to v2026.1.5 [skip-tests] (#572) [skip-tests] ([`c65d2b4c`](https://github.com/FaserF/hassio-addons/commit/c65d2b4c56f2550fc4aa60b6a58d84eb230a9ab1))
- ⬆️ Update ghcr.io/eidolf/er-startseite/backend Docker tag to v2026.1.5 [skip-tests] ([`d6ecac3b`](https://github.com/FaserF/hassio-addons/commit/d6ecac3b5f13d3304e912bd5c8e18ef9237f9a19))

### 🚀 Other

- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))
- more small improvements ([`c6795db7`](https://github.com/FaserF/hassio-addons/commit/c6795db72e0c61bf187781ae186f53eb0bc8a108))
- small fixes ([`bd1e9e4e`](https://github.com/FaserF/hassio-addons/commit/bd1e9e4e6d5f4a366cc97f20f17a22c157295c4d))

## 1.1.1 (2026-01-12)

### 📦 Dependencies

- ⬆️ Update ER-Startseite to v2026.1.6 [skip-tests] (#574) [skip-tests] ([`6f73c9c8`](https://github.com/FaserF/hassio-addons/commit/6f73c9c853a650cb6b3200f8209bd6b34d0fee58))

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`59c0c0ce`](https://github.com/FaserF/hassio-addons/commit/59c0c0ce7e7c7a55e9d5ede0f7a3fedba42fc34b))

### 📌 Release Note

- Update ER-Startseite to v2026.1.6

## 1.1.0 (2026-01-11)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`1838d16f`](https://github.com/FaserF/hassio-addons/commit/1838d16fd800bde467c70b033ad03e9e600e2891))
- auto-fix (prettier,markdownlint) ([`9c5bbcb3`](https://github.com/FaserF/hassio-addons/commit/9c5bbcb313ea49ecb2b50a26f8e6ea4d8a24bc9d))

### 🚀 Other

- more CI fixes & App db reset improvements ([`fc27cc3b`](https://github.com/FaserF/hassio-addons/commit/fc27cc3bee4a9a34fd573f38e870ff921b3f7d3d))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))
- more small improvements ([`c6795db7`](https://github.com/FaserF/hassio-addons/commit/c6795db72e0c61bf187781ae186f53eb0bc8a108))
- small fixes ([`bd1e9e4e`](https://github.com/FaserF/hassio-addons/commit/bd1e9e4e6d5f4a366cc97f20f17a22c157295c4d))

### 📌 Release Note

- new db reset option & log level improved/added

## 1.0.1 (2026-01-11)

### 📦 Dependencies

- ⬆️ Update ghcr.io/eidolf/er-startseite/frontend Docker tag to v2026.1.5 [skip-tests] (#572) [skip-tests] ([`c65d2b4c`](https://github.com/FaserF/hassio-addons/commit/c65d2b4c56f2550fc4aa60b6a58d84eb230a9ab1))
- ⬆️ Update ghcr.io/eidolf/er-startseite/backend Docker tag to v2026.1.5 [skip-tests] ([`d6ecac3b`](https://github.com/FaserF/hassio-addons/commit/d6ecac3b5f13d3304e912bd5c8e18ef9237f9a19))

### 🎨 Style

- auto-fix (prettier,markdownlint) ([`25f8351c`](https://github.com/FaserF/hassio-addons/commit/25f8351c1e3ffe55607e861ae9b72721477c2118))

## 0.0.2 (2026-01-10)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v19 [skip-tests] (#570) ([`d88f413`](https://github.com/FaserF/hassio-addons/commit/d88f4135478d4f590536c80863200a37e0e49f58))

## 0.0.1

- Initial release.
