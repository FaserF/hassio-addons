# Changelog

## 0.3.2-dev-20261223-2330-3c0cb84 (2026-12-26)

> 🚀 **Latest Edge Update Trigger:** **Auto-fix (shfmt,ruff,prettier,markdownlint) + update project manifests** ([`dfb5b841d`](https://github.com/FaserF/hassio-addons/commit/dfb5b841d))

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))

## 0.3.1 (2026-12-23)

### ✨ New Features

- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### 🔧 Maintenance

- **version:** Downgrade 5 unbuilt addon versions before release rebuild ([734e9717e](https://github.com/FaserF/hassio-addons/commit/734e9717e))

## 0.3.0 (2026-12-17)

- Manual release via Orchestrator

## 0.2.11 (2026-12-11)

### 🔧 Maintenance

- ⬆️ Update ghcr.io/moghtech/komodo-core Docker tag to v2.4.0 ([#1490](https://github.com/FaserF/hassio-addons/issues/1490)) ([867669d2](https://github.com/FaserF/hassio-addons/commit/867669d2))
- ⬆️ Update dependency moghtech/komodo to v2.4.0 ([#1489](https://github.com/FaserF/hassio-addons/issues/1489)) ([c805d4cf](https://github.com/FaserF/hassio-addons/commit/c805d4cf))

## 0.2.10 (2026-12-09)

### 🐛 Bug Fixes

- **ci,docs:** Resolve ShellCheck SC2336, markdownlint, broken links, hermes-bot permissions, and Python 3.15/3.14 fallback ([86effcfd](https://github.com/FaserF/hassio-addons/commit/86effcfd))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 0.2.9 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/debian-base Docker tag to v[9.5.2](https://github.com/hassio-addons/app-debian-base/releases/tag/v9.5.2) ([`8c105198`](https://github.com/FaserF/hassio-addons/commit/8c105198be3d3a3a8b205eaf5f3c10338e8bc487))

## 0.2.8 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))

## 0.2.7 (2026-10-23)

### 📦 Dependencies

- ⬆️ Update dependency moghtech/komodo to v2.3.4 (#1221) ([`153a0764`](https://github.com/FaserF/hassio-addons/commit/153a076454a9e2e4f68c35e88776d735e7d86ecb))
- ⬆️ Update ghcr.io/moghtech/komodo-core Docker tag to v2.3.4 (#1222) ([`42d79745`](https://github.com/FaserF/hassio-addons/commit/42d7974597a59fae45ae2de160fc7cb6dad08f23))

## 0.2.6 (2026-10-05)

### ✨ Features

- move in-development add-ons to .dev/ directory to hide from stable repository in Home Assistant ([`2e804917`](https://github.com/FaserF/hassio-addons/commit/2e8049174658ea37ac75009502669b59c49f2404))

### 🐛 Bug Fixes

- migrate user bundles from s6-rc.d to user-bundles.d to fix deprecation warning ([`73156ded`](https://github.com/FaserF/hassio-addons/commit/73156ded6152ca7cab2e34950ec95461dd4fb4dd))
- eliminate duplicate alert blocks and standardize README notice cleaning ([`fdf7b787`](https://github.com/FaserF/hassio-addons/commit/fdf7b787f1450d3e372795a968a68b6b721181a4))
- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))
- fix docker build ([`f8924340`](https://github.com/FaserF/hassio-addons/commit/f892434026b36edf563754a966ead13ab1976c6f))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))
- ⬆️ Update mongo Docker tag to v9 (#1123) ([`235262ee`](https://github.com/FaserF/hassio-addons/commit/235262eeb4d93c6bf93ccd7c6e1f54dacb1fe125))
- ⬆️ Update dependency moghtech/komodo to v2.3.3 (#1046) ([`aac743ed`](https://github.com/FaserF/hassio-addons/commit/aac743ed50fbe15943f5f52839652e29935bd93a))
- ⬆️ Update ghcr.io/moghtech/komodo-core Docker tag to v2.3.3 (#1047) ([`16eadacf`](https://github.com/FaserF/hassio-addons/commit/16eadacf9bad19cc7f9deb16b776fd28fe5a126c))

### 🔧 Configuration

- deactivate dev sync workflow, delete local dev branch, and point in-dev notices exclusively to Edge channel ([`eb3f45de`](https://github.com/FaserF/hassio-addons/commit/eb3f45de16d3e72806094cff745bd3a727ae3ef8))

### 📝 Documentation

- ci: integrate in-development add-ons blacklist across workflows, scripts and README generators ([`6f5b41cc`](https://github.com/FaserF/hassio-addons/commit/6f5b41cc98d3fc3592543b75ad72bd7a4f331825))

### 🚀 Other

- Standardize log_level configuration and handling across all add-ons ([`7ddda206`](https://github.com/FaserF/hassio-addons/commit/7ddda206529ef9453a58d36af03969ed975a8e66))

## 0.2.5 (2026-08-19)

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
- ⬆️ Update ghcr.io/moghtech/komodo-core Docker tag to v2.3.2 (#969) ([`4f1a380ca`](https://github.com/FaserF/hassio-addons/commit/4f1a380caac5e034803faff934d961ce81d72dc4))
- ⬆️ Update dependency moghtech/komodo to v2.3.2 ([`e7590f75a`](https://github.com/FaserF/hassio-addons/commit/e7590f75a862cdb29959bd734a85c7798e8eb218))

### 🔧 Configuration

- CI linter fixes ([`9ca6bd762`](https://github.com/FaserF/hassio-addons/commit/9ca6bd762a6407dc2edd20c327df5d6fc212e6a2))

### 🚀 Other

- fix docker build ([`f89243402`](https://github.com/FaserF/hassio-addons/commit/f892434026b36edf563754a966ead13ab1976c6f))
- fix docker build ([`dfe60f8f4`](https://github.com/FaserF/hassio-addons/commit/dfe60f8f413dfb9a5221e9a83ab501dc72a6ea27))

## 0.2.4 (2026-08-04)

### 🐛 Bug Fixes

- fix docker building ([`4d05f4c9`](https://github.com/FaserF/hassio-addons/commit/4d05f4c9457433d3bf520e8b46f3f06496e0c5fc))

## 0.2.3 (2026-08-04)

## 0.2.2 (2026-08-01)

### 🐛 Bug Fixes

- CI hadolint linter fixes ([`44ea2cc0`](https://github.com/FaserF/hassio-addons/commit/44ea2cc0151b77d64b24e83eacfe2fff00be618d))

### 📦 Dependencies

- ⬆️ Update dependency moghtech/komodo to v2.3.1 ([`f667737a`](https://github.com/FaserF/hassio-addons/commit/f667737a7eed37dae1b7e37aafd538737b9ea5d2))

## 0.2.1 (2026-07-30)

### 🐛 Bug Fixes

- docker build fixes ([`95ba64fd`](https://github.com/FaserF/hassio-addons/commit/95ba64fd64e871bfcaa138aea6c411d57f1ecbbe))

### 📦 Dependencies

- Update Dockerfile ([`ceb0ffd3`](https://github.com/FaserF/hassio-addons/commit/ceb0ffd39c35cb2557fd8d704b2684c641dfff96))
- Update Dockerfile ([`2f7c9601`](https://github.com/FaserF/hassio-addons/commit/2f7c9601ceadbd17fb37aac9adf1eb2eb680bdd2))
- ⬆️ Update ghcr.io/moghtech/komodo-core Docker tag to v2.3.0 (#937) [skip-tests] ([`72d8fd49`](https://github.com/FaserF/hassio-addons/commit/72d8fd490c0f11d0e6b82a51c0259f6fe9253706))
- ⬆️ Update dependency moghtech/komodo to v2.3.0 ([`4398a5d3`](https://github.com/FaserF/hassio-addons/commit/4398a5d3ee482525bbfbd74fb33dba2ab9e6d023))

## 0.2.0 (2026-06-16)

### 📦 Dependencies

- ⬆️ Update ghcr.io/moghtech/komodo-core Docker tag to v2.2.0 [skip-tests] (#798) [skip-tests] ([`929bdf0f`](https://github.com/FaserF/hassio-addons/commit/929bdf0f771e1039ea4bd29aa6ff08e45e4711a7))
- ⬆️ Update dependency moghtech/komodo to v2.2.0 [skip-tests] (#797) [skip-tests] ([`1d88e3dc`](https://github.com/FaserF/hassio-addons/commit/1d88e3dc1ce116fcdf46c818f3e7a29ff14035d1))

### 🚀 Other

- fixed homeassistant app base image links ([`99f50367`](https://github.com/FaserF/hassio-addons/commit/99f503679e9b461f86de82e91555442c700f843d))

## 0.1.2 (2026-04-09)

### 🚀 Other

- Remove aarch64 support due to MongoDB 7.0 limitations on Debian 12 arm64

## 0.1.1 (2026-04-09)

### 🐛 Bug Fixes

- robust ingress auth and restore /apps/ links ([`1ec04eb3`](https://github.com/FaserF/hassio-addons/commit/1ec04eb3bebea8dcbf983d9d6340d303be6af7d7))

### 📦 Dependencies

- ⬆️ Update Add-on base images [skip-tests] (#713) ([`9e108e8f`](https://github.com/FaserF/hassio-addons/commit/9e108e8f57386150d955808ab69abf14fca64c0e))
- ⬆️ Update ghcr.io/moghtech/komodo-core Docker tag to v2.1.1 [skip-tests] ([`af146b62`](https://github.com/FaserF/hassio-addons/commit/af146b6228568b5dbe844a8fc782303b298a50b8))
- ⬆️ Update dependency moghtech/komodo to v2.1.1 [skip-tests] ([`d5d346ad`](https://github.com/FaserF/hassio-addons/commit/d5d346ad278db5e823e578ebc5d57e3e9bd167ae))
- ⬆️ Update ghcr.io/moghtech/komodo-core Docker tag to v2.1.0 [skip-tests] ([`382714ff`](https://github.com/FaserF/hassio-addons/commit/382714ff846f3b431d93c5a2de376c1c5b025d61))
- ⬆️ Update dependency moghtech/komodo to v2.1.0 [skip-tests] ([`4ea27630`](https://github.com/FaserF/hassio-addons/commit/4ea276304b9a8e97c404c747bd020528ea030224))
- ⬆️ Update ghcr.io/moghtech/komodo-core Docker tag to v2 [skip-tests] ([`2e011d6c`](https://github.com/FaserF/hassio-addons/commit/2e011d6c6980654a5c28fd095025f8a34184d1a5))
- ⬆️ Update dependency moghtech/komodo to v2 [skip-tests] ([`f980db3d`](https://github.com/FaserF/hassio-addons/commit/f980db3d0c6c595a5b847d3ed18e5ba569bff169))
- update home-assistant.io/addons/ to /apps/ and remove ignore ([`35318ec8`](https://github.com/FaserF/hassio-addons/commit/35318ec8f6d1c5be470aace8f13a1ac617fd9b85))
- ⬆️ Update ghcr.io/hassio-addons/debian-base Docker tag to v[9.2.0](https://github.com/hassio-addons/app-debian-base/releases/tag/v9.2.0) [skip-tests] ([`1dbf04d8`](https://github.com/FaserF/hassio-addons/commit/1dbf04d8803f0000a3afcce47d044f594c10ec70))
- Update README information with support info ([`c70fff01`](https://github.com/FaserF/hassio-addons/commit/c70fff01378d531e3dffc35dc2bf94b49237f541))

### 🚀 Other

- fix HA list usage ([`e4636cd1`](https://github.com/FaserF/hassio-addons/commit/e4636cd1b2a8e60b1a3c23523b8d08a1a22c24b2))
- HA list interpretation fixes ([`4159d335`](https://github.com/FaserF/hassio-addons/commit/4159d33573e37cd633c097935a3efa47c84f1728))
- Add stage tags ([`75528e61`](https://github.com/FaserF/hassio-addons/commit/75528e6193a0ce55537d2f89fe6069a703f7da88))
- linter fixes & improved default app banner ([`19bc94d9`](https://github.com/FaserF/hassio-addons/commit/19bc94d9e306bb9f425a2a96bbb94dc47809cead))
- security & docs improvements codeql ([`a4a06f09`](https://github.com/FaserF/hassio-addons/commit/a4a06f09bab3956a81fe1dc81bf3ce991e3c83d1))
- remove test files ([`508bc527`](https://github.com/FaserF/hassio-addons/commit/508bc5274176677af177c8b24a8221a94ce5438f))
- small fixes & linter improvements ([`33150324`](https://github.com/FaserF/hassio-addons/commit/331503241aa11ccfb398a6cbf5b850aeec084ef2))
- small fix ([`8c9b0baa`](https://github.com/FaserF/hassio-addons/commit/8c9b0baa6cc10d4ba5d4d23f70026d6c7e56b8de))
- replace basio addon with bashio apps ([`2caaf920`](https://github.com/FaserF/hassio-addons/commit/2caaf920939dbb61243d2ed1e8f63518a3199aa9))
- Linter fixes ([`5fa8fca4`](https://github.com/FaserF/hassio-addons/commit/5fa8fca4bfabea6d9334340f98ff57bb89ea9ed5))
- CI & Linter fixes ([`f14e1e62`](https://github.com/FaserF/hassio-addons/commit/f14e1e6259a33a82f6321be9a71b9b41b0e82ea2))
- Follow new Homeassistant Apps naming ([`a63066b1`](https://github.com/FaserF/hassio-addons/commit/a63066b111f275f9b359bf0e1cea3c49a14fb31c))
- Link fixes ([`80a29ecd`](https://github.com/FaserF/hassio-addons/commit/80a29ecd14061b993f8fcde6d8c1865d15cce14e))

## 0.1.0 (2026-01-29)

### 📦 Dependencies

- fix App startups after base image update 20.0.0 (#617) [skip-tests] ([`04c90f6d`](https://github.com/FaserF/hassio-addons/commit/04c90f6d2ea1a75af00b8f6d80ed170271f144d1))

### 📝 Documentation

- Readme improvements ([`8a12ebd4`](https://github.com/FaserF/hassio-addons/commit/8a12ebd40149adb39f056b7dc3e10f1dd02853cb))

### 🚀 Other

- fix log level var ([`7f85096a`](https://github.com/FaserF/hassio-addons/commit/7f85096a73b11ea48fa87150def32425ea1e4807))

## 0.0.2 (2026-01-21)

### 🚀 Other

- small startup fixes ([`2b016551`](https://github.com/FaserF/hassio-addons/commit/2b016551c5bd3c895c9b07a86fdd9cd8ffd99259))
- Small fixes for App startup ([`ef457676`](https://github.com/FaserF/hassio-addons/commit/ef457676101f8bf022ddc9dc08bad0ce59bd3ee0))
- Startup fixes ([`a1bf776d`](https://github.com/FaserF/hassio-addons/commit/a1bf776db4e62caba5a77eaa9737c7f391de29d3))
- New Apps: Paperless-ngx & Komodo ([`72c3a1b2`](https://github.com/FaserF/hassio-addons/commit/72c3a1b29526ec52b2f7c8a0d33e43138cfbec62))

## 0.0.1

- Initial release

### 🚀 Other

- New Apps: Paperless-ngx & Komodo ([`72c3a1b2`](https://github.com/FaserF/hassio-addons/commit/72c3a1b29526ec52b2f7c8a0d33e43138cfbec62))
