#!/usr/bin/with-contenv bashio
# shellcheck disable=SC2034,SC2129,SC2016
# shellcheck shell=bash

ssl=$(bashio::config 'ssl')
# Run integration manager
/usr/bin/webserver_app_integration.sh || true

website_name=$(bashio::config 'website_name')
certfile=$(bashio::config 'certfile')
keyfile=$(bashio::config 'keyfile')
DocumentRoot=$(bashio::config 'document_root')
phpini=$(bashio::config 'php_ini')
username=$(bashio::config 'username')
password=$(bashio::config 'password')
default_conf=$(bashio::config 'default_conf')
default_ssl_conf=$(bashio::config 'default_ssl_conf')
if ! log_level=$(bashio::config 'log_level') || [ -z "$log_level" ]; then
	log_level="warning"
fi
webrootdocker=/var/www/localhost/htdocs/
phppath=/etc/php85/php.ini

# Remove Alpine's default server configurations to prevent conflicts
rm -f /etc/nginx/http.d/default.conf /etc/nginx/conf.d/default.conf

# Map Bashio log_level to Nginx log_level
# Bashio: trace, debug, info, notice, warning, error, fatal
# Nginx: debug, info, notice, warn, error, crit, alert, emerg
nginx_log_level="warn"
case "${log_level}" in
trace | debug) nginx_log_level="debug" ;;
info) nginx_log_level="info" ;;
notice) nginx_log_level="notice" ;;
warning) nginx_log_level="warn" ;;
error) nginx_log_level="error" ;;
fatal) nginx_log_level="crit" ;;
*) nginx_log_level="warn" ;;
esac

echo "Setting Nginx log level to: ${nginx_log_level}"
# Update error_log in nginx.conf
# Assuming the Dockerfile set it to /dev/stderr
if grep -q "error_log /dev/stderr" /etc/nginx/nginx.conf; then
	sed -i "s|error_log /dev/stderr.*|error_log /dev/stderr ${nginx_log_level};|" /etc/nginx/nginx.conf
else
	# Fallback if not found or different path
	sed -i "s|error_log .*|error_log /dev/stderr ${nginx_log_level};|" /etc/nginx/nginx.conf
fi

if [ -z "$website_name" ] || [ "$website_name" = "null" ]; then
	website_name="web.local"
fi

if [ "$phpini" = "get_file" ]; then
	cp "$phppath" /share/nginxApp_php.ini
	echo "You have requested a copy of the php.ini file. You will now find your copy at /share/nginxApp_php.ini"
	echo "App will now be stopped. Please remove the config option and change it to the name of your new config file (for example /share/php.ini)"
	exit 0
fi

# ------------------------------------------------------------------------------
# Security Note: The following block executes custom initialization commands
# provided via the 'init_commands' configuration option.
# These commands are executed using 'eval', which allows for arbitrary code
# execution within the container environment.
#
# USERS MUST ONLY PROVIDE TRUSTED COMMANDS.
# No further sandboxing or sanitization is performed by the App.
# Reference: https://github.com/FaserF/hassio-addons/tree/master/nginx#security
# ------------------------------------------------------------------------------
if bashio::config.has_value 'init_commands'; then
	echo "Detected custom init commands. Running them now."
	while read -r cmd; do
		# Skip empty or '[]' placeholder (often provided by automated tests)
		if [ -z "$cmd" ] || [ "$cmd" = "[]" ]; then
			continue
		fi
		eval "${cmd}" ||
			bashio::exit.nok "Failed executing init command: ${cmd}"
	done <<<"$(bashio::config 'init_commands')"
fi

rm -rf "$webrootdocker"

if [ ! -d "$DocumentRoot" ] || [ -z "$(ls -A "$DocumentRoot")" ]; then
	if [ ! -d "$DocumentRoot" ]; then
		echo "You haven't put your website to $DocumentRoot"
		mkdir -p "$DocumentRoot"
	fi
	echo "A default website will now be used"
	mkdir -p "$webrootdocker"
	cp /index.html "$webrootdocker"
else
	#Create Shortcut to shared html folder
	ln -s "$DocumentRoot" /var/www/localhost/htdocs
fi

#Set rights to web folders and create user
if [ -d "$DocumentRoot" ]; then
	find "$DocumentRoot" -type d -exec chmod 755 {} +
	if [ -n "$username" ] && [ -n "$password" ] && [ ! "$username" = "null" ] && [ ! "$password" = "null" ]; then
		if ! id "$username" &>/dev/null; then
			adduser -S "$username" -G www-data
		fi
		# Securely set password using stdin to avoid exposure in process list
		chpasswd <<EOF
${username}:${password}
EOF
		# Clear password variable immediately after use
		unset password
		chown -R "$username":www-data "$webrootdocker"
	else
		echo "No username and/or password was provided. Skipping account set up."
		if ! grep -q "^www-data:" /etc/group; then
			addgroup -S www-data
		fi
		if ! id www-data &>/dev/null; then
			adduser -S -G www-data www-data
		fi
		chown -R www-data:www-data "$webrootdocker"
	fi
fi

if [ "$phpini" != "default" ]; then
	if [ -f "$phpini" ]; then
		echo "Your custom php.ini at $phpini will be used."
		rm -f "$phppath"
		cp "$phpini" "$phppath"
	else
		echo "You have changed the php_ini variable, but the new file could not be found! Default php.ini file will be used instead."
	fi
fi

# Create nginx configuration directory
mkdir -p /etc/nginx/conf.d /etc/nginx/sites-enabled

# Generate default HTTP configuration
if [ "$ssl" = "true" ] && [ "$default_conf" = "default" ]; then
	echo "You have activated SSL. SSL Settings will be applied"
	if [ ! -f "/ssl/$certfile" ]; then
		echo "Cannot find certificate file $certfile"
		exit 1
	fi
	if [ ! -f "/ssl/$keyfile" ]; then
		echo "Cannot find certificate key file $keyfile"
		exit 1
	fi

	# HTTP server block with redirect to HTTPS
	cat >/etc/nginx/sites-enabled/default.conf <<EOF
server {
    listen 80;
    server_name ${website_name} _;

    # Redirect all HTTP to HTTPS
    return 301 https://\$host\$request_uri;
}
EOF

	# HTTPS server block
	cat >/etc/nginx/sites-enabled/default-ssl.conf <<EOF
server {
    listen 443 ssl http2;
    server_name ${website_name} _;

    root ${webrootdocker};
    index index.html index.htm index.php;

    ssl_certificate /ssl/${certfile};
    ssl_certificate_key /ssl/${keyfile};

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # PHP-FPM configuration
    location ~ \.php$ {
        fastcgi_pass 127.0.0.1:9000;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME \$document_root\$fastcgi_script_name;
        include fastcgi_params;
    }

    # Static files
    location / {
        try_files \$uri \$uri/ =404;
    }

    # Logging
    access_log /dev/stdout;
    error_log /dev/stderr;
}
EOF
else
	echo "SSL is deactivated and/or you are using a custom config."
	# HTTP only configuration
	cat >/etc/nginx/sites-enabled/default.conf <<EOF
server {
    listen 80;
    server_name ${website_name} _;

    root ${webrootdocker};
    index index.html index.htm index.php;

    # PHP-FPM configuration
    location ~ \.php$ {
        fastcgi_pass 127.0.0.1:9000;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME \$document_root\$fastcgi_script_name;
        include fastcgi_params;
    }

    # Static files
    location / {
        try_files \$uri \$uri/ =404;
    }

    # Logging
    access_log /dev/stdout;
    error_log /dev/stderr;
}
EOF
fi

# Enable nginx_status for monitoring
cat >/etc/nginx/sites-enabled/status.conf <<EOF
server {
    listen 8080;
    server_name localhost;
    location /nginx_status {
        stub_status on;
        access_log off;
        allow 127.0.0.1;
        allow 172.30.0.0/16;
        deny all;
    }
}
EOF

# Include sites-enabled in main nginx.conf
if ! grep -q "include /etc/nginx/sites-enabled" /etc/nginx/nginx.conf; then
	# Add include directive in http block
	# Check for active include directives (ignore comments by requiring start of line anchor with optional space)
	if grep -E -q "^[[:space:]]*include[[:space:]]+/etc/nginx/http\.d/\*\.conf;" /etc/nginx/nginx.conf; then
		sed -i -E '/^[[:space:]]*include[[:space:]]+\/etc\/nginx\/http\.d\/\*\.conf;/a\    include /etc/nginx/sites-enabled/*.conf;' /etc/nginx/nginx.conf
	elif grep -E -q "^[[:space:]]*include[[:space:]]+/etc/nginx/conf\.d/\*\.conf;" /etc/nginx/nginx.conf; then
		sed -i -E '/^[[:space:]]*include[[:space:]]+\/etc\/nginx\/conf\.d\/\*\.conf;/a\    include /etc/nginx/sites-enabled/*.conf;' /etc/nginx/nginx.conf
	else
		# Fallback: find http block, handling potential whitespace
		sed -i -E '/^http[[:space:]]*\{/a\    include /etc/nginx/sites-enabled/*.conf;' /etc/nginx/nginx.conf
	fi
fi

if [ "$default_conf" = "get_config" ]; then
	if [ -f /etc/nginx/sites-enabled/default.conf ]; then
		mkdir -p /etc/nginx/sites-enabled
		cp /etc/nginx/sites-enabled/default.conf /share/nginx-default.conf
		echo "You have requested a copy of the nginx config. You can now find it at /share/nginx-default.conf ."
	fi
	if [ -f /etc/nginx/nginx.conf ]; then
		cp /etc/nginx/nginx.conf /share/nginx.conf
		echo "You have requested a copy of the nginx config. You can now find it at /share/nginx.conf ."
	fi
	if [ "$default_ssl_conf" != "get_config" ]; then
		echo "Exiting now..."
		exit 0
	fi
fi

if [[ ! $default_conf =~ ^(default|get_config)$ ]]; then
	if [ -f "$default_conf" ]; then
		if [ ! -d /etc/nginx/sites-enabled ]; then
			mkdir -p /etc/nginx/sites-enabled
		fi
		if [ -f /etc/nginx/sites-enabled/default.conf ]; then
			rm -f /etc/nginx/sites-enabled/default.conf
		fi
		cp -rf "$default_conf" /etc/nginx/sites-enabled/default.conf
		echo "Your custom nginx config at $default_conf will be used."
	else
		echo "Can't find your custom default.conf file $default_conf - be sure you have chosen the full path. Exiting now..."
		exit 1
	fi
fi

if [ "$default_ssl_conf" = "get_config" ]; then
	if [ -f /etc/nginx/sites-enabled/default-ssl.conf ]; then
		cp /etc/nginx/sites-enabled/default-ssl.conf /share/nginx-default-ssl.conf
		echo "You have requested a copy of the nginx ssl config. You can now find it at /share/nginx-default-ssl.conf ."
	fi
	echo "Exiting now..."
	exit 0
fi

if [ "$default_ssl_conf" != "default" ]; then
	if [ -f "$default_ssl_conf" ]; then
		if [ ! -d /etc/nginx/sites-enabled ]; then
			mkdir -p /etc/nginx/sites-enabled
		fi
		if [ -f /etc/nginx/sites-enabled/default-ssl.conf ]; then
			rm -f /etc/nginx/sites-enabled/default-ssl.conf
		fi
		cp -rf "$default_ssl_conf" /etc/nginx/sites-enabled/default-ssl.conf
		echo "Your custom nginx config at $default_ssl_conf will be used."
	else
		echo "Can't find your custom default-ssl.conf file $default_ssl_conf - be sure you have chosen the full path. Exiting now..."
		exit 1
	fi
fi

mkdir -p /usr/lib/php85/modules/opcache

# Configure PHP-FPM
mkdir -p /etc/php85/php-fpm.d

# Ensure PHP-FPM listens on TCP socket (needed for nginx)
if [ ! -f /etc/php85/php-fpm.d/www.conf ]; then
	# Create minimal www.conf if it doesn't exist
	cat >/etc/php85/php-fpm.d/www.conf <<'PHPFPM_EOF'
[www]
user = www-data
group = www-data
listen = 127.0.0.1:9000
PHPFPM_EOF
else
	# File exists - check if listen directive is present
	if grep -q "^listen\s*=" /etc/php85/php-fpm.d/www.conf; then
		# Replace existing listen directive
		sed -i 's/^listen\s*=.*/listen = 127.0.0.1:9000/' /etc/php85/php-fpm.d/www.conf
	else
		# Append listen directive if not present
		echo "listen = 127.0.0.1:9000" >>/etc/php85/php-fpm.d/www.conf
	fi
	# Ensure user/group are set to www-data in existing config
	if grep -q "^user\s*=" /etc/php85/php-fpm.d/www.conf; then
		sed -i 's/^user\s*=.*/user = www-data/' /etc/php85/php-fpm.d/www.conf
	else
		sed -i '/^\[www\]/a user = www-data' /etc/php85/php-fpm.d/www.conf
	fi
	if grep -q "^group\s*=" /etc/php85/php-fpm.d/www.conf; then
		sed -i 's/^group\s*=.*/group = www-data/' /etc/php85/php-fpm.d/www.conf
	else
		sed -i '/^user = www-data/a group = www-data' /etc/php85/php-fpm.d/www.conf
	fi
fi

# Ensure fastcgi_params exists (should be in nginx package, but verify)
if [ ! -f /etc/nginx/fastcgi_params ]; then
	cat >/etc/nginx/fastcgi_params <<'FASTCGI_EOF'
fastcgi_param  QUERY_STRING       $query_string;
fastcgi_param  REQUEST_METHOD    $request_method;
fastcgi_param  CONTENT_TYPE      $content_type;
fastcgi_param  CONTENT_LENGTH    $content_length;

fastcgi_param  SCRIPT_NAME       $fastcgi_script_name;
fastcgi_param  REQUEST_URI       $request_uri;
fastcgi_param  DOCUMENT_URI      $document_uri;
fastcgi_param  DOCUMENT_ROOT    $document_root;
fastcgi_param  SERVER_PROTOCOL  $server_protocol;
fastcgi_param  REQUEST_SCHEME   $scheme;
fastcgi_param  HTTPS            $https if_not_empty;

fastcgi_param  GATEWAY_INTERFACE  CGI/1.1;
fastcgi_param  SERVER_SOFTWARE    nginx/$nginx_version;

fastcgi_param  REMOTE_ADDR        $remote_addr;
fastcgi_param  REMOTE_PORT        $remote_port;
fastcgi_param  SERVER_ADDR        $server_addr;
fastcgi_param  SERVER_PORT        $server_port;
fastcgi_param  SERVER_NAME        $server_name;

# PHP only, required if PHP was built with --enable-force-cgi-redirect
fastcgi_param  REDIRECT_STATUS    200;
FASTCGI_EOF
fi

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
		}
	EOF
	bashio::log.info "Stream Gateway listening on port ${sg_port}"
fi

# Wealth & Portfolio Hub UI (optional)
if bashio::config.true 'wealth_ui.enabled'; then
	wu_base_path=$(bashio::config 'wealth_ui.base_path' '/wealth')
	wu_port=$(bashio::config 'wealth_ui.port' '0')
	wu_db_host=$(bashio::config 'wealth_ui.db_host' 'core-mariadb')
	wu_db_port=$(bashio::config 'wealth_ui.db_port' '3306')
	wu_db_name=$(bashio::config 'wealth_ui.db_name' 'fints_wealth')
	wu_db_user=$(bashio::config 'wealth_ui.db_user' 'fints')
	wu_db_pass=$(bashio::config 'wealth_ui.db_password' '')
	wu_ref=$(bashio::config 'wealth_ui.github_ref' 'main')

	bashio::log.info "Installing Wealth & Portfolio Hub UI (base_path=${wu_base_path})..."
	wu_script="/tmp/install_wealth_ui.sh"
	if curl -fsSL "https://raw.githubusercontent.com/FaserF/ha-fints/${wu_ref}/scripts/install_ui.sh" -o "$wu_script"; then
		chmod +x "$wu_script"
		bash "$wu_script" --install \
			--target-dir /var/www/wealth-ui \
			--base-path "$wu_base_path" \
			--port "$wu_port" \
			--snippet-path /etc/nginx/snippets/wealth_ui.conf \
			--server-conf-dir /etc/nginx/sites-enabled \
			--php-fpm 127.0.0.1:9000 \
			--db-host "$wu_db_host" \
			--db-port "$wu_db_port" \
			--db-name "$wu_db_name" \
			--db-user "$wu_db_user" \
			--db-pass "$wu_db_pass" \
			--ha-url "http://supervisor/core" \
			--ha-token "${SUPERVISOR_TOKEN:-}" \
			--github-ref "$wu_ref"
		rm -f "$wu_script"

		# Ensure PHP-FPM inherits SUPERVISOR_TOKEN for HA API calls
		if [ -f /etc/php85/php-fpm.d/www.conf ]; then
			sed -i 's/^;*clear_env\s*=.*/clear_env = no/' /etc/php85/php-fpm.d/www.conf
		fi

		# If default.conf has a server-level HTTPS redirect, scope it to location / so Ingress /wealth/ works on port 80
		if [ -f /etc/nginx/sites-enabled/default.conf ] && grep -q "return 301 https://" /etc/nginx/sites-enabled/default.conf; then
			if ! grep -q "location /" /etc/nginx/sites-enabled/default.conf; then
				sed -i 's|^[[:space:]]*return 301 https://.*|    location / { return 301 https://\$host\$request_uri; }|' /etc/nginx/sites-enabled/default.conf
			fi
		fi

		# Inject snippet into active server configs without disturbing existing sites/proxies
		for conf in /etc/nginx/sites-enabled/default.conf /etc/nginx/sites-enabled/default-ssl.conf; do
			if [ -f "$conf" ] && ! grep -q "wealth_ui.conf" "$conf"; then
				sed -i '$i\    include /etc/nginx/snippets/wealth_ui.conf;' "$conf"
			fi
		done
	else
		bashio::log.warning "Failed to download install_ui.sh from GitHub (${wu_ref}); skipping Wealth UI."
	fi
else
	rm -rf /var/www/wealth-ui /etc/nginx/snippets/wealth_ui.conf /etc/nginx/sites-enabled/wealth_ui_server.conf
fi

echo "Here is your web file architecture."
ls -l "$webrootdocker"

# Verify Nginx configuration
if ! nginx -t; then
	echo "❌ Nginx configuration Check Failed!"
	echo "Dump of /etc/nginx/nginx.conf:"
	cat /etc/nginx/nginx.conf
	if [ -f /etc/nginx/sites-enabled/default.conf ]; then
		echo "Dump of /etc/nginx/sites-enabled/default.conf:"
		cat /etc/nginx/sites-enabled/default.conf
	fi
	exit 1
fi
