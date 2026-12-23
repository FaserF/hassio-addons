# shellcheck shell=bash
# WordPress Nginx configuration and startup summary helpers.

wordpress_configure_nginx() {
	# Configure nginx based on SSL settings
	bashio::log.info "Configuring nginx..."

	# Remove old ingress.conf to avoid conflicts
	if [ -f /etc/nginx/http.d/ingress.conf ]; then
		rm -f /etc/nginx/http.d/ingress.conf
		bashio::log.info "Removed old ingress.conf"
	fi

	# Create .well-known directory for Let's Encrypt if using HTTPS
	mkdir -p /var/www/wordpress/.well-known

	# Map Bashio log_level to Nginx log_level
	# Bashio: trace, debug, info, notice, warning, error, fatal
	# Nginx: debug, info, notice, warn, error, crit, alert, emerg
	if ! BASHIO_LOG_LEVEL=$(bashio::config 'log_level') || [ -z "$BASHIO_LOG_LEVEL" ]; then
		bashio::log.warning "Failed to fetch log_level configuration. Using default: info"
		BASHIO_LOG_LEVEL="info"
	fi
	NGINX_LOG_LEVEL="warn"

	case "${BASHIO_LOG_LEVEL}" in
	trace | debug)
		NGINX_LOG_LEVEL="debug"
		;;
	info | notice)
		NGINX_LOG_LEVEL="info"
		;;
	warning | warn)
		NGINX_LOG_LEVEL="warn"
		;;
	error)
		NGINX_LOG_LEVEL="error"
		;;
	fatal)
		NGINX_LOG_LEVEL="crit"
		;;
	*)
		NGINX_LOG_LEVEL="warn"
		;;
	esac

	bashio::log.info "Setting Nginx log level to: ${NGINX_LOG_LEVEL}"
	# Updates the error_log directive in nginx.conf
	sed -i "s/error_log \/var\/log\/nginx\/error.log .*/error_log \/var\/log\/nginx\/error.log ${NGINX_LOG_LEVEL};/" /etc/nginx/nginx.conf

	# Checks if SSL certificate and key exists, otherwise default to http traffic
	if bashio::config.true 'ssl'; then
		if [ ! -f "${SSL_CERT}" ] || [ ! -f "${SSL_CERT_KEY}" ]; then
			bashio::log.error "SSL disabled: Certificate or key file not found!"
			bashio::log.error "Make sure ${SSL_CERT} and ${SSL_CERT_KEY} exist."
			bashio::log.error "Reverting to HTTP."
			cat /etc/nginx/templates/http.conf >/etc/nginx/http.d/default.conf
		else
			bashio::log.info "SSL has been enabled. Setting nginx settings for SSL usage with ${SSL_CERT} and ${SSL_CERT_KEY}."

			# Prepare redirect target for HTTP -> HTTPS redirection
			# We need to extract scheme://host:port from WORDPRESS_URL to ensure redirects go to the correct port
			REDIRECT_URIPART="${WORDPRESS_URL#*://}"
			REDIRECT_HOSTPORT="${REDIRECT_URIPART%%/*}"
			REDIRECT_SCHEME="${WORDPRESS_URL%%://*}"
			WORDPRESS_HTTP_REDIRECT_TARGET="${REDIRECT_SCHEME}://${REDIRECT_HOSTPORT}"

			# Use envsubst to replace SSL_CERT, SSL_CERT_KEY and WORDPRESS_HTTP_REDIRECT_TARGET variables
			export SSL_CERT SSL_CERT_KEY WORDPRESS_HTTP_REDIRECT_TARGET
			# shellcheck disable=SC2016
			envsubst '${SSL_CERT} ${SSL_CERT_KEY} ${WORDPRESS_HTTP_REDIRECT_TARGET}' </etc/nginx/templates/https.conf >/etc/nginx/http.d/default.conf
		fi
	else
		bashio::log.info "SSL is disabled, using HTTP."
		cat /etc/nginx/templates/http.conf >/etc/nginx/http.d/default.conf
	fi

	# Verify nginx configuration
	if nginx -t 2>&1; then
		bashio::log.info "Nginx configuration is valid."
		bashio::log.info "Nginx configuration file created at /etc/nginx/http.d/default.conf"
	else
		bashio::log.error "Nginx configuration test failed!"
		bashio::log.error "Configuration file content:"
		cat /etc/nginx/http.d/default.conf || true
		exit 1
	fi

	# Log access information
	if bashio::config.true 'ssl'; then
		bashio::log.info "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
		bashio::log.info "WordPress is accessible via:"
		bashio::log.info "  HTTPS: https://<your-home-assistant-ip>:8449"
		bashio::log.info "  HTTP:  http://<your-home-assistant-ip>:8099 (redirects to HTTPS)"
		bashio::log.info "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	else
		bashio::log.info "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
		bashio::log.info "WordPress is accessible via:"
		bashio::log.info "  HTTP:  http://<your-home-assistant-ip>:8099"
		bashio::log.info ""
		bashio::log.info "Current WordPress URL: ${WORDPRESS_URL:-not set}"
		bashio::log.info "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	fi

	# Verify nginx configuration file exists
	if [ ! -f /etc/nginx/http.d/default.conf ]; then
		bashio::log.error "Nginx configuration file not found at /etc/nginx/http.d/default.conf!"
		bashio::log.error "This should have been created during initialization."
		exit 1
	fi

	bashio::log.info "Nginx and PHP-FPM services will be started by s6-overlay."
	bashio::log.info ""
	bashio::log.info "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	bashio::log.info "Troubleshooting:"
	bashio::log.info "  If you cannot access WordPress, check:"
	bashio::log.info "  1. Port 8099 (HTTP) or 8449 (HTTPS) is accessible"
	bashio::log.info "  2. WordPress URL is correctly set: ${WORDPRESS_URL:-not set}"
	bashio::log.info "  3. Nginx and PHP-FPM are running (check service logs)"
	bashio::log.info "  4. Try accessing: http://<your-home-assistant-ip>:8099"
	bashio::log.info "  5. Check nginx error logs: /var/log/nginx/error.log"
	bashio::log.info "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

	# Warning if wordpress_url doesn't match SSL setting
	# Get wordpress_url if not already set
	if [ -z "${WORDPRESS_URL:-}" ]; then
		WORDPRESS_URL=$(bashio::config 'wordpress_url' || echo "")
	fi

	if [ -n "${WORDPRESS_URL}" ] && [ "${WORDPRESS_URL}" != "null" ]; then
		if bashio::config.true 'ssl' && [[ "${WORDPRESS_URL}" == http://* ]]; then
			bashio::log.warning "SSL is enabled, but wordpress_url starts with http://. Consider changing it to https://."
		elif ! bashio::config.true 'ssl' && [[ "${WORDPRESS_URL}" == https://* ]]; then
			bashio::log.warning "SSL is disabled, but wordpress_url starts with https://. Consider changing it to http://."
		fi
	fi
}
