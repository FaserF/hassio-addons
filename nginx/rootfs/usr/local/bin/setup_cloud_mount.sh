#!/usr/bin/with-contenv bashio
# ==============================================================================
# Configure optional opt-in Rclone Cloud Mount (FUSE3+SMB3 or userspace NFSv3)
# ==============================================================================
set -euo pipefail

MOUNT_SVC_DIR="/etc/services.d/rclone-mount"
SMB_SVC_DIR="/etc/services.d/rclone-smb"
HEALTH_SNIPPET="/etc/nginx/snippets/cloud_mount_health.conf"

if ! bashio::config.true 'cloud_mount.enabled'; then
    rm -rf "${MOUNT_SVC_DIR}" "${SMB_SVC_DIR}"
    mkdir -p /etc/nginx/snippets
    : > "${HEALTH_SNIPPET}"
    exit 0
fi

mode=$(bashio::config 'cloud_mount.mode')
rclone_config=$(bashio::config 'cloud_mount.rclone_config')
rclone_remote=$(bashio::config 'cloud_mount.rclone_remote')
mount_point=$(bashio::config 'cloud_mount.mount_point')
vfs_cache_mode=$(bashio::config 'cloud_mount.vfs_cache_mode')
vfs_cache_max_size=$(bashio::config 'cloud_mount.vfs_cache_max_size')
vfs_cache_max_age=$(bashio::config 'cloud_mount.vfs_cache_max_age')
vfs_write_back=$(bashio::config 'cloud_mount.vfs_write_back')
dir_cache_time=$(bashio::config 'cloud_mount.dir_cache_time')
nfs_port=$(bashio::config 'cloud_mount.nfs_port')
nfs_cache_type=$(bashio::config 'cloud_mount.nfs_cache_type')

: "${mode:=auto}"
: "${rclone_config:=/share/rclone/rclone.conf}"
: "${mount_point:=/mnt/cloud_mount}"
: "${vfs_cache_mode:=full}"
: "${vfs_cache_max_size:=4G}"
: "${vfs_cache_max_age:=24h}"
: "${vfs_write_back:=5s}"
: "${dir_cache_time:=60s}"
: "${nfs_port:=2049}"
: "${nfs_cache_type:=disk}"

if [ -z "${rclone_remote}" ]; then
    bashio::exit.nok "cloud_mount.enabled is true, but cloud_mount.rclone_remote is empty!"
fi

if [ "${mode}" = "auto" ]; then
    if [ -e /dev/fuse ]; then
        effective_mode="fuse_smb"
    else
        effective_mode="nfs"
        bashio::log.info "/dev/fuse unavailable; cloud_mount.mode=auto selected userspace NFSv3 server."
    fi
else
    effective_mode="${mode}"
fi

mkdir -p /etc/nginx/snippets
cat > "${HEALTH_SNIPPET}" <<'EOF'
location = /mount-health {
    proxy_pass http://127.0.0.1:5576/vfs/stats;
    proxy_method POST;
    proxy_set_header Content-Type "application/json";
    proxy_set_body "{}";
}
EOF

mkdir -p "${MOUNT_SVC_DIR}" /data/rclone_vfs_cache

if [ "${effective_mode}" = "nfs" ]; then
    rm -rf "${SMB_SVC_DIR}"
    mkdir -p /data/rclone_nfs_cache
    cat > "${MOUNT_SVC_DIR}/run" <<EOF
#!/usr/bin/with-contenv bashio
set -euo pipefail

for _ in \$(seq 1 30); do
    if [ -s "${rclone_config}" ]; then
        break
    fi
    bashio::log.info "Waiting for rclone config at ${rclone_config}..."
    sleep 1
done

if [ ! -s "${rclone_config}" ]; then
    bashio::log.error "Rclone config not found at ${rclone_config}; cannot start cloud_mount NFS server."
    exit 1
fi

bashio::log.info "Serving ${rclone_remote} via userspace NFSv3 on port ${nfs_port} (VFS cache: ${vfs_cache_mode}, max ${vfs_cache_max_size})"
exec rclone serve nfs "${rclone_remote}" \\
    --config="${rclone_config}" \\
    --addr="0.0.0.0:${nfs_port}" \\
    --nfs-cache-type="${nfs_cache_type}" \\
    --nfs-cache-dir="/data/rclone_nfs_cache" \\
    --vfs-cache-mode="${vfs_cache_mode}" \\
    --vfs-cache-max-size="${vfs_cache_max_size}" \\
    --vfs-cache-max-age="${vfs_cache_max_age}" \\
    --vfs-write-back="${vfs_write_back}" \\
    --dir-cache-time="${dir_cache_time}" \\
    --cache-dir="/data/rclone_vfs_cache" \\
    --rc \\
    --rc-addr="127.0.0.1:5576" \\
    --rc-no-auth \\
    --log-level=INFO
EOF
    rm -f "${MOUNT_SVC_DIR}/finish"
    chmod +x "${MOUNT_SVC_DIR}/run"
    bashio::log.info "Configured optional cloud_mount (NFSv3) for ${rclone_remote} on port ${nfs_port}"
    exit 0
fi

case "${mount_point}" in
    /mnt/*|/data/*|/share/*) ;;
    *)
        bashio::exit.nok "cloud_mount.mount_point must be under /mnt/, /data/, or /share/ (got: ${mount_point})"
        ;;
esac

if [ ! -e /dev/fuse ]; then
    bashio::exit.nok "cloud_mount.mode is fuse_smb, but /dev/fuse device is unavailable! Switch cloud_mount.mode to 'auto' or 'nfs'."
fi

fusermount3 -uz "${mount_point}" 2>/dev/null || umount -l "${mount_point}" 2>/dev/null || true
mkdir -p "${mount_point}"
chmod 000 "${mount_point}"

cat > "${MOUNT_SVC_DIR}/run" <<EOF
#!/usr/bin/with-contenv bashio
set -euo pipefail

for _ in \$(seq 1 30); do
    if [ -s "${rclone_config}" ]; then
        break
    fi
    bashio::log.info "Waiting for rclone config at ${rclone_config}..."
    sleep 1
done

if [ ! -s "${rclone_config}" ]; then
    bashio::log.error "Rclone config not found at ${rclone_config}; cannot start cloud_mount."
    exit 1
fi

bashio::log.info "Mounting ${rclone_remote} at ${mount_point} (VFS cache: ${vfs_cache_mode}, max ${vfs_cache_max_size})"
exec rclone mount "${rclone_remote}" "${mount_point}" \\
    --config="${rclone_config}" \\
    --allow-other \\
    --vfs-cache-mode="${vfs_cache_mode}" \\
    --vfs-cache-max-size="${vfs_cache_max_size}" \\
    --vfs-cache-max-age="${vfs_cache_max_age}" \\
    --vfs-write-back="${vfs_write_back}" \\
    --dir-cache-time="${dir_cache_time}" \\
    --cache-dir="/data/rclone_vfs_cache" \\
    --rc \\
    --rc-addr="127.0.0.1:5576" \\
    --rc-no-auth \\
    --log-level=INFO
EOF

cat > "${MOUNT_SVC_DIR}/finish" <<EOF
#!/usr/bin/env bash
fusermount3 -uz "${mount_point}" 2>/dev/null || umount -l "${mount_point}" 2>/dev/null || true
EOF
chmod +x "${MOUNT_SVC_DIR}/run" "${MOUNT_SVC_DIR}/finish"

if bashio::config.true 'cloud_mount.smb_enabled'; then
    smb_share_name=$(bashio::config 'cloud_mount.smb_share_name')
    smb_username=$(bashio::config 'cloud_mount.smb_username')
    smb_password=$(bashio::config 'cloud_mount.smb_password')
    : "${smb_share_name:=cloud_mount}"
    : "${smb_username:=rclone}"

    if [ -z "${smb_password}" ]; then
        bashio::exit.nok "cloud_mount.smb_enabled is true, but cloud_mount.smb_password is empty!"
    fi

    adduser -D -H -s /sbin/nologin "${smb_username}" 2>/dev/null || true
    printf '%s\n%s\n' "${smb_password}" "${smb_password}" | smbpasswd -s -a "${smb_username}" >/dev/null

    mkdir -p /etc/samba /var/lib/samba/private /var/log/samba /run/samba
    cat > /etc/samba/smb.conf <<EOF
[global]
   workgroup = WORKGROUP
   server string = NGINX Rclone Cloud Mount
   server role = standalone server
   server min protocol = SMB3
   smb encrypt = desired
   unix extensions = no
   mangled names = no
   log file = /var/log/samba/log.%m
   max log size = 100
   logging = file
   load printers = no
   printing = bsd
   printcap name = /dev/null
   disable spoolss = yes

[${smb_share_name}]
   path = ${mount_point}
   valid users = ${smb_username}
   read only = no
   browseable = yes
   guest ok = no
   create mask = 0664
   directory mask = 0775
EOF

    mkdir -p "${SMB_SVC_DIR}"
    cat > "${SMB_SVC_DIR}/run" <<EOF
#!/usr/bin/with-contenv bashio
set -euo pipefail

for _ in \$(seq 1 30); do
    if mountpoint -q "${mount_point}"; then
        bashio::log.info "Starting SMB3 server for share '${smb_share_name}' at ${mount_point}"
        exec smbd --foreground --no-process-group --configfile=/etc/samba/smb.conf
    fi
    sleep 1
done

bashio::log.error "Timed out waiting for ${mount_point} FUSE mount before starting smbd."
exit 1
EOF
    chmod +x "${SMB_SVC_DIR}/run"
else
    rm -rf "${SMB_SVC_DIR}"
fi

bashio::log.info "Configured optional cloud_mount (FUSE3) for ${rclone_remote} -> ${mount_point}"
