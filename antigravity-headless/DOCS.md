# Antigravity Headless Documentation

Based on [`yottabit42/antigravity_headless`](https://github.com/yottabit42/antigravity_headless).

## Features

- Runs `agy --remote-control` inside a persistent `tmux` session named `agy`.
- Home Assistant Ingress serves `ttyd` attached to `tmux` (`agy-attach`) for one-time OAuth login and live terminal access.
- Persistent storage under `/data/root/.gemini` and `/data/workspaces`.
- Migrated `additional_packages` option automatically persisted via `apt-package-persistence`.
- Container guardrails (`IN_DOCKER=1`, `/etc/container-guardrails`, `AGY_NODE=ha`) enforcing Docker-only package installations.
- Unified bot commit identity (`faserf-hermes-agent[bot]`).

## First-Time Login

1. Start the add-on.
2. Open the **Antigravity** panel in the Home Assistant sidebar (Ingress).
3. Complete the Google OAuth prompt inside the terminal.
4. Detach safely with `Ctrl+b` then `d`.
