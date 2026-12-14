ARG BUILD_FROM=ghcr.io/hassio-addons/base-python:20.0.1
ARG BUILD_DATE
FROM ${BUILD_FROM}

# Install requirements for Python script

# App metadata (injected by CI)
ENV APP_VERSION="0.2.0"
ENV APP_NAME="Epic Games Freebies Claimer"
ENV APP_SLUG="epicgamesfree"
ENV S6_BEHAVIOUR_IF_STAGE2_FAILS=2
ENV APP_UNSUPPORTED="true"

# App metadata (injected by CI)
ENV APP_VERSION="0.2.0"
ENV APP_NAME="Epic Games Freebies Claimer (Deprecated)"
ENV APP_SLUG="epicgamesfree"
ENV APP_UNSUPPORTED="false"

RUN \
  apk upgrade --no-cache --available \
  && apk add --no-cache \
    "nginx>=1.30.7-r0" \
  && pip install --no-cache-dir \
    aiohttp \
    croniter \
    epicstore-api \
    requests

# Copy root filesystem
COPY rootfs /

# Make scripts executable
RUN chmod a+x /run.sh /usr/bin/epic_server.py

HEALTHCHECK CMD curl --fail http://127.0.0.1:3000/ || exit 1

CMD [ "/run.sh" ]

# Labels
LABEL org.opencontainers.image.title="Epic Games Freebies Claimer"
LABEL org.opencontainers.image.description="Automatically login, persist session in /data, and claim promotional free games from Epic Games Store"
LABEL org.opencontainers.image.vendor="FaserF's Home Assistant Apps"
LABEL org.opencontainers.image.authors="FaserF <https://github.com/FaserF>"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.url="https://github.com/FaserF/hassio-addons"
LABEL org.opencontainers.image.source="https://github.com/FaserF/hassio-addons"
LABEL org.opencontainers.image.documentation="https://github.com/FaserF/hassio-addons/blob/master/epicgamesfree/README.md"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
