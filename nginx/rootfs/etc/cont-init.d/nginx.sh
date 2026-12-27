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

bashio::log.info "Setting Nginx log level to: ${nginx_log_level}"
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
	bashio::log.info "You have requested a copy of the php.ini file. You will now find your copy at /share/nginxApp_php.ini"
	bashio::log.info "App will now be stopped. Please remove the config option and change it to the name of your new config file (for example /share/php.ini)"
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
	bashio::log.info "Detected custom init commands. Running them now."
	while read -r cmd; do
		# Skip empty or '[]' placeholder (often provided by automated tests)
		if [ -z "$cmd" ] || [ "$cmd" = "[]" ]; then
			continue
		fi
		eval "${cmd}" ||
			bashio::exit.nok "Failed executing init command: ${cmd}"
	done <<<"$(bashio::config 'init_commands')"
fi

# shellcheck source=/dev/null
. "/usr/local/lib/nginx/web_setup.sh"
# shellcheck source=/dev/null
. "/usr/local/lib/nginx/features.sh"

nginx_setup_webroot_and_php
nginx_configure_sites
nginx_configure_php_fpm_and_fastcgi
nginx_configure_stream_gateway
nginx_configure_oauth2_proxy
nginx_configure_public_microcache_proxies

# Remove legacy wealth_ui artifacts if present
rm -rf /var/www/wealth-ui /etc/nginx/snippets/wealth_ui.conf /etc/nginx/sites-enabled/wealth_ui_server.conf

/usr/local/bin/setup_cloud_mount.sh

bashio::log.info "Here is your web file architecture."
ls -l "$webrootdocker"

# Verify Nginx configuration
if ! nginx -t; then
	bashio::log.info "❌ Nginx configuration Check Failed!"
	bashio::log.info "Dump of /etc/nginx/nginx.conf:"
	cat /etc/nginx/nginx.conf
	if [ -f /etc/nginx/sites-enabled/default.conf ]; then
		bashio::log.info "Dump of /etc/nginx/sites-enabled/default.conf:"
		cat /etc/nginx/sites-enabled/default.conf
	fi
	exit 1
fi
