# shellcheck shell=bash
# NGINX optional Stream Gateway and oauth2-proxy setup helpers.

nginx_configure_stream_gateway() {
	# Stream Gateway Configuration (Universal & Optional)
	if bashio::config.true 'stream_gateway.enabled'; then
		bashio::log.info "Configuring Media Stream Gateway..."
		sg_port="8097"
		if bashio::config.has_value 'stream_gateway.port'; then
			sg_port=$(bashio::config 'stream_gateway.port')
		fi
		sg_upstream="http://127.0.0.1:8098"
		if bashio::config.has_value 'stream_gateway.upstream_url'; then
			custom_upstream=$(bashio::config 'stream_gateway.upstream_url')
			if [ -n "$custom_upstream" ] && [ "$custom_upstream" != "null" ]; then
				sg_upstream="$custom_upstream"
			fi
		fi

		if bashio::config.true 'stream_gateway.rclone_enabled'; then
			rc_conf="/share/rclone/rclone.conf"
			if bashio::config.has_value 'stream_gateway.rclone_config'; then
				rc_conf=$(bashio::config 'stream_gateway.rclone_config')
			fi
			rc_remote="cloud_pool_crypt:"
			if bashio::config.has_value 'stream_gateway.rclone_remote'; then
				rc_remote=$(bashio::config 'stream_gateway.rclone_remote')
			fi

			if [ -f "$rc_conf" ]; then
				bashio::log.info "Enabling internal rclone streaming daemon for remote: ${rc_remote}"
				mkdir -p /etc/services.d/rclone-stream

				rc_vfs_cache_mode="full"
				if bashio::config.has_value 'stream_gateway.vfs_cache_mode'; then
					rc_vfs_cache_mode=$(bashio::config 'stream_gateway.vfs_cache_mode')
				fi

				rc_cache_dir="/data/rclone_cache"
				if bashio::config.has_value 'stream_gateway.cache_dir'; then
					rc_cache_dir=$(bashio::config 'stream_gateway.cache_dir')
				fi
				mkdir -p "$rc_cache_dir"

				rc_vfs_cache_max_size="10G"
				if bashio::config.has_value 'stream_gateway.vfs_cache_max_size'; then
					rc_vfs_cache_max_size=$(bashio::config 'stream_gateway.vfs_cache_max_size')
				fi

				rc_vfs_cache_max_age="24h"
				if bashio::config.has_value 'stream_gateway.vfs_cache_max_age'; then
					rc_vfs_cache_max_age=$(bashio::config 'stream_gateway.vfs_cache_max_age')
				fi

				rc_vfs_read_chunk_size="32M"
				if bashio::config.has_value 'stream_gateway.vfs_read_chunk_size'; then
					rc_vfs_read_chunk_size=$(bashio::config 'stream_gateway.vfs_read_chunk_size')
				fi

				rc_vfs_read_chunk_size_limit="256M"
				if bashio::config.has_value 'stream_gateway.vfs_read_chunk_size_limit'; then
					rc_vfs_read_chunk_size_limit=$(bashio::config 'stream_gateway.vfs_read_chunk_size_limit')
				fi

				rc_buffer_size="64M"
				if bashio::config.has_value 'stream_gateway.buffer_size'; then
					rc_buffer_size=$(bashio::config 'stream_gateway.buffer_size')
				fi

				rc_vfs_read_ahead="128M"
				if bashio::config.has_value 'stream_gateway.vfs_read_ahead'; then
					rc_vfs_read_ahead=$(bashio::config 'stream_gateway.vfs_read_ahead')
				fi

				cat >/etc/services.d/rclone-stream/run <<-EOF
					#!/usr/bin/with-contenv bashio
					exec rclone serve http "${rc_remote}" \
						--config "${rc_conf}" \
						--addr 127.0.0.1:8098 \
						--read-only \
						--vfs-cache-mode "${rc_vfs_cache_mode}" \
						--cache-dir "${rc_cache_dir}" \
						--vfs-cache-max-size "${rc_vfs_cache_max_size}" \
						--vfs-cache-max-age "${rc_vfs_cache_max_age}" \
						--vfs-read-chunk-size "${rc_vfs_read_chunk_size}" \
						--vfs-read-chunk-size-limit "${rc_vfs_read_chunk_size_limit}" \
						--buffer-size "${rc_buffer_size}" \
						--vfs-read-ahead "${rc_vfs_read_ahead}" \
						--drive-pacer-min-sleep 10ms \
						--drive-chunk-size 64M \
						--tpslimit 40 \
						--transfers 8 \
						--vfs-fast-fingerprint \
						--no-modtime
				EOF
				chmod +x /etc/services.d/rclone-stream/run
			else
				bashio::log.warning "rclone config file not found at ${rc_conf}. rclone daemon not started."
			fi
		fi

		mkdir -p /etc/nginx/sites-enabled
		tc_location=""
		if bashio::config.true 'stream_gateway.transcode_enabled'; then
			tc_port=$(bashio::config 'stream_gateway.transcode_port' '8099')
			tc_location=$(
				cat <<-TCEOF
					    location ^~ /transcode/ {
					        proxy_pass http://127.0.0.1:${tc_port};
					        proxy_http_version 1.1;
					        proxy_buffering off;
					        proxy_request_buffering off;
					        proxy_read_timeout 86400s;
					        proxy_send_timeout 86400s;
					        proxy_set_header Host \$host;
					        proxy_set_header X-Real-IP \$remote_addr;
					    }
				TCEOF
			)
		fi
		cat >/etc/nginx/sites-enabled/stream_gateway.conf <<-EOF
			server {
			    listen ${sg_port};
			    server_name _;
			    client_max_body_size 0;

			    location /health {
			        access_log off;
			        default_type text/plain;
			        return 200 "OK\n";
			    }

			    location /stream {
			        rewrite ^/stream/(.*)$ /\$1 break;
			        proxy_pass ${sg_upstream};
			        proxy_http_version 1.1;
			        proxy_buffering off;
			        proxy_request_buffering off;
			        proxy_read_timeout 86400s;
			        proxy_send_timeout 86400s;
			        proxy_set_header Range \$http_range;
			        proxy_set_header If-Range \$http_if_range;
			        proxy_set_header Host \$host;
			        proxy_set_header X-Real-IP \$remote_addr;
			        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
			    }

			${tc_location}
			    include /etc/nginx/snippets/cloud_mount_health.conf;
			}
		EOF
		bashio::log.info "Stream Gateway listening on port ${sg_port}"
	fi
}

nginx_configure_oauth2_proxy() {
	# Optional oauth2-proxy auth_request snippet for external subdomain exposure (disabled by default; HA Ingress unaffected)
	if bashio::config.true 'oauth2_proxy.enabled'; then
		if ! bashio::config.false 'oauth2_proxy.oidc_auto_configure' && command -v python3 >/dev/null 2>&1; then
			website_host=$(bashio::config 'website_name' 'web.local')
			proto="http"
			bashio::config.true 'ssl' && proto="https"
			if python3 -m ha_addon_base.oidc_bootstrap \
				--client-name "NGINX (${website_host})" \
				--redirect-uri "${proto}://${website_host}/oauth2/callback" \
				--env-file /data/oauth2_proxy.env 2>/dev/null; then
				bashio::log.info "Auto-configured OIDC client via hass-oidc-server -> /data/oauth2_proxy.env"
			fi
		fi
		o2p_url=$(bashio::config 'oauth2_proxy.proxy_url' 'http://127.0.0.1:4180')
		o2p_url="${o2p_url%/}"
		mkdir -p /etc/nginx/snippets
		cat >/etc/nginx/snippets/oauth2_proxy.conf <<EOF
location /oauth2/ {
    proxy_pass ${o2p_url};
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Scheme \$scheme;
    proxy_set_header X-Auth-Request-Redirect \$scheme://\$host\$request_uri;
}
location = /oauth2/auth {
    internal;
    proxy_pass ${o2p_url}/oauth2/auth;
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-Uri \$request_uri;
    proxy_set_header Content-Length "";
    proxy_pass_request_body off;
}
EOF
		for conf in /etc/nginx/sites-enabled/default.conf /etc/nginx/sites-enabled/default-ssl.conf; do
			if [ -f "$conf" ] && ! grep -q "oauth2_proxy.conf" "$conf"; then
				sed -i '$i\    include /etc/nginx/snippets/oauth2_proxy.conf;' "$conf"
			fi
		done
	else
		rm -f /etc/nginx/snippets/oauth2_proxy.conf
	fi
}

nginx_configure_public_microcache_proxies() {
	local conf="/etc/nginx/sites-enabled/public_microcache.conf"
	local count
	count=$(bashio::config 'public_microcache_proxies | length' 2>/dev/null || echo "0")
	if [ -z "${count}" ] || [ "${count}" = "null" ] || [ "${count}" -eq 0 ] 2>/dev/null; then
		rm -f "${conf}"
		return 0
	fi

	bashio::log.info "Configuring ${count} public micro-cache reverse proxy site(s)..."
	mkdir -p /etc/nginx/sites-enabled /tmp/nginx_microcache
	chown -R www-data:www-data /tmp/nginx_microcache 2>/dev/null || true

	cat >"${conf}" <<'EOF'
# Declarative public micro-cache reverse proxies (auto-generated)
gzip on;
gzip_vary on;
gzip_proxied any;
gzip_min_length 256;
gzip_types text/plain text/css text/javascript application/javascript application/json image/svg+xml;

# Restore client IP from Cloudflare edge
set_real_ip_from 173.245.48.0/20;
set_real_ip_from 103.21.244.0/22;
set_real_ip_from 103.22.200.0/22;
set_real_ip_from 103.31.4.0/22;
set_real_ip_from 141.101.64.0/18;
set_real_ip_from 108.162.192.0/18;
set_real_ip_from 190.93.240.0/20;
set_real_ip_from 188.114.96.0/20;
set_real_ip_from 197.234.240.0/22;
set_real_ip_from 198.41.128.0/17;
set_real_ip_from 162.158.0.0/15;
set_real_ip_from 104.16.0.0/13;
set_real_ip_from 104.24.0.0/14;
set_real_ip_from 172.64.0.0/13;
set_real_ip_from 131.0.72.0/22;
set_real_ip_from 2400:cb00::/32;
set_real_ip_from 2606:4700::/32;
set_real_ip_from 2803:f800::/32;
set_real_ip_from 2405:b500::/32;
set_real_ip_from 2405:8100::/32;
set_real_ip_from 2a06:98c0::/29;
set_real_ip_from 2c0f:f248::/32;
set_real_ip_from 127.0.0.1;
set_real_ip_from 172.30.0.0/16;
real_ip_header CF-Connecting-IP;
real_ip_recursive on;
EOF

	local idx
	for ((idx = 0; idx < count; idx++)); do
		local listen_port upstream_url server_name cache_ttl cache_size rate_limit_rps burst zone
		listen_port=$(bashio::config "public_microcache_proxies[${idx}].listen_port")
		upstream_url=$(bashio::config "public_microcache_proxies[${idx}].upstream_url")
		server_name=$(bashio::config "public_microcache_proxies[${idx}].server_name" "_")
		cache_ttl=$(bashio::config "public_microcache_proxies[${idx}].cache_ttl" "20s")
		cache_size=$(bashio::config "public_microcache_proxies[${idx}].cache_size" "64m")
		rate_limit_rps=$(bashio::config "public_microcache_proxies[${idx}].rate_limit_rps" "10")
		burst=$(bashio::config "public_microcache_proxies[${idx}].burst" "20")
		[ -z "${server_name}" ] || [ "${server_name}" = "null" ] && server_name="_"
		[ -z "${cache_ttl}" ] || [ "${cache_ttl}" = "null" ] && cache_ttl="20s"
		[ -z "${cache_size}" ] || [ "${cache_size}" = "null" ] && cache_size="64m"
		[ -z "${rate_limit_rps}" ] || [ "${rate_limit_rps}" = "null" ] && rate_limit_rps="10"
		[ -z "${burst}" ] || [ "${burst}" = "null" ] && burst="20"
		zone="microcache_${idx}"

		cat >>"${conf}" <<EOF

proxy_cache_path /tmp/nginx_microcache/${zone} levels=1:2 keys_zone=${zone}:10m max_size=${cache_size} inactive=10m use_temp_path=off;
limit_req_zone \$binary_remote_addr zone=${zone}_rl:10m rate=${rate_limit_rps}r/s;

server {
    listen 127.0.0.1:${listen_port};
    server_name ${server_name};

    location / {
        limit_req zone=${zone}_rl burst=${burst} nodelay;
        limit_req_status 429;

        proxy_pass ${upstream_url};
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;

        proxy_cache ${zone};
        proxy_cache_key "\$scheme\$request_method\$host\$request_uri";
        proxy_cache_valid 200 ${cache_ttl};
        proxy_cache_valid 301 302 10s;
        proxy_cache_lock on;
        proxy_cache_lock_timeout 10s;
        proxy_cache_use_stale error timeout updating http_500 http_502 http_503 http_504;
        proxy_cache_background_update on;
        add_header X-Cache-Status \$upstream_cache_status always;
    }
}
EOF
	done
}
