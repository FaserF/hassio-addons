# Google Auth Hub (DEPRECATED)

> [!CAUTION]
> **This add-on is deprecated and no longer receives updates.**
> Please migrate to the native integration **[FaserF/ha-googlehome](https://github.com/FaserF/ha-googlehome)**.
> Updating `ha-googlehome` automatically imports your `session.json` tokens & FindMy keys and stops this add-on.
> Documentation

The **Google Auth Hub** _(formerly Google Home Token Hub)_ app handles authentication and token generation for both **[ha-googlehome](https://github.com/FaserF/ha-googlehome)** and **[BSkando/GoogleFindMy-HA](https://github.com/BSkando/GoogleFindMy-HA)** (v1.9+).

## Quick Start

1. Start the app — Home Assistant automatically discovers **Google Home** under **Settings → Devices & Services**.
2. Open the **Google Home** integration setup directly inside Home Assistant (or open the app's **Ingress Web UI**).
   - Sign in with your Google Account & 2FA (or use the **Interactive Live Browser** inside Ingress if Google requests interactive verification).
   - Optionally let the integration stop or keep the app running (`auto_stop_timeout: 60` stops it automatically after inactivity; `ha-googlehome` auto-wakes it on demand during reauth).
3. For **Google Find My (`BSkando/GoogleFindMy-HA` v1.9+)** in the **Google Find My (Trackers)** tab:
   - **Step 1**: Verify your Google Account is connected and ADM Token is generated.
   - **Step 2**: Click **Auto-Extract E2EE Key** (or complete Google's unlock prompt via the built-in **Interactive Live Browser** / import an existing `secrets.json` or 64-char hex `shared_key`).
   - **Step 3**: Once all readiness checks are green, either click **Deploy to Home Assistant** (atomic write to `/config/custom_components/googlefindmy/Auth/secrets.json` for `SecretsJSONWatcher` auto-discovery) or **Copy / Download `secrets.json`** and follow the numbered 5-step guide inside `GoogleFindMy-HA`.
