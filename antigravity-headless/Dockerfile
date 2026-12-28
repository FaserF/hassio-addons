ARG BUILD_FROM=ghcr.io/home-assistant/base-debian:trixie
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
    HA_DEV_VENV=/opt/ha-dev-venv

# Base tools, tmux, ttyd (HA Ingress), HA dev/lint tools (shellcheck, yamllint, python3-venv), docker CLI
# hadolint ignore=DL3008

# App metadata (injected by CI)
ENV APP_VERSION="1.6.5"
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
    unzip \
    locales \
    less \
    nano \
    tmux \
    tzdata \
    sqlite3 \
    openssh-client \
    python3 \
    python3-aiohttp \
    python3-dev \
    python3-pip \
    python3-psycopg \
    python3-pymysql \
    python3-requests \
    python3-venv \
    python3-yaml \
    python-is-python3 \
    ripgrep \
    fd-find \
    gh \
    gcc \
    yamllint \
    shellcheck \
    openjdk-25-jdk-headless \
    && rm -rf /var/lib/apt/lists/* \
    && ARCH="$(uname -m)" \
    && curl -fsSL "https://github.com/tsl0922/ttyd/releases/latest/download/ttyd.${ARCH}" -o /usr/local/bin/ttyd \
    && chmod +x /usr/local/bin/ttyd \
    && YQ_ARCH="$(uname -m | sed -e 's/x86_64/amd64/' -e 's/aarch64/arm64/')" \
    && curl -fsSL "https://github.com/mikefarah/yq/releases/download/v4.45.4/yq_linux_${YQ_ARCH}" -o /usr/local/bin/yq \
    && chmod +x /usr/local/bin/yq \
    && curl -fsSL "https://github.com/mvdan/sh/releases/download/v3.12.0/shfmt_v3.12.0_linux_${YQ_ARCH}" -o /usr/local/bin/shfmt \
    && chmod +x /usr/local/bin/shfmt \
    && curl -fsSL "https://github.com/home-assistant/cli/releases/download/4.32.0/ha_${YQ_ARCH}" -o /usr/local/bin/ha || true \
    && chmod +x /usr/local/bin/ha || true

# Pre-install Python 3.15 (fallback 3.14) via uv and build isolated /opt/ha-dev-venv
# Keeps Debian trixie system python3 intact for apt packages.
ENV UV_PYTHON_INSTALL_DIR=/opt/uv-python \
    PYTHON_PRIMARY_VERSION=3.15 \
    PYTHON_FALLBACK_VERSION=3.14
RUN (curl -LsSf https://astral.sh/uv/install.sh | env UV_INSTALL_DIR=/usr/local/bin sh) \
    && (uv python install "${PYTHON_PRIMARY_VERSION}" "${PYTHON_FALLBACK_VERSION}" \
        || uv python install "${PYTHON_FALLBACK_VERSION}") \
    && PY_BIN="$(uv python find "${PYTHON_PRIMARY_VERSION}" 2>/dev/null || uv python find "${PYTHON_FALLBACK_VERSION}")" \
    && echo "Building ${HA_DEV_VENV} with ${PY_BIN} ($("${PY_BIN}" --version))" \
    && (uv venv --python "${PY_BIN}" --seed "${HA_DEV_VENV}" \
        && uv pip install --python "${HA_DEV_VENV}/bin/python" --no-cache \
            ruff \
            mypy \
            basedpyright \
            pytest \
            pytest-asyncio \
            pytest-cov \
            pytest-homeassistant-custom-component \
            pyyaml \
            aiohttp \
            voluptuous \
            fastapi \
            "uvicorn[standard]" \
            pydantic \
            httpx \
            py-vapid \
            pywebpush \
        || (rm -rf "${HA_DEV_VENV}" \
            && PY_FB="$(uv python find "${PYTHON_FALLBACK_VERSION}")" \
            && echo "Fallback: building ${HA_DEV_VENV} with ${PY_FB}" \
            && uv venv --python "${PY_FB}" --seed "${HA_DEV_VENV}" \
            && uv pip install --python "${HA_DEV_VENV}/bin/python" --no-cache \
                ruff \
                mypy \
                basedpyright \
                pytest \
                pytest-asyncio \
                pytest-cov \
                pytest-homeassistant-custom-component \
                pyyaml \
                aiohttp \
                voluptuous \
                fastapi \
                "uvicorn[standard]" \
                pydantic \
                httpx \
                py-vapid \
                pywebpush)) \
    && (uv pip install --python "${HA_DEV_VENV}/bin/python" --no-cache google-antigravity || true) \
    && (uv pip install --python "${HA_DEV_VENV}/bin/python" --no-cache "git+https://github.com/FaserF/repo-template.git#subdirectory=packages/faserf-update-core" "git+https://github.com/FaserF/repo-template.git#subdirectory=packages/faserf-scrum-core[postgres]" || true) \
    && printf '#!/bin/sh\nexec "%s/bin/python" "$@"\n' "${HA_DEV_VENV}" > /usr/local/bin/python \
    && printf '#!/bin/sh\nexec "%s/bin/python" "$@"\n' "${HA_DEV_VENV}" > /usr/local/bin/python3 \
    && chmod 0755 /usr/local/bin/python /usr/local/bin/python3 \
    && (PY315="$(uv python find "${PYTHON_PRIMARY_VERSION}" 2>/dev/null)" && [ -n "${PY315}" ] && ln -sf "${PY315}" /usr/local/bin/python3.15 || true) \
    && (PY314="$(uv python find "${PYTHON_FALLBACK_VERSION}" 2>/dev/null)" && [ -n "${PY314}" ] && ln -sf "${PY314}" /usr/local/bin/python3.14 || true) \
    && ln -sf "${HA_DEV_VENV}/bin/ruff" /usr/local/bin/ruff \
    && ln -sf "${HA_DEV_VENV}/bin/mypy" /usr/local/bin/mypy \
    && ln -sf "${HA_DEV_VENV}/bin/basedpyright" /usr/local/bin/basedpyright \
    && ln -sf "${HA_DEV_VENV}/bin/basedpyright" /usr/local/bin/pyright \
    && ln -sf "${HA_DEV_VENV}/bin/pytest" /usr/local/bin/pytest \
    && ln -sf "${HA_DEV_VENV}/bin/uvicorn" /usr/local/bin/uvicorn \
    && python3 --version

# Non-interactive APT defaults
RUN echo 'Dpkg::Options { "--force-confdef"; "--force-confold"; };' > /etc/apt/apt.conf.d/99noninteractive

# Install Google Antigravity CLI (agy) pinned/verified via official manifest + optional Herdr
ARG ANTIGRAVITY_VERSION="1.6.1"
RUN ARCH="$(uname -m | sed -e 's/x86_64/amd64/' -e 's/aarch64/arm64/')" \
    && MANIFEST="$(curl -fsSL "https://antigravity-cli-auto-updater-974169037036.us-central1.run.app/manifests/linux_${ARCH}.json")" \
    && M_VER="$(echo "${MANIFEST}" | jq -r '.version')" \
    && M_URL="$(echo "${MANIFEST}" | jq -r '.url')" \
    && echo "Installing Antigravity CLI target=${ANTIGRAVITY_VERSION} (manifest=${M_VER})" \
    && curl -fsSL "${M_URL}" -o /tmp/agy.tar.gz \
    && mkdir -p /tmp/agy_ext \
    && tar -xzf /tmp/agy.tar.gz -C /tmp/agy_ext \
    && AGY_BIN="$(find /tmp/agy_ext -type f \( -name 'agy' -o -name 'cli*' -o -name 'antigravity*' \) | head -n 1)" \
    && mv "${AGY_BIN}" /usr/local/bin/agy-bin \
    && rm -rf /tmp/agy.tar.gz /tmp/agy_ext \
    && chmod +x /usr/local/bin/agy-bin \
    && ln -sf /usr/bin/fdfind /usr/local/bin/fd \
    && (curl -fsSL https://herdr.dev/install.sh | sh || true) \
    && (curl -LsSf https://astral.sh/uv/install.sh | env UV_INSTALL_DIR=/usr/local/bin sh || true)

# Install Node.js 26+ stable (runtime for antigravity-usage-monitor, free-antigravity-cli & @fikrilal/agy-auth)
# renovate: datasource=npm depName=@fikrilal/agy-auth
ARG AGY_AUTH_VERSION="0.5.6"
# renovate: datasource=npm depName=free-antigravity-cli
ARG FREE_ANTIGRAVITY_CLI_VERSION="1.2.4"
ENV AGY_AUTH_HOME="/data/agy-auth" \
    AGY_AUTH_NO_UPDATE_CHECK="1"
RUN curl -fsSL https://deb.nodesource.com/setup_26.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/* \
    && NODE_OPTIONS="--jitless" npm install -g "@fikrilal/agy-auth@${AGY_AUTH_VERSION}" "free-antigravity-cli@${FREE_ANTIGRAVITY_CLI_VERSION}" markdownlint-cli2 prettier eslint \
    && NODE_OPTIONS="--jitless" npm cache clean --force \
    && NODE_OPTIONS="--jitless" agy-auth version --json >/dev/null

# Pre-install yuhuan-dev/antigravity-usage-monitor (unmodified upstream clone for easy updates)
ARG USAGE_MONITOR_REF="main"
RUN git clone --depth 1 --branch "${USAGE_MONITOR_REF}" https://github.com/yuhuan-dev/antigravity-usage-monitor.git /usr/local/share/antigravity/usage-monitor \
    && rm -rf /usr/local/share/antigravity/usage-monitor/.git \
    && if [ -f /usr/local/share/antigravity/usage-monitor/package.json ]; then \
         (cd /usr/local/share/antigravity/usage-monitor && NODE_OPTIONS="--jitless" sh -c '(npm ci --omit=dev || npm install --omit=dev) && (npm run build || true) && npm cache clean --force'); \
       fi

# Pin version for Renovate custom tracking
# renovate: datasource=github-releases depName=devxdh/tokrim
ARG TOKRIM_VERSION="1.14.1"
COPY rootfs/usr/local/bin/install-tokrim.sh /usr/local/bin/install-tokrim.sh
RUN chmod +x /usr/local/bin/install-tokrim.sh \
    && TOKRIM_PINNED_VERSION="${TOKRIM_VERSION}" /usr/local/bin/install-tokrim.sh

# Pin version for Renovate custom tracking
# renovate: datasource=github-releases depName=gitleaks/gitleaks
ARG GITLEAKS_VERSION="8.30.1"
RUN GL_ARCH="$(uname -m | sed -e 's/x86_64/x64/' -e 's/aarch64/arm64/')" \
    && curl -fsSL "https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}/gitleaks_${GITLEAKS_VERSION}_linux_${GL_ARCH}.tar.gz" -o /tmp/gitleaks.tar.gz \
    && tar -xzf /tmp/gitleaks.tar.gz -C /usr/local/bin gitleaks \
    && chmod +x /usr/local/bin/gitleaks \
    && rm -f /tmp/gitleaks.tar.gz \
    && gitleaks version

# Pre-install zackruce/antigravity-token-guard (5-layer token-saving & prompt-cache pipeline)
RUN git clone --depth 1 https://github.com/zackruce/antigravity-token-guard.git /usr/local/share/antigravity/antigravity-token-guard \
    && rm -rf /usr/local/share/antigravity/antigravity-token-guard/.git

# Pin version for Renovate custom tracking
# renovate: datasource=github-releases depName=obra/superpowers
ARG SUPERPOWERS_VERSION="7.1.0"
RUN git clone --depth 1 --branch "v${SUPERPOWERS_VERSION}" https://github.com/obra/superpowers.git /opt/superpowers \
    && rm -rf /opt/superpowers/.git

# Container guardrail marker
RUN cat <<'EOF' > /etc/container-guardrails
RUNTIME=antigravity-headless
BASE_IMAGE=ghcr.io/home-assistant/base-debian:trixie
IN_DOCKER=1
AGY_NODE=ha
HA_DEV_VENV=/opt/ha-dev-venv
HA_DEV_HELPER=/usr/local/bin/ha-dev
POLICY=ALL_INSTALLS_AND_SYSTEM_CRITICAL_CHANGES_MUST_STAY_INSIDE_DOCKER
EOF

COPY examples/free-antigravity /usr/local/share/antigravity/free-antigravity
COPY ha_addon_base /usr/lib/python3/dist-packages/ha_addon_base
COPY rootfs /
RUN for sp in /usr/local/lib/python3.*/site-packages /opt/ha-dev-venv/lib/python3.*/site-packages /opt/uv-python/*/lib/python3.*/site-packages; do \
        [ -d "${sp}" ] && printf '/usr/lib/python3/dist-packages\n/usr/local/bin\n' > "${sp}/ha-addon-base.pth" || true; \
    done
RUN chmod a+x /usr/local/bin/* /opt/ha-agy-harness/hooks/*.sh /opt/ha-agy-harness/skills/ha-diagnostics/scripts/*.sh || true
RUN chmod 0644 /etc/cron.d/antigravity-token-guard || true
RUN /usr/local/bin/prepare-ttyd-ui || true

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
    CMD ["sh", "-c", "curl -fsS http://127.0.0.1:7681/api/health >/dev/null || exit 1"]

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]

# Labels
LABEL org.opencontainers.image.description="Headless Google Antigravity CLI (agy) on HA Trixie base with pre-installed HA integration/addon dev tools, optional integrated HA dev test instance, and ttyd Ingress."
LABEL org.opencontainers.image.vendor="FaserF's Home Assistant Apps"
LABEL org.opencontainers.image.authors="FaserF <https://github.com/FaserF>"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.url="https://github.com/FaserF/hassio-addons/tree/master/antigravity-headless"
LABEL org.opencontainers.image.documentation="https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/README.md"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
