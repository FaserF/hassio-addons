# Changelog

## 4.0.2-dev-20261231-1941-ba1c8b6 (2027-01-02)

> 🚀 **Latest Edge Update Trigger:** **Auto-update documentation standards** ([`fdc84f163`](https://github.com/FaserF/hassio-addons/commit/fdc84f163))

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))

### 🐛 Bug Fixes

- **docs,ci:** Fix [#1668](https://github.com/FaserF/hassio-addons/issues/1668) docs links, drop link-checker workarounds, pass addon_slug to live test ([#1678](https://github.com/FaserF/hassio-addons/issues/1678)) ([ed2c65555](https://github.com/FaserF/hassio-addons/commit/ed2c65555))
- **security:** Add request timeouts, drop shell=True, fix dead doc links ([#1667](https://github.com/FaserF/hassio-addons/issues/1667)) ([a3c0ee0fb](https://github.com/FaserF/hassio-addons/commit/a3c0ee0fb))
- **ci,lint:** Bump template_ref to v12, silence SC2329 & UX allow-markers, fix AGENTS.md case & wiki.js Dockerfile version ([02083aa04](https://github.com/FaserF/hassio-addons/commit/02083aa04))
- **fleet:** Fix supervisor URLs, add hassio_api/boot_loop_lock, scrub private URLs, tighten privileges ([0b333704b](https://github.com/FaserF/hassio-addons/commit/0b333704b))

### 📚 Documentation

- **docs:** Unify FaserF ecosystem store links and add-on metadata ([032d52654](https://github.com/FaserF/hassio-addons/commit/032d52654))

### 🔧 Maintenance

- **deps:** Update all non-major dependencies ([#1655](https://github.com/FaserF/hassio-addons/issues/1655)) ([ba1c8b631](https://github.com/FaserF/hassio-addons/commit/ba1c8b631))
- **version:** Downgrade manual bump before automated release ([a115cb5c7](https://github.com/FaserF/hassio-addons/commit/a115cb5c7))

## 4.0.1 (2026-12-23)

### ✨ New Features

- **wiki.js:** Upgrade to v3.11.0 with internal/external PostgreSQL and auto-migration ([fbf04c09f](https://github.com/FaserF/hassio-addons/commit/fbf04c09f))

### 🐛 Bug Fixes

- **addons:** Resolve mypy, wiki.js SIGTERM, ha-test role, and DBF promise/worker loop ([4bb70543c](https://github.com/FaserF/hassio-addons/commit/4bb70543c))

### 📚 Documentation

- **docs:** Fix markdownlint blank lines and move fastapi import below skip ([af7aca01e](https://github.com/FaserF/hassio-addons/commit/af7aca01e))

### 🔧 Maintenance

- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))
- **deps:** Update ghcr.io/requarks/wiki docker tag to v3 ([#1598](https://github.com/FaserF/hassio-addons/issues/1598)) ([d51f4a3c3](https://github.com/FaserF/hassio-addons/commit/d51f4a3c3))

## 4.0.0 (2026-12-22)

### ✨ New Features

- **wiki.js:** Upgrade to v3.11.0 with internal/external PostgreSQL and auto-migration ([fbf04c09f](https://github.com/FaserF/hassio-addons/commit/fbf04c09f))

### 🔧 Maintenance

- **deps:** Update ghcr.io/requarks/wiki docker tag to v3 ([#1598](https://github.com/FaserF/hassio-addons/issues/1598)) ([d51f4a3c3](https://github.com/FaserF/hassio-addons/commit/d51f4a3c3))

## 3.6.0 (2026-12-17)

### 🐛 Bug Fixes

- **addons:** Move nginx to services, extend dbf heartbeat, use app_config ([6c7803d05](https://github.com/FaserF/hassio-addons/commit/6c7803d05))

## 3.5.15 (2026-12-09)

### 🐛 Bug Fixes

- **wiki.js:** Pin Wiki.js v2.x entrypoint compatibility (Fixes [#1385](https://github.com/FaserF/hassio-addons/issues/1385)) ([409794f5](https://github.com/FaserF/hassio-addons/commit/409794f5))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/pull/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 3.5.14 (2026-11-25)

### 🐛 Bug Fixes

- Revert `ghcr.io/requarks/wiki` from `3.6.1` back to `2.5.317` so `/wiki/server` exists and Wiki.js starts cleanly (Fixes #1385)

## 3.5.13 (2026-11-23)

### 📦 Dependencies

- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[3.6.1](https://github.com/requarks/wiki/releases/tag/3.6.1) (#1397) ([`60d01e72`](https://github.com/FaserF/hassio-addons/commit/60d01e7224db7a76277314f9fc44b9eeff8dd591))
- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[3.6.0](https://github.com/requarks/wiki/releases/tag/3.6.0) (#1395) ([`1412972e`](https://github.com/FaserF/hassio-addons/commit/1412972edaa79f745095a5fd8844e4d6c9eac204))
- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[3.5.0](https://github.com/requarks/wiki/releases/tag/3.5.0) ([`dac38a87`](https://github.com/FaserF/hassio-addons/commit/dac38a879a82b6144b01bdbaa51bc248de147f57))

## 3.5.12 (2026-11-22)

### 📦 Dependencies

- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[3.6.0](https://github.com/requarks/wiki/releases/tag/3.6.0) (#1395) ([`1412972e`](https://github.com/FaserF/hassio-addons/commit/1412972edaa79f745095a5fd8844e4d6c9eac204))
- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[3.5.0](https://github.com/requarks/wiki/releases/tag/3.5.0) ([`dac38a87`](https://github.com/FaserF/hassio-addons/commit/dac38a879a82b6144b01bdbaa51bc248de147f57))

## 3.5.11 (2026-11-20)

### 📦 Dependencies

- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[3.5.0](https://github.com/requarks/wiki/releases/tag/3.5.0) ([`dac38a87`](https://github.com/FaserF/hassio-addons/commit/dac38a879a82b6144b01bdbaa51bc248de147f57))

## 3.5.10 (2026-11-13)

### 📦 Dependencies

- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[3.3.1](https://github.com/requarks/wiki/releases/tag/3.3.1) ([`6b99e215`](https://github.com/FaserF/hassio-addons/commit/6b99e215c60d5a4dc31243cb3b5e38bd0253c6cb))

## 3.5.9 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 3.5.8 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on Softwares ([`3374e444`](https://github.com/FaserF/hassio-addons/commit/3374e444d2a6195d949d48455ae98f1e8d2646ba))
- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[3.2.0](https://github.com/requarks/wiki/releases/tag/3.2.0) (#1297) ([`904be357`](https://github.com/FaserF/hassio-addons/commit/904be3571444d51118cd7ddcf9d41d33fe46ed54))
- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[3.1.1](https://github.com/requarks/wiki/releases/tag/3.1.1) (#1288) ([`f8287427`](https://github.com/FaserF/hassio-addons/commit/f8287427deb985026964591c0233e7d2fd8701d9))

## 3.5.7 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))
- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v3 (#1269) ([`a9420c2b`](https://github.com/FaserF/hassio-addons/commit/a9420c2b9703644b9c1c0be42435e651bdce8eb8))

## 3.5.6 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))
- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[2.5.317](https://github.com/requarks/wiki/releases/tag/2.5.317) (#1233) ([`22ce8128`](https://github.com/FaserF/hassio-addons/commit/22ce81284e9e76e3cef1a64908f72780fdff4ea0))

## 3.5.5 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 3.5.4 (2026-10-05)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))
- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[2.5.316](https://github.com/requarks/wiki/releases/tag/2.5.316) (#1127) ([`d046d90d`](https://github.com/FaserF/hassio-addons/commit/d046d90d9b6e6a3369ccf67ed27e89a5de3da7df))
- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[2.5.315](https://github.com/requarks/wiki/releases/tag/2.5.315) (#1098) ([`ad5b11fd`](https://github.com/FaserF/hassio-addons/commit/ad5b11fd989e6e5857aeaa2fe559847a81ba33ff))

## 3.5.3 (2026-08-28)

### 🐛 Bug Fixes

- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.3](https://github.com/hassio-addons/addon-base/releases/tag/21.0.3) ([`00265df2`](https://github.com/FaserF/hassio-addons/commit/00265df231b32c916e0470852ef907b2d942b8d4))

### 🚀 Other

- Standardize log_level configuration and handling across all add-ons ([`7ddda206`](https://github.com/FaserF/hassio-addons/commit/7ddda206529ef9453a58d36af03969ed975a8e66))

## 3.5.2 (2026-08-19)

### ✨ Features

- add Google Antigravity Usage monitor addon ([`81495c890`](https://github.com/FaserF/hassio-addons/commit/81495c890a4d15605f44d0ac5c30ff2b85db4dd0))

### 🐛 Bug Fixes

- replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([`e74d22d66`](https://github.com/FaserF/hassio-addons/commit/e74d22d66be715d3ea2efad6e4919b70bf4a81ce))
- harden parameter expansion in startup banner for set -u strict mode ([`cb8ad15bd`](https://github.com/FaserF/hassio-addons/commit/cb8ad15bd5df93dd1da6081ac20ab2332f4d3b29))
- use safe expansion \ for set -u compatibility ([`560bc0fce`](https://github.com/FaserF/hassio-addons/commit/560bc0fce19cd258f025a328ffd5f6addd78f688))
- add restart loop protection to startup banners and fix gt import error ([`da3008348`](https://github.com/FaserF/hassio-addons/commit/da3008348fc12ea389004b10665cbae4d7a8e112))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`cff617636`](https://github.com/FaserF/hassio-addons/commit/cff61763699487bc020cab1735cafd22ebd6f0cf))
- update icons and convert logos to official landscape banners ([`e6d061bd8`](https://github.com/FaserF/hassio-addons/commit/e6d061bd8292ae6ca473fa21a2e55d5e5f4e70ea))

## 3.5.1 (2026-07-31)

### 🐛 Bug Fixes

- CI hadolint linter fixes ([`44ea2cc0`](https://github.com/FaserF/hassio-addons/commit/44ea2cc0151b77d64b24e83eacfe2fff00be618d))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.1](https://github.com/hassio-addons/addon-base/releases/tag/21.0.1) [skip-tests] ([`094ebba0`](https://github.com/FaserF/hassio-addons/commit/094ebba0fdc857838145fd802b3f0fc04af829a1))

## 3.5.0 (2026-06-16)

### 📦 Dependencies

- ⬆️ Update Add-on base images to v21 [skip-tests] ([`2efc4ca0`](https://github.com/FaserF/hassio-addons/commit/2efc4ca058bca977cf5667d3778a6232d45b3ab2))

## 3.4.3 (2026-06-08)

### 🐛 Bug Fixes

- make addon_config directory writeable (rw) ([`d37a215e`](https://github.com/FaserF/hassio-addons/commit/d37a215e63101464263597a55a3ea73c52ac7ec9))
- optimize and resize icon and logo images ([`57a6756a`](https://github.com/FaserF/hassio-addons/commit/57a6756a1e2b9481208a89388ee78ec99998247c))
- Wiki.JS addon crash on startup #831 ([`bb72f4d2`](https://github.com/FaserF/hassio-addons/commit/bb72f4d2c9569f9a15fcc0edb700becc0223398f))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.1](https://github.com/hassio-addons/addon-base/releases/tag/20.1.1) [skip-tests] ([`c798075a`](https://github.com/FaserF/hassio-addons/commit/c798075ac062595a2e1a91754ab9768b47f20c46))
- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[2.5.314](https://github.com/requarks/wiki/releases/tag/2.5.314) [skip-tests] (#779) [skip-tests] ([`b96bec24`](https://github.com/FaserF/hassio-addons/commit/b96bec24a9c10e757e8a724d20970b8f315bbf2b))
- ⬆️ Update ghcr.io/requarks/wiki Docker tag to v[2.5.313](https://github.com/requarks/wiki/releases/tag/2.5.313) [skip-tests] (#777) [skip-tests] ([`0c0f6bfe`](https://github.com/FaserF/hassio-addons/commit/0c0f6bfefb4a9128e8b31d9cd44c8ae790c21d36))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.0](https://github.com/hassio-addons/addon-base/releases/tag/20.1.0) [skip-tests] ([`709f7882`](https://github.com/FaserF/hassio-addons/commit/709f7882b67adc67ab6f64370f1d900e9a71b2e1))
- fix docker build for musl dependency ([`5c5d45ee`](https://github.com/FaserF/hassio-addons/commit/5c5d45eee91ef4223b5feae85b87011977406dd5))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.3](https://github.com/hassio-addons/addon-base/releases/tag/20.0.3) [skip-tests] ([`d765bff1`](https://github.com/FaserF/hassio-addons/commit/d765bff148faae0ef9dfe1a7a4634b4fdc598592))

### 🚀 Other

- fix docker build ([`db25a412`](https://github.com/FaserF/hassio-addons/commit/db25a4124eab24641d43807fc7b97df694d6e758))
- fix docker build in newer alpine version ([`7a040ec8`](https://github.com/FaserF/hassio-addons/commit/7a040ec8304f4f6ffc2a5dbbcc237ef19e9aca10))
- fix docker build in newer alpine version ([`eda4f94b`](https://github.com/FaserF/hassio-addons/commit/eda4f94b008875be19eb4708ce0969f42f9a1050))
- Remove aarch64 support due wiki.js limits ([`3975b99b`](https://github.com/FaserF/hassio-addons/commit/3975b99bc7e08d623847981c1e4c55fee13c2780))

## 3.4.2 (2026-04-09)

### 🐛 Bug Fixes

- robust ingress auth and restore /apps/ links ([`1ec04eb3`](https://github.com/FaserF/hassio-addons/commit/1ec04eb3bebea8dcbf983d9d6340d303be6af7d7))
- resolve link validation 404s and typos ([`5c06b173`](https://github.com/FaserF/hassio-addons/commit/5c06b17353ff711a1c9f526ac51f4f8631c76007))

### 📦 Dependencies

- ⬆️ Update Add-on base images [skip-tests] (#713) ([`9e108e8f`](https://github.com/FaserF/hassio-addons/commit/9e108e8f57386150d955808ab69abf14fca64c0e))
- update home-assistant.io/addons/ to /apps/ and remove ignore ([`35318ec8`](https://github.com/FaserF/hassio-addons/commit/35318ec8f6d1c5be470aace8f13a1ac617fd9b85))

### 📝 Documentation

- readme improvements ([`124aa17a`](https://github.com/FaserF/hassio-addons/commit/124aa17a194849e42888b800097c9936e44c4df0))

### 🚀 Other

- fix HA list usage ([`e4636cd1`](https://github.com/FaserF/hassio-addons/commit/e4636cd1b2a8e60b1a3c23523b8d08a1a22c24b2))
- HA list interpretation fixes ([`4159d335`](https://github.com/FaserF/hassio-addons/commit/4159d33573e37cd633c097935a3efa47c84f1728))
- app version injection improvements ([`63580a20`](https://github.com/FaserF/hassio-addons/commit/63580a201a16724ac7712b1ed52c4f195ab05fe4))
- remove default config values ([`74346eb7`](https://github.com/FaserF/hassio-addons/commit/74346eb75c99ea420ce8494ad59512c1507cb24f))
- Add stage tags ([`75528e61`](https://github.com/FaserF/hassio-addons/commit/75528e6193a0ce55537d2f89fe6069a703f7da88))
- improved DB reset option ([`01cb6fed`](https://github.com/FaserF/hassio-addons/commit/01cb6fed05abe9406223d3b93a5a7b9f968d0f95))
- app code quality improvements ([`f25fbc72`](https://github.com/FaserF/hassio-addons/commit/f25fbc72ebd57406b16f106c94497e3510ac6bff))
- more small linter improvements ([`c1c2a452`](https://github.com/FaserF/hassio-addons/commit/c1c2a4528971f3fdc96892b37f5f6af6ae246c43))
- linter fixes & improved default app banner ([`19bc94d9`](https://github.com/FaserF/hassio-addons/commit/19bc94d9e306bb9f425a2a96bbb94dc47809cead))
- security & docs improvements codeql ([`a4a06f09`](https://github.com/FaserF/hassio-addons/commit/a4a06f09bab3956a81fe1dc81bf3ce991e3c83d1))

## 3.4.1 (2026-02-25)

### 📦 Dependencies

- Update addon_config permissions ([`a312b222`](https://github.com/FaserF/hassio-addons/commit/a312b222dc0a4142566fdbaa39e5080aef2869ea))
- ⬆️ Update Add-on Softwares [skip-tests] ([`9577f5bd`](https://github.com/FaserF/hassio-addons/commit/9577f5bdf78aeedf68e80c6cca42f5fb4f4b3c1d))
- Update README information with support info ([`c70fff01`](https://github.com/FaserF/hassio-addons/commit/c70fff01378d531e3dffc35dc2bf94b49237f541))

### 🚀 Other

- addon startup issue fixes ([`5270a2bb`](https://github.com/FaserF/hassio-addons/commit/5270a2bb3986a28003d632254ce9c146924a2e10))
- small fixes & linter improvements ([`33150324`](https://github.com/FaserF/hassio-addons/commit/331503241aa11ccfb398a6cbf5b850aeec084ef2))
- replace basio addon with bashio apps ([`2caaf920`](https://github.com/FaserF/hassio-addons/commit/2caaf920939dbb61243d2ed1e8f63518a3199aa9))
- CI & Linter fixes ([`f14e1e62`](https://github.com/FaserF/hassio-addons/commit/f14e1e6259a33a82f6321be9a71b9b41b0e82ea2))
- Follow new Homeassistant Apps naming ([`a63066b1`](https://github.com/FaserF/hassio-addons/commit/a63066b111f275f9b359bf0e1cea3c49a14fb31c))
- Link fixes ([`80a29ecd`](https://github.com/FaserF/hassio-addons/commit/80a29ecd14061b993f8fcde6d8c1865d15cce14e))

## 3.4.0 (2026-01-29)

### 📦 Dependencies

- fix App startups after base image update 20.0.0 (#617) [skip-tests] ([`04c90f6d`](https://github.com/FaserF/hassio-addons/commit/04c90f6d2ea1a75af00b8f6d80ed170271f144d1))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.1](https://github.com/hassio-addons/app-base/releases/tag/v20.0.1) [skip-tests] (#618) ([`62a7ed57`](https://github.com/FaserF/hassio-addons/commit/62a7ed5794451961add1f8ec065f5cbe863d1623))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v20 [skip-tests] (#616) ([`09e8340b`](https://github.com/FaserF/hassio-addons/commit/09e8340b06c4263037fab6cf6d90fc913c7f99d5))

### 📝 Documentation

- Readme improvements ([`8a12ebd4`](https://github.com/FaserF/hassio-addons/commit/8a12ebd40149adb39f056b7dc3e10f1dd02853cb))

### 🚀 Other

- fix log level var ([`7f85096a`](https://github.com/FaserF/hassio-addons/commit/7f85096a73b11ea48fa87150def32425ea1e4807))

## 3.3.2 (2026-01-21)

### 🚀 Other

- standardized log level handling between Apps ([`cf4bc264`](https://github.com/FaserF/hassio-addons/commit/cf4bc264edca7956fb4ae13ae76b22c8c5afafac))
- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- Add git support to wiki.js (#577) [skip-tests] ([`26d63775`](https://github.com/FaserF/hassio-addons/commit/26d63775544a3971fcd0ed8dfb43a981fa27b323))
- handle empty log level variable ([`568bbe5b`](https://github.com/FaserF/hassio-addons/commit/568bbe5bce289563264d87f55e8da35b9d508041))

## 3.3.1 (2026-01-14)

### 🚀 Other

- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- Add git support to wiki.js (#577) [skip-tests] ([`26d63775`](https://github.com/FaserF/hassio-addons/commit/26d63775544a3971fcd0ed8dfb43a981fa27b323))
- handle empty log level variable ([`568bbe5b`](https://github.com/FaserF/hassio-addons/commit/568bbe5bce289563264d87f55e8da35b9d508041))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))

## 3.3.0 (2026-01-12)

### 📦 Dependencies

- auto-update documentation standards ([`39f34409`](https://github.com/FaserF/hassio-addons/commit/39f34409fbdcbd69318f2dac6da3f31047126e4e))

### 🚀 Other

- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- Add git support to wiki.js (#577) [skip-tests] ([`26d63775`](https://github.com/FaserF/hassio-addons/commit/26d63775544a3971fcd0ed8dfb43a981fa27b323))
- handle empty log level variable ([`568bbe5b`](https://github.com/FaserF/hassio-addons/commit/568bbe5bce289563264d87f55e8da35b9d508041))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))
- small fixes ([`60c5ddf4`](https://github.com/FaserF/hassio-addons/commit/60c5ddf4fede8242031082aa8e7fa0d057c0087f))

## 3.2.0 (2026-01-11)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`5e6ebbf2`](https://github.com/FaserF/hassio-addons/commit/5e6ebbf2398fcf8db79dea411c701782712868c5))
- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`1838d16f`](https://github.com/FaserF/hassio-addons/commit/1838d16fd800bde467c70b033ad03e9e600e2891))
- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`cdc7143c`](https://github.com/FaserF/hassio-addons/commit/cdc7143ca2531fdf41778e43e852faee4cd49880))

### 🚀 Other

- handle empty log level variable ([`568bbe5b`](https://github.com/FaserF/hassio-addons/commit/568bbe5bce289563264d87f55e8da35b9d508041))
- more CI fixes & App db reset improvements ([`fc27cc3b`](https://github.com/FaserF/hassio-addons/commit/fc27cc3bee4a9a34fd573f38e870ff921b3f7d3d))
- CI fixes ([`4e31bcdc`](https://github.com/FaserF/hassio-addons/commit/4e31bcdc3025f30797b5ce1f0b220d06b22db35f))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))

### 📌 Release Note

- new db reset option & log level improved/added

## 3.1.5 (2026-01-10)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`b8c86b04`](https://github.com/FaserF/hassio-addons/commit/b8c86b04f6c1aa1763bf7c7c57072bd2b7591b10))

### 🚀 Other

- small fixes ([`60c5ddf4`](https://github.com/FaserF/hassio-addons/commit/60c5ddf4fede8242031082aa8e7fa0d057c0087f))

### 📌 Release Note

- general background fixes and stability improvements

## 3.1.4 (2026-01-10)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`33ae28f8`](https://github.com/FaserF/hassio-addons/commit/33ae28f8207916318cc9a4e306c6b460e771c809))

### 🚀 Other

- small App fixes ([`76a46480`](https://github.com/FaserF/hassio-addons/commit/76a46480bd599064f48041baed3b8b34e871eebd))
- CI fixes ([`97345da9`](https://github.com/FaserF/hassio-addons/commit/97345da944580528955f6e0d0263cd86e2c27cc4))

### 📌 Release Note

- general App improvements & startup fixes

## 3.1.3 (2026-01-09)

### 📦 Dependencies

- 🚀 release(n8n): version bump [skip-tests] ([`09fb196`](https://github.com/FaserF/hassio-addons/commit/09fb1968338774fcd193caa4e33f80a7cb5cad81))

### 📌 Release Note

- bug fixes and startup improvements

## 3.1.2 (2026-01-09)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`72718f5`](https://github.com/FaserF/hassio-addons/commit/72718f5cfc149f65ec936797326b6782ef996461))

### 📌 Release Note

- General App structure improvements and startup bug fixes

## 3.1.1 (2026-01-08)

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

- 📝 release(apache2-minimal): update changelog [skip-tests] ([`476e2f5`](https://github.com/FaserF/hassio-addons/commit/476e2f5ff7c65d67eb19d251f2d3fa778cc15f2f))

### 📋 Major Release - Changes

- **Bug Reports**: If you encounter any new issues, please report them on GitHub as usual. Your feedback helps us improve the Apps. (Manual)
- **Unsupported Branch**: A new `unsupported` branch has been created for Apps that no longer receive direct manual support. These Apps are still maintained but may have limited support compared to the main Apps. (Manual)
- **Edge Branch (Beta)**: A new `edge` branch is now available for those who want to test the latest features and improvements before they are released to the stable channel. (Manual)

### 📌 Release Note

- Manual release via Orchestrator

## 2.2.2 (2026-01-03)

- Bump version to 2.2.2

## 2.2.1

- Automatically updated addon-base to version v19.0.0

## 2.2.0

- Automatically updated addon-base to version v19.0.0
- Drop support for armhf, armv7, and i386 systems

## 2.1.2

- Test

## 2.1.1

- Automatically updated addon-base to version v18.2.1

## 2.1.0

- Automatically updated addon-base to version v18.0.1

## 2.0.15

- Automatically updated addon-base to version v17.2.5

## 2.0.14

- Automatically updated addon-base to version v17.2.2

## 2.0.13

- Automatically updated addon-base to version v17.2.1

## 2.0.12

- Automatically updated addon-base to version v17.2.1

## 2.0.11

- PLEASE SWITCH TO <https://github.com/jdeath/homeassistant-addons/tree/main/wikijs>
- Downgrade to addon-base v17.1.5 since the latest 17.2.X version breaks the installation

## 2.0.10

- Automatically updated addon-base to version v17.2.1

## 2.0.9

- switch mysql syntax to mariadb
- disable mariadb ssl -> fixes App not starting on initial setup
- downgrade wikijs to 2.5.303 -> fixes App not starting

## 2.0.8

- automatically update addon-base to version v17.0.1

## 2.0.7

- automatically update addon-base to version v17.0.0

## 2.0.6

- automatically update addon-base to version v16.3.6

## 2.0.5

- automatically update addon-base to version v16.3.5

## 2.0.4

- automatically update addon-base to version v16.3.4

## 2.0.3

- automatically update addon-base to version v16.3.3

## 2.0.2

- automatically update wikijs to version v2.5.305

## 2.0.1

- automatically update addon-base to version v16.3.2

## 2.0.0

- automatically update addon-base to version v16.3.1
- automatically update wikijs to version v2.5.304
- update Node.JS to v22.9.0

## 1.7.0

- automatically update addon-base to version v16.3.0

## 1.6.9

- automatically update addon-base to version v16.2.1

## 1.6.8

- automatically update addon-base to version v16.1.3

## 1.6.7

- automatically update addon-base to version v16.1.2
- bump yarn to 1.22.22

## 1.6.6

- automatically update addon-base to version v16.0.0

## 1.6.5

- automatically update wikijs to version v2.5.303

## 1.6.4

- automatically update wikijs to version v2.5.302
- bump hassio-addon-base to version v15.0.8

## 1.6.3

- automatically update wikijs to version v2.5.301

## 1.6.2

- bump hassio-addon-base to version v15.0.5

## 1.5.11

- automatically update hassio-addon-base to version v14.3.2

## 1.5.10

- automatically update hassio-addon-base to version v14.3.1

## 1.5.9

- automatically update hassio-addon-base to version v14.2.2

## 1.5.8

- automatically update hassio-addon-base to version v14.1.3

## 1.5.7

- automatically update hassio-addon-base to version v14.0.8

## 1.5.6

- automatically update wikijs to version v2.5.300

## 1.5.5

- automatically update hassio-addon-base to version v14.0.8

## 1.5.4

- automatically update hassio-addon-base to the latest version

## 1.5.3

- automatically update hassio-addon-base to the latest version

## 1.5.2

- fix Wiki.JS start by downgrading NodeJS to Version 16.20

## 1.5.1

- update Wiki.JS to 2.5.299

## 1.5.0

- bump hassio-addon-base to V14.0.0
- autorelease new version updates on App base updates
- auto bump dependency updates for wiki.js module

## 1.4.4

- bump hassio-addon-base to the latest version

## 1.4.3

- bump hassio-addon-base to V13.1.5
- Update Wiki.JS to 2.5.298

## 1.4.2

- bump hassio-addon-base to V13.1.1
- Update Wiki.JS to 2.5.296

## 1.4.1

- bump hassio-addon-base to V13.1.0
- Update Wiki.JS to 2.5.295

## 1.4.0

- bump hassio-addon-base to V13.0.0
- Update Wiki.JS to 2.5.294

## 1.3.5

- bump hassio-addon-base to V12.2.6
- Update Wiki.JS to 2.5.291

## 1.3.4

- bump hassio-addon-base to V12.2.4
- Add support for 32bit CPUs

## 1.3.3

- bump hassio-addon-base to V12.2.3
- Update Wiki.JS to 2.5.287

## 1.3.2

- bump hassio-addon-base to V12.2.2
- Update Wiki.JS to 2.5.285

## 1.3.1

- fix SSL not working (certificate wont be detected)
- Update Wiki.JS to 2.5.284

## 1.3.0

- bump hassio-addon-base to V12.0.0
- Update Wiki.JS to 2.5.283

## 1.2.4

- fix SSL not working (certificate wont be detected)
- bump hassio-addon-base to V11.1.2
- Update Wiki.JS to 2.5.281

## 1.2.3

- bump hassio-addon-base to V11.1.1

## 1.2.2

- improve missing certificate warnings
- Update Wiki.JS to 2.5.276

## 1.2.1

- bump hassio-addon-base to V11.0.1
- Update Wiki.JS to 2.5.275

## 1.2.0

- bump hassio-addon-base to V11.0.0
- Update Wiki.JS to 2.5.254

## 1.1.5

- bump hassio-addon-base to V10.2.0

## 1.1.4

- update wiki.js to 2.5.219

## 1.1.3

- bump hassio-addon-base to V10.1.0

## 1.1.2

- bump hassio-addon-base to V10.0.2
- update wiki.js to 2.5.214

## 1.1.1

- bump hassio-addon-base to V10.0.1

## 1.1.0

- bump hassio-addon-base to V10.0.0
- Update Wiki.JS to 2.5.201

## 1.0.1

- Update Wiki.JS to 2.5.191

## 1.0.0

- Initial release
