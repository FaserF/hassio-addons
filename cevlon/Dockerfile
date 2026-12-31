ARG BUILD_FROM=ghcr.io/faserf/cevlon-hub:0.12.0
FROM ${BUILD_FROM}

# App metadata (injected by CI)
ENV APP_VERSION="0.1.6"
ENV APP_NAME="Cevlon"
ENV APP_SLUG="cevlon"
ENV APP_UNSUPPORTED="false"

# hadolint ignore=DL3002
USER 0

ARG BUILD_DATE=""
ARG CEVLON_VERSION="0.12.0"
ARG LOCAL_DEB=""
ARG CEVLON_REPO="FaserF/Cevlon"

ENV DEBIAN_FRONTEND=noninteractive \
    LANG=C.UTF-8 \
    LC_ALL=C.UTF-8 \
    TERM=xterm-256color \
    SKIKO_RENDER_API=OPENGL \
    LIBVA_DRIVER_NAME=iHD \
    HUB_HOST=0.0.0.0 \
    HUB_PORT=8198 \
    HUB_STATIC_DIR=/srv/web/dist \
    DATA_DIR=/data

RUN apt-get update && \
    ARCH="$(dpkg --print-architecture)" && \
    set -- \
      cage \
      wlr-randr \
      libmpv2 \
      mesa-vulkan-drivers \
      libgl1-mesa-dri \
      cec-utils \
      v4l-utils \
      ffmpeg \
      alsa-utils \
      pipewire \
      wireplumber \
      bluez \
      avahi-daemon \
      jq \
      curl \
      ca-certificates \
      fonts-dejavu-core && \
    if [ "$ARCH" = "amd64" ]; then set -- "$@" intel-media-va-driver; fi && \
    apt-get install -y --no-install-recommends "$@" && \
    rm -rf /var/lib/apt/lists/*

# Install canonical cevlon-launcher.deb (from local_debs/ override during dev/test or GitHub Releases in prod)
ARG TARGETARCH
COPY local_debs* /tmp/local_debs/
RUN set -eu; \
    ARCH="${TARGETARCH:-$(dpkg --print-architecture)}"; \
    if [ -n "${LOCAL_DEB}" ] && [ -f "/tmp/local_debs/${LOCAL_DEB}" ]; then \
      apt-get update; \
      apt-get install -y --no-install-recommends "/tmp/local_debs/${LOCAL_DEB}"; \
    elif ls /tmp/local_debs/cevlon-launcher_*.deb >/dev/null 2>&1; then \
      apt-get update; \
      apt-get install -y --no-install-recommends /tmp/local_debs/cevlon-launcher_*.deb; \
    elif [ "${CEVLON_VERSION}" != "skip" ] && [ "$ARCH" = "amd64" ]; then \
      curl -fsSL -o /tmp/cevlon-launcher.deb \
        "https://github.com/${CEVLON_REPO}/releases/download/v${CEVLON_VERSION}/cevlon-launcher_${CEVLON_VERSION}_amd64.deb"; \
      apt-get update; \
      apt-get install -y --no-install-recommends /tmp/cevlon-launcher.deb; \
    else \
      echo "Skipping cevlon-launcher .deb install on arch=${ARCH} (CEVLON_VERSION=${CEVLON_VERSION})"; \
    fi; \
    if [ "${CEVLON_VERSION}" != "skip" ] && [ "$ARCH" = "amd64" ]; then \
      if [ ! -x /usr/bin/cevlon-launcher ] && [ -x /opt/cevlon-launcher/bin/Cevlon ]; then \
        ln -sf /opt/cevlon-launcher/bin/Cevlon /usr/bin/cevlon-launcher; \
      fi; \
      test -x /usr/bin/cevlon-launcher; \
    fi; \
    rm -rf /tmp/local_debs /tmp/cevlon-launcher.deb /var/lib/apt/lists/*

COPY rootfs/usr/local/lib/faserf/cevlon-hdmi.sh /usr/local/lib/faserf/cevlon-hdmi.sh
COPY rootfs/run.sh /run.sh
RUN chmod +x /run.sh /usr/local/lib/faserf/cevlon-hdmi.sh && mkdir -p /etc/cevlon /data/cevlon /data/cevlon/logs /usr/local/lib/faserf
COPY logo.png /usr/share/cevlon/logo.png
COPY icon.png /usr/share/cevlon/icon.png

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD ["/bin/sh", "-c", "curl -fsS \"http://127.0.0.1:${HUB_PORT:-8198}/api/health\" >/dev/null 2>&1 || curl -fsS \"http://127.0.0.1:8765/health\" >/dev/null 2>&1 || exit 1"]

ENTRYPOINT ["/run.sh"]

# Labels
LABEL org.opencontainers.image.title="Cevlon"
LABEL org.opencontainers.image.description="Unified Cevlon Hub (Web PWA, Telegram Mini App, Media Hub, Ingress :8198) and optional Wayland HDMI TV OS launcher (Companion :8765)."
LABEL org.opencontainers.image.vendor="FaserF's Home Assistant Apps"
LABEL org.opencontainers.image.authors="FaserF <https://github.com/FaserF>"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.url="https://github.com/FaserF/hassio-addons/tree/master/cevlon"
LABEL org.opencontainers.image.source="https://github.com/FaserF/hassio-addons/tree/master/cevlon"
LABEL org.opencontainers.image.documentation="https://github.com/FaserF/hassio-addons/blob/master/cevlon/README.md"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
