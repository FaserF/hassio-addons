#!/bin/bash
set -eo pipefail

# Generate a random Supervisor token for this run
SUPERVISOR_TOKEN="$(openssl rand -hex 16)"
echo "SUPERVISOR_TOKEN=$SUPERVISOR_TOKEN" >>"$GITHUB_ENV"

# Create network
docker network create ha-test-net 2>/dev/null || true

# Create data directories
mkdir -p /tmp/ha-data/apps/local
mkdir -p /tmp/ha-data/addons
ln -sfn /tmp/ha-data/apps/local /tmp/ha-data/addons/local 2>/dev/null || mkdir -p /tmp/ha-data/addons/local
mkdir -p /tmp/ha-data/config
mkdir -p /tmp/ha-data/share
mkdir -p /tmp/ha-data/media
mkdir -p /tmp/ha-data/ssl

# Generate dummy SSL certs for universal support
openssl req -new -newkey rsa:2048 -days 365 -nodes -x509 \
	-subj "/C=US/ST=Denial/L=Springfield/O=Dis/CN=www.example.com" \
	-keyout /tmp/ha-data/ssl/privkey.pem \
	-out /tmp/ha-data/ssl/fullchain.pem

# Generate dummy Pterodactyl config to prevent startup hang in CI
mkdir -p /tmp/ha-data/share/pterodactyl
echo 'token: "example"' >/tmp/ha-data/share/pterodactyl/config.yml
chmod -R 777 /tmp/ha-data/share

# Copy Apps to local apps directory
# NOTE: .unsupported Apps are excluded - they are built locally from unsupported branch
IFS=',' read -ra App_ARRAY <<<"$INGRESS_APPS"
for App in "${App_ARRAY[@]}"; do
	App="$(echo "$App" | xargs)" # trim whitespace

	# Skip .unsupported and .dev Apps - they should not be tested here
	if [[ "$App" == .unsupported/* ]] || [[ "$App" == .unsupported* ]] || [ -d "./.unsupported/$App" ] || [[ "$App" == .dev/* ]] || [[ "$App" == .dev* ]] || [ -d "./.dev/$App" ]; then
		echo "⏭️ Skipping .unsupported / .dev App: $App"
		continue
	fi

	if [ -d "./$App" ]; then
		echo "Copying $App to local apps..."
		cp -r "./$App" "/tmp/ha-data/apps/local/"

		# Strip 'image' key to force local build
		# Use tr to remove potential carriage returns from CRLF files
		DEST_DIR="/tmp/ha-data/apps/local/$(basename "$App")"
		# Supervisor DinD test container lacks apparmor_parser, so remove staged
		# apparmor.txt there; profiles are validated by tests/test_apparmor_profiles.py.
		if [ -f "$DEST_DIR/apparmor.txt" ]; then
			echo "Removing staged apparmor.txt from $DEST_DIR (Supervisor DinD has no apparmor_parser)..."
			rm -f "$DEST_DIR/apparmor.txt"
		fi
		if [ -f "$DEST_DIR/config.yaml" ]; then
			echo "Stripping 'image' key from $DEST_DIR/config.yaml to force local build..."
			# Robust line removal that handles CRLF
			sed -i '/^[[:space:]]*image:/d' "$DEST_DIR/config.yaml"
			tr -d '\r' <"$DEST_DIR/config.yaml" >"$DEST_DIR/config.yaml.tmp" && mv "$DEST_DIR/config.yaml.tmp" "$DEST_DIR/config.yaml"
		fi
		# Inject GH_TOKEN into the ephemeral staged web/.npmrc so Supervisor's
		# non-BuildKit local build can fetch public @faserf/* packages from npm.pkg.github.com.
		if [ -n "${GH_TOKEN:-}" ] && [ -f "$DEST_DIR/web/.npmrc" ]; then
			DEST_NPMRC="$DEST_DIR/web/.npmrc" python3 -c '
import os, pathlib
p = pathlib.Path(os.environ["DEST_NPMRC"])
txt = p.read_text(encoding="utf-8")
if "${NODE_AUTH_TOKEN}" in txt:
    p.write_text(txt.replace("${NODE_AUTH_TOKEN}", os.environ["GH_TOKEN"]), encoding="utf-8")
'
			echo "Configured ephemeral auth in staged $DEST_DIR/web/.npmrc"
		fi

		# Remap common ports that might conflict in CI
		if [ -f "$DEST_DIR/config.yaml" ]; then
			if grep -qE '(^|[[:space:]:])8080([[:space:]]|$)' "$DEST_DIR/config.yaml"; then
				echo "Remapping port 8080 to 8880 to avoid CI conflicts..."
				sed -i -E 's/(^|[[:space:]:])8080([[:space:]]|$)/\18880\2/g' "$DEST_DIR/config.yaml"
			fi
			if grep -qE '(^|[[:space:]:])2022([[:space:]]|$)' "$DEST_DIR/config.yaml"; then
				echo "Remapping port 2022 to 2028 to avoid CI conflicts..."
				sed -i -E 's/(^|[[:space:]:])2022([[:space:]]|$)/\12028\2/g' "$DEST_DIR/config.yaml"
			fi
			# HA 2026.8+ defaults to port 80/443 - remap addon host ports to avoid conflict
			if grep -qE '80/tcp:[[:space:]]*80([[:space:]]|$)' "$DEST_DIR/config.yaml"; then
				echo "Remapping host port 80 to 8880 to avoid HA port conflict..."
				sed -i -E 's/(80\/tcp:[[:space:]]*)80([[:space:]]|$)/\18880\2/g' "$DEST_DIR/config.yaml"
			fi
			if grep -qE '443/tcp:[[:space:]]*443([[:space:]]|$)' "$DEST_DIR/config.yaml"; then
				echo "Remapping host port 443 to 8443 to avoid HA port conflict..."
				sed -i -E 's/(443\/tcp:[[:space:]]*)443([[:space:]]|$)/\18443\2/g' "$DEST_DIR/config.yaml"
			fi

		fi
	else
		echo "Warning: App $App not found"
	fi
done

echo "✅ Successfully staged all local add-ons."

# Create log file for debugging
touch /tmp/supervisor.log

# Start the devcontainer with Supervisor
# Ensure standard share directory exists
mkdir -p /tmp/ha-data/share
mkdir -p /tmp/ha-data/media

# Clean up stale Docker volume from previous cancelled runs to prevent DinD corruption
docker volume rm ha-supervisor-storage 2>/dev/null || true

# We use -t to satisfy stty requirements and sleep infinity as PID 1 for stability
# Using DinD (Docker-in-Docker) model - removed host socket linkage
echo "🐳 Starting Home Assistant Supervisor devcontainer..."

docker run -d -t \
	--name ha-supervisor-test \
	--privileged \
	--network ha-test-net \
	-p "${HA_PORT}:7123" \
	-v /tmp/ha-data/apps/local:/mnt/supervisor/apps/local \
	-v /tmp/ha-data/config:/mnt/supervisor/homeassistant \
	--mount type=bind,source=/tmp/ha-data/share,target=/mnt/supervisor/share,bind-propagation=rslave \
	--mount type=bind,source=/tmp/ha-data/media,target=/mnt/supervisor/media,bind-propagation=shared \
	--mount type=bind,source=/tmp/ha-data/ssl,target=/mnt/supervisor/ssl \
	-v ha-supervisor-storage:/var/lib/docker \
	-e SUPERVISOR_SHARE_DATA=1 \
	-e SUPERVISOR_MACHINE=generic-x86-64 \
	-e SUPERVISOR_DEV=1 \
	-e SUPERVISOR_TOKEN="$SUPERVISOR_TOKEN" \
	"$DEVCONTAINER_IMAGE" \
	sleep infinity

# Verify container is actually running
CONTAINER_STATUS="$(docker inspect -f '{{.State.Status}}' ha-supervisor-test 2>/dev/null || echo 'not found')"
if [ "$CONTAINER_STATUS" != "running" ]; then
	echo "❌ Container failed to start (Status: $CONTAINER_STATUS)"
	docker inspect ha-supervisor-test 2>/dev/null | jq '.[] | {State, Config: {Entrypoint, Cmd}}' || true
	docker logs ha-supervisor-test 2>&1 || true
	echo "supervisor_ready=false" >>"$GITHUB_OUTPUT"
	exit 1
fi
echo "✅ Container running (PID $(docker inspect -f '{{.State.Pid}}' ha-supervisor-test))"

# Prepare environment: remove debugpy to avoid port conflicts and ensure backward-compatible paths
echo "🔧 Preparing container environment..."
docker exec ha-supervisor-test bash -c "
  echo '127.0.0.1 supervisor hassio' >> /etc/hosts || true
  find /usr/local/lib -name debugpy -type d -exec rm -rf {} + 2>/dev/null || true
  mkdir -p /mnt/supervisor/addons 2>/dev/null || true
  ln -sfn /mnt/supervisor/apps/local /mnt/supervisor/addons/local 2>/dev/null || true
  if [ -d /data ]; then
    mkdir -p /data/addons 2>/dev/null || true
    ln -sfn /data/apps/local /data/addons/local 2>/dev/null || true
  fi
  mkdir -p /run/supervisor/supervisor/apps 2>/dev/null || true
  sed -i 's|-v /mnt/supervisor:/data:rw|-v /mnt/supervisor:/data:rw -v /run/supervisor:/run/os:rw|g' /usr/bin/supervisor_run 2>/dev/null || true
"

# Verify supervisor_run is available
if ! docker exec ha-supervisor-test which supervisor_run >/dev/null 2>&1; then
	echo "❌ supervisor_run not found in container"
	docker exec ha-supervisor-test sh -lc 'ls -la /usr/bin/supervisor* /usr/local/bin/supervisor* 2>&1 || echo "No supervisor binaries found"'
	echo "supervisor_ready=false" >>"$GITHUB_OUTPUT"
	exit 1
fi

# Patch stty sane and prevent watchdog/s6 from stopping Docker daemon on restart
echo "🔧 Patching supervisor scripts inside container..."
docker exec ha-supervisor-test bash -c "
  # Patch stty in all supervisor scripts, s6 overlay files, and binaries
  find /etc/supervisor_scripts /etc/s6-overlay /usr/bin /etc/services.d -type f 2>/dev/null | xargs -r sed -i 's/stty sane/stty sane || true/g; s/\bstty\b/true # stty/g' || true

  # Prevent s6 shutdown from taking down dockerd or container
  [ -f /etc/s6-overlay/s6-rc.d/init-stage2/run ] && sed -i 's/shutdown/true/' /etc/s6-overlay/s6-rc.d/init-stage2/run 2>/dev/null || true
  find /etc/s6-overlay /etc/services.d /etc/supervisor_scripts -type f 2>/dev/null | xargs -r sed -i 's/\bs6-svscanctl\b/true # s6-svscanctl/g; s/\bs6-halt\b/true # s6-halt/g; s/\bs6-shutdown\b/true # s6-shutdown/g' || true

  # Prevent Docker daemon from being killed on service restart
  find /etc/supervisor_scripts /etc/s6-overlay /usr/bin /etc/services.d -type f 2>/dev/null | xargs -r sed -i 's/Stopping Docker daemon/Skipping Docker daemon stop/g; s/Sending SIGTERM to docker daemon/Skipping SIGTERM to docker daemon/g; s/kill .*DOCKER_PID.*/true # kill DOCKER_PID/g; s/kill -15 .*/true # kill -15/g; s/kill -TERM .*/true # kill -TERM/g; s/kill .*dockerd.*/true/g; s/killall .*dockerd.*/true/g' || true
"

# Start Supervisor in background with output redirected to log file
echo "⏳ Launching Supervisor background service..."
docker exec -d ha-supervisor-test bash -c "nohup bash -c 'while true; do supervisor_run; sleep 2; done' > /tmp/supervisor.log 2>&1 &"

echo "⏳ Waiting for Supervisor API to become ready (Timeout: ${SUPERVISOR_STARTUP_TIMEOUT}s)..."
for i in $(seq 1 "${SUPERVISOR_STARTUP_TIMEOUT}"); do
	# Log progress every 5 seconds
	if [ "$((i % 5))" -eq 0 ]; then
		LAST_LOG=$(docker exec ha-supervisor-test tail -n 1 /tmp/supervisor.log 2>/dev/null || echo "Starting up...")
		echo "[T+${i}s] Waiting for Supervisor... (Last log: $LAST_LOG)"
	fi

	if docker exec ha-supervisor-test ha supervisor info >/dev/null 2>&1; then
		echo "✅ Supervisor is ready after ${i}s"
		# Authenticate internal Docker to GHCR now that dockerd is confirmed running
		echo "🔐 Authenticating internal Docker to GHCR..."
		docker exec -e GH_TOKEN -e GH_ACTOR ha-supervisor-test sh -c 'printf "%s\n" "$GH_TOKEN" | docker login ghcr.io -u "$GH_ACTOR" --password-stdin 2>/dev/null' || true
		echo "supervisor_ready=true" >>"$GITHUB_OUTPUT"
		break
	fi

	# Fail fast if container crashed
	if [ "$(docker inspect -f '{{.State.Status}}' ha-supervisor-test 2>/dev/null)" != "running" ]; then
		echo "Container stopped unexpectedly!"
		{
			echo "::group::Container Inspect (Exit Info)"
			docker inspect ha-supervisor-test 2>/dev/null | jq '.[] | {State}' || true
			echo "::endgroup::"
			echo "::group::Supervisor Logs (via docker cp)"
			docker cp ha-supervisor-test:/tmp/supervisor.log /tmp/supervisor-crash.log 2>/dev/null || true
			cat /tmp/supervisor-crash.log 2>/dev/null || echo "No supervisor log recovered"
			echo "::endgroup::"
			echo "::group::Docker Logs (stdout/stderr)"
			docker logs ha-supervisor-test 2>&1 || true
			echo "::endgroup::"
			echo "::group::Host dmesg (OOM check)"
			sudo dmesg | tail -30 2>/dev/null || true
			echo "::endgroup::"
		}
		break
	fi

	echo "Waiting... ($i/${SUPERVISOR_STARTUP_TIMEOUT})"
	sleep 1
done

if ! grep -q supervisor_ready=true "$GITHUB_OUTPUT" 2>/dev/null; then
	echo "❌ Supervisor failed to start"
	{
		echo "::group::Internal Supervisor Logs (Full)"
		docker exec ha-supervisor-test cat /tmp/supervisor.log 2>/dev/null ||
			(docker cp ha-supervisor-test:/tmp/supervisor.log /tmp/supervisor-crash.log 2>/dev/null && cat /tmp/supervisor-crash.log) ||
			echo "No internal logs found"
		echo "::endgroup::"
		echo "::group::Internal Supervisor Log (Last 100 lines)"
		docker exec ha-supervisor-test tail -n 100 /tmp/supervisor.log 2>/dev/null || true
		echo "::endgroup::"
		echo "::group::Docker-in-Docker Daemon Status"
		timeout 10s docker exec ha-supervisor-test docker info 2>&1 || echo "Docker daemon not reachable"
		timeout 10s docker exec ha-supervisor-test cat /var/log/docker.log 2>/dev/null || true
		timeout 10s docker exec ha-supervisor-test journalctl -u docker --no-pager -n 100 2>/dev/null || true
		echo "::endgroup::"
		echo "::group::Docker Logs (outer container)"
		docker logs ha-supervisor-test 2>&1 || true
		echo "::endgroup::"
		echo "::group::Disk and Memory Info"
		df -h 2>/dev/null || true
		free -m 2>/dev/null || true
		echo "::endgroup::"
		echo "supervisor_ready=false" >>"$GITHUB_OUTPUT"
	}
	exit 1
fi

# Bypass health check blocks to prevent installation failures in CI
echo "Bypassing health check blocks..."
docker exec ha-supervisor-test ha resolution health-check ignore docker_gateway_unprotected || true
docker exec ha-supervisor-test ha jobs options --ignore-conditions healthy || true

# Dependencies
if echo "$INGRESS_APPS" | grep -qE "wiki.js|pterodactyl-panel|wordpress"; then
	echo "Installing Dependency: MariaDB (core_mariadb)..."
	if ! docker exec ha-supervisor-test ha apps install core_mariadb; then
		echo "⚠️ Failed to install core_mariadb"
		echo "MYSQL_FAILED=true" >>"$GITHUB_ENV"
	else
		echo "Configuring MariaDB options..."
		# Set mandatory options (password is required)
		MARIA_OPTS='{"options": {"databases": ["homeassistant"], "logins": [{"username": "homeassistant", "password": "generated_m7R2x"}], "rights": [{"username": "homeassistant", "database": "homeassistant"}], "password": "generated_m7R2x"}}'
		printf '%s' "$MARIA_OPTS" | docker exec -i ha-supervisor-test docker exec -i hassio_cli sh -c 'curl -s -X POST -H "Authorization: Bearer $SUPERVISOR_TOKEN" -H "Content-Type: application/json" -d @- http://supervisor/addons/core_mariadb/options' || echo "⚠️ Failed to set MariaDB options via API"

		if ! docker exec ha-supervisor-test ha apps start core_mariadb; then
			echo "⚠️ Failed to start core_mariadb"
			echo "MYSQL_FAILED=true" >>"$GITHUB_ENV"
		else
			echo "Waiting for MariaDB to be ready..."
			echo "MYSQL_FAILED=false" >>"$GITHUB_ENV"
			# Poll for MariaDB status
			MAX_WAIT=300
			START_TIME=$(date +%s)
			READY=false
			while [ "$(($(date +%s) - START_TIME))" -lt "$MAX_WAIT" ]; do
				STATUS="$(docker exec ha-supervisor-test ha apps info core_mariadb --raw-json 2>/dev/null | jq -r '.data.state // "unknown"')"
				if [ "$STATUS" = "started" ]; then
					echo "✅ MariaDB is started and ready."
					READY=true
					break
				fi
				echo "  ... MariaDB status: $STATUS (waiting)"
				sleep 5
			done
			if [ "$READY" != "true" ]; then
				echo "⚠️ MariaDB failed to reach 'started' state within ${MAX_WAIT}s"
				echo "MYSQL_FAILED=true" >>"$GITHUB_ENV"
			fi
		fi
	fi
fi
