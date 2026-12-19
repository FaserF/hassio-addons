ARG BUILD_FROM=ghcr.io/hassio-addons/base:21.1.1

# ---- Stage 1: build trimmed Java 21 runtime & fetch pinned AutoMorph + Morphe Desktop ----
FROM alpine:3.21 AS jre-build

ARG MORPHE_VERSION=2.7.0
ARG AUTOMORPH_COMMIT=14418fe278f1db7e8c3f548650a0a2185f3bbb51
ARG JLINK_MODULES=java.base,java.desktop,java.logging,java.naming,java.net.http,java.sql,java.xml,jdk.net,java.management,jdk.unsupported,jdk.crypto.ec

RUN apk add --no-cache \
        openjdk21-jdk \
        ca-certificates-bundle \
        binutils \
        curl \
        tar \
    && mkdir -p /rootfs/opt/java /rootfs/opt/automorph/tools \
    && jlink \
        --add-modules "${JLINK_MODULES}" \
        --strip-debug \
        --no-man-pages \
        --no-header-files \
        --compress=zip-9 \
        --output /rootfs/opt/java/runtime \
    && KEYSTORE="$(find /usr/lib/jvm -name cacerts | head -n 1)" \
    && test -n "${KEYSTORE}" \
    && cp -L "${KEYSTORE}" /rootfs/opt/java/runtime/lib/security/cacerts \
    && test -s /rootfs/opt/java/runtime/lib/security/cacerts \
    && /rootfs/opt/java/runtime/bin/java -version \
    && curl -fsSL -o "/rootfs/opt/automorph/tools/morphe-desktop-${MORPHE_VERSION}-all.jar" \
        "https://github.com/MorpheApp/morphe-desktop/releases/download/v${MORPHE_VERSION}/morphe-desktop-${MORPHE_VERSION}-all.jar" \
    && ln -sf "/opt/automorph/tools/morphe-desktop-${MORPHE_VERSION}-all.jar" /rootfs/opt/automorph/tools/morphe.jar \
    && curl -fsSL "https://github.com/holjab/AutoMorph/archive/${AUTOMORPH_COMMIT}.tar.gz" \
        | tar -xz --strip-components=1 -C /rootfs/opt/automorph

# ---- Stage 2: Home Assistant Alpine add-on runtime ----
# hadolint ignore=DL3006
FROM ${BUILD_FROM}
ARG BUILD_DATE="1970-01-01T00:00:00Z"

ENV APP_VERSION="1.0.0" \
    APP_NAME="AutoMorph" \
    APP_SLUG="automorph" \
    APP_UNSUPPORTED="false" \
    AUTOMORPH_ROOT="/opt/automorph" \
    JAVA_HOME="/opt/java/runtime" \
    PATH="/opt/java/runtime/bin:/opt/automorph-venv/bin:${PATH}" \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    S6_BEHAVIOUR_IF_STAGE2_FAILS=2

RUN apk add --no-cache \
        python3 \
        py3-pip \
        nginx \
        curl \
        jq \
        dos2unix \
        tzdata \
        libstdc++ \
    && mkdir -p /var/lib/nginx/tmp/client_body /var/lib/nginx/tmp/proxy /var/lib/nginx/tmp/fastcgi /var/lib/nginx/tmp/uwsgi /var/lib/nginx/tmp/scgi

COPY --from=jre-build /rootfs/ /

WORKDIR /opt/automorph

RUN python3 -m venv /opt/automorph-venv \
    && /opt/automorph-venv/bin/pip install --no-cache-dir --upgrade pip \
    && /opt/automorph-venv/bin/pip install --no-cache-dir -r /opt/automorph/requirements.txt

COPY rootfs /

RUN find /etc/s6-overlay/s6-rc.d -type f -exec dos2unix {} + \
    && dos2unix /usr/local/bin/automorph-sync-options.py /usr/local/bin/automorph-patch-ingress.py \
    && chmod a+x \
        /etc/s6-overlay/s6-rc.d/*/run \
        /etc/s6-overlay/s6-rc.d/*/up \
        /usr/local/bin/automorph-sync-options.py \
        /usr/local/bin/automorph-patch-ingress.py || true \
    && /opt/automorph-venv/bin/python /usr/local/bin/automorph-patch-ingress.py

HEALTHCHECK \
    --start-period=60s --interval=30s --timeout=10s --retries=3 \
    CMD ["/bin/sh", "-c", "curl --fail -fsS http://127.0.0.1:8080/api/status >/dev/null || exit 1"]

LABEL org.opencontainers.image.title="AutoMorph"
LABEL org.opencontainers.image.description="Automated Android APK patching and distribution powered by Morphe Desktop with Ingress UI and F-Droid/Obtainium repository."
LABEL org.opencontainers.image.vendor="FaserF's Home Assistant Apps"
LABEL org.opencontainers.image.authors="FaserF <https://github.com/FaserF>"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.url="https://github.com/FaserF/hassio-addons/tree/master/automorph"
LABEL org.opencontainers.image.source="https://github.com/FaserF/hassio-addons/tree/master/automorph"
LABEL org.opencontainers.image.documentation="https://github.com/FaserF/hassio-addons/blob/master/automorph/README.md"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
