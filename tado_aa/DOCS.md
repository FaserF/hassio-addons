# Tado Auto Assist Documentation

Tado Auto-Assist for Geofencing and Open Window Detection for Home Assistant OS

A Python script that automatically adjusts the temperature in your home based on your presence
(arriving or leaving), using your settings from the Tado app. It also switches off the heating
(activates Open Window Mode) in any room where a Tado TRV detects an open window.

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

### Options

```yaml
log_level: info
maxTemp: 25
minTemp: 5
password: ''
username: ''
accounts:
  - username: 'second@example.com'
    password: 'secret'
    minTemp: 5
    maxTemp: 25
```

- `username` / `password`: Primary Tado account (token persisted at `/data/refresh_token`).
- `accounts`: Optional list of additional Tado accounts to monitor in parallel, each with an isolated refresh token under `/data/accounts/<hash>/refresh_token`.
- `minTemp` / `maxTemp`: Global defaults (can be overridden per entry in `accounts`).

## 📂 Folder Usage

- `/data`: Used internally by the app for persistent meta-data storage and session information.

## Support

For issues and feature requests, please use the GitHub repository issues.
