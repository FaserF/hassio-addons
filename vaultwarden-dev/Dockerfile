ARG BUILD_FROM=ghcr.io/hassio-addons/debian-base:9.5.2
# renovate: datasource=docker
ARG VAULTWARDEN_IMAGE="ghcr.io/acul021/vaultwarden:testing"
################################################################################
# Get prebuilt Vaultwarden container (configurable via build.yaml args)
################################################################################
# hadolint ignore=DL3006
FROM ${VAULTWARDEN_IMAGE} AS vaultwarden

################################################################################
# Build the actual app.
################################################################################
# hadolint ignore=DL3006
FROM ${BUILD_FROM}

SHELL ["/bin/bash", "-o", "pipefail", "-c"]

# Addon metadata (injected by CI)
ENV APP_VERSION="0.1.0-dev"
ENV APP_NAME="Vaultwarden (Dev / Custom)"
ENV APP_SLUG="vaultwarden-dev"
ENV APP_UNSUPPORTED="false"

# Get Vaultwarden binary and web-vault from upstream/fork image
COPY --from=vaultwarden /vaultwarden /opt/vaultwarden
COPY --from=vaultwarden /web-vault /opt/web-vault

# Install runtime dependencies & Nginx
# hadolint ignore=DL3008
RUN \
    apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        dos2unix \
        libmariadb-dev-compat \
        libpq5 \
        nginx \
        openssl \
        sqlite3 \
    && apt-get clean \
    && cp /etc/nginx/mime.types /tmp/mime.types \
    && rm -rf /var/lib/apt/lists/* /etc/nginx \
    && mkdir -p /etc/nginx/includes /var/log/nginx \
    && mv /tmp/mime.types /etc/nginx/includes/mime.types \
    && touch /var/log/nginx/error.log

# Copy root filesystem
COPY rootfs /

# Set executable permissions and fix line endings for S6 structure
RUN find /etc/s6-overlay/s6-rc.d -type f -exec dos2unix {} + \
    && find /etc/s6-overlay/s6-rc.d -type f \( -name "run" -o -name "up" -o -name "down" \) -exec chmod +x {} + \
    && if [ -d "/etc/cont-init.d" ]; then \
        find /etc/cont-init.d -type f -exec dos2unix {} + \
        && find /etc/cont-init.d -type f -exec chmod +x {} +; \
    fi

HEALTHCHECK --interval=30s --timeout=30s --start-period=10s --retries=3 \
    CMD curl --fail --silent http://127.0.0.1:80/alive || exit 1

ARG BUILD_ARCH
ARG BUILD_DATE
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
    io.hass.version=${BUILD_VERSION} \
    maintainer="FaserF" \
    org.opencontainers.image.title="${BUILD_NAME}" \
    org.opencontainers.image.description="${BUILD_DESCRIPTION}" \
    org.opencontainers.image.vendor="FaserF's Home Assistant Apps" \
    org.opencontainers.image.authors="FaserF" \
    org.opencontainers.image.licenses="MIT" \
    org.opencontainers.image.url="https://github.com/FaserF/hassio-addons" \
    org.opencontainers.image.source="https://github.com/${BUILD_REPOSITORY}" \
    org.opencontainers.image.documentation="https://github.com/${BUILD_REPOSITORY}/blob/edge/vaultwarden-dev/DOCS.md" \
    org.opencontainers.image.created=${BUILD_DATE} \
    org.opencontainers.image.revision=${BUILD_REF} \
    org.opencontainers.image.version=${BUILD_VERSION}
