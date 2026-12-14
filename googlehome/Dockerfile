ARG BUILD_FROM=ghcr.io/hassio-addons/base:21.1.1
# hadolint ignore=DL3006
FROM $BUILD_FROM
ARG BUILD_DATE="unknown"

SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ENV APP_VERSION="1.0.0"
ENV APP_NAME="Google Auth Hub"
ENV APP_SLUG="googlehome"
ENV APP_UNSUPPORTED="false"

# 1. Install Alpine packages
# hadolint ignore=DL3018

# App metadata (injected by CI)
ENV APP_VERSION="2.0.0"
ENV APP_NAME="Google Auth Hub (Deprecated)"
ENV APP_SLUG="googlehome"
ENV APP_UNSUPPORTED="true"

RUN apk add --no-cache python3 py3-pip chromium ttf-freefont ca-certificates curl jq git unzip "dos2unix~=7.5"

# 2. Set workdir
WORKDIR /opt/googlehome

# 3. Copy project files
COPY . .

# 4. Install Python dependencies
RUN python3 -m pip install --no-cache-dir --break-system-packages fastapi uvicorn jinja2 gpsoauth glocaltokens aiohttp websockets protobuf cryptography pydantic

# 5. Move rootfs to root & fix line endings
RUN if [ -d "rootfs" ]; then cp -rv rootfs/* /; find /etc/s6-overlay -type f -exec dos2unix {} \;; find /etc/s6-overlay -name run -exec chmod +x {} \;; find /etc/s6-overlay -name finish -exec chmod +x {} \;; find /usr/lib/bashio -type f -exec dos2unix {} \; 2>/dev/null || true; fi

EXPOSE 8195

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
    CMD ["curl", "--fail", "-s", "http://127.0.0.1:8195/api/v1/status"]

# Labels
LABEL org.opencontainers.image.title="Google Auth Hub"
LABEL org.opencontainers.image.description="Unified Google Authentication & Token Hub for Home Assistant (Google Home & Find My Device)."
LABEL org.opencontainers.image.vendor="FaserF's Home Assistant Apps"
LABEL org.opencontainers.image.authors="FaserF <https://github.com/FaserF>"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.url="https://github.com/FaserF/ha-googlehome"
LABEL org.opencontainers.image.source="https://github.com/FaserF/hassio-addons/tree/master/googlehome"
LABEL org.opencontainers.image.documentation="https://github.com/FaserF/hassio-addons/blob/master/googlehome/README.md"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
