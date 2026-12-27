FROM ghcr.io/hassio-addons/debian-base:trixie

# Set environment variables
ENV DEBIAN_FRONTEND=noninteractive \
    LANG=C.UTF-8 \
    LC_ALL=C.UTF-8 \
    TERM=xterm-256color \
    IN_DOCKER=1 \
    APP_VERSION="0.1.0" \
    APP_NAME="Cevlon TV OS"

# Install dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    cage \
    wlr-randr \
    libmpv2 \
    intel-media-va-driver \
    mesa-vulkan-drivers \
    libgl1-mesa-dri \
    alsa-utils \
    pipewire \
    wireplumber \
    bluez \
    avahi-daemon \
    jq \
    curl \
    ca-certificates \
    fonts-dejavu-core && \
    rm -rf /var/lib/apt/lists/*

# Copy run script
COPY rootfs/run.sh /rootfs/run.sh
RUN chmod +x /rootfs/run.sh

# Copy logo files
COPY logo.png /usr/share/cevlon/logo.png
COPY icon.png /usr/share/cevlon/icon.png

# Set working directory
WORKDIR /rootfs

# Entrypoint
ENTRYPOINT ["/rootfs/run.sh"]