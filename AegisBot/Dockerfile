ARG BUILD_FROM=ghcr.io/home-assistant/base-python:3.15-alpine3.23

# --- STAGE 1: FETCH & BUILD PRODUCT (NATIVE BUILDPLATFORM) ---
FROM --platform=$BUILDPLATFORM node:26-alpine AS product-builder
SHELL ["/bin/ash", "-o", "pipefail", "-c"]

# App metadata (injected by CI)
ENV APP_VERSION="0.8.4"
ENV APP_NAME="AegisBot"
ENV APP_SLUG="aegisbot"
ENV APP_UNSUPPORTED="false"

RUN apk add --no-cache curl tar jq bash
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ARG AEGISBOT_VERSION="v0.2.1"
ARG REQUIRE_PREBUILT="false"

COPY rootfs/usr/local/lib/aegisbot/install_frontend.sh /tmp/install_frontend.sh
RUN chmod a+x /tmp/install_frontend.sh

WORKDIR /tmp/build
RUN --mount=type=secret,id=github_token,required=false \
    mkdir -p /out/backend /out/frontend /out/meta /out/filters /out/hermes_plugin && \
    TOKEN="" && \
    set -- && \
    if [ -f /run/secrets/github_token ]; then \
        TOKEN="$(tr -d '\r\n' < /run/secrets/github_token)"; \
    fi && \
    if [ -n "$TOKEN" ]; then \
        set -- -H "Authorization: Bearer ${TOKEN}"; \
    fi && \
    REF="" && \
    if [ -z "${AEGISBOT_VERSION}" ] || [ "${AEGISBOT_VERSION}" = "latest" ] || [ "${AEGISBOT_VERSION}" = "MATCH" ]; then \
        TAG_NAME=$(curl -s -H "Accept: application/vnd.github.v3+json" "$@" https://api.github.com/repos/FaserF/AegisBot/releases/latest | jq -r '.tag_name // empty' 2>/dev/null || true); \
        if [ -n "$TAG_NAME" ]; then \
            echo "Resolved latest AegisBot release to: ${TAG_NAME}"; \
            REF="${TAG_NAME}"; \
        else \
            echo "No published release found for FaserF/AegisBot, trying main branch fallback..."; \
            REF="main"; \
        fi; \
    else \
        REF="${AEGISBOT_VERSION}"; \
    fi && \
    DOWNLOAD_URL="https://api.github.com/repos/FaserF/AegisBot/tarball/${REF}" && \
    echo "Attempting download from: ${DOWNLOAD_URL}" && \
    if curl -fsSL -H "Accept: application/vnd.github.v3+json" "$@" "$DOWNLOAD_URL" -o source.tar.gz && [ -s source.tar.gz ]; then \
        ARCHIVE_ROOT=$(tar -tzf source.tar.gz | head -1 | cut -d'/' -f1 2>/dev/null || echo "") && \
        DETECTED_SHA=$(echo "$ARCHIVE_ROOT" | awk -F'-' '{print $NF}' | cut -c1-7) && \
        tar -xzf source.tar.gz --strip-components=1 && \
        BASE_VER="0.2.1" && \
        if [ -f VERSION ]; then BASE_VER=$(tr -d '\r\n' < VERSION); fi && \
        case "${REF}" in \
            v*) APP_VER="${REF#v}" ;; \
            *) if [ -n "${DETECTED_SHA}" ]; then APP_VER="${BASE_VER}-dev0+${DETECTED_SHA}"; else APP_VER="${BASE_VER}"; fi ;; \
        esac && \
        printf '%s\n' "${APP_VER}" > /out/meta/VERSION && \
        if [ -n "${DETECTED_SHA}" ]; then printf '%s\n' "${DETECTED_SHA}" > /out/meta/.git_commit; fi && \
        cp -R /tmp/build/backend/. /out/backend/ && \
        if [ -d /tmp/build/filters ]; then cp -R /tmp/build/filters/. /out/filters/; fi && \
        if [ -d /tmp/build/hermes_plugin ]; then cp -R /tmp/build/hermes_plugin/. /out/hermes_plugin/; fi && \
        cp /out/meta/VERSION /out/backend/VERSION && \
        if [ -f /out/meta/.git_commit ]; then cp /out/meta/.git_commit /out/backend/.git_commit; fi && \
        bash /tmp/install_frontend.sh /tmp/build/frontend "${TOKEN}" && \
        VITE_BASE_PATH="./" VITE_APP_VERSION="${APP_VER}" VITE_GIT_COMMIT="${DETECTED_SHA}" npm --prefix /tmp/build/frontend run build && \
        cp -R /tmp/build/frontend/dist/. /out/frontend/ && \
        rm -rf /tmp/build && \
        echo "Build complete. Image is self-contained (${APP_VER})."; \
    else \
        echo "Download skipped or failed (likely private repository without BuildKit secret or invalid ref)."; \
        rm -rf /out/backend/* /out/frontend/* /out/meta/* /tmp/build/source.tar.gz 2>/dev/null || true; \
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
    postgresql-client \
    xz \
    nodejs \
    npm \
    unzip \
    flac \
    sox \
    ffmpeg \
    ffmpeg-dev \
    openblas-dev \
    openblas \
    gfortran \
    linux-headers \
    pkgconf \
    jq && \
    node --version && \
    npm --version

# Copy and pre-install core Python dependencies into system Python
COPY requirements.txt /tmp/requirements.txt
RUN pip3 install --no-cache-dir -r /tmp/requirements.txt && \
    python3 -c "import faserf_ai_core.chat.action_registry, faserf_ai_core.runtime_modes"

# Copy pre-built product from Stage 1 (empty when built locally without secret)
WORKDIR /app
RUN mkdir -p /app/backend /app/frontend /app/filters /app/hermes_plugin
COPY --from=product-builder /out/backend/ /app/backend/
COPY --from=product-builder /out/frontend/ /app/frontend/
COPY --from=product-builder /out/filters/ /app/filters/
COPY --from=product-builder /out/hermes_plugin/ /app/hermes_plugin/
COPY --from=product-builder /out/meta/ /app/

RUN \
    if [ -f "/app/backend/requirements.txt" ]; then \
        pip3 install --no-cache-dir -r /app/backend/requirements.txt; \
    fi && \
    if [ "${REQUIRE_PREBUILT}" = "true" ]; then \
        test -f /app/backend/app/main.py || { echo "ERROR: /app/backend/app/main.py missing in runtime image"; exit 1; }; \
        test -f /app/frontend/index.html || { echo "ERROR: /app/frontend/index.html missing in runtime image"; exit 1; }; \
    fi

# Setup Nginx
COPY nginx.conf /etc/nginx/http.d/default.conf

# Copy Run Script
COPY rootfs /
COPY run.sh /run.sh
RUN chmod a+x /run.sh /usr/bin/aegisbot_integration.sh

# Health check - faster detection with startup grace period
HEALTHCHECK --interval=30s --timeout=10s --start-period=120s --retries=5 \
    CMD ["/bin/sh", "-c", "curl -fsS http://127.0.0.1:8077/api/v1/health || exit 1"]

CMD [ "/run.sh" ]

# Labels
LABEL org.opencontainers.image.title="AegisBot"
LABEL org.opencontainers.image.description="Production-ready Telegram Moderation Bot with AI-driven FAQ and Security Features"
LABEL org.opencontainers.image.vendor="FaserF's Home Assistant Apps"
LABEL org.opencontainers.image.authors="FaserF <https://github.com/FaserF>"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.url="https://github.com/FaserF/AegisBot"
LABEL org.opencontainers.image.source="https://github.com/FaserF/AegisBot"
LABEL org.opencontainers.image.documentation="https://github.com/FaserF/AegisBot#readme"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
