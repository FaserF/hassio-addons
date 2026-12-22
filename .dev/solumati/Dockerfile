ARG BUILD_FROM=ghcr.io/home-assistant/base-python:3.15-alpine3.23

# --- STAGE 1: FETCH & BUILD PRODUCT (NATIVE BUILDPLATFORM) ---
FROM --platform=$BUILDPLATFORM node:26-alpine AS product-builder
SHELL ["/bin/ash", "-o", "pipefail", "-c"]
RUN apk add --no-cache curl tar bash patch
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

# Download the specific release tarball
ARG SOLUMATI_VERSION="v2026.6.0a2"
ARG REQUIRE_PREBUILT="false"

COPY patches/auth_bypass.patch /tmp/auth_bypass.patch

WORKDIR /tmp
RUN --mount=type=secret,id=github_token,required=false \
    mkdir -p /tmp/src /out/backend /out/frontend /out/meta && \
    TOKEN="" && \
    if [ -f /run/secrets/github_token ]; then \
        TOKEN="$(tr -d '\r\n' < /run/secrets/github_token)"; \
    fi && \
    DOWNLOAD_URL="https://github.com/FaserF/Solumati/archive/refs/tags/${SOLUMATI_VERSION}.tar.gz" && \
    SUCCESS=0 && \
    if curl -fsSL "$DOWNLOAD_URL" -o solumati.tar.gz && [ -s solumati.tar.gz ]; then \
        SUCCESS=1; \
    elif [ -n "$TOKEN" ]; then \
        echo "Public download failed, attempting authenticated download with BuildKit secret..." && \
        if curl -fsSL -H "Authorization: Bearer $TOKEN" "$DOWNLOAD_URL" -o solumati.tar.gz && [ -s solumati.tar.gz ]; then \
            SUCCESS=1; \
        fi; \
    fi && \
    if [ "$SUCCESS" -eq 1 ]; then \
        tar xzf solumati.tar.gz -C /tmp/src --strip-components=1 && \
        rm -f solumati.tar.gz && \
        cd /tmp/src && \
        patch -p0 < /tmp/auth_bypass.patch && \
        mkdir -p /tmp/frontend_build && \
        cd /tmp/frontend_build && \
        cp /tmp/src/frontend/package.json . && \
        (cp /tmp/src/frontend/package-lock.json* . || true) && \
        if [ -f package-lock.json ]; then npm ci --legacy-peer-deps || npm install --legacy-peer-deps; else npm install --legacy-peer-deps; fi && \
        cp -r /tmp/src/frontend/. . && \
        if [ -f "vite.config.ts" ]; then \
            sed -i "s|defineConfig({|defineConfig({ base: './',|g" vite.config.ts; \
        else \
            sed -i "s|defineConfig({|defineConfig({ base: './',|g" vite.config.js; \
        fi && \
        sed -i "s|export const API_URL = .*|export const API_URL = './api';|g" src/config.js && \
        sed -i "s|const API_URL = .*|const API_URL = './api';|g" src/config.js && \
        npm run build && \
        cp -r /tmp/src/backend/. /out/backend/ && \
        cp -r /tmp/frontend_build/dist/* /out/frontend/ && \
        rm -rf /tmp/src /tmp/frontend_build; \
    elif [ "${REQUIRE_PREBUILT}" = "true" ]; then \
        echo "ERROR: Solumati download failed with REQUIRE_PREBUILT=true"; \
        exit 1; \
    else \
        echo "Repository is private and no valid token secret was provided. Skipping build." && \
        touch /out/meta/solumati_skipped && \
        echo "Repository is private. Solumati skipped." > /out/frontend/index.html; \
    fi

# --- STAGE 2: HOME ASSISTANT RUNTIME ---
# hadolint ignore=DL3006
FROM ${BUILD_FROM}

# CR-Skip-PythonBaseCheck: Base image is declared in ARG
ARG BUILD_DATE="1970-01-01T00:00:00Z"
ARG REQUIRE_PREBUILT="false"

# Setup Environment
ENV LANG=C.UTF-8
ENV PIP_ROOT_USER_ACTION=ignore
ENV PIP_BREAK_SYSTEM_PACKAGES=1

# App metadata (injected by CI)
ENV APP_VERSION="2.4.0"
ENV APP_NAME="Solumati"
ENV APP_SLUG="solumati"
ENV APP_UNSUPPORTED="false"

# Install System Requirements
# hadolint ignore=DL3018
RUN \
    echo "http://dl-cdn.alpinelinux.org/alpine/v3.23/main" > /etc/apk/repositories \
    && echo "http://dl-cdn.alpinelinux.org/alpine/v3.23/community" >> /etc/apk/repositories \
    && apk add --no-cache musl musl-dev \
    && apk upgrade --no-cache --available \
    && apk add --no-cache libssl3 libcrypto3 \
    nodejs \
    npm \
    postgresql \
    postgresql-dev \
    nginx \
    gcc \
    musl-dev \
    libffi-dev \
    curl \
    patch

# Set shell for pipefail support
SHELL ["/bin/ash", "-o", "pipefail", "-c"]

ARG SOLUMATI_VERSION="v2026.3.0a3"
ENV SOLUMATI_VERSION=${SOLUMATI_VERSION}
# renovate: datasource=github-releases depName=FaserF/Solumati
ARG SOLUMATI_SHA256="1B9DE6C05599863A29B0D18F802CDDEC37E217AD1805D577C1FEE27299FC44C3"

WORKDIR /app/backend
RUN mkdir -p /app/backend /app/frontend
COPY --from=product-builder /out/backend/ /app/backend/
COPY --from=product-builder /out/frontend/ /app/frontend/
COPY --from=product-builder /out/meta/ /tmp/solumati-meta/

RUN \
    if [ -f /tmp/solumati-meta/solumati_skipped ]; then \
        touch /solumati_skipped; \
    fi && \
    rm -rf /tmp/solumati-meta && \
    if [ -f /app/backend/requirements.txt ]; then \
        pip install --no-cache-dir -r /app/backend/requirements.txt; \
    else \
        touch /app/backend/requirements.txt; \
    fi && \
    if [ "${REQUIRE_PREBUILT}" = "true" ]; then \
        test ! -f /solumati_skipped || { echo "ERROR: Solumati build was skipped"; exit 1; }; \
        test -f /app/backend/app/main.py || { echo "ERROR: /app/backend/app/main.py missing"; exit 1; }; \
        test -f /app/frontend/index.html || { echo "ERROR: /app/frontend/index.html missing"; exit 1; }; \
    fi

# Setup Nginx
COPY nginx.conf /etc/nginx/http.d/default.conf

# Copy Run Script and Rootfs Helper Libraries
COPY rootfs /
COPY run.sh /run.sh
RUN chmod a+x /run.sh

# Healthcheck
HEALTHCHECK --interval=5m --timeout=3s --start-period=60s --retries=3 \
    CMD ["/bin/sh", "-c", "curl --fail http://127.0.0.1:80/ || exit 1"]

# Labels
LABEL org.opencontainers.image.title="Solumati"
LABEL org.opencontainers.image.description="The Anti-Swipe Revolution - Self-hosted dating platform focused on meaningful matches."
LABEL org.opencontainers.image.vendor="FaserF's Home Assistant Apps"
LABEL org.opencontainers.image.authors="FaserF <https://github.com/FaserF>"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.url="https://github.com/FaserF/Solumati"
LABEL org.opencontainers.image.source="https://github.com/FaserF/Solumati"
LABEL org.opencontainers.image.documentation="https://github.com/FaserF/hassio-addons/blob/master/solumati/README.md"
LABEL org.opencontainers.image.created="${BUILD_DATE}"

CMD [ "/run.sh" ]
