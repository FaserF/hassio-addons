# Trade Republic Session Keeper (Finance Hub Companion) Documentation

<!-- companion:start -->

> **Paired Integration (Companion integration):** [`FaserF/ha-finance-hub`](https://faserf.github.io/ha-finance-hub/) (domain `finance_hub`) — [Docs](https://faserf.github.io/ha-finance-hub/) · [Issues](https://github.com/FaserF/ha-finance-hub/issues) · [Repository](https://github.com/FaserF/ha-finance-hub) <!-- eco:keep -->

<!-- companion:end -->

> **Note:** This add-on is actively maintained and recommended/required for permanent Trade Republic sessions. The standalone `ha-traderepublic` integration is obsolete — use **[FaserF/ha-finance-hub](https://faserf.github.io/ha-finance-hub/)**, which auto-detects this add-on on port `8095`.

## How It Works

The add-on runs a lightweight headless Chromium browser inside an isolated Alpine container. When initialized:

1. It navigates to Trade Republic's web portal (`app.traderepublic.com`).
2. Solves the AWS WAF JavaScript challenge.
3. Keeps the `tr_session` token and WebSocket connection alive 24/7.
4. Serves session, QR login, and live portfolio data via REST API (`/api/health`, `/api/tokens`, `/api/portfolio`, `/api/v1/session`, `/api/v1/data`, `/api/v1/login/qr`) to `FaserF/ha-finance-hub`.

## Configuration Options

- `keep_alive_interval`: Interval in seconds between background session refresh checks (default: `60s`).
- `cache_retention_hours`: Duration in hours to retain and serve cached portfolio and metric data during session dropouts or offline periods (default: `12h`).
- `ws_keepalive_enabled`: Enable persistent WebSocket keep-alive connection (default: `true`).
- `api_token`: Optional Bearer token to protect companion API endpoints.
- `auto_install_integration`: Legacy option for the obsolete standalone `ha-traderepublic` integration (default: `false`; install `FaserF/ha-finance-hub` instead).
