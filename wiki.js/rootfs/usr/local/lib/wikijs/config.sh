#!/usr/bin/env bash
# shellcheck shell=bash
# Wiki.js v3 configuration loader & YAML generator

# Helper: read addon option from Supervisor/bashio when available, falling back to /data/options.json
_cfg() {
	local key="$1"
	local default="${2:-}"
	if [ -n "${SUPERVISOR_TOKEN:-}" ]; then
		local val
		if val=$(bashio::config "$key" 2>/dev/null) && [ "$val" != "null" ]; then
			printf '%s' "$val"
			return 0
		fi
	elif [ -f /data/options.json ]; then
		local val
		val=$(jq -r --arg k "$key" 'if has($k) and .[$k] != null then .[$k] else "" end' /data/options.json 2>/dev/null || echo "")
		if [ -n "$val" ]; then
			printf '%s' "$val"
			return 0
		fi
	fi
	printf '%s' "$default"
}

_cfg_true() {
	local val
	val=$(_cfg "$1" "false")
	[ "$val" = "true" ]
}

load_wikijs_config() {
	ssl=$(_cfg 'ssl' 'false')
	certfile=$(_cfg 'certfile' 'fullchain.pem')
	keyfile=$(_cfg 'keyfile' 'privkey.pem')

	log_level=$(_cfg 'log_level' 'info')
	[ -z "$log_level" ] && log_level="info"

	# Map Bashio log_level to Wiki.js v3 logLevel (error, warn, info, debug)
	case "${log_level}" in
	trace | debug) WIKI_LOG_LEVEL="debug" ;;
	info | notice) WIKI_LOG_LEVEL="info" ;;
	warning | warn) WIKI_LOG_LEVEL="warn" ;;
	error | fatal) WIKI_LOG_LEVEL="error" ;;
	*) WIKI_LOG_LEVEL="info" ;;
	esac

	if [ "$ssl" = "true" ]; then
		bashio::log.info "SSL is enabled. Validating certificate files..."
		if [ ! -f "/ssl/$certfile" ]; then
			bashio::log.error "Cannot find certificate file '/ssl/$certfile'. Disable SSL or verify the file exists."
			exit 1
		fi
		if [ ! -f "/ssl/$keyfile" ]; then
			bashio::log.error "Cannot find key file '/ssl/$keyfile'. Disable SSL or verify the file exists."
			exit 1
		fi
	fi

	DB_MODE=$(_cfg 'db_mode' 'internal')
	DB_PORT=$(_cfg 'db_port' '5432')
	DB_NAME=$(_cfg 'db_name' 'wiki')
	DB_USER=$(_cfg 'db_user' 'wikijs')
	DB_PASS=$(_cfg 'db_password' '')
	DB_SCHEMA=$(_cfg 'db_schema' 'wiki')

	DB_SSL="false"
	if _cfg_true 'db_ssl'; then
		DB_SSL="true"
	fi

	ADMIN_EMAIL=$(_cfg 'admin_email' '')
	ADMIN_PASS=$(_cfg 'admin_password' '')

	if [ "$DB_MODE" = "internal" ]; then
		DB_HOST="127.0.0.1"
		DB_PORT="5432"
		DB_SSL="false"
		if [ -z "$DB_PASS" ]; then
			local pw_file="/data/.internal_pg_password"
			if [ -f "$pw_file" ] && [ -s "$pw_file" ]; then
				DB_PASS=$(cat "$pw_file")
			else
				DB_PASS=$(node -e "console.log(require('crypto').randomBytes(24).toString('hex'))")
				mkdir -p /data
				printf '%s' "$DB_PASS" >"$pw_file"
				chmod 600 "$pw_file"
				bashio::log.info "Generated persistent password for internal PostgreSQL."
			fi
		fi
	elif [ "$DB_MODE" = "external" ]; then
		DB_HOST=$(_cfg 'db_host' '')
		if [ -z "$DB_HOST" ] || [ -z "$DB_USER" ] || [ -z "$DB_PASS" ] || [ -z "$DB_NAME" ]; then
			bashio::log.error "External PostgreSQL mode requires 'db_host', 'db_name', 'db_user', and 'db_password'."
			exit 1
		fi
	else
		bashio::log.error "Invalid db_mode '${DB_MODE}'. Must be 'internal' or 'external'."
		exit 1
	fi

	# Warn on first boot if admin credentials are not configured
	if [ -z "$ADMIN_EMAIL" ]; then
		bashio::log.warning "admin_email is not set. Wiki.js v3 requires ADMIN_EMAIL and ADMIN_PASS for initial admin account creation."
	fi

	export DB_MODE DB_HOST DB_PORT DB_NAME DB_USER DB_PASS DB_SCHEMA DB_SSL
	export ADMIN_EMAIL ADMIN_PASS
	export LOG_LEVEL="$WIKI_LOG_LEVEL"
	export CONFIG_FILE="/config/wikijs-config.yml"
	export WIKI_SSL="$ssl" WIKI_CERTFILE="$certfile" WIKI_KEYFILE="$keyfile"
}

write_wikijs_config() {
	mkdir -p /config

	# Write JSON-safe escaped values for YAML via Node to avoid injection/quoting issues
	node -e "
const fs = require('fs');
const yq = (v) => JSON.stringify(String(v ?? ''));
const lines = [
  'port: 3010',
  'db:',
  '  host: ' + yq(process.env.DB_HOST),
  '  port: ' + Number(process.env.DB_PORT || 5432),
  '  user: ' + yq(process.env.DB_USER),
  '  pass: ' + yq(process.env.DB_PASS),
  '  db: ' + yq(process.env.DB_NAME),
  '  schema: ' + yq(process.env.DB_SCHEMA || 'wiki'),
  '  ssl: ' + (process.env.DB_SSL === 'true' ? 'true' : 'false'),
  'bindIP: 0.0.0.0',
  'logLevel: ' + yq(process.env.LOG_LEVEL || 'info'),
  'logFormat: default',
  'offline: false',
  'dataPath: /data/wiki',
  ''
];
const content = lines.join('\n');
fs.writeFileSync(process.env.CONFIG_FILE, content, { mode: 0o600 });
fs.writeFileSync('/wiki/config.yml', content, { mode: 0o600 });
"
	mkdir -p /data/wiki/content /data/wiki/repo
	bashio::log.info "Wiki.js v3 configuration written to ${CONFIG_FILE} (db_mode=${DB_MODE}, host=${DB_HOST}:${DB_PORT}, db=${DB_NAME}, schema=${DB_SCHEMA})."
}

setup_git_support() {
	local git_data_dir="/config/git"
	local git_ssh_dir="${git_data_dir}/ssh"
	local git_repo_dir="${git_data_dir}/repo"

	if [ -d "/App_configs/wiki.js/git" ]; then
		bashio::log.info "Migrating Git data from /App_configs/wiki.js/git to ${git_data_dir}..."
		mkdir -p "$git_data_dir"
		cp -Rp /App_configs/wiki.js/git/* "$git_data_dir/"
		rm -rf /App_configs/wiki.js/git
	fi

	mkdir -p "$git_ssh_dir" "$git_repo_dir"
	chmod 700 "$git_ssh_dir"

	for key_type in id_rsa id_ecdsa id_ed25519; do
		if [ -f "${git_ssh_dir}/${key_type}" ]; then
			bashio::log.info "Git SSH key found: ${key_type}"
			chmod 600 "${git_ssh_dir}/${key_type}"
			export GIT_SSH_COMMAND="ssh -i ${git_ssh_dir}/${key_type} -o StrictHostKeyChecking=no"
			break
		fi
	done

	if [ ! -f "${git_ssh_dir}/known_hosts" ]; then
		touch "${git_ssh_dir}/known_hosts"
		ssh-keyscan github.com gitlab.com bitbucket.org >>"${git_ssh_dir}/known_hosts" 2>/dev/null || true
		chmod 644 "${git_ssh_dir}/known_hosts"
	fi
}
