# shellcheck shell=bash
# Pterodactyl Panel default location, node, and Wings config helpers.

pterodactyl_setup_wings() {
	# Check if default location and node should be created
	# This runs after migrations to ensure tables exist
	# Note: This is a "nice to have" feature - errors are logged but don't stop the App from starting
	bashio::log.info "Checking if default location and node need to be created..."

	# Wait a moment for database to be fully ready after migrations
	sleep 3

	# Initialize variables
	LOCATIONS_TABLE_EXISTS="0"
	NODES_TABLE_EXISTS="0"
	LOCATION_COUNT="0"
	NODE_COUNT="0"

	# Check if locations and nodes tables exist first
	export MYSQL_PWD="${password_mariadb}"

	# Test database connection first
	if ! mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT 1;" >/dev/null 2>&1; then
		bashio::log.warning "⚠ Cannot connect to database. Skipping automatic location/node creation."
		unset MYSQL_PWD
	else
		LOCATIONS_TABLE_EXISTS=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '${db}' AND table_name = 'locations';" 2>/dev/null | tail -n 1 || echo "0")
		NODES_TABLE_EXISTS=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '${db}' AND table_name = 'nodes';" 2>/dev/null | tail -n 1 || echo "0")

		bashio::log.info "Table existence check: locations=${LOCATIONS_TABLE_EXISTS}, nodes=${NODES_TABLE_EXISTS}"

		if [ "$LOCATIONS_TABLE_EXISTS" = "0" ] || [ "$NODES_TABLE_EXISTS" = "0" ]; then
			bashio::log.warning "⚠ Locations or Nodes tables don't exist yet. Skipping automatic creation."
			bashio::log.warning "This is normal on first start - tables will be created by migrations."
			unset MYSQL_PWD
		else
			# Tables exist, check counts
			LOCATION_COUNT=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM locations;" 2>/dev/null | tail -n 1 || echo "0")
			NODE_COUNT=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM nodes;" 2>/dev/null | tail -n 1 || echo "0")
			unset MYSQL_PWD

			bashio::log.info "Current database state: Locations=${LOCATION_COUNT}, Nodes=${NODE_COUNT}"
		fi
	fi

	# Create default location and node if they don't exist
	# This is optional - errors are logged but don't stop the App
	if [ "$LOCATIONS_TABLE_EXISTS" != "0" ] && [ "$NODES_TABLE_EXISTS" != "0" ] && { [ "$LOCATION_COUNT" = "0" ] || [ "$NODE_COUNT" = "0" ]; }; then
		bashio::log.info "Location or Node count is 0, attempting to create default location and node for Wings (optional feature)..."

		# Extract FQDN and scheme from APP_URL
		APP_URL_HOST="${APP_URL#http://}"
		APP_URL_HOST="${APP_URL_HOST#https://}"
		APP_URL_HOST="${APP_URL_HOST%%/*}"

		# Determine scheme and port
		if [[ "$APP_URL" == https://* ]]; then
			SCHEME="https"
			# Extract port from APP_URL if present, otherwise use default 443
			if [[ "$APP_URL_HOST" == *:* ]]; then
				WINGS_PORT="${APP_URL_HOST##*:}"
				WINGS_FQDN="${APP_URL_HOST%:*}"
			else
				WINGS_PORT="443"
				WINGS_FQDN="$APP_URL_HOST"
			fi
		else
			SCHEME="http"
			# Extract port from APP_URL if present, otherwise use default 80
			if [[ "$APP_URL_HOST" == *:* ]]; then
				WINGS_PORT="${APP_URL_HOST##*:}"
				WINGS_FQDN="${APP_URL_HOST%:*}"
			else
				WINGS_PORT="80"
				WINGS_FQDN="$APP_URL_HOST"
			fi
		fi

		# Default Wings daemon port (can be changed in Wings config)
		DAEMON_LISTEN="8080"
		DAEMON_SFTP="2022"

		# File directories - use /share/pterodactyl for persistent storage
		DATA_DIR="/share/pterodactyl"

		bashio::log.info "Configuring default location and node:"
		bashio::log.info "  FQDN: ${WINGS_FQDN}"
		bashio::log.info "  Scheme: ${SCHEME}"
		bashio::log.info "  Port: ${WINGS_PORT}"
		bashio::log.info "  Daemon Listen: ${DAEMON_LISTEN}"
		bashio::log.info "  Data Directory: ${DATA_DIR}"

		cat <<EOF >/tmp/setup_location_node.php
<?php
require '/var/www/html/vendor/autoload.php';
\$app = require '/var/www/html/bootstrap/app.php';
\$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Pterodactyl\Models\Location;
use Pterodactyl\Models\Node;
use Illuminate\Support\Str;
use Ramsey\Uuid\Uuid;

try {
    // Create or get default location
    \$location = Location::firstOrCreate([
        'short' => 'default',
    ], [
        'long' => 'Default Location',
    ]);

    echo "Location ID: " . \$location->id . "\n";

    // Check if default node exists
    \$node = Node::where('name', 'Default Node')->first();
    if (!\$node) {
        \$node = new Node();
        \$node->forceFill([
            'name' => 'Default Node',
            'location_id' => \$location->id,
            'fqdn' => '${WINGS_FQDN}',
            'scheme' => '${SCHEME}',
            'memory' => 1024,
            'memory_overallocate' => 0,
            'disk' => 10240,
            'disk_overallocate' => 0,
            'upload_size' => 100,
            'daemon_sftp' => ${DAEMON_SFTP},
            'daemon_listen' => ${DAEMON_LISTEN},
            'uuid' => Uuid::uuid4()->toString(),
            'daemon_token' => Str::random(Node::DAEMON_TOKEN_LENGTH),
            'daemon_token_id' => Str::random(Node::DAEMON_TOKEN_ID_LENGTH),
            'public' => 1,
            'maintenance_mode' => 0,
        ]);
        \$node->save();
        echo "Node created with UUID: " . \$node->uuid . "\n";
        echo "Node FQDN: " . \$node->fqdn . "\n";
        echo "Node Scheme: " . \$node->scheme . "\n";
    } else {
        // Update existing node with correct FQDN and scheme
        \$node->fqdn = '${WINGS_FQDN}';
        \$node->scheme = '${SCHEME}';
        \$node->daemon_listen = ${DAEMON_LISTEN};
        \$node->daemon_sftp = ${DAEMON_SFTP};
        \$node->save();
        echo "Node updated with UUID: " . \$node->uuid . "\n";
        echo "Node FQDN: " . \$node->fqdn . "\n";
        echo "Node Scheme: " . \$node->scheme . "\n";
    }

    // Generate Wings configuration
    \$config = \$app->make(\Pterodactyl\Services\Nodes\NodeConfigurationService::class)->handle(\$node);

    // Update file paths in config to use persistent storage
    \$config['system']['data'] = '${DATA_DIR}/servers';
    \$config['system']['backup_directory'] = '${DATA_DIR}/backups';
    \$config['system']['log_directory'] = '${DATA_DIR}/logs';

    echo \Symfony\Component\Yaml\Yaml::dump(\$config);
} catch (\Exception \$e) {
    echo "ERROR: " . \$e->getMessage() . "\n";
    exit(1);
}
EOF

		# Run the script - errors are logged but don't stop the App
		if su-exec nginx php /tmp/setup_location_node.php >/share/pterodactyl/config.yml 2>&1; then
			if [ -s /share/pterodactyl/config.yml ] && ! grep -q "^ERROR:" /share/pterodactyl/config.yml 2>/dev/null; then
				bashio::log.info "✓ Default location and node created successfully"
				bashio::log.info "✓ Wings configuration generated at /share/pterodactyl/config.yml"
			else
				bashio::log.warning "⚠ Failed to generate Wings configuration (this is optional)"
				if [ -s /share/pterodactyl/config.yml ]; then
					bashio::log.warning "Error details:"
					grep "^ERROR:" /share/pterodactyl/config.yml 2>/dev/null || cat /share/pterodactyl/config.yml | head -5
				fi
			fi
		else
			bashio::log.warning "⚠ Failed to create default location and node (this is optional)"
			bashio::log.warning "You can create them manually in the Panel web interface"
			if [ -s /share/pterodactyl/config.yml ]; then
				bashio::log.warning "Error output:"
				cat /share/pterodactyl/config.yml | head -10
			fi
		fi
		rm -f /tmp/setup_location_node.php
	elif [ ! -f /share/pterodactyl/config.yml ]; then
		# If location/node exist but config.yml doesn't, regenerate it
		bashio::log.info "Regenerating Wings configuration from existing node..."
		cat <<'EOF' >/tmp/generate_config.php
<?php
try {
    require '/var/www/html/vendor/autoload.php';
    $app = require '/var/www/html/bootstrap/app.php';
    $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

    use Pterodactyl\Models\Node;

    $node = Node::first();
    if ($node) {
        $config = $app->make(\Pterodactyl\Services\Nodes\NodeConfigurationService::class)->handle($node);

        // Update file paths in config to use persistent storage
        $config['system']['data'] = '/share/pterodactyl/servers';
        $config['system']['backup_directory'] = '/share/pterodactyl/backups';
        $config['system']['log_directory'] = '/share/pterodactyl/logs';

        echo \Symfony\Component\Yaml\Yaml::dump($config);
    } else {
        echo "# No nodes found\n";
    }
} catch (\Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
    exit(1);
}
EOF

		if su-exec nginx php /tmp/generate_config.php >/share/pterodactyl/config.yml 2>&1; then
			if [ -s /share/pterodactyl/config.yml ] && ! grep -q "^ERROR:" /share/pterodactyl/config.yml 2>/dev/null; then
				bashio::log.info "✓ Wings configuration regenerated successfully"
			else
				bashio::log.warning "⚠ Failed to regenerate Wings configuration (this is optional)"
			fi
		else
			bashio::log.warning "⚠ Failed to regenerate Wings configuration (this is optional)"
		fi
		rm -f /tmp/generate_config.php
	else
		bashio::log.info "Location and Node already exist (Locations=${LOCATION_COUNT}, Nodes=${NODE_COUNT})"
		bashio::log.info "Wings configuration already exists at /share/pterodactyl/config.yml"
	fi

	# Create required directories for Wings
	mkdir -p /share/pterodactyl/servers /share/pterodactyl/backups /share/pterodactyl/logs
	chown -R nginx:nginx /share/pterodactyl 2>/dev/null || true
	bashio::log.info "Created Wings data directories:"
	bashio::log.info "  Servers: /share/pterodactyl/servers"
	bashio::log.info "  Backups: /share/pterodactyl/backups"
	bashio::log.info "  Logs: /share/pterodactyl/logs"
}
