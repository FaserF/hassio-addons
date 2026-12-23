ARG BUILD_FROM=ghcr.io/hassio-addons/base:22.0.0
ARG WIKIJS_VERSION=3.11.0
# hadolint ignore=DL3006
FROM ${BUILD_FROM} AS ha_base

# Use official Wiki.js v3 image (Debian glibc + Node 26 + Puppeteer + tini)
FROM ghcr.io/requarks/wiki:${WIKIJS_VERSION}
ARG BUILD_DATE="unknown"

# App metadata (injected by CI)
ENV APP_VERSION="4.0.1"
ENV APP_NAME="Wiki.JS"
ENV APP_SLUG="wiki.js"
ENV APP_UNSUPPORTED="false"

# hadolint ignore=DL3002,DL3066
USER root

ENV APP_VERSION="4.0.0"
ENV APP_NAME="Wiki.JS"
ENV APP_SLUG="wiki.js"
ENV APP_UNSUPPORTED="false"
ENV WIKIJS_VERSION="3.11.0"
ENV NODE_ENV="production"
ENV PUPPETEER_CACHE_DIR="/wiki/.cache/puppeteer"

# Copy bashio from Home Assistant base image so Supervisor helpers work cleanly
COPY --from=ha_base /usr/bin/bashio /usr/bin/bashio
COPY --from=ha_base /usr/lib/bashio /usr/lib/bashio

# Install PostgreSQL 18 (via PGDG), MariaDB client (for v2 migration/backup), jq, gosu, dos2unix, wget
# hadolint ignore=DL3008,DL4006
RUN set -eux; \
    apt-get update; \
    DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        dos2unix \
        gnupg \
        gosu \
        jq \
        lsb-release \
        mariadb-client \
        wget; \
    install -d /usr/share/postgresql-common/pgdg; \
    curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc -o /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc; \
    CODENAME="$(. /etc/os-release && echo "${VERSION_CODENAME}")"; \
    echo "deb [signed-by=/usr/share/postgresql-common/pgdg/apt.postgresql.org.asc] https://apt.postgresql.org/pub/repos/apt ${CODENAME}-pgdg main" \
        > /etc/apt/sources.list.d/pgdg.list; \
    apt-get update; \
    DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
        postgresql-18 \
        postgresql-client-18; \
    rm -rf /var/lib/apt/lists/*; \
    mkdir -p /run/postgresql /var/lib/postgresql/data /config /data; \
    chown -R postgres:postgres /run/postgresql /var/lib/postgresql; \
    chmod 2775 /run/postgresql; \
    echo "WIKIJS_VERSION=$(node -p "require('/wiki/backend/package.json').version" 2>/dev/null || echo '3.11.0')" >> /etc/environment; \
    rm -f /wiki/config.sample.yml

# Ensure PostgreSQL 18 binaries are on PATH
ENV PATH="/usr/lib/postgresql/18/bin:${PATH}"

# Copy rootfs (bashio helpers + modular startup & migration scripts)
COPY rootfs /
COPY run.sh /run.sh

RUN find /usr/local/lib/wikijs /usr/lib/bashio -type f \( -name "*.sh" -o -name "*.mjs" \) -exec dos2unix {} + \
    && find /usr/local/lib/wikijs -type f -name "*.sh" -exec chmod a+x {} + \
    && dos2unix /run.sh \
    && chmod a+x /run.sh

WORKDIR /wiki

HEALTHCHECK --interval=30s --timeout=15s --start-period=120s --retries=5 \
    CMD ["/bin/sh", "-c", "wget --spider -q http://127.0.0.1:3010/ || exit 1"]

ENTRYPOINT ["tini", "-s", "--"]
CMD ["/run.sh"]

LABEL \
    org.opencontainers.image.title="Wiki.JS" \
    org.opencontainers.image.description="The most powerful and extensible open source Wiki software (Wiki.js v3 with PostgreSQL)" \
    org.opencontainers.image.vendor="FaserF's Home Assistant Apps" \
    org.opencontainers.image.authors="FaserF <https://github.com/FaserF>" \
    org.opencontainers.image.licenses="MIT" \
    org.opencontainers.image.url="https://github.com/FaserF/hassio-addons/tree/master/wiki.js" \
    org.opencontainers.image.source="https://github.com/FaserF/hassio-addons/tree/master/wiki.js" \
    org.opencontainers.image.documentation="https://github.com/FaserF/hassio-addons/blob/master/wiki.js/README.md" \
    org.opencontainers.image.created="${BUILD_DATE}"
