# Thin Home Assistant Add-on wrapper for Smart Home Launcher Super-App Hub.
# Source of truth lives in FaserF/smarthome-launcher (server/ + web/).
ARG BUILD_FROM=ghcr.io/faserf/smarthome-launcher-hub:latest
FROM ${BUILD_FROM}
# hadolint ignore=DL3002,DL3066

# App metadata (injected by CI)
ENV APP_VERSION="2.0.6"
ENV APP_NAME="Smart Home Launcher Hub"
ENV APP_SLUG="media-hub"
ENV APP_UNSUPPORTED="false"

USER root

ENV APP_NAME="Smart Home Launcher Hub" \
    APP_SLUG="media-hub" \
    APP_VERSION="2.0.0" \
    HUB_HOST="0.0.0.0" \
    HUB_PORT="8198" \
    DATA_DIR="/data"

COPY run.sh /usr/local/bin/run-smarthome-hub.sh
RUN chmod +x /usr/local/bin/run-smarthome-hub.sh

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD curl -fsS http://127.0.0.1:8198/api/health || exit 1

CMD ["/usr/local/bin/run-smarthome-hub.sh"]

# Labels
LABEL org.opencontainers.image.title="Smart Home Launcher Hub"
LABEL org.opencontainers.image.description="Unified Smart Home Launcher Super-App Hub (Web PWA, Telegram Mini App, Media Hub, Cinema, Smart Home, TV Remote, Hermes AI & Webhooks)."
LABEL org.opencontainers.image.vendor="FaserF's Home Assistant Apps"
LABEL org.opencontainers.image.authors="FaserF <https://github.com/FaserF>"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.url="https://github.com/FaserF/smarthome-launcher"
LABEL org.opencontainers.image.source="https://github.com/FaserF/smarthome-launcher"
LABEL org.opencontainers.image.documentation="https://github.com/FaserF/smarthome-launcher/blob/master/media-hub/README.md"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
