ARG BUILD_FROM=ghcr.io/home-assistant/base-debian:trixie

FROM node:26-alpine AS web-builder

# App metadata (injected by CI)
ENV APP_VERSION="1.5.0"
ENV APP_NAME="Revera Media Hub"
ENV APP_SLUG="media-hub"
ENV APP_UNSUPPORTED="false"

WORKDIR /web
COPY web/package.json web/package-lock.json web/.npmrc ./
RUN --mount=type=secret,id=NODE_AUTH_TOKEN \
    NODE_AUTH_TOKEN="$(cat /run/secrets/NODE_AUTH_TOKEN 2>/dev/null || true)" \
    npm install --no-audit --no-fund --legacy-peer-deps
COPY web/ ./
RUN npm run build

# hadolint ignore=DL3006
FROM ${BUILD_FROM}
ARG BUILD_DATE="unknown"

SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ENV DEBIAN_FRONTEND=noninteractive \
    LANG=C.UTF-8 \
    LC_ALL=C.UTF-8 \
    APP_VERSION="1.5.0" \
    APP_NAME="Revera Media Hub" \
    APP_SLUG="media-hub" \
    APP_UNSUPPORTED="false" \
    VENV_PATH="/opt/media-hub-venv" \
    DISPLAY=":99" \
    PULSE_SERVER="unix:/tmp/pulse-socket" \
    DATA_DIR="/data"

# 1. Core runtime, display, audio, VNC, and Python toolchain
# hadolint ignore=DL3008
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    dos2unix \
    ffmpeg \
    fonts-liberation \
    gcc \
    git \
    gnupg \
    jq \
    novnc \
    pulseaudio \
    pulseaudio-utils \
    python3 \
    python3-dev \
    python3-pip \
    python3-venv \
    unzip \
    websockify \
    x11vnc \
    xvfb \
    chromium \
    && rm -rf /var/lib/apt/lists/*

# Install Google Chrome on amd64 when available (provides Widevine EME CDM; falls back to Chromium)
# hadolint ignore=DL3008
RUN ARCH="$(dpkg --print-architecture)" \
    && if [ "$ARCH" = "amd64" ]; then \
        curl -fsSL https://dl.google.com/linux/linux_signing_key.pub | gpg --dearmor -o /usr/share/keyrings/google-chrome.gpg \
        && echo "deb [arch=amd64 signed-by=/usr/share/keyrings/google-chrome.gpg] http://dl.google.com/linux/chrome/deb/ stable main" > /etc/apt/sources.list.d/google-chrome.list \
        && apt-get update \
        && (apt-get install -y --no-install-recommends google-chrome-stable || true) \
        && rm -rf /var/lib/apt/lists/*; \
    fi

# 2. Isolated Python virtual environment with synchronous QuickJS + FastAPI + Chromecast + Crypto
RUN python3 -m venv "${VENV_PATH}" \
    && "${VENV_PATH}/bin/pip" install --no-cache-dir --upgrade pip \
    && "${VENV_PATH}/bin/pip" install --no-cache-dir \
        fastapi \
        "uvicorn[standard]" \
        aiohttp \
        httpx \
        websockets \
        pydantic \
        jinja2 \
        quickjs \
        cryptography \
        pycryptodome \
        qrcode \
        pillow \
        pychromecast \
        zeroconf \
        pyyaml \
        aiosqlite \
        aiomysql \
        paho-mqtt \
        python-multipart

# 3. Copy app, built 120Hz PWA assets, and rootfs
WORKDIR /opt/media-hub
COPY . .
COPY --from=web-builder /web/dist/ /opt/media-hub/app/static/

RUN if [ -d "rootfs" ]; then \
        cp -rv rootfs/* /; \
        find /etc/s6-overlay -type f -exec dos2unix {} \; ; \
        find /etc/s6-overlay -name run -exec chmod +x {} \; ; \
        find /etc/s6-overlay -name finish -exec chmod +x {} \; ; \
        find /usr/lib/bashio -type f -exec dos2unix {} \; 2>/dev/null || true; \
    fi \
    && chmod +x /usr/local/bin/media-hub-* 2>/dev/null || true

ARG BUILD_ARCH
ARG BUILD_DESCRIPTION
ARG BUILD_NAME
ARG BUILD_REF
ARG BUILD_REPOSITORY
ARG BUILD_VERSION

LABEL \
    io.hass.name="${BUILD_NAME}" \
    io.hass.description="${BUILD_DESCRIPTION}" \
    io.hass.arch="${BUILD_ARCH}" \
    io.hass.type="addon" \
    io.hass.version="${BUILD_VERSION}" \
    maintainer="FaserF" \
    org.opencontainers.image.title="Revera Media Hub" \
    org.opencontainers.image.description="Modular Revera/Orpheon/MySpoti compatible Media Hub Add-on for Home Assistant" \
    org.opencontainers.image.vendor="FaserF's Home Assistant Apps" \
    org.opencontainers.image.authors="FaserF <https://github.com/FaserF>" \
    org.opencontainers.image.licenses="GPL-3.0" \
    org.opencontainers.image.url="https://github.com/FaserF/ha-revera" \
    org.opencontainers.image.source="https://github.com/FaserF/hassio-addons/tree/master/media-hub" \
    org.opencontainers.image.documentation="https://github.com/FaserF/hassio-addons/blob/master/media-hub/DOCS.md" \
    org.opencontainers.image.created="${BUILD_DATE}"

HEALTHCHECK --interval=15s --timeout=5s --start-period=90s --retries=5 \
    CMD ["/bin/sh", "-c", "curl --fail -s http://127.0.0.1:8198/health || exit 1"]
