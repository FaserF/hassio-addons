ARG BUILD_FROM=ghcr.io/hassio-addons/base:21.1.1
# Build stage
# hadolint ignore=DL3006
FROM ${BUILD_FROM} AS builder

# Install build dependencies
# hadolint ignore=DL3018

# App metadata (injected by CI)
ENV APP_VERSION="2.4.8"
ENV APP_NAME="Switch LAN Play Client"
ENV APP_SLUG="switch-lan-play"
ENV S6_BEHAVIOUR_IF_STAGE2_FAILS=2
ENV APP_UNSUPPORTED="false"

# App metadata (injected by CI)
ENV APP_VERSION="2.4.9"
ENV APP_NAME="Switch LAN Play Client"
ENV APP_SLUG="switch-lan-play"
ENV APP_UNSUPPORTED="false"

RUN \
    echo "http://dl-cdn.alpinelinux.org/alpine/v3.23/main" > /etc/apk/repositories \
    && echo "http://dl-cdn.alpinelinux.org/alpine/v3.23/community" >> /etc/apk/repositories \
    && apk add --no-cache musl musl-dev \
    && apk upgrade --no-cache --available \
    && apk add --no-cache \
    libssl3 libcrypto3 \
    libpcap-dev \
    libuv-dev \
    git \
    g++ \
    cmake \
    build-base

# Pin to specific commit for reproducible builds (v0.2.3)
WORKDIR /switch-lan-play
RUN git clone https://github.com/spacemeowx2/switch-lan-play.git . \
    && git checkout c0c663e3fdc95d6d6e8ab401caa2bfb5b5872e00 \
    && git submodule update --init --recursive \
    && sed -i '/execute_process(COMMAND git submodule update --init -- external\/libuv/,/)/d' external/external.cmake \
    && sed -i '/execute_process(COMMAND git submodule update --init -- external\/uvw/,/)/d' external/external.cmake \
    && find . -name CMakeLists.txt -exec sed -i 's/cmake_minimum_required(VERSION [0-9\.]*)/cmake_minimum_required(VERSION 3.5)/' {} + \
    && mkdir build

WORKDIR /switch-lan-play/build
RUN cmake .. \
    && make

# Runtime stage
# hadolint ignore=DL3006
FROM ${BUILD_FROM}
ARG BUILD_DATE="unknown"
# Version pinned to commit c0c663e3fdc95d6d6e8ab401caa2bfb5b5872e00 = v0.2.3
ENV SWITCH_LAN_PLAY_VERSION="v0.2.3"

# Install runtime dependencies (procps for pgrep)
# hadolint ignore=DL3018
RUN \
    echo "http://dl-cdn.alpinelinux.org/alpine/v3.23/main" > /etc/apk/repositories \
    && echo "http://dl-cdn.alpinelinux.org/alpine/v3.23/community" >> /etc/apk/repositories \
    && apk add --no-cache musl musl-dev \
    && apk upgrade --no-cache --available \
    && apk add --no-cache \
    libssl3 libcrypto3 \
    libpcap \
    libuv \
    procps \
    libstdc++ \
    libgcc

# Copy binary from builder
COPY --from=builder /switch-lan-play/build/src/lan-play /usr/local/bin/lan-play

# Copy data for add-on
COPY run.sh /
RUN chmod a+x /run.sh

CMD [ "/run.sh" ]

# Healthcheck - check if lan-play process is running
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD ["/bin/sh", "-c", "pgrep -f \"lan-play\" >/dev/null || exit 1"]

# Labels
LABEL org.opencontainers.image.title="Switch LAN Play Client"
LABEL org.opencontainers.image.description="Nintendo Switch Lan Play -Client"
LABEL org.opencontainers.image.vendor="FaserF's Home Assistant Apps"
LABEL org.opencontainers.image.authors="FaserF <https://github.com/FaserF>"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.url="https://github.com/FaserF/hassio-addons/tree/master/switch_lan_play"
LABEL org.opencontainers.image.source="https://github.com/FaserF/hassio-addons/tree/master/switch_lan_play"
LABEL org.opencontainers.image.documentation="https://github.com/FaserF/hassio-addons/blob/master/switch_lan_play/README.md"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
