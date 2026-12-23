# Optional `free-antigravity-cli` + OmniRoute Configuration

`antigravity-headless` includes [`free-antigravity-cli`](https://github.com/vahapogut/free-antigravity-cli), **disabled by default**.
It only activates when a valid `models.json` (with `.models | length > 0`) is found in one of:

1. `$FREE_ANTIGRAVITY_HOME` (if explicitly set)
2. `/config/free-antigravity` (Home Assistant Add-on persistent `/config`)
3. `/data/free-antigravity` (Docker volume mount)
4. `/root/.free-antigravity` (default / synced via `config_sync_repo`)

## Quick Start

1. Copy `models.json.example` to `models.json` and `agent-models.json.example` to `agent-models.json`.
2. Either replace `${OMNIROUTE_URL}` / `${OMNIROUTE_API_KEY}` / `${AGX_URL}` / `${AGX_API_KEY}` or set `omniroute_url` + `omniroute_api_key` and `agx_url` + `agx_api_key` in the add-on options (with `enable_model_bridge: true`). In Home Assistant, the `agy` wrapper automatically falls back to `/data/options.json` when invoked via `docker exec` without shell env vars.
3. Mount the directory into the container (e.g. `-v ./free-antigravity:/data/free-antigravity:ro`).
4. Run `agy models` to verify the OmniRoute cascades (`auto/smart`, `auto/coding`, `auto/fast`) and optional `agx` models (`gemini-4-carbon-max`, `gemini-4-neon-xhigh`, `gemini-4-hydrogen`) appear.

## Relevant Options

| Option | Description |
|---|---|
| `enable_model_bridge` | Enable `free-antigravity-cli` proxy integration (`false` by default). |
| `omniroute_url` / `omniroute_api_key` | OpenAI-compatible OmniRoute endpoint and API key. |
| `omniroute_discover_all` / `omniroute_models` | Optional dynamic model discovery or allowlist. |
| `agx_url` / `agx_api_key` | Optional central AGX (Gemini Web) gateway URL and API key. |
| `enable_agx_relay` | Enable `/gemini-web*` relay plugin support via MCPHub. |

## Subagent Routing (`agent-models.json`)

- **Main session**: remains on native `agy` (Google OAuth).
- **Subagents / background turns**: routed automatically by `subagent_type` or tier (`flash` -> `OmniRoute Fast`, `coder`/`tester` -> `OmniRoute Coding`, `reviewer`/`pro` -> `OmniRoute Smart`) to save native `agy` quota.
