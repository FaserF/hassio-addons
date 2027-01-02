# Changelog

## 1.5.1-dev-20261231-2311-644d256 (2027-01-02)

> 🚀 **Latest Edge Update Trigger:** **security: Address CodeQL alerts and bump minimatch to 11.0.31 ([#1664](https://github.com/FaserF/hassio-addons/issues/1664))** ([`644d2564f`](https://github.com/FaserF/hassio-addons/commit/644d2564f))

### 🐛 Bug Fixes

- **security:** Address CodeQL alerts and bump minimatch to 11.0.31 ([#1664](https://github.com/FaserF/hassio-addons/issues/1664)) ([644d2564f](https://github.com/FaserF/hassio-addons/commit/644d2564f))
- **security:** Add request timeouts, drop shell=True, fix dead doc links ([#1667](https://github.com/FaserF/hassio-addons/issues/1667)) ([a3c0ee0fb](https://github.com/FaserF/hassio-addons/commit/a3c0ee0fb))
- **security:** Remediate CodeQL alerts ([10e7d84f9](https://github.com/FaserF/hassio-addons/commit/10e7d84f9))
- **security:** Remediate whatsapp npm & CodeQL alerts and support alert-backed Scrum cards ([24d1620dd](https://github.com/FaserF/hassio-addons/commit/24d1620dd))

### 📚 Documentation

- **companions:** Add companion pairing manifest, sync script, matrix, and callouts ([37930d9e8](https://github.com/FaserF/hassio-addons/commit/37930d9e8))

### 🔧 Maintenance

- **deps:** Update all non-major dependencies ([#1655](https://github.com/FaserF/hassio-addons/issues/1655)) ([ba1c8b631](https://github.com/FaserF/hassio-addons/commit/ba1c8b631))

## 1.5.0 (2026-12-27)

### ✨ New Features

- **ha_test_instance:** Auto-install and preconfigure ha_sentinel with dev-safe update manager ([eec589213](https://github.com/FaserF/hassio-addons/commit/eec589213))
- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))

### 🐛 Bug Fixes

- **privacy:** Remove private tailnet IP/domain from homeassistant-test-instance/rootfs/usr/local/lib/ha-dev/sync_from_prod.py ([06992d7f2](https://github.com/FaserF/hassio-addons/commit/06992d7f2))
- **privacy:** Remove private tailnet IP/domain from homeassistant-test-instance/config.yaml ([99f30ac2d](https://github.com/FaserF/hassio-addons/commit/99f30ac2d))
- **privacy:** Remove private tailnet IP/domain from homeassistant-test-instance/run.sh ([32f29c995](https://github.com/FaserF/hassio-addons/commit/32f29c995))

### 📚 Documentation

- **docs:** Unify FaserF ecosystem store links and add-on metadata ([032d52654](https://github.com/FaserF/hassio-addons/commit/032d52654))
- Fix broken anchors, orphans, hype terms, and non-English text ([c820479c1](https://github.com/FaserF/hassio-addons/commit/c820479c1))

### 📌 Release Note

- Auto-install and preconfigure ha_sentinel with dev-safe update manager

## 1.4.1 (2026-12-23)

### ✨ New Features

- **ha-test-instance:** Add non-destructive /verify-flows and /restart endpoints (v1.4.0) ([232bb0609](https://github.com/FaserF/hassio-addons/commit/232bb0609))
- **homeassistant-test-instance:** Add automated theme-independent DEV visual branding ([0618ae05f](https://github.com/FaserF/hassio-addons/commit/0618ae05f))

### 🐛 Bug Fixes

- **addons:** Resolve mypy, wiki.js SIGTERM, ha-test role, and DBF promise/worker loop ([4bb70543c](https://github.com/FaserF/hassio-addons/commit/4bb70543c))
- **homeassistant-test-instance:** Derive DEV name dynamically and remove Smart Life references ([f6c6d88ca](https://github.com/FaserF/hassio-addons/commit/f6c6d88ca))

### ♻️ Code Improvements

- **ha-dev:** Split dev_control_server helpers under 500-line limit ([c6a9dcbad](https://github.com/FaserF/hassio-addons/commit/c6a9dcbad))
- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))

## 1.4.0 (2026-12-21)

### ✨ New Features

- **ha-test-instance:** Add non-destructive /verify-flows and /restart endpoints (v1.4.0) ([232bb0609](https://github.com/FaserF/hassio-addons/commit/232bb0609))
- **homeassistant-test-instance:** Add automated theme-independent DEV visual branding ([0618ae05f](https://github.com/FaserF/hassio-addons/commit/0618ae05f))
- **ha-test-instance:** Add deploy mutex, private repo auth, rollback, verify, and check-config (v1.3.0) ([46ea90a30](https://github.com/FaserF/hassio-addons/commit/46ea90a30))

### 🐛 Bug Fixes

- **homeassistant-test-instance:** Derive DEV name dynamically and remove Smart Life references ([f6c6d88ca](https://github.com/FaserF/hassio-addons/commit/f6c6d88ca))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

## 1.3.0 (2026-12-21)

### ✨ New Features

- **ha-test-instance:** Add deploy mutex, private repo auth, rollback, verify, and check-config (v1.3.0) ([46ea90a30](https://github.com/FaserF/hassio-addons/commit/46ea90a30))

### 🐛 Bug Fixes

- **homeassistant-test-instance:** Use /proc/net/dev byte-delta for idle auto-stop watchdog ([c65c87b17](https://github.com/FaserF/hassio-addons/commit/c65c87b17))
- **homeassistant-test-instance:** Support HACS zip_release assets for custom_integrations ([b67408dc0](https://github.com/FaserF/hassio-addons/commit/b67408dc0))

## 1.2.1 (2026-12-21)

### 🐛 Bug Fixes

- **homeassistant-test-instance:** Use /proc/net/dev byte-delta for idle auto-stop watchdog ([c65c87b17](https://github.com/FaserF/hassio-addons/commit/c65c87b17))
- **homeassistant-test-instance:** Support HACS zip_release assets for custom_integrations ([b67408dc0](https://github.com/FaserF/hassio-addons/commit/b67408dc0))

## 1.2.0 (2026-12-21)

### ✨ New Features

- **homeassistant-test-instance:** Add custom_integrations auto-install, extra_configuration_yaml, and disable_password_auth ([ccf494b8a](https://github.com/FaserF/hassio-addons/commit/ccf494b8a))

## 1.1.0 (2026-12-21)

### ✨ New Features

- **homeassistant-test-instance:** Auto-rotate devadmin user on startup and strip domain-bound WebAuthn MFA ([1af249512](https://github.com/FaserF/hassio-addons/commit/1af249512))
- **homeassistant-test-instance:** Add idle auto-stop, daily_on_start sync, and fix reusable workflow caller ([9fdbd27e7](https://github.com/FaserF/hassio-addons/commit/9fdbd27e7))
- **homeassistant-test-instance:** Add isolated prod-to-dev sync, MariaDB support, dev control API, Renovate beta auto-release, and reusable CI live-test ([f81c1b716](https://github.com/FaserF/hassio-addons/commit/f81c1b716))

### 🐛 Bug Fixes

- **homeassistant-test-instance:** Rebind orphaned dev refresh token user_id to prod owner ([79e1c7062](https://github.com/FaserF/hassio-addons/commit/79e1c7062))
- **homeassistant-test-instance:** Atomic stop-before-sync, unique dev UUID, CORS/proxy merge ([1fe5185d0](https://github.com/FaserF/hassio-addons/commit/1fe5185d0))
- **homeassistant-test-instance:** Detect /homeassistant mount for prod config sync ([e05b88db2](https://github.com/FaserF/hassio-addons/commit/e05b88db2))

## 1.0.19 (2026-12-20)

### 🔧 Maintenance

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.12.3](https://github.com/home-assistant/core/releases/tag/2026.12.3) ([#1579](https://github.com/FaserF/hassio-addons/issues/1579)) ([6515ca9e8](https://github.com/FaserF/hassio-addons/commit/6515ca9e8))

## 1.0.18 (2026-12-11)

### 🔧 Maintenance

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.12.2](https://github.com/home-assistant/core/releases/tag/2026.12.2) ([#1485](https://github.com/FaserF/hassio-addons/issues/1485)) ([e9cae01c](https://github.com/FaserF/hassio-addons/commit/e9cae01c))

## 1.0.17 (2026-12-09)

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 1.0.16 (2026-12-07)

### 🔧 Maintenance

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.12.1](https://github.com/home-assistant/core/releases/tag/2026.12.1) ([#1462](https://github.com/FaserF/hassio-addons/issues/1462)) ([9e961c6d](https://github.com/FaserF/hassio-addons/commit/9e961c6d))

## 1.0.15 (2026-12-02)

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.12.0](https://github.com/home-assistant/core/releases/tag/2026.12.0) ([#1440](https://github.com/FaserF/hassio-addons/issues/1440)) ([f00632b9](https://github.com/FaserF/hassio-addons/commit/f00632b9))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/pull/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 1.0.14 (2026-11-24)

### ✨ Features

- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.11.3](https://github.com/home-assistant/core/releases/tag/2026.11.3) (#1398) ([`d3ca2486`](https://github.com/FaserF/hassio-addons/commit/d3ca248602581fb2943805179586917534c57067))

## 1.0.13 (2026-11-16)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.11.2](https://github.com/home-assistant/core/releases/tag/2026.11.2) ([`0cc7fdae`](https://github.com/FaserF/hassio-addons/commit/0cc7fdae3a55d66c21932bf6b074dd0eb1894e61))

## 1.0.12 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 1.0.11 (2026-11-10)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.11.1](https://github.com/home-assistant/core/releases/tag/2026.11.1) (#1304) ([`a2e54dcc`](https://github.com/FaserF/hassio-addons/commit/a2e54dccd767dea40f3ae32dfcc2ac67f9fa13d2))

## 1.0.10 (2026-11-04)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.11.0](https://github.com/home-assistant/core/releases/tag/2026.11.0) (#1282) ([`cb3686f5`](https://github.com/FaserF/hassio-addons/commit/cb3686f51ad87404151041dcecff3c6c06a8b4e9))

## 1.0.9 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.10.4](https://github.com/home-assistant/core/releases/tag/2026.10.4) (#1243) ([`4ebbfa92`](https://github.com/FaserF/hassio-addons/commit/4ebbfa92f2fa92710569ef99f8c9bacc39a59be2))

## 1.0.8 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.10.3](https://github.com/home-assistant/core/releases/tag/2026.10.3) (#1229) ([`ea8f6510`](https://github.com/FaserF/hassio-addons/commit/ea8f6510d945e22d3e74a667e8a913bf2ba9b384))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.10.2](https://github.com/home-assistant/core/releases/tag/2026.10.2) (#1186) ([`ebc64633`](https://github.com/FaserF/hassio-addons/commit/ebc64633f4b4a5cd1a04b6f06013c530e5504115))

## 1.0.7 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.10.1](https://github.com/home-assistant/core/releases/tag/2026.10.1) (#1156) ([`0ea8c1da`](https://github.com/FaserF/hassio-addons/commit/0ea8c1da83a5b7d9494e7446ce4ae75ee0c1a533))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.10.0](https://github.com/home-assistant/core/releases/tag/2026.10.0) (#1148) ([`59dfa2f5`](https://github.com/FaserF/hassio-addons/commit/59dfa2f5bff6acd0e20c4537a2e6f5c4ac49ea6f))

## 1.0.6 (2026-10-05)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.9.4](https://github.com/home-assistant/core/releases/tag/2026.9.4) (#1097) ([`2c717bd8`](https://github.com/FaserF/hassio-addons/commit/2c717bd8f0de180bd0d27f476ce1337255fab0bc))

## 1.0.5 (2026-09-18)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.9.3](https://github.com/home-assistant/core/releases/tag/2026.9.3) (#1086) ([`1a7cc89c`](https://github.com/FaserF/hassio-addons/commit/1a7cc89c769f9940231dfb46af282dce01ea85bb))

## 1.0.4 (2026-09-11)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.9.2](https://github.com/home-assistant/core/releases/tag/2026.9.2) (#1069) ([`d272cfbd`](https://github.com/FaserF/hassio-addons/commit/d272cfbdd93be81eff0eba938c429726066662fa))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.9.1](https://github.com/home-assistant/core/releases/tag/2026.9.1) (#1059) ([`cbc07705`](https://github.com/FaserF/hassio-addons/commit/cbc07705bb9c174b15f06a53f5ae9d90bb45b8f8))

## 1.0.3 (2026-09-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.9.0](https://github.com/home-assistant/core/releases/tag/2026.9.0) (#1051) ([`356c7b25`](https://github.com/FaserF/hassio-addons/commit/356c7b25157234ba0f126dc0fc301ddcf19506fa))

## 1.0.2 (2026-08-28)

### 🐛 Bug Fixes

- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.3](https://github.com/hassio-addons/addon-base/releases/tag/21.0.3) ([`00265df2`](https://github.com/FaserF/hassio-addons/commit/00265df231b32c916e0470852ef907b2d942b8d4))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.8.3](https://github.com/home-assistant/core/releases/tag/2026.8.3) (#1005) ([`8af7254f`](https://github.com/FaserF/hassio-addons/commit/8af7254f9d471475a8d6b84e275fd943eb486046))

### 🚀 Other

- Standardize log_level configuration and handling across all add-ons ([`7ddda206`](https://github.com/FaserF/hassio-addons/commit/7ddda206529ef9453a58d36af03969ed975a8e66))

## 1.0.1 (2026-08-19)

### ✨ Features

- add Google Antigravity Usage monitor addon ([`81495c890`](https://github.com/FaserF/hassio-addons/commit/81495c890a4d15605f44d0ac5c30ff2b85db4dd0))
- add host config transfer and option to disable automations in yaml and storage ([`8fe9eb9bc`](https://github.com/FaserF/hassio-addons/commit/8fe9eb9bc1099fca79852ab3393f4aa2b2e5e1fe))

### 🐛 Bug Fixes

- convert pseudo-PNG jpeg images to genuine PNG format and improve autofix ([`9803f56c2`](https://github.com/FaserF/hassio-addons/commit/9803f56c2606138cf0e41de1c02368cf2b32566c))
- replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([`e74d22d66`](https://github.com/FaserF/hassio-addons/commit/e74d22d66be715d3ea2efad6e4919b70bf4a81ce))
- harden parameter expansion in startup banner for set -u strict mode ([`cb8ad15bd`](https://github.com/FaserF/hassio-addons/commit/cb8ad15bd5df93dd1da6081ac20ab2332f4d3b29))
- use safe expansion \ for set -u compatibility ([`560bc0fce`](https://github.com/FaserF/hassio-addons/commit/560bc0fce19cd258f025a328ffd5f6addd78f688))
- add restart loop protection to startup banners and fix gt import error ([`da3008348`](https://github.com/FaserF/hassio-addons/commit/da3008348fc12ea389004b10665cbae4d7a8e112))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`cff617636`](https://github.com/FaserF/hassio-addons/commit/cff61763699487bc020cab1735cafd22ebd6f0cf))
- update icons and convert logos to official landscape banners ([`e6d061bd8`](https://github.com/FaserF/hassio-addons/commit/e6d061bd8292ae6ca473fa21a2e55d5e5f4e70ea))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v2026.8.2 (#978) ([`533f2836d`](https://github.com/FaserF/hassio-addons/commit/533f2836d3825c0766f551608d2b0d40b87caa0d))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v2026.8.1 (#963) ([`4913c1ff9`](https://github.com/FaserF/hassio-addons/commit/4913c1ff9e03bd35de7295f9a3e6c89fecb140f5))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v2026.8.0 (#958) ([`65ac3be1d`](https://github.com/FaserF/hassio-addons/commit/65ac3be1dae764071e2059f19570a80cdf100b15))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v21.0.1 ([`094ebba0f`](https://github.com/FaserF/hassio-addons/commit/094ebba0fdc857838145fd802b3f0fc04af829a1))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v2026.7.4 ([`871cd48eb`](https://github.com/FaserF/hassio-addons/commit/871cd48eb73a37317eb7b04848fe09072f1f81db))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v2026.7.3 ([`0d526e2e5`](https://github.com/FaserF/hassio-addons/commit/0d526e2e5298d8093bbc1339a5033883bb994a5b))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v2026.7.2 ([`05c56a501`](https://github.com/FaserF/hassio-addons/commit/05c56a50102fa485849a10150e2d11903a91f117))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v2026.7.1 (#882) ([`7e80dd20d`](https://github.com/FaserF/hassio-addons/commit/7e80dd20db08dd9ed038981659033c937dd79e68))

### 🔧 Configuration

- CI hadolint linter fixes ([`44ea2cc01`](https://github.com/FaserF/hassio-addons/commit/44ea2cc0151b77d64b24e83eacfe2fff00be618d))
- workflow fixes ([`75f03337d`](https://github.com/FaserF/hassio-addons/commit/75f03337dbfea8d613c1f0fc3909a17e5df602cb))

## 1.0.0 (2026-06-22)

### 🐛 Bug Fixes

- Ha test instance run issue ([`0b6a419d`](https://github.com/FaserF/hassio-addons/commit/0b6a419d79496d62c8a9e3d60c08d2bf290281a1))

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.6.4](https://github.com/home-assistant/core/releases/tag/2026.6.4) [skip-tests] (#849) [skip-tests] ([`1bdda74f`](https://github.com/FaserF/hassio-addons/commit/1bdda74fa93c8ac48e391087cd8fb743489426a7))
- ⬆️ Update Add-on base images to v21 [skip-tests] ([`2efc4ca0`](https://github.com/FaserF/hassio-addons/commit/2efc4ca058bca977cf5667d3778a6232d45b3ab2))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.6.3](https://github.com/home-assistant/core/releases/tag/2026.6.3) [skip-tests] (#835) [skip-tests] ([`54eb3e48`](https://github.com/FaserF/hassio-addons/commit/54eb3e485e8856f26030c02825754d066fcba9e7))

### 🚀 Other

- removed redundant logging ([`1f5a72ed`](https://github.com/FaserF/hassio-addons/commit/1f5a72ed29112b0249c4bd6be86bf101e747e3dc))
- small addon startup fix & linter fix ([`8bf10512`](https://github.com/FaserF/hassio-addons/commit/8bf105127ed6f4f584b1f036a25fbac30d3ac98f))
- replace deprecated command addon.port ([`c3f93503`](https://github.com/FaserF/hassio-addons/commit/c3f935036c9188c18b1b46f04e46a23e1a845bfc))
- improved logging ([`574d3967`](https://github.com/FaserF/hassio-addons/commit/574d39678324e553eee307fffcb3a7aedf90ff6d))
- fix not valid dynamic program ([`621a78ce`](https://github.com/FaserF/hassio-addons/commit/621a78ce86f0794475f977d9b6548c1ec34991cc))

## 0.2.9 (2026-06-08)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.6.1](https://github.com/home-assistant/core/releases/tag/2026.6.1) [skip-tests] ([`6f102316`](https://github.com/FaserF/hassio-addons/commit/6f102316be565cfefe15264f7b12ef4eb570e106))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.6.0](https://github.com/home-assistant/core/releases/tag/2026.6.0) [skip-tests] (#827) [skip-tests] ([`a427f92b`](https://github.com/FaserF/hassio-addons/commit/a427f92bb815da4fbb55a197297bc6212bfcbac3))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.5.4](https://github.com/home-assistant/core/releases/tag/2026.5.4) [skip-tests] ([`d9b088cc`](https://github.com/FaserF/hassio-addons/commit/d9b088cc02158ea95bf1e8ab681fcc2e0e33143f))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.5.2](https://github.com/home-assistant/core/releases/tag/2026.5.2) [skip-tests] (#807) [skip-tests] ([`a9147aca`](https://github.com/FaserF/hassio-addons/commit/a9147aca58c6318af0a6ab68fce5426de510e7de))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.5.1](https://github.com/home-assistant/core/releases/tag/2026.5.1) [skip-tests] (#799) [skip-tests] ([`177ce771`](https://github.com/FaserF/hassio-addons/commit/177ce7716f8e768fb3a552a616b8d21339ca3d12))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.1](https://github.com/hassio-addons/addon-base/releases/tag/20.1.1) [skip-tests] ([`c798075a`](https://github.com/FaserF/hassio-addons/commit/c798075ac062595a2e1a91754ab9768b47f20c46))

## 0.2.8 (2026-05-07)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.5.0](https://github.com/home-assistant/core/releases/tag/2026.5.0) [skip-tests] ([`8809ccde`](https://github.com/FaserF/hassio-addons/commit/8809ccdeeb391123cae891a3d73e14dce79f4ffc))

### 🚀 Other

- fixed changelog base image links ([`297c9266`](https://github.com/FaserF/hassio-addons/commit/297c9266aff47d48ab8b78c12469436a86f2eefd))
- fixed changelog base image links ([`c464f4b3`](https://github.com/FaserF/hassio-addons/commit/c464f4b309a0e569cce87a2b2086bf181596eef5))

## 0.2.7 (2026-04-28)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.4.4](https://github.com/home-assistant/core/releases/tag/2026.4.4) [skip-tests] ([`dbabf107`](https://github.com/FaserF/hassio-addons/commit/dbabf107a2a7a47955b59b255918195dced1822b))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.0](https://github.com/hassio-addons/app-base/releases/tag/v20.1.0) [skip-tests] ([`709f7882`](https://github.com/FaserF/hassio-addons/commit/709f7882b67adc67ab6f64370f1d900e9a71b2e1))

### 🚀 Other

- fixed homeassistant app base image links ([`99f50367`](https://github.com/FaserF/hassio-addons/commit/99f503679e9b461f86de82e91555442c700f843d))

## 0.2.6 (2026-04-17)

### 🐛 Bug Fixes

- robust ingress auth and restore /apps/ links ([`1ec04eb3`](https://github.com/FaserF/hassio-addons/commit/1ec04eb3bebea8dcbf983d9d6340d303be6af7d7))

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.4.3](https://github.com/home-assistant/core/releases/tag/2026.4.3) [skip-tests] ([`b1d86b60`](https://github.com/FaserF/hassio-addons/commit/b1d86b601ba52e4a3399823835bf213d82f9740c))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.4.2](https://github.com/home-assistant/core/releases/tag/2026.4.2) [skip-tests] (#751) [skip-tests] ([`59934bf7`](https://github.com/FaserF/hassio-addons/commit/59934bf777fde504c03b11efc806b0532cdd35a5))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.3](https://github.com/hassio-addons/app-base/releases/tag/v20.0.3) [skip-tests] ([`d765bff1`](https://github.com/FaserF/hassio-addons/commit/d765bff148faae0ef9dfe1a7a4634b4fdc598592))
- ⬆️ Update Add-on base images [skip-tests] (#713) ([`9e108e8f`](https://github.com/FaserF/hassio-addons/commit/9e108e8f57386150d955808ab69abf14fca64c0e))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.4.1](https://github.com/home-assistant/core/releases/tag/2026.4.1) [skip-tests] ([`8949c4e4`](https://github.com/FaserF/hassio-addons/commit/8949c4e421cce83ccb8ef84bdce28a17fce779ee))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.4.0](https://github.com/home-assistant/core/releases/tag/2026.4.0) [skip-tests] ([`a30de363`](https://github.com/FaserF/hassio-addons/commit/a30de36311dec41e545c6bea123ed90874cca271))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.3.4](https://github.com/home-assistant/core/releases/tag/2026.3.4) [skip-tests] ([`9798c13c`](https://github.com/FaserF/hassio-addons/commit/9798c13ca4377fc4662a9e4044bf47b2e372ff7a))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.3.3](https://github.com/home-assistant/core/releases/tag/2026.3.3) [skip-tests] ([`fc733796`](https://github.com/FaserF/hassio-addons/commit/fc733796307e0e54adb280408c4094d441b83c53))
- update home-assistant.io/addons/ to /apps/ and remove ignore ([`35318ec8`](https://github.com/FaserF/hassio-addons/commit/35318ec8f6d1c5be470aace8f13a1ac617fd9b85))

### 🚀 Other

- CI supervisor test fixes ([`c5acd8a5`](https://github.com/FaserF/hassio-addons/commit/c5acd8a53079cd4b2d746699c397cc3499e47613))
- fix my ha links ([`e0387870`](https://github.com/FaserF/hassio-addons/commit/e0387870696279537f82d97a1593931c3367e1ca))
- fix HA list usage ([`e4636cd1`](https://github.com/FaserF/hassio-addons/commit/e4636cd1b2a8e60b1a3c23523b8d08a1a22c24b2))
- HA list interpretation fixes ([`4159d335`](https://github.com/FaserF/hassio-addons/commit/4159d33573e37cd633c097935a3efa47c84f1728))
- app version injection improvements ([`63580a20`](https://github.com/FaserF/hassio-addons/commit/63580a201a16724ac7712b1ed52c4f195ab05fe4))
- Add stage tags ([`75528e61`](https://github.com/FaserF/hassio-addons/commit/75528e6193a0ce55537d2f89fe6069a703f7da88))
- fixes for new webserver integration ([`5e1439dd`](https://github.com/FaserF/hassio-addons/commit/5e1439dd399069225f4dcbcc9494000134b8efe0))
- app code quality improvements ([`f25fbc72`](https://github.com/FaserF/hassio-addons/commit/f25fbc72ebd57406b16f106c94497e3510ac6bff))
- more small linter improvements ([`c1c2a452`](https://github.com/FaserF/hassio-addons/commit/c1c2a4528971f3fdc96892b37f5f6af6ae246c43))
- linter fixes & improved default app banner ([`19bc94d9`](https://github.com/FaserF/hassio-addons/commit/19bc94d9e306bb9f425a2a96bbb94dc47809cead))
- addon startup fixes & improvements ([`7ed60f8c`](https://github.com/FaserF/hassio-addons/commit/7ed60f8c8fbfb387fc602398e191ea2846ade746))

## 0.2.5 (2026-03-16)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.3.2](https://github.com/home-assistant/core/releases/tag/2026.3.2) [skip-tests] ([`a6cacca3`](https://github.com/FaserF/hassio-addons/commit/a6cacca30f5de04e9863a077372d5d9511f869e6))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.3.1](https://github.com/home-assistant/core/releases/tag/2026.3.1) [skip-tests] ([`81f35f82`](https://github.com/FaserF/hassio-addons/commit/81f35f82fa8bd7b9c0f8b963606e8bd294f1d914))
- Update README information with support info ([`c70fff01`](https://github.com/FaserF/hassio-addons/commit/c70fff01378d531e3dffc35dc2bf94b49237f541))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.2.0](https://github.com/home-assistant/core/releases/tag/2026.2.0) [skip-tests] (#636) [skip-tests] ([`e7aac93c`](https://github.com/FaserF/hassio-addons/commit/e7aac93c9a7de59800be103031c6055b53e65089))
- fix addon startups after base image update 20.0.0 (#617) [skip-tests] ([`04c90f6d`](https://github.com/FaserF/hassio-addons/commit/04c90f6d2ea1a75af00b8f6d80ed170271f144d1))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.1](https://github.com/hassio-addons/app-base/releases/tag/v20.0.1) [skip-tests] (#618) ([`62a7ed57`](https://github.com/FaserF/hassio-addons/commit/62a7ed5794451961add1f8ec065f5cbe863d1623))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v20 [skip-tests] (#616) ([`09e8340b`](https://github.com/FaserF/hassio-addons/commit/09e8340b06c4263037fab6cf6d90fc913c7f99d5))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.1.3](https://github.com/home-assistant/core/releases/tag/2026.1.3) [skip-tests] (#605) [skip-tests] ([`efcd0612`](https://github.com/FaserF/hassio-addons/commit/efcd06127b58728e6bde74154c18e714bc3d61f5))

### 📝 Documentation

- Readme improvements ([`8a12ebd4`](https://github.com/FaserF/hassio-addons/commit/8a12ebd40149adb39f056b7dc3e10f1dd02853cb))

### 🚀 Other

- security & docs improvements codeql ([`a4a06f09`](https://github.com/FaserF/hassio-addons/commit/a4a06f09bab3956a81fe1dc81bf3ce991e3c83d1))
- small fixes & linter improvements ([`33150324`](https://github.com/FaserF/hassio-addons/commit/331503241aa11ccfb398a6cbf5b850aeec084ef2))
- replace basio addon with bashio apps ([`2caaf920`](https://github.com/FaserF/hassio-addons/commit/2caaf920939dbb61243d2ed1e8f63518a3199aa9))
- Linter fixes ([`5fa8fca4`](https://github.com/FaserF/hassio-addons/commit/5fa8fca4bfabea6d9334340f98ff57bb89ea9ed5))
- Follow new Homeassistant Apps naming ([`a63066b1`](https://github.com/FaserF/hassio-addons/commit/a63066b111f275f9b359bf0e1cea3c49a14fb31c))
- Link fixes ([`80a29ecd`](https://github.com/FaserF/hassio-addons/commit/80a29ecd14061b993f8fcde6d8c1865d15cce14e))

## 0.2.4 (2026-01-21)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.1.2](https://github.com/home-assistant/core/releases/tag/2026.1.2) [skip-tests] (#592) [skip-tests] ([`c9ed70be`](https://github.com/FaserF/hassio-addons/commit/c9ed70be6470c84ad4a5f0aa01b8bf072d3a3841))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.1.1](https://github.com/home-assistant/core/releases/tag/2026.1.1) [skip-tests] (#575) [skip-tests] ([`1cc38ab9`](https://github.com/FaserF/hassio-addons/commit/1cc38ab9f9c484f8649f83dbdb3b63a707b27dd5))
- Update run.sh ([`b7761cd2`](https://github.com/FaserF/hassio-addons/commit/b7761cd2d886837ee6cc86f6e8e6c588df27a567))

### 🚀 Other

- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- small fixes ([`60c5ddf4`](https://github.com/FaserF/hassio-addons/commit/60c5ddf4fede8242031082aa8e7fa0d057c0087f))

## 0.2.3 (2026-01-13)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v[2026.1.1](https://github.com/home-assistant/core/releases/tag/2026.1.1) [skip-tests] (#575) [skip-tests] ([`1cc38ab9`](https://github.com/FaserF/hassio-addons/commit/1cc38ab9f9c484f8649f83dbdb3b63a707b27dd5))
- Update run.sh ([`b7761cd2`](https://github.com/FaserF/hassio-addons/commit/b7761cd2d886837ee6cc86f6e8e6c588df27a567))
- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v2026 [skip-tests] ([`4492d0cd`](https://github.com/FaserF/hassio-addons/commit/4492d0cd0126b7ccf4233d5e8ea07439cec4123f))

### 🚀 Other

- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- small fixes ([`60c5ddf4`](https://github.com/FaserF/hassio-addons/commit/60c5ddf4fede8242031082aa8e7fa0d057c0087f))

## 0.2.2 (2026-01-09)

### 📦 Dependencies

- ⬆️ Update ghcr.io/home-assistant/home-assistant Docker tag to v2026 [skip-tests] ([`4492d0cd`](https://github.com/FaserF/hassio-addons/commit/4492d0cd0126b7ccf4233d5e8ea07439cec4123f))

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`9c922903`](https://github.com/FaserF/hassio-addons/commit/9c922903f8390582485eb831c05acb301d7e90a6))
- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`72718f5c`](https://github.com/FaserF/hassio-addons/commit/72718f5cfc149f65ec936797326b6782ef996461))
- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`1fd87c59`](https://github.com/FaserF/hassio-addons/commit/1fd87c59ca33ac5dc0c0103e6aacf9e1ea9638d6))

### 🚀 Other

- CI fixes ([`435ee12a`](https://github.com/FaserF/hassio-addons/commit/435ee12a3893efc83bef211a968d15f5497b1301))
- and more CI fixes ([`1ca1ab55`](https://github.com/FaserF/hassio-addons/commit/1ca1ab55eb4947c8337245339903759806f609cc))
- more CI fixes ([`242f9b03`](https://github.com/FaserF/hassio-addons/commit/242f9b036dcad9fd3d42ba6cd5c4f85c4329413f))
- CI fixes ([`5039dc35`](https://github.com/FaserF/hassio-addons/commit/5039dc35107fac66fb599939422f44163c740c7d))
- CI fixes ([`1d426e51`](https://github.com/FaserF/hassio-addons/commit/1d426e51f461f8daaf3b1515eafc94d09f8eb2e0))
- CI fixes ([`7c1edc7a`](https://github.com/FaserF/hassio-addons/commit/7c1edc7a1ec187d26b385e547b7774324e678bee))
- healthcheck improvements & App startup fixes ([`972a29cc`](https://github.com/FaserF/hassio-addons/commit/972a29ccfa302464481c7bfa593d1720daefccec))
- CI fixes ([`9406b72c`](https://github.com/FaserF/hassio-addons/commit/9406b72cd925e206e73371e57694b24908d6ceca))
- more CI fixes ([`0ff6319b`](https://github.com/FaserF/hassio-addons/commit/0ff6319bbd8380102ef7e795ac21e14f9ac360b8))
- CI fixes ([`c2273a0d`](https://github.com/FaserF/hassio-addons/commit/c2273a0d984c6df12b15d7ea6636ffff1354c8ed))
- Version banner fixes ([`d12ea698`](https://github.com/FaserF/hassio-addons/commit/d12ea6985ce8104b234c1f37df9d339a45c3c95c))
- Linter fixes ([`bb51432a`](https://github.com/FaserF/hassio-addons/commit/bb51432a655c77fdf80daf098e30e7d0452b1254))

## 0.2.1 (2026-01-08)

### 📦 Dependencies

- Update run.sh ([`6faa3a1e`](https://github.com/FaserF/hassio-addons/commit/6faa3a1e9f743c13a0e50b549eb38bc210c4ea14))
- auto-update documentation standards ([`eb12b58c`](https://github.com/FaserF/hassio-addons/commit/eb12b58c4f5d9f1c62b0711f3cd17179e8f07cc1))

### 📝 Documentation

- improved READMEs ([`083b3025`](https://github.com/FaserF/hassio-addons/commit/083b30254f65656f616671ec8aa6649cbe085b8e))

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`e870d4e5`](https://github.com/FaserF/hassio-addons/commit/e870d4e56a174e37a240046f85efebff8ed4ed3e))
- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`a25dc292`](https://github.com/FaserF/hassio-addons/commit/a25dc29234f25899f860bd32ff0b08444c6f0c25))
- auto-fix (black,isort,prettier,markdownlint) ([`7715a3ca`](https://github.com/FaserF/hassio-addons/commit/7715a3cab7ae2a84a8a981a6800b116d997e1cd2))
- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`bfd1ae67`](https://github.com/FaserF/hassio-addons/commit/bfd1ae6710949be9eeba082897c769a655e02707))

### 🚀 Other

- build & CI fixes ([`f3e56438`](https://github.com/FaserF/hassio-addons/commit/f3e56438d1ea5055dc32ad545da9f8ed9488ca83))
- remove edge sync trigger comment ([`96d8862d`](https://github.com/FaserF/hassio-addons/commit/96d8862db91fd2f24e4f6df1660bd66596656671))
- trigger edge sync ([`cdb903f7`](https://github.com/FaserF/hassio-addons/commit/cdb903f7626d21267e087ae126cd752b9b98cd6c))
- Remove obsolete ENV App_VERSION ([`9c530872`](https://github.com/FaserF/hassio-addons/commit/9c530872176a32f7316fb2a7171c3d3d2c865f10))
- more CI fixes ([`ee2d55fe`](https://github.com/FaserF/hassio-addons/commit/ee2d55fe409ee33f9f01450827adeeeafbc54956))

## 0.2.0 (2026-01-03)

### 📦 Dependencies

- Bump all App versions ([`7a5426ba`](https://github.com/FaserF/hassio-addons/commit/7a5426bac78e1dbbbf0de477757cbe4562594434))

### 🎨 Style

- auto-fix (prettier,markdownlint) ([`073bc2d2`](https://github.com/FaserF/hassio-addons/commit/073bc2d241297edab9de99d8f4a4e194d0235297))

### 🚀 Other

- Docs improvements ([`9ba3343c`](https://github.com/FaserF/hassio-addons/commit/9ba3343c174fc850b55a9d73117eb57476b9d5cb))
- fix App startup ([`7a83fd1c`](https://github.com/FaserF/hassio-addons/commit/7a83fd1cf7e004cd117e2372f51880fde076f4dc))
- fixed App startup issues ([`29ed9ca8`](https://github.com/FaserF/hassio-addons/commit/29ed9ca8cc9312be4fe346d2674cb333c0a59859))

## 0.1.10 (2026-01-03)

- Bump version to 0.1.10

## 0.1.9

- Update Home Assistant to version 2026.1.0b2

## 0.1.8

- Update Home Assistant to version 2026.1.0b2

## 0.1.7

- Update Home Assistant to version 2026.1.0b2

## 0.1.6

- Update Home Assistant to version 2026.1.0b1

## 0.1.5

- Update Home Assistant to version 2026.1.0b0

## 0.1.4

- Update Home Assistant to version 2025.12.4

## 0.1.3

- Update Home Assistant to version 2025.12.4

## 0.1.2

- Update Home Assistant to version 2025.12.4

## 0.1.1

- Update Home Assistant to version 2025.12.4

## 0.1.0

- Initial release
- Uses ghcr.io/home-assistant/home-assistant:stable by default
