---
name: android-smartphone
description: Control and inspect the host Android 17+ smartphone from inside AVF Debian using agy-phone, manage wake locks with agy-ctl, and respect mobile battery/thermal and workspace constraints.
---

# Android 17+ AVF Smartphone Skill

Use this skill whenever running natively inside Android 17's AVF Debian MicroVM (`AGY_RUNTIME_TARGET=android17_debian`).

## Core Paths

- Workspace (native ext4, fast git): `~/workspace`
- Shared Android storage (FUSE symlink): `~/workspace/phone-shared` -> `/mnt/shared`
- Runtime tmpfs (heartbeats, locks, churn logs): `/run/agy`
- Config & options: `/etc/agy-headless/config.env`, `/etc/agy-headless/options.json`
- Device context: `/etc/agy-headless/device-context.md`

Never clone or initialize git repositories directly under `/mnt/shared` (broken `chmod` and slow FUSE I/O).

## Host Bridge (`agy-phone`)

Always pass `--json` for structured output. Guardrails are enforced by `AGY_PHONE_CONTROL_MODE` (`disabled` | `read-only` | `standard` | `full`).

```bash
agy-phone status --json
agy-phone info --json
agy-phone pair <port> <code>
agy-phone reconnect --json
agy-phone app list --json
agy-phone app launch <package>
agy-phone ui screenshot /run/agy/screen.png
agy-phone system notify --title "AGY" --message "Task done"
agy-phone diag thermal --json
```

## Cluster Onboarding & Wake Locks

Join a Home Assistant cluster and write ADB-pollable confirmation to `/mnt/shared/Download/.agy-bootstrap/status.json`:

```bash
agy-ctl join --ha-url "https://your-ha-instance.example" --cluster-token "<TOKEN>" --node-id "pixel-node"
```

Before long-running tasks, prevent idle VM poweroff:

```bash
agy-ctl wake hold 30m
agy-ctl wake status
agy-ctl backup --quick
```

The idle watchdog automatically runs `agy-ctl backup --quick`, releases all `heartbeat_mutex` locks, reports `state: "sleeping_idle"` to `ha-agy-headless`, and powers off CrosVM cleanly.

Reference: [`docs/android17-avf.md`](https://github.com/FaserF/ha-agy-headless/blob/main/docs/android17-avf.md).
