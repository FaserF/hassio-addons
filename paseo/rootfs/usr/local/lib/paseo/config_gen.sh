# shellcheck shell=bash
# Paseo project registration, daemon config, and Nginx ingress helpers.

paseo_write_projects_and_config() {
	# Pre-register Home Assistant workspace project if not yet configured
	NOW_ISO=$(date -u +"%Y-%m-%dT%H:%M:%S.000Z")
	if [ ! -f /data/.paseo/projects/projects.json ]; then
		cat >/data/.paseo/projects/projects.json <<EOF
[
  {
    "projectId": "prj_config_ha",
    "rootPath": "${WORKSPACE}",
    "kind": "git",
    "displayName": "config",
    "projectKey": null,
    "customName": "Home Assistant Config",
    "customIconRevision": null,
    "createdAt": "${NOW_ISO}",
    "updatedAt": "${NOW_ISO}",
    "archivedAt": null
  }
]
EOF
	fi

	if [ ! -f /data/.paseo/projects/workspaces.json ]; then
		cat >/data/.paseo/projects/workspaces.json <<EOF
[
  {
    "workspaceId": "wks_config_ha",
    "projectId": "prj_config_ha",
    "cwd": "${WORKSPACE}",
    "kind": "local_checkout",
    "displayName": "master",
    "title": "Home Assistant",
    "branch": "master",
    "worktreeRoot": "${WORKSPACE}",
    "baseBranch": null,
    "isPaseoOwnedWorktree": false,
    "mainRepoRoot": null,
    "createdAt": "${NOW_ISO}",
    "updatedAt": "${NOW_ISO}",
    "archivedAt": null,
    "autoArchivedChangeRequestUrl": null,
    "pinnedAt": null
  }
]
EOF
	fi

	# Populate /root/.paseo/projects
	mkdir -p /root/.paseo/projects
	cp -f /data/.paseo/projects/* /root/.paseo/projects/ 2>/dev/null || true

	# Determine daemon listen address based on remote_access
	LISTEN_HOST="0.0.0.0"
	if ! bashio::config.true 'remote_access'; then
		LISTEN_HOST="127.0.0.1"
	fi

	# Generate Paseo daemon configuration
	cat >/root/.paseo/config.json <<EOF
{
  "version": 1,
  "app": {
    "baseUrl": "https://code.fabiseitz.de"
  },
  "daemon": {
    "listen": "${LISTEN_HOST}:6767",
    "hostnames": true,
    "trustedProxies": true,
    "cors": {
      "allowedOrigins": [
        "*"
      ]
    },
    "relay": {
      "enabled": true
    },
    "agentProfiles": [
      {
        "id": "kilo-autonomous-coder",
        "name": "Kilo Autonomous Coder",
        "icon": "kilo",
        "color": "blue",
        "provider": "kilo",
        "model": "${MODEL}",
        "modeId": "build",
        "featureValues": { "auto_accept": true }
      },
      {
        "id": "opencode-autonomous-coder",
        "name": "OpenCode Autonomous Coder",
        "icon": "opencode",
        "color": "emerald",
        "provider": "opencode",
        "model": "${MODEL}",
        "modeId": "build",
        "featureValues": { "auto_accept": true }
      },
      {
        "id": "kilo-fast-researcher",
        "name": "Kilo Fast Researcher",
        "icon": "kilo",
        "color": "green",
        "provider": "kilo",
        "model": "${SMALL_MODEL}",
        "modeId": "build",
        "featureValues": { "auto_accept": true }
      }
    ]
  },
  "features": {
    "webUi": {
      "enabled": true
    }
  }
}
EOF
	jq empty /root/.paseo/config.json
}

paseo_write_ingress_nginx() {
	# Generate Nginx ingress reverse proxy configuration
	mkdir -p /etc/nginx/conf.d
	cat >/etc/nginx/conf.d/ingress.conf <<'EOF'
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

server {
    listen 8099 default_server;
    server_name _;

    client_max_body_size 0;

    location / {
        proxy_pass http://127.0.0.1:6767;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host 127.0.0.1:6767;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $http_host;
        proxy_set_header Accept-Encoding "";
        proxy_read_timeout 86400s;
        proxy_send_timeout 86400s;
        proxy_buffering off;

        sub_filter_once off;
        sub_filter_types application/javascript text/javascript text/css application/json;
        sub_filter 'href="/' 'href="$http_x_ingress_path/';
        sub_filter 'src="/' 'src="$http_x_ingress_path/';
        sub_filter '"/_expo/' '"$http_x_ingress_path/_expo/';
        sub_filter "'/_expo/" "'$http_x_ingress_path/_expo/";
    }
}
EOF
}
