ARG BUILD_FROM=ghcr.io/hassio-addons/debian-base:9.5.2
# ==============================================================================
# Stage 1: Build acul021/key-connector from source (multi-arch)
# ==============================================================================
FROM --platform=$BUILDPLATFORM rust:1-bookworm AS builder
ARG TARGETARCH

# App metadata (injected by CI)
ENV APP_VERSION="0.1.0"
ENV APP_NAME="Vaultwarden Key Connector"
ENV APP_SLUG="key-connector"
ENV APP_UNSUPPORTED="false"

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        gcc-aarch64-linux-gnu \
        libc6-dev-arm64-cross \
        pkg-config \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /src
# renovate: datasource=github-commits depName=acul021/key-connector
ARG KEY_CONNECTOR_REF="main"
RUN curl -fsSL "https://github.com/acul021/key-connector/archive/${KEY_CONNECTOR_REF}.tar.gz" -o src.tar.gz \
    && tar -xzf src.tar.gz --strip-components=1 \
    && rm src.tar.gz

RUN case "${TARGETARCH}" in \
        "amd64") \
            cargo build --release --bin key-connector \
            && cp target/release/key-connector /tmp/key-connector ;; \
        "arm64") \
            rustup target add aarch64-unknown-linux-gnu \
            && CARGO_TARGET_AARCH64_UNKNOWN_LINUX_GNU_LINKER=aarch64-linux-gnu-gcc \
               cargo build --release --target aarch64-unknown-linux-gnu --bin key-connector \
            && cp target/aarch64-unknown-linux-gnu/release/key-connector /tmp/key-connector ;; \
        *) \
            echo "Unsupported architecture: ${TARGETARCH}"; exit 1 ;; \
    esac

# ==============================================================================
# Stage 2: Home Assistant Add-on Runtime
# ==============================================================================
# hadolint ignore=DL3006
FROM ${BUILD_FROM}

SHELL ["/bin/bash", "-o", "pipefail", "-c"]

COPY --from=builder /tmp/key-connector /usr/local/bin/key-connector

# hadolint ignore=DL3008
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        dos2unix \
        nginx \
        openssl \
        sqlite3 \
    && apt-get clean \
    && cp /etc/nginx/mime.types /tmp/mime.types \
    && rm -rf /var/lib/apt/lists/* /etc/nginx \
    && mkdir -p /etc/nginx/includes /var/log/nginx /data \
    && mv /tmp/mime.types /etc/nginx/includes/mime.types \
    && touch /var/log/nginx/error.log \
    && chmod +x /usr/local/bin/key-connector

COPY rootfs /

RUN find /etc/s6-overlay/s6-rc.d -type f -exec dos2unix {} + \
    && find /etc/s6-overlay/s6-rc.d -type f \( -name "run" -o -name "up" -o -name "down" \) -exec chmod +x {} + \
    && if [ -d "/etc/cont-init.d" ]; then \
        find /etc/cont-init.d -type f -exec dos2unix {} + \
        && find /etc/cont-init.d -type f -exec chmod +x {} +; \
    fi

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD curl --fail --silent http://127.0.0.1:8082/alive || exit 1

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
    org.opencontainers.image.licenses="AGPL-3.0-or-later" \
    org.opencontainers.image.url="https://github.com/FaserF/hassio-addons" \
    org.opencontainers.image.source="https://github.com/${BUILD_REPOSITORY}" \
    org.opencontainers.image.documentation="https://github.com/${BUILD_REPOSITORY}/blob/master/key-connector/DOCS.md" \
    org.opencontainers.image.created=${BUILD_DATE} \
    org.opencontainers.image.revision=${BUILD_REF} \
    org.opencontainers.image.version=${BUILD_VERSION}
