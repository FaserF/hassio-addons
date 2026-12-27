# Cevlon TV OS Add-on

Ultra-minimal Wayland HDMI TV OS launcher for Home Assistant OS.

## Overview

This add-on launches Cevlon TV OS on HDMI displays using a minimal Wayland stack with Intel VA-API acceleration, PipeWire audio, and Companion remote integration.

## Installation

Add this repository and install the `cevlon` add-on from the add-on store.

## Configuration

See `config.yaml` for all available options including:
- `hub_url` / `hub_token`: Companion integration
- `preset`: Configuration preset (minimal_standalone, default, faserf_default)
- `hdmi_only`: Force HDMI-only output
- `max_heap_mb`: Maximum Java heap memory
- `companion_port`: Companion hub port
- `language`: Language selection
- `enable_oobe`: Enable out-of-box experience flow

## Development

- Base image: Debian 13 (Trixie) slim
- Runtime dependencies: cage, wlr-randr, libmpv2, intel-media-va-driver, mesa-vulkan-drivers
- Launcher: cevlon-launcher.deb package from GitHub Releases
- Audio: PipeWire with HDMI sink preference

## License

MIT