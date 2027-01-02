# Changelog

## 1.8.6-dev-20270102-0638-e0b8725 (2027-01-02)

> 🚀 **Latest Edge Update Trigger:** **Auto-fix (shfmt,ruff,prettier,markdownlint) + update project manifests** ([`2a358ac63`](https://github.com/FaserF/hassio-addons/commit/2a358ac63))

### 🐛 Bug Fixes

- **antigravity-headless:** Sync Dockerfile-standalone with Dockerfile and fix DOCS.md oidc option ([e0b87258b](https://github.com/FaserF/hassio-addons/commit/e0b87258b))

## 1.8.5 (2027-01-01)

### 🐛 Bug Fixes

- **antigravity-headless:** Stop QuotaNap cross-account switch loop ([#1684](https://github.com/FaserF/hassio-addons/issues/1684)) ([85f9c6aa3](https://github.com/FaserF/hassio-addons/commit/85f9c6aa3))

## 1.8.4 (2027-01-01)

### ✨ New Features

- **antigravity-headless:** Full FastAPI parity for Android AVF HTTP API ([#1660](https://github.com/FaserF/hassio-addons/issues/1660)) ([928a3f913](https://github.com/FaserF/hassio-addons/commit/928a3f913))

### 🐛 Bug Fixes

- **security:** Address CodeQL alerts and bump minimatch to 11.0.31 ([#1664](https://github.com/FaserF/hassio-addons/issues/1664)) ([644d2564f](https://github.com/FaserF/hassio-addons/commit/644d2564f))
- **security:** Add request timeouts, drop shell=True, fix dead doc links ([#1667](https://github.com/FaserF/hassio-addons/issues/1667)) ([a3c0ee0fb](https://github.com/FaserF/hassio-addons/commit/a3c0ee0fb))
- **antigravity-headless:** Prefer refreshable ultra on primary/high priority nodes ([3adf1476e](https://github.com/FaserF/hassio-addons/commit/3adf1476e))

### ♻️ Code Improvements

- **antigravity-headless:** Split log and github settings helpers under 500 lines ([#1671](https://github.com/FaserF/hassio-addons/issues/1671)) ([528b1dd4f](https://github.com/FaserF/hassio-addons/commit/528b1dd4f))

### 🔧 Maintenance

- **deps:** Update all non-major dependencies ([#1655](https://github.com/FaserF/hassio-addons/issues/1655)) ([ba1c8b631](https://github.com/FaserF/hassio-addons/commit/ba1c8b631))

## 1.8.3 (2026-12-31)

### 🐛 Bug Fixes

- **antigravity-headless:** Release 1.8.3 with persistent ToS offsets, immediate failover, turbo auto-resume, and dir/perm hardening ([32fe8cd5d](https://github.com/FaserF/hassio-addons/commit/32fe8cd5d))
- **antigravity-headless:** Forward auto_resume_compact, gate ToS recheck, expose terminal_port ([3a4b07866](https://github.com/FaserF/hassio-addons/commit/3a4b07866))
- **antigravity-headless:** Harden Android API auth/404 and bundle transitive modules ([f73a0853c](https://github.com/FaserF/hassio-addons/commit/f73a0853c))
- **ha-addon-base:** Unindent HeartbeatMutex context manager and drop dup hmac import ([8ce6f1878](https://github.com/FaserF/hassio-addons/commit/8ce6f1878))
- **antigravity-headless:** Default execution_mode=turbo and allow_turbo_mode=true everywhere ([8413801fc](https://github.com/FaserF/hassio-addons/commit/8413801fc))
- **antigravity-headless:** Fix ToS log identity, tier overlay, rc verify, switch reason, and turbo settings ([c6aee35fa](https://github.com/FaserF/hassio-addons/commit/c6aee35fa))
- **antigravity-headless:** Accept HA permission decision/answer payload and expand peer auth allowlist ([f7296d7f9](https://github.com/FaserF/hassio-addons/commit/f7296d7f9))
- **antigravity-headless:** Let live Google tier override stale OmniRoute tier unless pro_trial vs pro ([bb22056cb](https://github.com/FaserF/hassio-addons/commit/bb22056cb))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([68fafc1a0](https://github.com/FaserF/hassio-addons/commit/68fafc1a0))

## 1.8.2 (2026-12-31)

### 🐛 Bug Fixes

- **antigravity-headless:** Copy cluster_accounts_sync, cluster_claims, and sync_omniroute_helpers in Dockerfile-standalone ([60a7f17d8](https://github.com/FaserF/hassio-addons/commit/60a7f17d8))

## 1.8.1 (2026-12-31)

### 🐛 Bug Fixes

- **antigravity-headless:** Add synced tier store, OmniRoute tier sync, low priority, and switch collision guard ([066382664](https://github.com/FaserF/hassio-addons/commit/066382664))
- **antigravity-headless:** Harden CLI patch timeout and OS updater APT/pip checks ([efc147d68](https://github.com/FaserF/hassio-addons/commit/efc147d68))
- **antigravity-headless:** Add agy-vector-remember and resolve faserf-agy-suite scripts ([cae555b60](https://github.com/FaserF/hassio-addons/commit/cae555b60))
- **antigravity-headless:** Allow default_cwd in_safe_workspace_cwd ([57ea9c2e1](https://github.com/FaserF/hassio-addons/commit/57ea9c2e1))

## 1.8.0 (2026-12-29)

### ✨ New Features

- **antigravity-headless:** Integrate fleet GitHub sync and runner ops ([87bbd267c](https://github.com/FaserF/hassio-addons/commit/87bbd267c))

### 🐛 Bug Fixes

- **antigravity-headless:** Tighten supervised_loop return type to Coroutine ([4c9e0a390](https://github.com/FaserF/hassio-addons/commit/4c9e0a390))
- **antigravity-headless:** Add missing scrum and github projects translations ([8e83c11c9](https://github.com/FaserF/hassio-addons/commit/8e83c11c9))
- **antigravity-headless:** Filter local switch and auth events by node_id ([e5ee952a3](https://github.com/FaserF/hassio-addons/commit/e5ee952a3))

## 1.7.0 (2026-12-28)

### ✨ New Features

- **antigravity-headless:** Add Gemini-first 15% Claude fallback quota & resume steering ([dedeb384d](https://github.com/FaserF/hassio-addons/commit/dedeb384d))

### 📌 Release Note

- Synchronized release with FaserF/ha-agy-headless v1.7.0

## 1.6.6 (2026-12-28)

### ✨ New Features

- **antigravity-headless:** Add priority-smart switching, ToS lifecycle, and smart-compact auto-resume ([010d3818f](https://github.com/FaserF/hassio-addons/commit/010d3818f))

### 🐛 Bug Fixes

- **antigravity-headless:** Remove apt python3-psycopg shadowing venv psycopg-binary ([39bd72e10](https://github.com/FaserF/hassio-addons/commit/39bd72e10))

### 📚 Documentation

- **companions:** Add companion pairing manifest, sync script, matrix, and callouts ([37930d9e8](https://github.com/FaserF/hassio-addons/commit/37930d9e8))

## 1.6.5 (2026-12-28)

### ✨ New Features

- **scrum:** Install faserf-scrum-core in standalone image and allow postgres option ([82dcdca3d](https://github.com/FaserF/hassio-addons/commit/82dcdca3d))
- **scrum:** Add Jules worktree-to-Draft-PR pipeline and isolated sandbox runner ([d01b5cd4c](https://github.com/FaserF/hassio-addons/commit/d01b5cd4c))
- **scrum:** Add idea inbox, triage, activity log, permission, and followup APIs ([471f4fc19](https://github.com/FaserF/hassio-addons/commit/471f4fc19))
- **scrum:** Support external postgres DSN and install faserf-scrum-core ([f3eb344d6](https://github.com/FaserF/hassio-addons/commit/f3eb344d6))
- **scrum:** Switch Paseo client to MCP /_internal/mcp/agents with stall escalation ([81ca8aaa3](https://github.com/FaserF/hassio-addons/commit/81ca8aaa3))
- **antigravity-headless:** Recognize gitguardian security alerts in scrum intake ([cce951513](https://github.com/FaserF/hassio-addons/commit/cce951513))

### 🐛 Bug Fixes

- **scrum:** Redact sk- API keys before external GitHub sync ([86c25337c](https://github.com/FaserF/hassio-addons/commit/86c25337c))
- **scrum:** Resolve Paseo provider/model via list_models and fallback to kilo-acp ([4fb0db996](https://github.com/FaserF/hassio-addons/commit/4fb0db996))
- **scrum:** Speed repo discovery, guard alert leaks, and harden gh sync/routing ([cffd6b0ef](https://github.com/FaserF/hassio-addons/commit/cffd6b0ef))
- **security:** Remediate CodeQL alerts ([10e7d84f9](https://github.com/FaserF/hassio-addons/commit/10e7d84f9))
- **antigravity-headless:** Fix cron PATH, proxy URL expansion, stale git locks, SQLite busy timeout, ACP exit code, and OIDC HTTPS check ([d073fa404](https://github.com/FaserF/hassio-addons/commit/d073fa404))

### 📌 Release Note

- Unified Dev Command Center: Paseo MCP client w/ model resolution & kilo-acp fallback, Postgres faserf_scrum + offline outbox, Idea Inbox/Triage APIs, Jules worktree-to-Draft-PR pipeline, isolated sandbox runner, sk- API key redaction

## 1.6.4 (2026-12-28)

> [!CAUTION]
> **This release contains breaking changes. Please review before updating.**
>
> - ****antigravity-headless:** Emit hierarchical `<os>.<kind>.<tool>` update keys** ([c8d2a6f7a](https://github.com/FaserF/hassio-addons/commit/c8d2a6f7a))

### ✨ New Features

- **antigravity-headless:** Align Scrum statuses, canonical labels, and internal-only guard ([5e4c562ec](https://github.com/FaserF/hassio-addons/commit/5e4c562ec))
- **antigravity-headless:** Bundle obra/superpowers plugin and disable duplicate design skills by default ([d75683ba0](https://github.com/FaserF/hassio-addons/commit/d75683ba0))
- **antigravity-headless:** Emit hierarchical `<os>.<kind>.<tool>` update keys ([c8d2a6f7a](https://github.com/FaserF/hassio-addons/commit/c8d2a6f7a))
- **scrum:** Add Paseo/AGY router, internal/external comments, Swarm handoffs, and opt-out plugin access ([36a387de5](https://github.com/FaserF/hassio-addons/commit/36a387de5))

### 🐛 Bug Fixes

- **antigravity-headless:** Serialize and cooldown concurrent account switches ([7d77d77ea](https://github.com/FaserF/hassio-addons/commit/7d77d77ea))
- **antigravity-headless:** Auto-resume interrupted top-level chats on switch and hide/clean untitled subagents ([b5f946732](https://github.com/FaserF/hassio-addons/commit/b5f946732))
- **security:** Remediate whatsapp npm & CodeQL alerts and support alert-backed Scrum cards ([24d1620dd](https://github.com/FaserF/hassio-addons/commit/24d1620dd))
- **antigravity-headless:** Prevent duplicate remote-control entries and document bundled plugins/credits ([e80f9a0d7](https://github.com/FaserF/hassio-addons/commit/e80f9a0d7))
- **antigravity-headless:** Allow supervisor ingress peer on /api/os-updates* ([b0b5c5ffa](https://github.com/FaserF/hassio-addons/commit/b0b5c5ffa))
- **antigravity-headless:** Strip PYTHONPATH/PYTHONHOME before venv pip check ([c2d82b50b](https://github.com/FaserF/hassio-addons/commit/c2d82b50b))

## 1.6.3 (2026-12-27)

### ✨ New Features

- **antigravity-headless:** Preserve active account across reboots and emit boot drift events ([6e3852aa3](https://github.com/FaserF/hassio-addons/commit/6e3852aa3))
- **antigravity-headless:** Centralize OS updater via faserf-update-core (labels, advisory pip, GitHub fallback) ([176340635](https://github.com/FaserF/hassio-addons/commit/176340635))
- **antigravity-headless:** Include httpx, py-vapid, and pywebpush in uv python venv ([abf1e793d](https://github.com/FaserF/hassio-addons/commit/abf1e793d))
- **antigravity-headless:** Align standalone image with Python 3.15/3.14 uv venv, JDK 25, and faserf-update-core ([a00669aec](https://github.com/FaserF/hassio-addons/commit/a00669aec))
- **antigravity-headless:** Add 0-token session triage, hash-cached summarizer, and interactive API ([3f5ff7ed9](https://github.com/FaserF/hassio-addons/commit/3f5ff7ed9))
- **antigravity-headless:** Add HTTP permissions API, signed HMAC webhooks, and enriched health/status ([2068bb1f6](https://github.com/FaserF/hassio-addons/commit/2068bb1f6))

### 🐛 Bug Fixes

- **antigravity-headless:** Add live daemon PID fallback to prevent duplicate remote-control registration ([c6b5883f5](https://github.com/FaserF/hassio-addons/commit/c6b5883f5))
- **antigravity-headless:** Include stderr detail on pip outdated failure ([c48167b06](https://github.com/FaserF/hassio-addons/commit/c48167b06))
- **antigravity-headless:** Wrap python3 for venv .pth, extract string session_id, quiet auto-mode MariaDB fallback ([bceb7d609](https://github.com/FaserF/hassio-addons/commit/bceb7d609))
- **antigravity-headless:** Prevent empty remote chats and track resumed_chats_count ([75258cbbe](https://github.com/FaserF/hassio-addons/commit/75258cbbe))

### 📚 Documentation

- **docs:** Unify FaserF ecosystem store links and add-on metadata ([032d52654](https://github.com/FaserF/hassio-addons/commit/032d52654))

### ♻️ Code Improvements

- **antigravity-api:** Split status router and quota_service under 500 lines ([8cbc24413](https://github.com/FaserF/hassio-addons/commit/8cbc24413))

## 1.6.2 (2026-12-26)

### ✨ New Features

- **antigravity-headless,ci:** Add agy-model-proxy with local Qwen wake & provider probe; raise release timeout to 45m ([6cbac46eb](https://github.com/FaserF/hassio-addons/commit/6cbac46eb))

### 🐛 Bug Fixes

- **antigravity-headless:** Run build-time npm with NODE_OPTIONS=--jitless to avoid QEMU arm64 SIGILL ([3a7ccf406](https://github.com/FaserF/hassio-addons/commit/3a7ccf406))
- **antigravity-headless:** Replace 3 silent except: pass with debug logs ([276f873b7](https://github.com/FaserF/hassio-addons/commit/276f873b7))

## 1.6.1 (2026-12-25)

### ✨ New Features

- **antigravity-headless:** Install gitleaks v8.30.1 in Docker images ([0eb6487c0](https://github.com/FaserF/hassio-addons/commit/0eb6487c0))
- **antigravity-headless:** Add preferred account pinning, auto-return, and verified remote-control restart ([180561147](https://github.com/FaserF/hassio-addons/commit/180561147))
- **antigravity-headless:** Wire unified logging routes and opt-in issue reporter options ([f013cde2c](https://github.com/FaserF/hassio-addons/commit/f013cde2c))

## 1.6.0 (2026-12-25)

### ✨ New Features

- **antigravity-headless:** Consolidate multi-account auth onto fikrilal/agy-auth ([#1649](https://github.com/FaserF/hassio-addons/issues/1649)) ([d09f87c01](https://github.com/FaserF/hassio-addons/commit/d09f87c01))
- **antigravity-headless:** Consolidate fleet plugin into faserf-agy-suite ([90e87483b](https://github.com/FaserF/hassio-addons/commit/90e87483b))
- **antigravity-headless:** Auto-install faserf-agy-offload plugin on startup ([6ff2a7835](https://github.com/FaserF/hassio-addons/commit/6ff2a7835))
- **antigravity-headless:** Add unified autonomous chat recovery engine and escalation API (1.5.6) ([93c078f2e](https://github.com/FaserF/hassio-addons/commit/93c078f2e))

### 🐛 Bug Fixes

- **antigravity-headless:** Prune FTS spam, empty ghosts, orphans, and untitled subagents ([635101a64](https://github.com/FaserF/hassio-addons/commit/635101a64))
- **antigravity-headless:** Patch OmniRoute quotaInfo, add live 5s ToS log watcher, in-place resume, and YAML sanitizer (1.5.7) ([6a2154266](https://github.com/FaserF/hassio-addons/commit/6a2154266))
- **antigravity-headless:** Passive ToS detection, deadlock-free auto-switch, family sync, and English compact stats (1.5.5) ([d9a02859f](https://github.com/FaserF/hassio-addons/commit/d9a02859f))
- **antigravity-headless:** Add missing en/de config translations ([472b00a33](https://github.com/FaserF/hassio-addons/commit/472b00a33))

### ♻️ Code Improvements

- **antigravity-headless:** Split oversized backend modules to <=500 lines ([8268ca027](https://github.com/FaserF/hassio-addons/commit/8268ca027))

## 1.5.7 (2026-12-24)

### 🐛 Bug Fixes

- **antigravity-headless:** Patch `free-antigravity-cli/dist/proxy.js` idempotently on startup to include `quotaInfo: { remainingFraction: 1.0 }` on custom OmniRoute/Local models so Antigravity CLI 1.6.4+ and Mobile App no longer display `Out of quota`.
- **antigravity-headless:** Add 5-second zero-API live ToS-ban watcher (`tos_log_watcher.py`) over `cli-*.log` with cluster-wide `/data/tos_bans.json` persistence (immune to `agy usage --json` returning `100%`), automatic switch-away, and in-place conversation resume.
- **antigravity-headless:** Fix `recovery_engine.execute_acp_resume()` to resume the exact interrupted `session_id` in-place instead of creating empty new chats.
- **antigravity-headless:** Sanitize malformed YAML sequence frontmatter in synced `rules/*.md` files inside `repo_template_sync.py` and `setup-agy-governance.sh`.

## 1.5.6 (2026-12-24)

### ✨ New Features

- **antigravity-headless:** Add unified autonomous chat monitoring and auto-resume engine (`recovery_engine.py`) covering ACP/WebUI sessions, `tmux` sessions, and Scrum tasks with backoff (`30s / 120s / 300s`, max 3 retries), stall detection (`> 15 min`), `POST /api/recovery/action`, and deduplicated `recovery_status` escalations on Auth/ToS/destructive prompts or exhausted retries.

## 1.5.5 (2026-12-24)

### 🐛 Bug Fixes

- **antigravity-headless:** Fix passive zero-token ToS/auth/rate-limit detection by parsing `agy usage --json` stderr/exit codes/`ineligibleTiers` instead of returning a hardcoded `ok` status, and remove the direct CloudCode probe fallback.
- **antigravity-headless:** Fix auto-switch deadlock where passive `GET /status` polls reset `last_ha_control_ts`; reduce local fallback grace to `60s` and pre-switch-probe candidate accounts before switching.
- **antigravity-headless:** Clear stale `family_*` labels and obsolete reset timestamps (`None` overwrites on fresh probes); switch family reconciliation to freshest-timestamp wins and sync `/data/family_groups.json` across cluster peers.
- **antigravity-headless:** Normalize usage-monitor preset labels to English, populate `cost_30d_usd` from `usage_30d.cost_usd`, warm usage summary on startup, and trim `top_models`/`top_projects`/`subagent_stats` payloads.

## 1.5.4 (2026-12-24)

### ✨ New Features

- **antigravity-headless:** Add opt-in SSH config/key mapping (1.5.4) ([f272bba87](https://github.com/FaserF/hassio-addons/commit/f272bba87))
- **antigravity-headless:** Add opt-in pgvector chat sync, CLI wrappers, and API routes ([9d3fed0e1](https://github.com/FaserF/hassio-addons/commit/9d3fed0e1))
- **antigravity-headless:** Add opt-in dynamic repo-template rules/skills sync (1.5.3) ([64c077db1](https://github.com/FaserF/hassio-addons/commit/64c077db1))
- **antigravity-headless:** Add host OS update checker, API endpoints, and systemd timer ([035ae9040](https://github.com/FaserF/hassio-addons/commit/035ae9040))

### 🐛 Bug Fixes

- **antigravity-headless:** Restart remote-control on auto/MCP switch and avoid duplicate daemon ([a661d63d0](https://github.com/FaserF/hassio-addons/commit/a661d63d0))
- **antigravity-headless:** Parse MCPHub base URL with urlparse for AGX endpoint ([6fb4cf06b](https://github.com/FaserF/hassio-addons/commit/6fb4cf06b))
- **antigravity-headless:** Prevent persistent presence locks on auto-resume ([87c9ac6d4](https://github.com/FaserF/hassio-addons/commit/87c9ac6d4))

## 1.5.3 (2026-12-24)

### ✨ New Features

- **antigravity-headless:** Add opt-in pgvector chat sync, CLI wrappers, and API routes ([9d3fed0e1](https://github.com/FaserF/hassio-addons/commit/9d3fed0e1))
- **antigravity-headless:** Add opt-in dynamic repo-template rules/skills sync (1.5.3) ([64c077db1](https://github.com/FaserF/hassio-addons/commit/64c077db1))
- **antigravity-headless:** Add host OS update checker, API endpoints, and systemd timer ([035ae9040](https://github.com/FaserF/hassio-addons/commit/035ae9040))

### 🐛 Bug Fixes

- **antigravity-headless:** Parse MCPHub base URL with urlparse for AGX endpoint ([6fb4cf06b](https://github.com/FaserF/hassio-addons/commit/6fb4cf06b))
- **antigravity-headless:** Prevent persistent presence locks on auto-resume ([87c9ac6d4](https://github.com/FaserF/hassio-addons/commit/87c9ac6d4))

## 1.5.2 (2026-12-24)

### ✨ New Features

- **wave3:** Fix App Store 375px modal/dark contrast and vendor 7 design skills ([45544e4fa](https://github.com/FaserF/hassio-addons/commit/45544e4fa))

### 🐛 Bug Fixes

- **antigravity-headless:** Replace '?' score placeholders in vendored audit templates ([ab9e045c8](https://github.com/FaserF/hassio-addons/commit/ab9e045c8))
- **antigravity-headless:** Replace '?' score placeholders in critique.md to pass UTF-8 guard ([1c1bb206c](https://github.com/FaserF/hassio-addons/commit/1c1bb206c))
- **antigravity-headless:** Fall back to HA_DEV_VENV python for uvicorn in standalone container ([49a60414e](https://github.com/FaserF/hassio-addons/commit/49a60414e))

## 1.5.1 (2026-12-24)

### ✨ New Features

- **antigravity-headless:** Add A2A, hardware probe, agy-fleet plugin, prompt runner, unified linters (1.5.1) ([b375883e8](https://github.com/FaserF/hassio-addons/commit/b375883e8))
- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))
- **mcp:** Add opt-in Streamable HTTP MCP servers to antigravity-headless and media-hub ([1c23eb725](https://github.com/FaserF/hassio-addons/commit/1c23eb725), [9f6f119a5](https://github.com/FaserF/hassio-addons/commit/9f6f119a5))
- **antigravity-headless:** Add opt-in Primary Cluster Server tier & sole-account priority ([7b2abf32c](https://github.com/FaserF/hassio-addons/commit/7b2abf32c))

### 🐛 Bug Fixes

- **antigravity-headless:** Construct Hassio bridge CIDR dynamically for private-data guard ([7fd5ef467](https://github.com/FaserF/hassio-addons/commit/7fd5ef467))
- **antigravity-headless:** Include cli_version in all install_latest_cli responses ([8effa0894](https://github.com/FaserF/hassio-addons/commit/8effa0894))
- **antigravity-headless,ci:** Restart remote-control on switch, prevent duplicate tmux daemon, fix mypy narrowing ([b1e3da068](https://github.com/FaserF/hassio-addons/commit/b1e3da068))
- **antigravity-headless:** Add missing EN/DE translations for Android/power-save options ([0f3ca389d](https://github.com/FaserF/hassio-addons/commit/0f3ca389d))
- **antigravity-headless:** Resolve remaining ShellCheck SC2329 and SC2016 notes ([6e54881e7](https://github.com/FaserF/hassio-addons/commit/6e54881e7))
- **antigravity-headless:** Handle non-root config.env, systemd socket activation, and OTA branch fallback ([869df434d](https://github.com/FaserF/hassio-addons/commit/869df434d))
- **antigravity-headless:** Drop redundant utf-8 encode arg (UP012) and rebuild dist ([9dd57d5cf](https://github.com/FaserF/hassio-addons/commit/9dd57d5cf))
- **antigravity-headless:** Resolve CI/ShellCheck/line-limit checks and update 1.5.0 docs ([6e32fd915](https://github.com/FaserF/hassio-addons/commit/6e32fd915))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([d1ae63367](https://github.com/FaserF/hassio-addons/commit/d1ae63367))

## 1.5.0 (2026-12-23)

### ✨ New Features

- **antigravity-headless:** Centralize remote naming, Android OTA/power-save/autodiscovery, and bump to 1.5.0 ([07267cb1f](https://github.com/FaserF/hassio-addons/commit/07267cb1f))
- **antigravity-headless:** Add local zero-API account events, overview API, and cluster event sync ([44b733edd](https://github.com/FaserF/hassio-addons/commit/44b733edd))
- **antigravity-headless:** Add native Android 17 AVF installer, ADB onboarding, cluster_sync daemon & CLI version check ([743d8e879](https://github.com/FaserF/hassio-addons/commit/743d8e879))
- **antigravity-headless:** Auto-refresh FaserF Dark v3 live mascot scene on startup ([83a3d6a06](https://github.com/FaserF/hassio-addons/commit/83a3d6a06))
- **antigravity-headless:** Default FaserF Dark v2 theme with opt-out and restart auto-update ([5136425c1](https://github.com/FaserF/hassio-addons/commit/5136425c1))
- **antigravity-headless:** Integrate tokrim, FaserF Dark theme, and Renovate tracking ([d4feef607](https://github.com/FaserF/hassio-addons/commit/d4feef607))

### 🐛 Bug Fixes

- **antigravity-headless:** Disable agy -p ok ToS probe for zero-token local checks ([00db3af45](https://github.com/FaserF/hassio-addons/commit/00db3af45))
- **antigravity-headless:** Clamp dynamic_red_floor_pct to 100.0 ([d2e4ff8c9](https://github.com/FaserF/hassio-addons/commit/d2e4ff8c9))
- **antigravity-headless:** Read OmniRoute/AGX fallback from options.json in agy wrapper ([49b47be1c](https://github.com/FaserF/hassio-addons/commit/49b47be1c))
- **antigravity-headless:** Fix E402 import order and add missing EN/DE translations ([c874ed37f](https://github.com/FaserF/hassio-addons/commit/c874ed37f))
- **antigravity-headless:** Resolve ShellCheck SC2337 in entrypoint.sh ([4194c9cd7](https://github.com/FaserF/hassio-addons/commit/4194c9cd7))
- **addons:** Add missing EntraMirror OIDC translations and serialize agy usage probes ([8464275ad](https://github.com/FaserF/hassio-addons/commit/8464275ad))

### 📚 Documentation

- **docs:** Fix markdownlint blank lines and move fastapi import below skip ([af7aca01e](https://github.com/FaserF/hassio-addons/commit/af7aca01e))

### ♻️ Code Improvements

- **update:** Unify companion integration installer and release cache ([9e70ce66b](https://github.com/FaserF/hassio-addons/commit/9e70ce66b))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([339b149b2](https://github.com/FaserF/hassio-addons/commit/339b149b2))
- **sync:** Integrate local WIP (.shared, media-hub, antigravity-headless, wiki.js3 cleanup) ([#1619](https://github.com/FaserF/hassio-addons/issues/1619)) ([43112a1ea](https://github.com/FaserF/hassio-addons/commit/43112a1ea))

## 1.4.0 (2026-12-22)

### ✨ New Features

- **antigravity-headless:** Expose CLI history/projects/FTS, local stats, and explicit quota pct ([d14486a67](https://github.com/FaserF/hassio-addons/commit/d14486a67))
- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

### 🐛 Bug Fixes

- **antigravity-headless:** Parse JSON-encoded workspace_uris cleanly in project names ([d4e0a1ce5](https://github.com/FaserF/hassio-addons/commit/d4e0a1ce5))
- **antigravity-headless:** Derive TPS/TTFT/cache hit and model labels from live modelBreakdown ([06a65eea1](https://github.com/FaserF/hassio-addons/commit/06a65eea1))
- **antigravity-headless:** Enforce watchdog resume guards and add graceful shutdown trap ([0f6ecdfbc](https://github.com/FaserF/hassio-addons/commit/0f6ecdfbc))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- Sync local updates ([6bb5fca17](https://github.com/FaserF/hassio-addons/commit/6bb5fca17))
- Sync local updates and template configs ([023fb6fae](https://github.com/FaserF/hassio-addons/commit/023fb6fae))
- **antigravity-headless:** Align Dockerfile-standalone APP_VERSION to 1.3.4 ([20f36a417](https://github.com/FaserF/hassio-addons/commit/20f36a417))
- Commit pending local quota_service and web dist updates ([071868504](https://github.com/FaserF/hassio-addons/commit/071868504))

## 1.3.5 (2026-12-21)

### Changes

- Handle unreadable/I/O-error agy-bin gracefully in cli_updater and ship lazy ha_addon_base imports.

## 1.3.4 (2026-12-21)

### ✨ New Features

- **antigravity-headless:** Unify 5 OmniRoute models and add discover_all/models options ([d2675a740](https://github.com/FaserF/hassio-addons/commit/d2675a740))
- **antigravity-headless:** Merge multi-session insights, HTML report, and real transcript schema ([7fa474ae6](https://github.com/FaserF/hassio-addons/commit/7fa474ae6))
- **antigravity-headless:** Add zero-dependency prompt-cache and context monitor ([2f4399e78](https://github.com/FaserF/hassio-addons/commit/2f4399e78))
- Improve OIDC and HA SSO support ([652a6f8a7](https://github.com/FaserF/hassio-addons/commit/652a6f8a7))

### 🐛 Bug Fixes

- **antigravity-headless:** Restore full /ws & OAuth, 7d quota ranking, QuotaNap/Usage fixes, single sidebar & Liquid-Glass dock sync ([c775ce063](https://github.com/FaserF/hassio-addons/commit/c775ce063))
- **antigravity-headless:** Allow internal HA peers on usage and cache-monitor routes ([fe2738856](https://github.com/FaserF/hassio-addons/commit/fe2738856))
- **antigravity-headless:** Increase agy usage probe timeout and avoid caching unknown results ([a0698e1f7](https://github.com/FaserF/hassio-addons/commit/a0698e1f7))
- **antigravity-headless:** Allow internal HA peers on control/update routes and fix mypy package check ([b7a3abb54](https://github.com/FaserF/hassio-addons/commit/b7a3abb54))
- **antigravity-headless:** Restore repo-standard UI, fix scrum/quota UI, release 1.3.2 ([4277d828b](https://github.com/FaserF/hassio-addons/commit/4277d828b))
- **antigravity-headless:** Use unpatched agy binary for quota probes, mark empty probes unknown, add HA 6h recovery example ([e045dfafb](https://github.com/FaserF/hassio-addons/commit/e045dfafb))
- **antigravity-headless:** Treat ToS violation as 0% quota, hide 5h when 7d empty, add effective status ([66254832d](https://github.com/FaserF/hassio-addons/commit/66254832d))
- **antigravity-headless:** Return ISO reset times and available_at from accounts quota API ([4f6b13009](https://github.com/FaserF/hassio-addons/commit/4f6b13009))
- **antigravity-headless:** Remove unsupported --server/--dangerously-skip-permissions flags from agy --hub ([e65cdc9a4](https://github.com/FaserF/hassio-addons/commit/e65cdc9a4))

### ♻️ Code Improvements

- **antigravity-headless:** Remove legacy web UI, dead server.py, and Ingress in favor of ha-agy-headless panel (1.3.4) ([370d4fb89](https://github.com/FaserF/hassio-addons/commit/370d4fb89))

### 🔧 Maintenance

- **v5:** Sync template workflows to @v5 and apply v5 token foundation ([96ce0533e](https://github.com/FaserF/hassio-addons/commit/96ce0533e))

## 1.3.2 (2026-12-20)

### ✨ New Features

- Improve OIDC and HA SSO support ([652a6f8a7](https://github.com/FaserF/hassio-addons/commit/652a6f8a7))
- **antigravity-headless:** Upgrade to CLI 1.6.0 with --hub, shared agy server, MDM governance, and custom themes ([062e48204](https://github.com/FaserF/hassio-addons/commit/062e48204))

### 🐛 Bug Fixes

- **antigravity-headless:** Restore repo-standard UI, fix scrum/quota UI, release 1.3.2 ([4277d828b](https://github.com/FaserF/hassio-addons/commit/4277d828b))
- **antigravity-headless:** Use unpatched agy binary for quota probes, mark empty probes unknown, add HA 6h recovery example ([e045dfafb](https://github.com/FaserF/hassio-addons/commit/e045dfafb))
- **antigravity-headless:** Treat ToS violation as 0% quota, hide 5h when 7d empty, add effective status ([66254832d](https://github.com/FaserF/hassio-addons/commit/66254832d))
- **antigravity-headless:** Return ISO reset times and available_at from accounts quota API ([4f6b13009](https://github.com/FaserF/hassio-addons/commit/4f6b13009))
- **antigravity-headless:** Remove unsupported --server/--dangerously-skip-permissions flags from agy --hub ([e65cdc9a4](https://github.com/FaserF/hassio-addons/commit/e65cdc9a4))

## 1.3.1 (2026-12-19)

### ✨ New Features

- **antigravity-headless:** Improve OIDC and HA SSO support ([652a6f8a7](https://github.com/FaserF/hassio-addons/commit/652a6f8a7))

### 🐛 Bug Fixes

- **antigravity-headless:** Remove unsupported `--server`/`--dangerously-skip-permissions` flags from `agy --hub` ([e65cdc9a4](https://github.com/FaserF/hassio-addons/commit/e65cdc9a4))
- **antigravity-headless:** Return ISO reset times and `available_at` from accounts quota API ([4f6b13009](https://github.com/FaserF/hassio-addons/commit/4f6b13009))
- **antigravity-headless:** Treat ToS violation as 0% quota, hide 5h when 7d empty, and add effective status ([66254832d](https://github.com/FaserF/hassio-addons/commit/66254832d))
- **antigravity-headless:** Use unpatched `agy` binary for quota probes, expose `cli_version` in `/health`, and invalidate CLI version cache after updates ([e045dfafb](https://github.com/FaserF/hassio-addons/commit/e045dfafb))
- **antigravity-headless:** Add `APP_VERSION` and `uvicorn` log-level mapping to standalone Docker image and require explicit `OMNIROUTE_URL` configuration

## 1.3.0 (2026-12-18)

### ✨ New Features

- **antigravity-headless:** Upgrade to CLI 1.6.0 with --hub, shared agy server, MDM governance, and custom themes ([062e48204](https://github.com/FaserF/hassio-addons/commit/062e48204))

## 1.2.4 (2026-12-18)

- Manual release via Orchestrator

## 1.2.3 (2026-12-18)

### 🐛 Bug Fixes

- **antigravity-headless:** Bundle ha_addon_base and remove duplicate profile.d sidecar loop ([97dcb7465](https://github.com/FaserF/hassio-addons/commit/97dcb7465))

## 1.2.2 (2026-12-18)

### ✨ New Features

- **antigravity-headless:** Add BLACKICE Colab GPU/Goal/Audit APIs, fix WebUI WS quota refresh, and fix CLI version detection ([9468427da](https://github.com/FaserF/hassio-addons/commit/9468427da))
- **antigravity-headless:** Set deterministic OS/node name for agy remote-control ([62504dfc2](https://github.com/FaserF/hassio-addons/commit/62504dfc2))
- **antigravity-headless:** Add optional free-antigravity-cli + OmniRoute cascades & fix CI ([892b17e69](https://github.com/FaserF/hassio-addons/commit/892b17e69))
- **antigravity-headless:** Add native QuotaNap engine, BarYamin v1.8 UX modules, centralized FaserF Glass/OLED/Minimal themes, and credits ([177946cb6](https://github.com/FaserF/hassio-addons/commit/177946cb6))

### 🐛 Bug Fixes

- **antigravity-headless:** Cache agy-bin patch sig to prevent OOM and fix healthcheck ([c7d493fb2](https://github.com/FaserF/hassio-addons/commit/c7d493fb2))
- **antigravity-headless:** Map notice/fatal log_level for uvicorn ([d38cc67ca](https://github.com/FaserF/hassio-addons/commit/d38cc67ca))
- **antigravity-headless:** Enable OmniRoute custom providers via singleton proxy and auto-sync ([6da013441](https://github.com/FaserF/hassio-addons/commit/6da013441))
- **antigravity-api:** Add root runtime aliases and /cluster/integrations-sync for HA integration ([30d921224](https://github.com/FaserF/hassio-addons/commit/30d921224))
- **antigravity-headless:** Resolve ruff UP035/UP041/E402 lint errors ([e5d16d435](https://github.com/FaserF/hassio-addons/commit/e5d16d435))
- **antigravity-api:** Await async git_ops functions with Path(cwd) ([bce22414a](https://github.com/FaserF/hassio-addons/commit/bce22414a))
- **antigravity-api:** Pass local_accounts, account_quotas, current_account to select_best_account ([e02a40f00](https://github.com/FaserF/hassio-addons/commit/e02a40f00))
- **antigravity-api:** Normalize and wrap /cluster/peers response dict ([03f79777c](https://github.com/FaserF/hassio-addons/commit/03f79777c))
- **antigravity-api:** Fix /config/auto-resume dict response and resume_conversation args ([5a0e98ff2](https://github.com/FaserF/hassio-addons/commit/5a0e98ff2))
- **antigravity-api:** Await async build_capabilities_snapshot directly ([6c42d5778](https://github.com/FaserF/hassio-addons/commit/6c42d5778))
- **antigravity-headless:** Install fastapi, uvicorn, and pydantic in HA_DEV_VENV ([8188e6f6e](https://github.com/FaserF/hassio-addons/commit/8188e6f6e))

## 1.2.1 (2026-12-18)

### ✨ New Features

- **antigravity-headless:** Add BLACKICE Colab GPU/Goal/Audit APIs, fix WebUI WS quota refresh, and fix CLI version detection ([9468427da](https://github.com/FaserF/hassio-addons/commit/9468427da))
- **antigravity-headless:** Set deterministic OS/node name for agy remote-control ([62504dfc2](https://github.com/FaserF/hassio-addons/commit/62504dfc2))
- **antigravity-headless:** Add optional free-antigravity-cli + OmniRoute cascades & fix CI ([892b17e69](https://github.com/FaserF/hassio-addons/commit/892b17e69))
- **antigravity-headless:** Add native QuotaNap engine, BarYamin v1.8 UX modules, centralized FaserF Glass/OLED/Minimal themes, and credits ([177946cb6](https://github.com/FaserF/hassio-addons/commit/177946cb6))

### 🐛 Bug Fixes

- **antigravity-headless:** Enable OmniRoute custom providers via singleton proxy and auto-sync ([6da013441](https://github.com/FaserF/hassio-addons/commit/6da013441))
- **antigravity-api:** Add root runtime aliases and /cluster/integrations-sync for HA integration ([30d921224](https://github.com/FaserF/hassio-addons/commit/30d921224))
- **antigravity-headless:** Resolve ruff UP035/UP041/E402 lint errors ([e5d16d435](https://github.com/FaserF/hassio-addons/commit/e5d16d435))
- **antigravity-api:** Await async git_ops functions with Path(cwd) ([bce22414a](https://github.com/FaserF/hassio-addons/commit/bce22414a))
- **antigravity-api:** Pass local_accounts, account_quotas, current_account to select_best_account ([e02a40f00](https://github.com/FaserF/hassio-addons/commit/e02a40f00))
- **antigravity-api:** Normalize and wrap /cluster/peers response dict ([03f79777c](https://github.com/FaserF/hassio-addons/commit/03f79777c))
- **antigravity-api:** Fix /config/auto-resume dict response and resume_conversation args ([5a0e98ff2](https://github.com/FaserF/hassio-addons/commit/5a0e98ff2))
- **antigravity-api:** Await async build_capabilities_snapshot directly ([6c42d5778](https://github.com/FaserF/hassio-addons/commit/6c42d5778))
- **antigravity-headless:** Install fastapi, uvicorn, and pydantic in HA_DEV_VENV ([8188e6f6e](https://github.com/FaserF/hassio-addons/commit/8188e6f6e))

## 1.2.0 (2026-12-17)

### ✨ New Features

- **antigravity-headless:** Replace AGY-Context-Plugin with usage-monitor and add antigravity-api ([325e56874](https://github.com/FaserF/hassio-addons/commit/325e56874))
- **addons:** Centralize discovery/OIDC/terminal bootstrap and retire googlehome addon ([56ea84fd5](https://github.com/FaserF/hassio-addons/commit/56ea84fd5))
- **antigravity-headless:** Add 24/7 Scrum dashboard, MariaDB/SQLite store, quota recovery & OmniRoute pre-filter ([4cb6c2f36](https://github.com/FaserF/hassio-addons/commit/4cb6c2f36))

### 🐛 Bug Fixes

- **security:** Resolve Dependabot and Code Scanning alerts across add-ons ([c08dbf8e6](https://github.com/FaserF/hassio-addons/commit/c08dbf8e6))
- **addons:** Move nginx to services, extend dbf heartbeat, use app_config ([6c7803d05](https://github.com/FaserF/hassio-addons/commit/6c7803d05))
- **antigravity-headless:** Fix UP035 imports and CLUSTER_BOOT_TASK_KEY mypy type ([2322bddbe](https://github.com/FaserF/hassio-addons/commit/2322bddbe))
- **antigravity-headless:** Allow HA Core access to Scrum API and retry cluster discovery ([1eeeba897](https://github.com/FaserF/hassio-addons/commit/1eeeba897))
- **antigravity-headless:** Clamp weekly/ToS quotas, auto-discover cluster peers & sync OAuth accounts ([ef7cfa5b2](https://github.com/FaserF/hassio-addons/commit/ef7cfa5b2))

### 🔧 Maintenance

- ⬆️ Update dependency antigravity-cli to v1.5.32 ([#1521](https://github.com/FaserF/hassio-addons/issues/1521)) ([57e7e6760](https://github.com/FaserF/hassio-addons/commit/57e7e6760))

## 1.1.8 (2026-12-16)

### 🐛 Bug Fixes

- **antigravity-headless:** Use AppKey in server.py, configure pytest loop scope, enhance accounts UI ([414077c1a](https://github.com/FaserF/hassio-addons/commit/414077c1a))
- **antigravity-headless:** Family ToS/quota sync, Pro Trial limits, READMEs & workflows ([ec6da6a7c](https://github.com/FaserF/hassio-addons/commit/ec6da6a7c))

## 1.1.7 (2026-12-16)

### ✨ New Features

- **antigravity-headless:** V1.1.6 persistent /config/.gemini, Oracle parity sync, session list & cluster discovery ([007d9a305](https://github.com/FaserF/hassio-addons/commit/007d9a305))
- **auth,oidc:** Add optional OIDC SSO, MCP metadata proxy, oauth2-proxy toggles, and remove wealth_ui ([cbf640457](https://github.com/FaserF/hassio-addons/commit/cbf640457))
- **antigravity-headless:** Add unified SQLite runtime store, proactive engine, retention cleanup & shared runtime API ([c4f30f385](https://github.com/FaserF/hassio-addons/commit/c4f30f385))

### 🐛 Bug Fixes

- **antigravity-headless:** Resolve remaining mypy errors for CI ([7e581ea56](https://github.com/FaserF/hassio-addons/commit/7e581ea56))
- **antigravity-headless:** Universal CLI updater, live quota WS push & topbar redesign ([6ac24bb3f](https://github.com/FaserF/hassio-addons/commit/6ac24bb3f))

## 1.1.5 (2026-12-15)

### ✨ New Features

- **antigravity-headless:** Mcphub/paseo sync, github_token validation, /api/generate, compact & orphan pruning (credit morhimi/ha-antigravity-app) ([30f9126ae](https://github.com/FaserF/hassio-addons/commit/30f9126ae))

### 📌 Release Note

- Synchronized release with FaserF/ha-agy-headless v1.1.5

## 1.1.4 (2026-12-15)

### 📌 Release Note

- Synchronized release with FaserF/ha-agy-headless v1.1.4

## 1.1.3 (2026-12-15)

### ✨ New Features

- **antigravity-headless:** ToS-safe cluster sync, dynamic CLI capabilities, git diff + vscode/paseo, ha-mcp auto-setup, UI/quota/terminal fixes ([68b613d15](https://github.com/FaserF/hassio-addons/commit/68b613d15))

### 📌 Release Note

- Synchronized release with FaserF/ha-agy-headless v1.1.3

## 1.1.2 (2026-12-14)

### 🐛 Bug Fixes

- **antigravity-headless:** Show all sessions, thinking level, quotas, terminal auth, multi-server proxy, auto mode ([b18d3da8f](https://github.com/FaserF/hassio-addons/commit/b18d3da8f))

## 1.1.1 (2026-12-14)

### ✨ New Features

- **antigravity-headless:** Extract agy_quota_probe helper and wire into status server ([590ee13d4](https://github.com/FaserF/hassio-addons/commit/590ee13d4))
- **antigravity-headless:** Support supervisor unix socket in ha-dev and discovery, add deprecation notice to readme script ([7e44d9915](https://github.com/FaserF/hassio-addons/commit/7e44d9915))
- **antigravity-headless:** Integrate antigravity-token-guard, gh auth persistence, and CLI tools ([08086b8de](https://github.com/FaserF/hassio-addons/commit/08086b8de))
- **antigravity-headless:** Mobile ACP Web UI, integrated terminal, custom HA MCP & multi-account quota ([#1507](https://github.com/FaserF/hassio-addons/issues/1507)) ([970979515](https://github.com/FaserF/hassio-addons/commit/970979515))
- **antigravity-headless:** Add 24/7 local watchdog, unfinished task detection, and auto-resume ([ca3685a57](https://github.com/FaserF/hassio-addons/commit/ca3685a57))

### 🐛 Bug Fixes

- **antigravity-headless:** Narrow buckets list type for mypy in agy_quota_probe ([339715fd3](https://github.com/FaserF/hassio-addons/commit/339715fd3))
- **antigravity-headless:** Parse AGY-Context-Plugin/agy-usage groups, Cloud Code PA fallback, and semver version ([70ba9d821](https://github.com/FaserF/hassio-addons/commit/70ba9d821))

### 📚 Documentation

- **antigravity-headless:** Add Credits section ([ec25316dc](https://github.com/FaserF/hassio-addons/commit/ec25316dc))

## 1.1.0 (2026-12-14)

### ✨ New Features

- **antigravity-headless:** Integrate AGY-Context-Plugin, fix log_level, add ttyd login banner & config_sync_repo ([21da37c6](https://github.com/FaserF/hassio-addons/commit/21da37c6))
- **antigravity-headless:** Add /accounts/login and /accounts/logout endpoints ([b768cea5](https://github.com/FaserF/hassio-addons/commit/b768cea5))
- **antigravity-headless:** Expose primary mac_address in /health and /status ([4afec214](https://github.com/FaserF/hassio-addons/commit/4afec214))
- **antigravity-headless:** Support target account selection on POST /switch ([ec0aba77](https://github.com/FaserF/hassio-addons/commit/ec0aba77))

### 🐛 Bug Fixes

- **antigravity-headless:** Symlink /root/GitHub to /root/workspaces ([2bc278ef](https://github.com/FaserF/hassio-addons/commit/2bc278ef))
- **antigravity-headless:** Ignore defunct zombie processes in agy activity check ([4fc587a2](https://github.com/FaserF/hassio-addons/commit/4fc587a2))

### 🔧 Maintenance

- **antigravity-headless:** Track antigravity-cli via github-releases in Renovate ([67672df7](https://github.com/FaserF/hassio-addons/commit/67672df7))

## 1.0.0 (2026-12-13)

### ✨ New Features

- **antigravity-headless:** Support target account selection on POST /switch ([ec0aba77](https://github.com/FaserF/hassio-addons/commit/ec0aba77))
- **antigravity-headless:** Add standalone Docker image and local status API ([5ad7c866](https://github.com/FaserF/hassio-addons/commit/5ad7c866))
- **antigravity-headless:** Add auto_install_integration, discovery & release_sync ([09a8695d](https://github.com/FaserF/hassio-addons/commit/09a8695d))
- **antigravity-headless:** Include optional herdr multiplexer ([aa9b3f15](https://github.com/FaserF/hassio-addons/commit/aa9b3f15))
- **antigravity-headless:** Switch to base-debian:trixie with HA dev tools and test instance ([a406076e](https://github.com/FaserF/hassio-addons/commit/a406076e))

### 🐛 Bug Fixes

- **antigravity-headless:** Ignore defunct zombie processes in agy activity check ([4fc587a2](https://github.com/FaserF/hassio-addons/commit/4fc587a2))
- **antigravity-headless:** Fix list schema and agy tarball binary extraction ([315a36d9](https://github.com/FaserF/hassio-addons/commit/315a36d9))
- **antigravity-headless:** Fix list schema and wire custom.antigravity-cli renovate datasource ([10875ad2](https://github.com/FaserF/hassio-addons/commit/10875ad2))
- **antigravity-headless:** Add gcc and python3-dev for wheel builds ([d2d2531c](https://github.com/FaserF/hassio-addons/commit/d2d2531c))
- **antigravity-headless:** Remove unavailable docker.io pkg on trixie ([81365781](https://github.com/FaserF/hassio-addons/commit/81365781))

### 🔧 Maintenance

- **renovate:** Track ANTIGRAVITY_VERSION and auto-release major/minor only ([75fd7237](https://github.com/FaserF/hassio-addons/commit/75fd7237))

## 0.3.0 (2026-12-13)

### ✨ New Features

- **antigravity-headless:** Add standalone Docker image and local status API ([5ad7c866](https://github.com/FaserF/hassio-addons/commit/5ad7c866))

## 0.2.0

- Switched base image to `ghcr.io/home-assistant/base-debian:trixie` for parity with all Home Assistant add-ons.
- Pre-installed HA integration & add-on dev tools (`ruff`, `mypy`, `pytest`, `pytest-homeassistant-custom-component`, `yamllint`, `shellcheck`, `/usr/local/bin/ha-dev`).
- Added configurable integrated Home Assistant Dev Test Instance (`enable_ha_dev_instance`, `ha_dev_port`, `ha_dev_config_dir`).

## 0.1.0

- Initial release based on `yottabit42/antigravity_headless`.
- Replaces deprecated `.unsupported/antigravity-server`.
