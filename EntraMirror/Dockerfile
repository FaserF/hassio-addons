ARG BUILD_FROM=ghcr.io/home-assistant/base-python:3.15-alpine3.23

# --- STAGE 1: FETCH & BUILD PRODUCT (NATIVE BUILDPLATFORM) ---
FROM --platform=$BUILDPLATFORM node:26-alpine AS product-builder
SHELL ["/bin/ash", "-o", "pipefail", "-c"]

# App metadata (injected by CI)
ENV APP_VERSION="0.2.0"
ENV APP_NAME="EntraMirror"
ENV APP_SLUG="entramirror"
ENV APP_UNSUPPORTED="false"

RUN apk add --no-cache curl tar jq bash
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ARG ENTRAMIRROR_VERSION="latest"
ARG REQUIRE_PREBUILT="false"

WORKDIR /tmp/build
RUN --mount=type=secret,id=github_token,required=false \
    mkdir -p /out/backend /out/frontend /out/docs-src /out/meta && \
    TOKEN="" && \
    if [ -f /run/secrets/github_token ]; then \
        TOKEN="$(tr -d '\r\n' < /run/secrets/github_token)"; \
    fi && \
    AUTH_ARGS=() && \
    if [ -n "$TOKEN" ]; then \
        AUTH_ARGS=("-H" "Authorization: Bearer ${TOKEN}"); \
    fi && \
    REF="" && \
    if [ -z "${ENTRAMIRROR_VERSION}" ] || [ "${ENTRAMIRROR_VERSION}" = "latest" ] || [ "${ENTRAMIRROR_VERSION}" = "MATCH" ]; then \
        TAG_NAME=$(curl -s -H "Accept: application/vnd.github.v3+json" "${AUTH_ARGS[@]}" https://api.github.com/repos/FaserF/EntraMirror/releases/latest | jq -r '.tag_name // empty' 2>/dev/null || true); \
        if [ -n "$TAG_NAME" ]; then \
            echo "Resolved latest EntraMirror release to: ${TAG_NAME}"; \
            REF="${TAG_NAME}"; \
        else \
            echo "No published release found for FaserF/EntraMirror, trying main branch fallback..."; \
            REF="main"; \
        fi; \
    else \
        REF="${ENTRAMIRROR_VERSION}"; \
    fi && \
    DOWNLOAD_URL="https://api.github.com/repos/FaserF/EntraMirror/tarball/${REF}" && \
    echo "Attempting download from: ${DOWNLOAD_URL}" && \
    if curl -fsSL -H "Accept: application/vnd.github.v3+json" "${AUTH_ARGS[@]}" "$DOWNLOAD_URL" -o source.tar.gz && [ -s source.tar.gz ]; then \
        ARCHIVE_ROOT=$(tar -tzf source.tar.gz | head -1 | cut -d'/' -f1 2>/dev/null || echo "") && \
        DETECTED_SHA=$(echo "$ARCHIVE_ROOT" | awk -F'-' '{print $NF}' | cut -c1-7) && \
        tar -xzf source.tar.gz --strip-components=1 && \
        BASE_VER="0.1.0" && \
        if [ -f VERSION ]; then BASE_VER=$(tr -d '\r\n' < VERSION); fi && \
        case "${REF}" in \
            v*) APP_VER="${REF#v}" ;; \
            *) if [ -n "${DETECTED_SHA}" ]; then APP_VER="${BASE_VER}-dev0+${DETECTED_SHA}"; else APP_VER="${BASE_VER}"; fi ;; \
        esac && \
        printf '%s\n' "${APP_VER}" > /out/meta/VERSION && \
        if [ -n "${DETECTED_SHA}" ]; then printf '%s\n' "${DETECTED_SHA}" > /out/meta/.git_commit; fi && \
        cp -r backend/* /out/backend/ && \
        if [ -f mkdocs.yml ]; then \
            cp mkdocs.yml /out/docs-src/mkdocs.yml && \
            if [ -d docs ]; then cp -r docs /out/docs-src/docs; fi; \
        fi && \
        cd frontend && \
        npm install --no-audit --no-fund --legacy-peer-deps && \
        VITE_APP_VERSION="${APP_VER}" VITE_GIT_COMMIT="${DETECTED_SHA}" npm run build && \
        cp -r dist/* /out/frontend/ && \
        cd / && rm -rf /tmp/build && \
        echo "Build complete. Image is self-contained (${APP_VER})."; \
    else \
        echo "Download skipped or failed (likely private repository without BuildKit secret or invalid ref)."; \
        rm -rf /out/backend/* /out/frontend/* /out/docs-src/* /out/meta/* /tmp/build/source.tar.gz 2>/dev/null || true; \
    fi && \
    if [ "${REQUIRE_PREBUILT}" = "true" ]; then \
        test -f /out/backend/app/main.py || { echo "ERROR: Prebuilt backend missing (/out/backend/app/main.py)"; exit 1; }; \
        test -f /out/frontend/index.html || { echo "ERROR: Prebuilt frontend missing (/out/frontend/index.html)"; exit 1; }; \
    fi

# --- STAGE 2: HOME ASSISTANT RUNTIME ---
# hadolint ignore=DL3006
FROM ${BUILD_FROM}
ARG BUILD_DATE="1970-01-01T00:00:00Z"
ARG REQUIRE_PREBUILT="false"

# Set shell
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

# Setup Environment
ENV LANG=C.UTF-8
ENV PIP_ROOT_USER_ACTION=ignore
ENV PIP_BREAK_SYSTEM_PACKAGES=1
ENV PYTHONUNBUFFERED=1
ENV PATH="/usr/local/bin:/root/.local/bin:${PATH}"
# hadolint ignore=DL3018
RUN \
    apk add --no-cache \
    libssl3 \
    libcrypto3 \
    musl \
    nginx \
    gcc \
    g++ \
    make \
    cmake \
    musl-dev \
    libffi-dev \
    openssl-dev \
    python3-dev \
    curl \
    xz \
    nodejs \
    npm \
    unzip \
    linux-headers \
    pkgconf \
    jq && \
    node --version && \
    npm --version

# Copy and pre-install core Python dependencies into system Python
COPY requirements.txt /tmp/requirements.txt
RUN pip3 install --no-cache-dir -r /tmp/requirements.txt

# Copy pre-built product from Stage 1 (empty when built locally without secret)
WORKDIR /app
RUN mkdir -p /app/backend /app/frontend /app/docs
COPY --from=product-builder /out/backend/ /app/backend/
COPY --from=product-builder /out/frontend/ /app/frontend/
COPY --from=product-builder /out/docs-src/ /tmp/docs-src/
COPY --from=product-builder /out/meta/ /app/

RUN \
    if [ -f "/app/backend/requirements.txt" ]; then \
        pip3 install --no-cache-dir -r /app/backend/requirements.txt; \
    fi && \
    if [ -f "/tmp/docs-src/mkdocs.yml" ]; then \
        mkdocs build -f /tmp/docs-src/mkdocs.yml -d /app/docs; \
    fi && \
    rm -rf /tmp/docs-src && \
    if [ "${REQUIRE_PREBUILT}" = "true" ]; then \
        test -f /app/backend/app/main.py || { echo "ERROR: /app/backend/app/main.py missing in runtime image"; exit 1; }; \
        test -f /app/frontend/index.html || { echo "ERROR: /app/frontend/index.html missing in runtime image"; exit 1; }; \
    fi

# Setup Nginx
COPY nginx.conf /etc/nginx/http.d/default.conf

# Copy Run Script
COPY rootfs /
COPY run.sh /run.sh
RUN chmod a+x /run.sh

# Health check - faster detection with startup grace period
HEALTHCHECK --interval=30s --timeout=10s --start-period=120s --retries=5 \
    CMD ["/bin/sh", "-c", "curl -fsS http://127.0.0.1:8094/health || exit 1"]

CMD [ "/run.sh" ]

# Labels
LABEL org.opencontainers.image.title="EntraMirror"
LABEL org.opencontainers.image.description="Microsoft Entra ID Tenant Backup, Restore, Synchronization & Cloning for Home Assistant."
LABEL org.opencontainers.image.vendor="FaserF's Home Assistant Apps"
LABEL org.opencontainers.image.authors="FaserF <https://github.com/FaserF>"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.url="https://github.com/FaserF/EntraMirror"
LABEL org.opencontainers.image.source="https://github.com/FaserF/EntraMirror"
LABEL org.opencontainers.image.documentation="https://github.com/FaserF/EntraMirror#readme"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
