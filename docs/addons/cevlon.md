---
title: 'Cevlon TV OS'
description: 'Ultra-minimal Wayland HDMI TV OS launcher reusing the canonical cevlon-launcher.deb package with Intel VA-API, PipeWire audio, Companion :8765 remote, and auto HA Supervisor link.'
---

# Cevlon TV OS

> Ultra-minimal Wayland HDMI TV OS launcher reusing the canonical cevlon-launcher.deb package with Intel VA-API, PipeWire audio, Companion :8765 remote, and auto HA Supervisor link.

[Store Page](https://faserf.github.io/hassio-addons/store/cevlon/) | [YAML Configurator](/hassio-addons/demo/?addon=cevlon) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_cevlon) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=cevlon) | [Source](https://github.com/FaserF/hassio-addons/tree/master/cevlon)

## Overview & Runtime Metadata

| Property           | Value                   |
| :----------------- | :---------------------- |
| **Slug**           | `cevlon`                |
| **Directory**      | `cevlon`                |
| **Version**        | `0.1.0`                 |
| **Category**       | DevOps & Gaming         |
| **Stage**          | `experimental`          |
| **Architectures**  | `amd64`                 |
| **Ingress**        | No                      |
| **Startup / Init** | `application` / `false` |
| **Host Network**   | `true`                  |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=cevlon).

| Option               | Type                                                      | Default    | Description                                                                             |
| :------------------- | :-------------------------------------------------------- | :--------- | :-------------------------------------------------------------------------------------- |
| `hub_url`            | `str?`                                                    | `""`       | Optional URL of your Cevlon / Hermes Hub server.                                        |
| `hub_token`          | `password?`                                               | `(secret)` | Optional bearer token for Hub account sync and exclusive Linux app discovery.           |
| `preset`             | `list(minimal_standalone\|default\|faserf_default)`       | `default`  | Initial plugin preset applied on first boot.                                            |
| `hdmi_only`          | `bool`                                                    | `true`     | Prefer connected HDMI displays and turn off laptop panels when present.                 |
| `max_heap_mb`        | `int(128,4096)`                                           | `384`      | Maximum heap size for the launcher JVM.                                                 |
| `companion_port`     | `int(1,65535)`                                            | `8765`     | LAN port for Smartphone remote, HA sync, wake, and exclusive-app streaming.             |
| `language`           | `list(auto\|en\|de)`                                      | `auto`     | Interface language (auto detects from system).                                          |
| `enable_oobe`        | `bool`                                                    | `false`    | Force the first-boot TV setup wizard on startup.                                        |
| `log_level`          | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)` | `info`     | Logging verbosity for the add-on, Wayland compositor, and launcher.                     |
| `enable_cec`         | `bool`                                                    | `true`     | Automatically bind /dev/cec* or USB-CEC adapters for native TV remote control and wake. |
| `idle_sleep_minutes` | `int(0,120)`                                              | `5`        | Pause rendering and blank HDMI output after inactivity (0 disables idle blanking).      |

## Documentation

Ultra-minimal **Wayland HDMI TV OS** add-on for Home Assistant OS (`amd64`), reusing the canonical `cevlon-launcher.deb` package.

## Requirements

- Home Assistant OS / Supervised on **x86_64** with Intel/AMD graphics (`/dev/dri/card0`) and HDMI output.
- **Protection Mode OFF** is required for direct DRM/KMS HDMI output (`video: true`, `full_access: true`).
- Optional: USB Bluetooth adapter for wireless keyboards/controllers (otherwise control seamlessly via the **Cevlon Phone Remote `:8765`** or **Home Assistant MQTT/WebSocket**).

## Auto-Provisioning

On start, the add-on automatically writes `/etc/cevlon/bootstrap.json` (`0600`) linking to Home Assistant (`http://supervisor/core` with `SUPERVISOR_TOKEN`) plus your configured `hub_url`, `preset`, and `language`.

## Recent Changelog

- **Name:** Cevlon TV OS
- **Slug:** cevlon
- **Version:** 0.1.0
- **Architecture:** amd64

## Features

- Ultra-minimal Wayland HDMI TV OS launcher
- Intel VA-API acceleration
- PipeWire audio
- Companion remote integration
- Auto HA Supervisor link

## Configuration Options

- **hub_url**: URL of the Companion hub
- **hub_token**: Companion hub token
- **preset**: Configuration preset (minimal_standalone, default, faserf_default)
- **hdmi_only**: Force HDMI-only output
- **max_heap_mb**: Maximum heap memory (128-4096 MB)
- **companion_port**: Companion hub port (1-65535)
- **language**: Language selection (auto, en, de)
- **enable_oobe**: Enable OOBE flow

## Dependencies

- cage, wlr-randr, libmpv2, intel-media-va-driver, mesa-vulkan-drivers, alsa-utils, pipewire, wireplumber, bluez, avahi-daemon, jq, curl, fonts-dejavu-core

## Changelog

- **0.1.0**: Initial release
