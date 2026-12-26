ARG BUILD_FROM=ghcr.io/hassio-addons/base:22.0.0
ARG TARGETARCH
# hadolint ignore=DL3006

# --- STAGE 1: CORE DNS BINARY ---
FROM --platform=$BUILDPLATFORM alpine:3.25 AS binary
ARG TARGETARCH
# renovate: datasource=github-releases depName=coredns/coredns
ARG COREDNS_VERSION="1.15.0"

# App metadata (injected by CI)
ENV APP_VERSION="2.6.2"
ENV APP_NAME="ShieldDNS"
ENV APP_SLUG="shielddns"
ENV APP_UNSUPPORTED="false"

RUN apk add --no-cache curl \
    && case "${TARGETARCH}" in \
        "amd64") \
            ARCH="amd64" ;; \
        "arm64") \
            ARCH="arm64" ;; \
        *) \
            echo "Unsupported architecture: ${TARGETARCH}"; exit 1 ;; \
    esac \
    && curl -L "https://github.com/coredns/coredns/releases/download/v${COREDNS_VERSION}/coredns_${COREDNS_VERSION}_linux_${ARCH}.tgz" -o coredns.tgz \
    && tar -xzf coredns.tgz \
    && rm coredns.tgz

# --- STAGE 2: BUILD SHIELDDNS ADMIN ---
FROM --platform=$BUILDPLATFORM golang:1.27-alpine AS admin-build
ARG TARGETARCH
# renovate: datasource=github-releases depName=FaserF/ShieldDNS
ARG SHIELDDNS_VERSION="1.13.20"
WORKDIR /app
RUN apk add --no-cache curl \
    && curl -L "https://github.com/FaserF/ShieldDNS/archive/refs/tags/v${SHIELDDNS_VERSION}.tar.gz" -o source.tar.gz \
    && tar -xzf source.tar.gz --strip-components=1

WORKDIR /app/admin
RUN go mod download \
    && GOOS=linux GOARCH=$TARGETARCH go build \
         -ldflags "-s -w -X main.Version=v${SHIELDDNS_VERSION}" \
         -o shielddns-admin .

# --- STAGE 3: RUNTIME IMAGE ---
# hadolint ignore=DL3006
FROM ${BUILD_FROM}
ARG BUILD_DATE="1970-01-01T00:00:00Z"

# App metadata (injected by CI)
ENV S6_BEHAVIOUR_IF_STAGE2_FAILS=2
ENV APP_VERSION="2.6.1"
ENV APP_NAME="ShieldDNS"
ENV APP_SLUG="shielddns"
ENV APP_UNSUPPORTED="false"

# Setup directories
RUN mkdir -p /etc/s6-overlay/s6-rc.d/shielddns /data

# Copy pre-compiled binaries from build stages
COPY --from=binary /coredns /usr/bin/coredns
COPY --from=admin-build /app/admin/shielddns-admin /usr/bin/shielddns-admin

# Install dependencies
# hadolint ignore=DL3018
RUN \
    echo "http://dl-cdn.alpinelinux.org/alpine/v3.25/main" > /etc/apk/repositories \
    && echo "http://dl-cdn.alpinelinux.org/alpine/v3.25/community" >> /etc/apk/repositories \
    && apk add --no-cache musl musl-dev \
    && apk upgrade --no-cache --available \
    && apk add --no-cache \
    libssl3 \
    libcrypto3 \
    bind-tools \
    openssl \
    netcat-openbsd \
    net-tools \
    dos2unix \
    curl \
    unzip \
    jq \
    mariadb-client \
    ca-certificates \
    go

# Copy rootfs
COPY rootfs /
RUN chmod a+x /usr/bin/shielddns_integration.sh

# Copy Addon run script to S6-rc service directory
COPY run.sh /etc/s6-overlay/s6-rc.d/shielddns/run
RUN find /etc/s6-overlay -type f -exec dos2unix {} + \
    && chmod +x /etc/s6-overlay/s6-rc.d/shielddns/run

# Healthcheck
HEALTHCHECK --interval=15s --timeout=5s --retries=5 --start-period=300s \
    CMD ["/bin/sh", "-c", "curl -fS http://localhost:8099/api/health/live || exit 1"]

# Labels
LABEL org.opencontainers.image.title="ShieldDNS"
LABEL org.opencontainers.image.description="DNS-over-TLS/HTTPS proxy with ad blocking, filtering and admin UI"
LABEL org.opencontainers.image.vendor="FaserF's Home Assistant Apps"
LABEL org.opencontainers.image.authors="FaserF <https://github.com/FaserF>"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.url="https://github.com/FaserF/hassio-addons/tree/master/ShieldDNS"
LABEL org.opencontainers.image.source="https://github.com/FaserF/hassio-addons/tree/master/ShieldDNS"
LABEL org.opencontainers.image.documentation="https://github.com/FaserF/hassio-addons/blob/master/ShieldDNS/README.md"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
