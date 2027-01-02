# Changelog

## 1.1.23-dev-20270101-0624-fbb1f5a (2027-01-02)

> 🚀 **Latest Edge Update Trigger:** **Auto-fix (prettier,markdownlint) + update project manifests** ([`8ea553cb5`](https://github.com/FaserF/hassio-addons/commit/8ea553cb5))

- Edge development build tracking `master` toward `1.1.23` ([`8ea553cb5`](https://github.com/FaserF/hassio-addons/commit/8ea553cb5))

## 1.1.22 (2027-01-01)

- Manual release via Orchestrator

## 1.1.21 (2027-01-01)

- Manual release via Orchestrator

## 1.1.20 (2026-12-31)

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))

### 🐛 Bug Fixes

- **security:** Add request timeouts, drop shell=True, fix dead doc links ([#1667](https://github.com/FaserF/hassio-addons/issues/1667)) ([a3c0ee0fb](https://github.com/FaserF/hassio-addons/commit/a3c0ee0fb))
- **dbf:** Harden Hypnotoad timeouts, promise destroy guard, and fast startup (1.1.20) ([56c323df8](https://github.com/FaserF/hassio-addons/commit/56c323df8))

### 📚 Documentation

- **companions:** Add companion pairing manifest, sync script, matrix, and callouts ([37930d9e8](https://github.com/FaserF/hassio-addons/commit/37930d9e8))
- **docs:** Unify FaserF ecosystem store links and add-on metadata ([032d52654](https://github.com/FaserF/hassio-addons/commit/032d52654))

### 🔧 Maintenance

- Drop emoji headings, quiet bot comments, fix docs quality ([#1673](https://github.com/FaserF/hassio-addons/issues/1673)) ([4b40a7c65](https://github.com/FaserF/hassio-addons/commit/4b40a7c65))
- **deps:** Update all non-major dependencies ([#1655](https://github.com/FaserF/hassio-addons/issues/1655)) ([ba1c8b631](https://github.com/FaserF/hassio-addons/commit/ba1c8b631))
- **version:** Downgrade manual bump before automated release ([a115cb5c7](https://github.com/FaserF/hassio-addons/commit/a115cb5c7))

## 1.1.19 (2026-12-23)

### 🐛 Bug Fixes

- **addons:** Resolve mypy, wiki.js SIGTERM, ha-test role, and DBF promise/worker loop ([4bb70543c](https://github.com/FaserF/hassio-addons/commit/4bb70543c))

### 🔧 Maintenance

- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))

## 1.1.18 (2026-12-18)

- Manual release via Orchestrator

## 1.1.17 (2026-12-18)

### 🐛 Bug Fixes

- **dbf:** Guard destroyed Mojolicious transactions and raise Hypnotoad worker capacity ([562859059](https://github.com/FaserF/hassio-addons/commit/562859059))
- **addons:** Move nginx to services, extend dbf heartbeat, use app_config ([6c7803d05](https://github.com/FaserF/hassio-addons/commit/6c7803d05))
- **dbf:** Prevent Cache::File corruption and bound cache size ([9e7377305](https://github.com/FaserF/hassio-addons/commit/9e7377305))

## 1.1.16 (2026-12-17)

### ✨ New Features

- **dbf:** Expose worker_accepts, worker_clients, and worker_spare in addon options ([eb4d49301](https://github.com/FaserF/hassio-addons/commit/eb4d49301))

### 🐛 Bug Fixes

- **addons:** Move nginx to services, extend dbf heartbeat, use app_config ([6c7803d05](https://github.com/FaserF/hassio-addons/commit/6c7803d05))
- **dbf:** Prevent Cache::File corruption and bound cache size ([9e7377305](https://github.com/FaserF/hassio-addons/commit/9e7377305))
- **dbf:** Lower Hypnotoad accepts to 250 and clean stale /tmp/mojo.tmp files ([#1465](https://github.com/FaserF/hassio-addons/issues/1465)) ([6a8c49d40](https://github.com/FaserF/hassio-addons/commit/6a8c49d40))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b4466750](https://github.com/FaserF/hassio-addons/commit/9b4466750))

## 1.1.15 (2026-12-09)

### ✨ New Features

- **dbf:** Expose worker_accepts, worker_clients, and worker_spare in addon options ([eb4d4930](https://github.com/FaserF/hassio-addons/commit/eb4d4930))

### 🐛 Bug Fixes

- **dbf:** Lower Hypnotoad accepts to 250 and clean stale /tmp/mojo.tmp files ([#1465](https://github.com/FaserF/hassio-addons/issues/1465)) ([6a8c49d4](https://github.com/FaserF/hassio-addons/commit/6a8c49d4))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 1.1.14 (2026-12-07)

### 🐛 Bug Fixes

- **dbf:** Allow configuring API host and expose WebSocket API port (Fixes [#1402](https://github.com/FaserF/hassio-addons/issues/1402)) ([f715fd34](https://github.com/FaserF/hassio-addons/commit/f715fd34))
- **dbf:** Unpin libcrypto3/libssl3 in /etc/apk/world to allow upgrade during build ([24ab37bc](https://github.com/FaserF/hassio-addons/commit/24ab37bc))
- **dbf:** Crond arguments in debug mode and avoid duplicate banner (fixes [#1377](https://github.com/FaserF/hassio-addons/issues/1377), fixes FaserF/ha-db_infoscreen#248) ([63b1b7c2](https://github.com/FaserF/hassio-addons/commit/63b1b7c2))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/pull/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

## 1.1.13 (2026-11-25)

### ✨ Features

- Add configurable `lookahead` option (`60`–`1440` minutes, default `180`) exported as `DBFAKEDISPLAY_LOOKAHEAD` (Fixes #1402)

## 1.1.12 (2026-11-21)

### ✨ Features

- add s6 dependencies to fix race condition (#1359) (#1360) ([`8f327bdd`](https://github.com/FaserF/hassio-addons/commit/8f327bdd07eb6849daf49989e01c225f5c492d45))

### 🐛 Bug Fixes

- unpin libcrypto3/libssl3 in /etc/apk/world to allow upgrade during build ([`24ab37bc`](https://github.com/FaserF/hassio-addons/commit/24ab37bc626d71130ce046031d8d1652a42b1568))
- crond arguments in debug mode and avoid duplicate banner (fixes #1377, fixes FaserF/ha-db_infoscreen#248) ([`63b1b7c2`](https://github.com/FaserF/hassio-addons/commit/63b1b7c2d30a64ba93657207fc74502081567bd1))
- ci linter fixes ([`ee7a0d7e`](https://github.com/FaserF/hassio-addons/commit/ee7a0d7efa86c13ad6ba1b350a38a7217b6be3ff))
- reduce workers to 1 to prevent OOM/restarts ([`afc1dbc1`](https://github.com/FaserF/hassio-addons/commit/afc1dbc1d3c7a41dabd65ec1fd695e5ad4d170d7))
- increase healthcheck start-period to 120s ([`1731e827`](https://github.com/FaserF/hassio-addons/commit/1731e82794fce7ba4755811c9c26f1d301e78a9a))
- ensure ingress patch is applied and persistent ([`762a2609`](https://github.com/FaserF/hassio-addons/commit/762a260953ff6b0d58a7db9d564dd3aacac0f181))

## 1.1.11 (2026-11-18)

### ✨ Features

- add s6 dependencies to fix race condition (#1359) (#1360) ([`8f327bdd`](https://github.com/FaserF/hassio-addons/commit/8f327bdd07eb6849daf49989e01c225f5c492d45))

### 🐛 Bug Fixes

- ci linter fixes ([`ee7a0d7e`](https://github.com/FaserF/hassio-addons/commit/ee7a0d7efa86c13ad6ba1b350a38a7217b6be3ff))
- reduce workers to 1 to prevent OOM/restarts ([`afc1dbc1`](https://github.com/FaserF/hassio-addons/commit/afc1dbc1d3c7a41dabd65ec1fd695e5ad4d170d7))
- increase healthcheck start-period to 120s ([`1731e827`](https://github.com/FaserF/hassio-addons/commit/1731e82794fce7ba4755811c9c26f1d301e78a9a))
- ensure ingress patch is applied and persistent ([`762a2609`](https://github.com/FaserF/hassio-addons/commit/762a260953ff6b0d58a7db9d564dd3aacac0f181))

## 1.1.10 (2026-11-17)

### 🐛 Bug Fixes

- 🔇 Prevent crond periodic execution noise from leaking to HA console by respecting `log_level` and redirecting output (fixes FaserF/ha-db_infoscreen#238)
- 🧹 Remove unused 15-minute periodic cron entries from `/etc/crontabs/root`

## 1.1.9 (2026-11-12)

### 🐛 Bug Fixes

- resolve Ingress path routing, relative URLs, and asset loading (FaserF/ha-db_infoscreen#194) ([`325a5ef4`](https://github.com/FaserF/hassio-addons/commit/325a5ef435855aaccd0f610cdcb16ab286adb1ad))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 1.1.8 (2026-11-02)

### 🐛 Bug Fixes

- 🌐 Resolve Ingress path routing, relative URLs, geolocation endpoint, and CSS asset loading under Home Assistant Ingress (FaserF/ha-db_infoscreen#194).

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

## 1.1.7 (2026-11-02)

### 🚀 Performance & Stability

- ⚡ Dynamic CPU-aware Hypnotoad worker scaling based on available hardware cores (`nproc`).
- 🛡️ Run Hypnotoad with CPU niceness (+10) to prevent starvation of host OS services and Home Assistant Core.
- 🧹 Automated hourly and startup cache pruning (`dbf-cleanup`) to prevent disk bloat.
- 🩺 Robust container healthcheck with increased startup grace period.

### 🐛 Bug Fixes

- dynamic worker scaling, niceness and cache cleanup (v1.1.7) ([`4e6b887c`](https://github.com/FaserF/hassio-addons/commit/4e6b887c58eaf6707b0373d0d76153e6328b3021))

### 🚀 Performance & Stability

- 🩺 Robust container healthcheck with increased startup grace period. (Manual)
- 🧹 Automated hourly and startup cache pruning (`dbf-cleanup`) to prevent disk bloat. (Manual)
- 🛡️ Run Hypnotoad with CPU niceness (+10) to prevent starvation of host OS services and Home Assistant Core. (Manual)
- ⚡ Dynamic CPU-aware Hypnotoad worker scaling based on available hardware cores (`nproc`). (Manual)

## 1.1.6 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 1.1.5 (2026-10-15)

### 🐛 Bug Fixes

- fix link routing, redirects, and relative URLs under Ingress ([`80ffd65e`](https://github.com/FaserF/hassio-addons/commit/80ffd65e8b0b9b30e2b0e620e9fd040d8a750381))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 1.1.4 (2026-10-05)

### 🐛 Bug Fixes

- fix CSS path and footer link routing under Ingress ([`901a8b32`](https://github.com/FaserF/hassio-addons/commit/901a8b32e36ec614b245988b2bca6fa192663461))
- determine Alpine version dynamically in Dockerfile to prevent apk repository mismatch ([`120a7ca6`](https://github.com/FaserF/hassio-addons/commit/120a7ca61ca7d0fab553fd6c92ce032278f36ee7))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))

## 1.1.3 (2026-08-28)

### 🐛 Bug Fixes

- migrate user bundles from s6-rc.d to user-bundles.d to fix deprecation warning ([`73156ded`](https://github.com/FaserF/hassio-addons/commit/73156ded6152ca7cab2e34950ec95461dd4fb4dd))
- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.3](https://github.com/hassio-addons/addon-base/releases/tag/21.0.3) ([`00265df2`](https://github.com/FaserF/hassio-addons/commit/00265df231b32c916e0470852ef907b2d942b8d4))

### 🚀 Other

- Standardize log_level configuration and handling across all add-ons ([`7ddda206`](https://github.com/FaserF/hassio-addons/commit/7ddda206529ef9453a58d36af03969ed975a8e66))

## 1.1.2 (2026-08-19)

### ✨ Features

- add Google Antigravity Usage monitor addon ([`81495c890`](https://github.com/FaserF/hassio-addons/commit/81495c890a4d15605f44d0ac5c30ff2b85db4dd0))
- Github availablity check ([`8a5c7967f`](https://github.com/FaserF/hassio-addons/commit/8a5c7967fe45a835d4763dcde8afa26c8048c502))
- set host_network: true for AegisBot and DBF mDNS discovery and update docs ([`e2a051cc3`](https://github.com/FaserF/hassio-addons/commit/e2a051cc3468d9a19bf6ecbae928bd1811d39a84))
- add background mDNS discovery broadcaster ([`db2fee390`](https://github.com/FaserF/hassio-addons/commit/db2fee390e115f863150212cea3093f7f5c22062))

### 🐛 Bug Fixes

- replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([`e74d22d66`](https://github.com/FaserF/hassio-addons/commit/e74d22d66be715d3ea2efad6e4919b70bf4a81ce))
- resolve participant deduplication and silent native pin mirroring ([`412f921fb`](https://github.com/FaserF/hassio-addons/commit/412f921fbfc98370d59fc042249a6bd38e2e4240))
- enable host_network and auto-install zeroconf for mDNS discovery ([`784979032`](https://github.com/FaserF/hassio-addons/commit/78497903208703f15b24d4c2f5e8b6dc8f67bbc6))
- harden parameter expansion in startup banner for set -u strict mode ([`cb8ad15bd`](https://github.com/FaserF/hassio-addons/commit/cb8ad15bd5df93dd1da6081ac20ab2332f4d3b29))
- use safe expansion \ for set -u compatibility ([`560bc0fce`](https://github.com/FaserF/hassio-addons/commit/560bc0fce19cd258f025a328ffd5f6addd78f688))
- add restart loop protection to startup banners and fix gt import error ([`da3008348`](https://github.com/FaserF/hassio-addons/commit/da3008348fc12ea389004b10665cbae4d7a8e112))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`cff617636`](https://github.com/FaserF/hassio-addons/commit/cff61763699487bc020cab1735cafd22ebd6f0cf))
- update icons and convert logos to official landscape banners ([`e6d061bd8`](https://github.com/FaserF/hassio-addons/commit/e6d061bd8292ae6ca473fa21a2e55d5e5f4e70ea))
- set bridge network as default and update docs on host network and auto-prefill ([`46f8f013b`](https://github.com/FaserF/hassio-addons/commit/46f8f013bc619a7fe62f24631053aafc116d7b4d))

### 🚀 Other

- document host_network and zeroconf auto-discovery in AegisBot and DBF ([`5028f4786`](https://github.com/FaserF/hassio-addons/commit/5028f47864f66d7c47adc1ccd4b52ef42dae5664))

## 1.1.1 (2026-07-31)

### ✨ Features

- add translations (DE+EN) for sync_full_history, auto_install_integration, and github_token ([`fda5d0d4`](https://github.com/FaserF/hassio-addons/commit/fda5d0d4a7e4e1f532c1b13c0a91c0e997c682ae))
- add auto_install_integration toggle for whatsapp and dbf addons ([`e2a3dd03`](https://github.com/FaserF/hassio-addons/commit/e2a3dd038ffc29f4dc1707e218a11610ed82af39))
- add detailed logging for supervisor discovery registration ([`23938877`](https://github.com/FaserF/hassio-addons/commit/23938877df652a091cf26d4f7f5e3d37f4e533e3))
- enable auto-discovery for dbf addon (db_infoscreen) ([`abdbc335`](https://github.com/FaserF/hassio-addons/commit/abdbc3351d43f1f8e908aa29dbb5b9104bd37ea1))

### 🐛 Bug Fixes

- CI hadolint linter fixes ([`44ea2cc0`](https://github.com/FaserF/hassio-addons/commit/44ea2cc0151b77d64b24e83eacfe2fff00be618d))
- fix UI script loading, tab switching, and HTTP logging ([`7f68ce7b`](https://github.com/FaserF/hassio-addons/commit/7f68ce7bf191699c8ec1701b801d3c669d553f62))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.1](https://github.com/hassio-addons/addon-base/releases/tag/21.0.1) [skip-tests] ([`094ebba0`](https://github.com/FaserF/hassio-addons/commit/094ebba0fdc857838145fd802b3f0fc04af829a1))
- download integrations from release zips and update workflows ([`d1b640b8`](https://github.com/FaserF/hassio-addons/commit/d1b640b86f729bf90fae51fe101553aa2010d1d0))

### 🚀 Other

- redirect addon support/issues to integration repository ([`5917aec1`](https://github.com/FaserF/hassio-addons/commit/5917aec1f9717207dfbf012404c39c8cb9b86e14))

## 1.1.0 (2026-06-16)

### 📦 Dependencies

- Update Dockerfile ([`97ec5ee4`](https://github.com/FaserF/hassio-addons/commit/97ec5ee4aded13b93c7812175eb66d3e4792d193))
- prepare for alpine 3.24 update ([`05eaab3e`](https://github.com/FaserF/hassio-addons/commit/05eaab3ed98be58349eb469f86ec41f1c4eecd45))
- ⬆️ Update Add-on base images to v21 [skip-tests] ([`2efc4ca0`](https://github.com/FaserF/hassio-addons/commit/2efc4ca058bca977cf5667d3778a6232d45b3ab2))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.1](https://github.com/hassio-addons/addon-base/releases/tag/20.1.1) [skip-tests] ([`c798075a`](https://github.com/FaserF/hassio-addons/commit/c798075ac062595a2e1a91754ab9768b47f20c46))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.0](https://github.com/hassio-addons/addon-base/releases/tag/20.1.0) [skip-tests] ([`709f7882`](https://github.com/FaserF/hassio-addons/commit/709f7882b67adc67ab6f64370f1d900e9a71b2e1))
- Update Dockerfile ([`11e5c997`](https://github.com/FaserF/hassio-addons/commit/11e5c997a81f5b0eb2949425a97601f9fd747b92))
- fix docker build for musl dependency ([`5c5d45ee`](https://github.com/FaserF/hassio-addons/commit/5c5d45eee91ef4223b5feae85b87011977406dd5))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.3](https://github.com/hassio-addons/addon-base/releases/tag/20.0.3) [skip-tests] ([`d765bff1`](https://github.com/FaserF/hassio-addons/commit/d765bff148faae0ef9dfe1a7a4634b4fdc598592))

### 🚀 Other

- docker build fixes ([`8f318832`](https://github.com/FaserF/hassio-addons/commit/8f3188323de16d4d1b3c625c01b4eba4eaca53d4))
- small fix ([`aec266e0`](https://github.com/FaserF/hassio-addons/commit/aec266e0ad07910397fcebc385a9ae4f77be1b7c))
- small fix ([`3fdf71cd`](https://github.com/FaserF/hassio-addons/commit/3fdf71cdf804f5104d819c26187d1ff46223b260))
- fix docker build ([`298af5f1`](https://github.com/FaserF/hassio-addons/commit/298af5f1573406de319adc72840ea82fa78292f3))
- small github CI & dbf addon fixes ([`4fb18866`](https://github.com/FaserF/hassio-addons/commit/4fb18866ddbe6af31e5ea4a8000c0629b41ffdda))
- fix docker build ([`5b40f4ee`](https://github.com/FaserF/hassio-addons/commit/5b40f4ee4d154ada12c7b42ddc526751d7f3f48c))
- fix docker build ([`db25a412`](https://github.com/FaserF/hassio-addons/commit/db25a4124eab24641d43807fc7b97df694d6e758))
- fix docker build in newer alpine version ([`5b16a957`](https://github.com/FaserF/hassio-addons/commit/5b16a9578186b7e8db6093a2bb0d8732a84ee409))
- fix docker build in newer alpine version ([`a588c8a3`](https://github.com/FaserF/hassio-addons/commit/a588c8a3d7aa03377be1e1cd4ba2f6456d60595e))
- fix docker build in newer alpine version ([`2fcb0e33`](https://github.com/FaserF/hassio-addons/commit/2fcb0e33989a51b0ce36a32544b0281b8d82279f))
- fix docker build in newer alpine version ([`eda4f94b`](https://github.com/FaserF/hassio-addons/commit/eda4f94b008875be19eb4708ce0969f42f9a1050))

## 1.0.0 (2026-04-09)

- Initial stable HA App release for DBF

### 🚀 Other

- Port fallback usage if port is already in use ([`ff92c112`](https://github.com/FaserF/hassio-addons/commit/ff92c112d3c16e64e8e21ca3d7e52f4aa2a46960))
- small fix ([`825f53dc`](https://github.com/FaserF/hassio-addons/commit/825f53dc686dcbb37044145e6d7c895601903b5a))

## 0.1.0 (2026-04-09)

### 🚀 Other

- Initial beta release of the **DBF (DB-Infoscreen)** HA App. ([`89f3e365`](https://github.com/FaserF/hassio-addons/commit/89f3e36568d79dd432096760377349e4153c6773))
- Multi-arch support for `aarch64` and `amd64`.
- S6-Overlay for process management.
- Ingress support for the Web UI. ([`2de2075b`](https://github.com/FaserF/hassio-addons/commit/2de2075b90def6c916d13468518ebe0eb16d2255))
- Daily automated updates for `zugbildungsplan.json`.
