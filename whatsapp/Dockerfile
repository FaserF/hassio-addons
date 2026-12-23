ARG BUILD_FROM=ghcr.io/hassio-addons/base:22.0.0
# hadolint ignore=DL3006
FROM $BUILD_FROM
ARG BUILD_DATE="unknown"

# Set shell
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

# 1. Install Node.js & Git
# hadolint ignore=DL3018

# App metadata (injected by CI)
ENV APP_VERSION="2.3.3"
ENV APP_NAME="WhatsApp Gateway"
ENV APP_SLUG="whatsapp"
ENV APP_UNSUPPORTED="false"

RUN \
    ALPINE_VERSION=$(cat /etc/alpine-release 2>/dev/null | cut -d. -f1,2 || echo "3.24") && \
    echo "http://dl-cdn.alpinelinux.org/alpine/v${ALPINE_VERSION}/main" > /etc/apk/repositories && \
    echo "http://dl-cdn.alpinelinux.org/alpine/v${ALPINE_VERSION}/community" >> /etc/apk/repositories && \
    apk add --no-cache musl musl-dev \
    && apk upgrade --no-cache --available \
    && apk add --no-cache libssl3 libcrypto3 git curl ffmpeg && \
    apk add --no-cache nodejs npm && \
    echo "ALPINE_VERSION=$(cat /etc/alpine-release 2>/dev/null || echo unknown)" >> /etc/environment

# 2. Set workdir
WORKDIR /opt/whatsapp

# 3. Copy EVERYTHING from the context
COPY . .

# 4. Move rootfs to root (Standard HA Addon structure) & Fix Windows Line Enddings
# hadolint ignore=DL3018
    RUN \
        apk add --no-cache "dos2unix~=7.5" && \
        if [ -d "rootfs" ]; then \
            cp -rv rootfs/* /; \
            # Fix potential Windows CRLF in s6 scripts
            find /etc/s6-overlay -type f -exec dos2unix {} \;; \
            find /etc/s6-overlay -name run -exec chmod +x {} \;; \
            find /etc/s6-overlay -name finish -exec chmod +x {} \;; \
            if [ -d "/etc/services.d" ]; then \
                find /etc/services.d -type f -exec dos2unix {} \; || true; \
                find /etc/services.d -name run -exec chmod +x {} \; || true; \
            fi; \
        fi

# 5. Build React Add-on UI (if web/ exists) & Setup App
RUN --mount=type=secret,id=NODE_AUTH_TOKEN \
    if [ -d "web" ] && [ -f "web/package.json" ]; then \
        cd web && NODE_AUTH_TOKEN="$(cat /run/secrets/NODE_AUTH_TOKEN 2>/dev/null || true)" npm install --no-audit --no-fund --legacy-peer-deps && npm run build && cd ..; \
    fi && \
    if [ -d "app" ]; then \
        mv app/* ./; \
        rm -rf app; \
        # FORCE CLEAN INSTALL: Delete lockfile and node_modules to avoid version conflicts
        rm -rf package-lock.json node_modules; \
        npm install --no-audit --no-fund --legacy-peer-deps; \
        # Patch Baileys (presence bug & WhatsApp Channel @newsletter media routing) \
        if [ -f "scripts/patch-baileys.js" ]; then \
            node scripts/patch-baileys.js || true; \
        fi; \
        # Extract Baileys version for runtime banner
        BAILEYS_VERSION=$(node -p "require('./node_modules/@whiskeysockets/baileys/package.json').version" 2>/dev/null || echo "unknown"); \
        echo "BAILEYS_VERSION=${BAILEYS_VERSION}" >> /etc/environment; \
    fi

# Detect installed Express version at build time (the actual web framework used)
RUN \
    EXPRESS_VERSION=$(node -p "require('./node_modules/express/package.json').version" 2>/dev/null || echo "unknown"); \
    echo "EXPRESS_VERSION=${EXPRESS_VERSION}" >> /etc/environment

# Build arguments
ARG BUILD_ARCH
ARG BUILD_DESCRIPTION
ARG BUILD_NAME
ARG BUILD_REF
ARG BUILD_REPOSITORY
ARG BUILD_VERSION

# Labels
LABEL \
    io.hass.name="${BUILD_NAME}" \
    io.hass.description="${BUILD_DESCRIPTION}" \
    io.hass.arch="${BUILD_ARCH}" \
    io.hass.type="addon" \
    io.hass.version="${BUILD_VERSION}" \
    maintainer="FaserF"

# Labels
LABEL \
    org.opencontainers.image.title="WhatsApp" \
    org.opencontainers.image.description="Home Assistant WhatsApp Backend (Baileys/Node.js)" \
    org.opencontainers.image.vendor="FaserF's Home Assistant Apps" \
    org.opencontainers.image.authors="FaserF <https://github.com/FaserF>" \
    org.opencontainers.image.licenses="MIT" \
    org.opencontainers.image.url="https://github.com/FaserF/hassio-addons/tree/master/whatsapp" \
    org.opencontainers.image.source="https://github.com/FaserF/hassio-addons/tree/master/whatsapp" \
    org.opencontainers.image.documentation="https://github.com/FaserF/hassio-addons/blob/master/whatsapp/README.md" \
    org.opencontainers.image.created="${BUILD_DATE}"

# Healthcheck - generous start-period and retries to accommodate system boot & pre-flight checks
HEALTHCHECK --interval=15s --timeout=5s --start-period=120s --retries=5 \
    CMD ["/bin/sh", "-c", "curl --fail -s http://127.0.0.1:8066/health || exit 1"]
