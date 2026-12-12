ARG BUILD_FROM=debian:testing
# hadolint ignore=DL3006
FROM ${BUILD_FROM}

SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ENV DEBIAN_FRONTEND=noninteractive \
    LANG=C.UTF-8 \
    LC_ALL=C.UTF-8 \
    TERM=xterm-256color \
    IN_DOCKER=1 \
    AGY_RUNTIME=antigravity-headless \
    AGY_NODE=ha \
    APP_VERSION="0.1.0" \
    APP_NAME="Antigravity Headless" \
    APP_SLUG="antigravity-headless" \
    APP_UNSUPPORTED="false"

# Base tools, cron, tmux, ttyd (for HA Ingress), ssh client, python3-minimal, docker CLI
# hadolint ignore=DL3008

# App metadata (injected by CI)
ENV APP_VERSION="0.1.0"
ENV APP_NAME="Antigravity Headless"
ENV APP_SLUG="antigravity-headless"
ENV APP_UNSUPPORTED="false"

RUN apt-get update && apt-get install -y --no-install-recommends \
    apt-utils \
    ca-certificates \
    curl \
    wget \
    gnupg \
    cron \
    sudo \
    procps \
    git \
    jq \
    tar \
    gzip \
    locales \
    tmux \
    ttyd \
    openssh-client \
    python3-minimal \
    docker.io \
    && rm -rf /var/lib/apt/lists/*

# Non-interactive APT defaults
RUN echo 'Dpkg::Options { "--force-confdef"; "--force-confold"; };' > /etc/apt/apt.conf.d/99noninteractive

# Install Google Antigravity CLI (agy)
RUN curl -fsSL https://antigravity.google/cli/install.sh | bash -s -- --dir /usr/local/bin \
    && chmod +x /usr/local/bin/agy

# Container guardrail marker
RUN cat <<'EOF' > /etc/container-guardrails
RUNTIME=antigravity-headless
IN_DOCKER=1
AGY_NODE=ha
POLICY=ALL_INSTALLS_AND_SYSTEM_CRITICAL_CHANGES_MUST_STAY_INSIDE_DOCKER
EOF

COPY rootfs /
RUN chmod a+x /usr/local/bin/* || true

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
    io.hass.version="${BUILD_VERSION}" \
    maintainer="FaserF <https://github.com/FaserF>" \
    org.opencontainers.image.title="${BUILD_NAME}" \
    org.opencontainers.image.source="${BUILD_REPOSITORY}" \
    org.opencontainers.image.version="${BUILD_VERSION}"

HEALTHCHECK --interval=30s --timeout=10s --start-period=45s --retries=3 \
    CMD ["sh", "-c", "tmux has-session -t agy && curl -fsS http://127.0.0.1:7681/ >/dev/null || exit 1"]

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]

# Labels
LABEL org.opencontainers.image.description="Headless Google Antigravity CLI (agy) with Remote Control, persistent tmux, apt persistence, and ttyd Web Terminal Ingress."
LABEL org.opencontainers.image.vendor="FaserF's Home Assistant Apps"
LABEL org.opencontainers.image.authors="FaserF <https://github.com/FaserF>"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.url="https://github.com/FaserF/hassio-addons/tree/master/antigravity-headless"
LABEL org.opencontainers.image.documentation="https://github.com/FaserF/hassio-addons/tree/master/antigravity-headless/blob/master/antigravity-headless/README.md"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
