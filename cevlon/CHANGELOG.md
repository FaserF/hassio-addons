# Cevlon TV OS Add-on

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
