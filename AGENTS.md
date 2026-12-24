# AI Agent Operational Reference & Guidelines

Mandatory operational guidelines and standards for AI coding agents (Antigravity, Hermes Agent, OpenHands, Claude Code, Paseo) working across `@FaserF` repositories.

---

## 1. Identity & Commits

- **Bot Identity:** Automated actions, reviews, commits, and pull requests must be executed as `faserf-hermes-agent[bot]`.
- **Author Details:**
  - Git Name: `faserf-hermes-agent[bot]`
  - Git Email: `342667397+faserf-hermes-agent[bot]@users.noreply.github.com`
- **Conventional Commits:** All commits must follow conventional format (`feat(...)`, `fix(...)`, `chore(...)`, `refactor(...)`, `test(...)`, `docs(...)`).
- **Pull Requests:** PR descriptions must link to corresponding issues (`Closes #123`, `Fixes #123`) and include an automated change summary.

---

## 2. Token & Execution Efficiency

- **Minimal Prose:** Explanations and PR comments must be concise, structured with bullet points, and free of filler phrases.
- **Targeted Reads & Diffs:** Read specific line ranges when analyzing code. Never re-print large existing source files in comments or logs.
- **No Hardcoded Secrets:** Never hardcode or commit tokens, private keys, passwords, or credentials. All secrets must reside in GitHub Secrets or Infisical.
- **English Default (EN):** All code, variable names, commit messages, pull requests, issue templates, and AI comments must strictly default to English (EN).

---

## 3. Code Quality & Architectural Hygiene

- **File Limits:** Source files should strictly adhere to $\le 500$ lines (ideal target: $< 250$ lines). Break monolithic modules into cohesive sub-modules.
- **Exception Hygiene:**
  - NEVER use `raise e`. ALWAYS use `raise ... from e` or a naked `raise` to preserve tracebacks.
  - Silent failures (`except: pass`) are strictly forbidden. Always log at `warning` or `debug` level.
- **Type Safety & Linting:** Strict typing (`mypy` / `pyright`), Python `ruff` format and linting, Go `golangci-lint`, JavaScript/TypeScript `eslint`.
- **Testing:** All new features or bug fixes must include corresponding unit tests (`pytest`, `go test`, `npm test`). Never weaken existing test assertions.

---

## 4. Privacy & Attribution Guardrails

- **No Personal Domain Exposure:** Do NOT insert links to `fabiseitz.de` or internal Tailscale endpoints in public repositories or PR reviews.
- **Bot Verification Link:** Reference the official GitHub App for information on automated agent actions:
  [Hermes Agent GitHub App](https://github.com/apps/faserf-hermes-agent)

---

## 5. Fast Access, Add-on Testing & Release Workflow

Privacy-safe access patterns for building, testing, and releasing Home Assistant Apps/add-ons and standalone Docker images (no personal domains, private/Tailscale IPs, user-home paths, or secrets).

| Target / Tool          | Access Pattern                                        | Best Used For                                                                               |
| ---------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **SSH: `dell-worker`** | `ssh dell-worker` (often already local)               | Fast `docker build`, `ruff`, `mypy`, `pytest`, `shellcheck`, and standalone container tests |
| **SSH: `oracle-vm`**   | `ssh oracle-vm`                                       | Live standalone Docker containers (`antigravity-remote`, Komodo stacks, health logs)        |
| **SSH: `ha`**          | `ssh ha`                                              | Native HA OS add-on checks (`ha apps info <slug>`, `ha store reload`, add-on logs)          |
| **HA Dev Instance**    | Isolated dev add-on / `ha-dev` (`:8124`)              | Testing `config.yaml` schemas, Ingress UI, and Supervisor API helpers                       |
| **MCPHub Gateway**     | `$MCPHUB_URL` (`Authorization: Bearer $MCPHUB_TOKEN`) | Unified MCP access (Home Assistant, Playwright, ADB for `antigravity-headless` Android)     |
| **Infisical**          | `$INFISICAL_HOST` / `infisical run -- ...`            | Inject API/bot tokens for local add-on and API tests; never edit `.env` with raw secrets    |

- **Release workflow:** Use `gh workflow run orchestrator-release.yaml -f App=<slug> -f version=patch` (never pass unsupported inputs to reusable workflows). Strip UTF-8 BOMs and keep all workflows `<= 500` lines with `concurrency` and `timeout-minutes`.
- **Add-on checks:** Validate `config.yaml`, EN/DE `translations/`, `Dockerfile` / `Dockerfile-standalone`, `bash -n` on entrypoints, and `ruff`/`pytest` on Python backends before pushing.

---

<!-- faserf-agents-tooling-v10 -->

## Tooling, MCPHub & Template-First Centralization (`v10`)

- **Local `gh` CLI First:** Always use local `gh` CLI subcommands (`gh pr`, `gh issue`, `gh run`, `gh workflow`, `gh release`, `gh repo`) with `--json` / `--jq` for GitHub operations (`gh api` only when no subcommand exists).
- **MCPHub MCP for External Integrations:** Route external tool and service calls (Home Assistant, ADB, Playwright, docs, search, external APIs) exclusively through MCPHub (`$MCPHUB_URL` with `Authorization: Bearer $MCPHUB_TOKEN`). Do not spawn duplicate local MCP servers or hardcode credentials.
- **Template-First (`FaserF/repo-template` SSoT):** Centralize reusable CI workflows (`reusable-*.yml@v10`), design tokens (`@faserf/tokens@10`), UI kits (`@faserf/*`), SDKs (`faserf-*`), and resilient HTTP clients in [`FaserF/repo-template`](https://github.com/FaserF/repo-template). If a shared capability is missing there, implement it in `FaserF/repo-template` first — **push directly to `main` when acting as repository owner (`FaserF`), or open a focused Pull Request for everyone else** — and run guided `/grill-me` playbooks via `prompts/` (`python3 scripts/run_prompt.py`).
