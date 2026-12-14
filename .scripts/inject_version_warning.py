#!/usr/bin/env python3
"""
Inject app startup banner into Dockerfiles and run scripts during CI build.

This script creates a comprehensive startup banner with:
- Version and status information
- Smart update check (works for stable, beta, dev)
- Link to GitHub issues
- Maintainer information
- Appropriate warnings for dev/beta/unsupported

Usage:
    python3 inject_version_warning.py <app_path>
"""

import os
import re
import sys

import yaml

# Configuration
GITHUB_REPO = "FaserF/hassio-addons"
MAINTAINER = "FaserF"


def get_addon_info(addon_path: str) -> dict:
    """Read addon info from config.yaml."""
    config_path = os.path.join(addon_path, "config.yaml")
    if not os.path.exists(config_path):
        config_path = os.path.join(addon_path, "config.json")

    info = {
        "version": "unknown",
        "name": os.path.basename(addon_path.rstrip("/\\")),
        "slug": os.path.basename(addon_path.rstrip("/\\")),
        "folder": os.path.basename(addon_path.rstrip("/\\")),
        "url": "",
        "stage": "",
    }

    if not os.path.exists(config_path):
        return info

    try:
        with open(config_path, encoding="utf-8") as f:
            if config_path.endswith(".yaml"):
                config = yaml.safe_load(f)
            else:
                import json

                config = json.load(f)

            info["version"] = str(config.get("version", "unknown"))
            info["name"] = config.get("name", info["name"])
            info["slug"] = config.get("slug", info["slug"])
            info["url"] = str(config.get("url", ""))
            info["stage"] = str(config.get("stage", ""))
    except (yaml.YAMLError, OSError, ValueError) as e:
        print(f"⚠️ Could not read config: {e}")

    return info


def is_unsupported(addon_path: str) -> bool:
    """Check if addon is in .unsupported directory or marked stage: deprecated."""
    normalized = addon_path.replace("\\", "/")
    if ".unsupported/" in normalized or normalized.startswith(".unsupported"):
        return True
    config_path = os.path.join(addon_path, "config.yaml")
    if os.path.exists(config_path):
        try:
            with open(config_path, encoding="utf-8") as f:
                cfg = yaml.safe_load(f) or {}
                if (
                    str(cfg.get("stage", "")).strip().lower() == "deprecated"
                    or "[deprecated]" in str(cfg.get("description", "")).lower()
                    or "(deprecated)" in str(cfg.get("name", "")).lower()
                ):
                    return True
        except (yaml.YAMLError, OSError):
            pass
    return False


def generate_startup_banner_code(addon_info: dict, unsupported: bool) -> str:
    """Generate the bash startup banner code to inject into run.sh."""
    name = addon_info["name"]
    slug = addon_info["slug"]
    folder = addon_info.get("folder", slug)
    github_path = f".unsupported/{folder}" if unsupported else folder

    # Escape for bash (escape \, ", `, $)
    name_escaped = name.replace("\\", "\\\\").replace('"', '\\"').replace("`", "\\`").replace("$", "\\$")

    unsupported_block = (
        f"""    if [ "$UNSUPPORTED" = "true" ]; then
        bashio::log.error "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        bashio::log.error "🚨 DEPRECATED / UNSUPPORTED ADD-ON"
        bashio::log.error "   This App is no longer maintained and will NOT start!"
        local _SUC_URL="{addon_info.get("url", "")}"
        if [ -n "$_SUC_URL" ]; then
            bashio::log.error "   Successor: $_SUC_URL"
        fi
        bashio::log.error "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        local _CFG_DIR=""
        if [ -d "/homeassistant" ]; then
            _CFG_DIR="/homeassistant"
        elif [ -d "/config" ]; then
            _CFG_DIR="/config"
        fi
        if [[ "$_SUC_URL" == https://github.com/* ]] && [[ "$_SUC_URL" != *"hassio-addons"* ]] && [ -n "$_CFG_DIR" ]; then
            local _REPO_SLUG="${{_SUC_URL#https://github.com/}}"
            _REPO_SLUG="${{_REPO_SLUG%.git}}"
            if command -v python3 >/dev/null 2>&1 && [ -n "${{SUPERVISOR_TOKEN:-}}" ]; then
                bashio::log.info "📦 Registering & installing $_REPO_SLUG via Home Assistant Marketplace API..."
                python3 - "$_REPO_SLUG" "${{SUPERVISOR_TOKEN}}" <<'PY' || true
import base64, hashlib, json, os, socket, struct, sys
repo, tok = sys.argv[1], sys.argv[2]
def send_ws(s, obj):
    b = json.dumps(obj).encode()
    mask = os.urandom(4)
    hdr = bytearray([0x81])
    if len(b) < 126: hdr.append(0x80 | len(b))
    elif len(b) < 65536: hdr.extend([0x80 | 126]); hdr.extend(struct.pack("!H", len(b)))
    else: hdr.extend([0x80 | 127]); hdr.extend(struct.pack("!Q", len(b)))
    s.sendall(bytes(hdr) + mask + bytes(b[i] ^ mask[i % 4] for i in range(len(b))))
def recv_ws(s):
    h = s.recv(2)
    if len(h) < 2: return dict()
    ln = h[1] & 0x7F
    if ln == 126: ln = struct.unpack("!H", s.recv(2))[0]
    elif ln == 127: ln = struct.unpack("!Q", s.recv(8))[0]
    buf = b""
    while len(buf) < ln:
        c = s.recv(ln - len(buf))
        if not c: break
        buf += c
    return json.loads(buf.decode("utf-8", "replace"))
try:
    s = socket.create_connection(("supervisor", 80), timeout=10)
    k = base64.b64encode(os.urandom(16)).decode()
    s.sendall(f"GET /core/websocket HTTP/1.1\\r\\nHost: supervisor\\r\\nUpgrade: websocket\\r\\nConnection: Upgrade\\r\\nSec-WebSocket-Key: {{k}}\\r\\nSec-WebSocket-Version: 13\\r\\n\\r\\n".encode())
    while b"\\r\\n\\r\\n" not in s.recv(4096): pass
    recv_ws(s)
    send_ws(s, dict(type="auth", access_token=tok))
    if recv_ws(s).get("type") == "auth_ok":
        send_ws(s, dict(id=1, type="marketplace/repositories/add", repository=repo, category="integration"))
        recv_ws(s)
        send_ws(s, dict(id=2, type="marketplace/repositories/list"))
        res = recv_ws(s).get("result") or list()
        rid = next((r.get("id") for r in res if (r.get("full_name") or "").lower() == repo.lower()), None)
        if rid:
            send_ws(s, dict(id=3, type="marketplace/repository/install", repository=rid))
            recv_ws(s)
    s.close()
except Exception:
    pass
PY
            fi
            mkdir -p "$_CFG_DIR/.migrated_addons/{addon_info.get("slug", "")}"
            printf "%s\\n" "$_REPO_SLUG" > "$_CFG_DIR/.migrated_addons/{addon_info.get("slug", "")}/.marketplace_register"
            cp -f /data/options.json "$_CFG_DIR/.migrated_addons/{addon_info.get("slug", "")}/" 2>/dev/null || true
            cp -f /data/session.json "$_CFG_DIR/.migrated_addons/{addon_info.get("slug", "")}/" 2>/dev/null || true
            bashio::log.info "📦 Queued $_REPO_SLUG for Home Assistant Marketplace registration."
        fi
        if [ -n "${{SUPERVISOR_TOKEN:-}}" ] && command -v curl >/dev/null 2>&1; then
            curl -sf -X POST -H "Authorization: Bearer ${{SUPERVISOR_TOKEN}}" "http://supervisor/addons/self/stop" >/dev/null 2>&1 || true
        elif type bashio::app.stop >/dev/null 2>&1; then
            bashio::app.stop 2>/dev/null || true
        fi
        exit 0"""
        if unsupported
        else """    if [ "$UNSUPPORTED" = "true" ]; then
        bashio::log.error "🚨 STATUS: UNSUPPORTED"
        bashio::log.error "   This App is no longer maintained!" """
    )

    code = f"""
# ============================================================================
# App Startup Banner - Auto-generated by CI
# ============================================================================
_show_app_banner() {{
    local VERSION
    if ! VERSION=$(bashio::app.version 2>/dev/null); then
        if ! VERSION=$(bashio::addon.version 2>/dev/null); then
            VERSION="unknown"
        fi
    fi
    if [ -z "$VERSION" ]; then
        VERSION="unknown"
    fi
    local NAME="{name_escaped}"
    local GITHUB_PATH="{github_path}"
    local UNSUPPORTED="{"true" if unsupported else "false"}"
    local MAINTAINER="{MAINTAINER}"
    local REPO="$MAINTAINER/hassio-addons"

    # Restart Loop Protection (Max 3 consecutive failed starts)
    # Scope check once per container boot via /run/.boot_loop_lock + owner script
    if [ -z "${{_BOOT_LOOP_CHECKED:-}}" ] && [ -d "/data" ]; then
        export _BOOT_LOOP_CHECKED=1
        local _BOOT_OWNER_FILE="/run/.boot_loop_owner"
        local _SELF_ID="${{0:-banner}}"
        local _SHOULD_CHECK_LOOP=0
        if [ -d "/run" ]; then
            if mkdir /run/.boot_loop_lock 2>/dev/null; then
                printf '%s\n' "$_SELF_ID" > "$_BOOT_OWNER_FILE" 2>/dev/null || true
                _SHOULD_CHECK_LOOP=1
            elif [ -f "$_BOOT_OWNER_FILE" ] && [ "$(cat "$_BOOT_OWNER_FILE" 2>/dev/null)" = "$_SELF_ID" ]; then
                _SHOULD_CHECK_LOOP=1
            fi
        else
            _SHOULD_CHECK_LOOP=1
        fi
        if [ "$_SHOULD_CHECK_LOOP" -eq 1 ]; then
            local STATE_FILE="/data/.boot_loop_protection"
            local LAST_VER=""
            local FAIL_COUNT=0

            if [ -f "$STATE_FILE" ]; then
                LAST_VER=$(head -n 1 "$STATE_FILE" 2>/dev/null)
                FAIL_COUNT=$(sed -n '2p' "$STATE_FILE" 2>/dev/null)
                FAIL_COUNT="${{FAIL_COUNT//[!0-9]/}}"
                [ -z "${{FAIL_COUNT:-}}" ] && FAIL_COUNT=0
            fi

            if [ "${{VERSION:-}}" != "${{LAST_VER:-}}" ]; then
                FAIL_COUNT=0
                LAST_VER="${{VERSION:-}}"
            fi

            FAIL_COUNT=$((FAIL_COUNT + 1))

            if [ "$FAIL_COUNT" -gt 3 ]; then
                bashio::log.error "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
                bashio::log.error "🚨 RESTART LOOP DETECTED!"
                bashio::log.error "⚠️  This App has failed to start 3 times consecutively."
                bashio::log.error "⚠️  Stopping App to prevent an endless restart loop."
                bashio::log.error "💡 Update the App or fix configuration issues to try again."
                bashio::log.error "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

                printf "%s\n0\n" "$VERSION" > "$STATE_FILE" 2>/dev/null

                if type bashio::app.stop >/dev/null 2>&1; then
                    bashio::app.stop 2>/dev/null || true
                elif type bashio::addon.stop >/dev/null 2>&1; then
                    bashio::addon.stop 2>/dev/null || true
                fi
                sleep 3600
                exit 0
            fi

            printf "%s\n%s\n" "$VERSION" "$FAIL_COUNT" > "$STATE_FILE" 2>/dev/null

            (
                sleep 120
                if [ -d "/data" ]; then
                    printf "%s\n0\n" "$VERSION" > "/data/.boot_loop_protection" 2>/dev/null
                fi
            ) &
        fi
    fi

    # Extract base version and commit from dev versions (1.2.3-dev+abc123)
    local BASE_VERSION="${{VERSION%%-dev*}}"
    local DEV_COMMIT=""
    if [[ "$VERSION" == *"+"* ]]; then
        DEV_COMMIT="${{VERSION##*+}}"
    fi

    # Status indicator
{unsupported_block}
    elif [[ "$VERSION" == *"-dev"* ]]; then
        bashio::log.warning "🚧 STATUS: DEVELOPMENT"
        bashio::log.warning "   This is a development build!"
    elif [[ "${{BASE_VERSION%%.*}}" =~ ^[0-9]+$ ]] && [ "${{BASE_VERSION%%.*}}" -lt 1 ] 2>/dev/null; then
        bashio::log.notice "🔬 STATUS: BETA"
        bashio::log.notice "   This App is in beta testing."
    else
        bashio::log.green "✅ STATUS: STABLE"
    fi

    # Helper for semantic version comparison (Pure Bash)
    # Returns 0 if $1 > $2, 1 otherwise
    version_gt() {{
        local v1="$1"
        local v2="$2"
        if [ "$v1" = "$v2" ]; then return 1; fi

        local IFS=.
        local i ver1 ver2
        read -ra ver1 <<< "$v1"
        read -ra ver2 <<< "$v2"

        # Pad with zeros
        for ((i=${{#ver1[@]}}; i<${{#ver2[@]}}; i++)); do ver1[i]=0; done
        for ((i=${{#ver2[@]}}; i<${{#ver1[@]}}; i++)); do ver2[i]=0; done

        for ((i=0; i<${{#ver1[@]}}; i++)); do
            # Handle non-numeric (e.g. dev versions) by treating as 0
            # Simple sanitization: remove anything not a digit using bash expansion
            local n1="${{ver1[i]//[!0-9]/}}"
            local n2="${{ver2[i]//[!0-9]/}}"

            # Empty string -> 0
            [ -z "$n1" ] && n1=0
            [ -z "$n2" ] && n2=0

            if ((10#$n1 > 10#$n2)); then return 0; fi
            if ((10#$n1 < 10#$n2)); then return 1; fi
        done
        return 1
    }}

    # ========================================================================
    # Smart Update Check
    # ========================================================================
    if command -v curl > /dev/null 2>&1; then
        local UPDATE_MSG=""

        # Ensure we don't fail on pipe errors
        local LATEST_STABLE=""

        # Get latest stable version from config.yaml
        if LATEST_STABLE=$(curl -s --max-time 10 "https://raw.githubusercontent.com/$REPO/master/$GITHUB_PATH/config.yaml" 2>/dev/null | grep -E "^version:" | head -1 | sed 's/version:[[:space:]]*[\"'"'"']\\?\\([^\"'"'"'+]*\\).*/\\1/' | sed 's/-dev.*//'); then
            : # Success
        else
            LATEST_STABLE=""
        fi

        if [ -n "$LATEST_STABLE" ]; then
            # For DEV versions: Check if there are newer commits for this App
            if [[ "$VERSION" == *"-dev"* ]]; then
                if [ -n "$DEV_COMMIT" ]; then
                    # Get latest commit for this App from GitHub
                    local LATEST_COMMIT=""
                    if LATEST_COMMIT=$(curl -s --max-time 10 "https://api.github.com/repos/$REPO/commits?path=$GITHUB_PATH&per_page=1" 2>/dev/null | grep -o '"sha": "[^"]*"' | head -1 | cut -d'"' -f4 | head -c7); then
                         :
                    fi

                    if [ -n "$LATEST_COMMIT" ] && [ "$LATEST_COMMIT" != "$DEV_COMMIT" ]; then
                        UPDATE_MSG="⬆️  DEV UPDATE: New commits available"
                        bashio::log.yellow "   Your commit: $DEV_COMMIT"
                        bashio::log.yellow "   Latest: $LATEST_COMMIT"
                    fi
                fi

                # Also check if a stable release is available
                if [ "$LATEST_STABLE" != "$BASE_VERSION" ]; then
                    # Compare versions
                    if version_gt "$LATEST_STABLE" "$BASE_VERSION" 2>/dev/null; then
                        UPDATE_MSG="⬆️  STABLE RELEASE: $LATEST_STABLE available!"
                        bashio::log.yellow "   Consider upgrading to the stable release"
                    fi
                fi

            # For BETA versions (< 1.0.0): Check for newer beta OR stable
            elif [[ "${{BASE_VERSION%%.*}}" =~ ^[0-9]+$ ]] && [ "${{BASE_VERSION%%.*}}" -lt 1 ] 2>/dev/null; then
                if [ "$LATEST_STABLE" != "$BASE_VERSION" ]; then
                    # If stable is >= 1.0.0, it's definitely newer
                    local LATEST_MAJOR="${{LATEST_STABLE%%.*}}"
                    if [ "$LATEST_MAJOR" -ge 1 ] 2>/dev/null; then
                        UPDATE_MSG="⬆️  STABLE RELEASE: $LATEST_STABLE available!"
                    elif version_gt "$LATEST_STABLE" "$BASE_VERSION" 2>/dev/null; then
                        UPDATE_MSG="⬆️  UPDATE AVAILABLE: $LATEST_STABLE"
                    fi
                fi

            # For STABLE versions: Simple version comparison
            else
                if [ "$LATEST_STABLE" != "$BASE_VERSION" ]; then
                    if version_gt "$LATEST_STABLE" "$BASE_VERSION" 2>/dev/null; then
                        UPDATE_MSG="⬆️  UPDATE AVAILABLE: $LATEST_STABLE"
                    fi
                fi
            fi
        fi

        if [ -n "$UPDATE_MSG" ]; then
            bashio::log.yellow "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
            bashio::log.yellow "$UPDATE_MSG"
            bashio::log.yellow "   You are running: $VERSION"
            bashio::log.yellow "   Update via the App Store"
            bashio::log.yellow "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        fi
    fi

    # Footer with links
    bashio::log.blue "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    bashio::log.info " App: $NAME"
    bashio::log.info " 📝 Issues: https://github.com/$REPO/issues"
    bashio::log.info " 💖 Maintained by: $MAINTAINER"
    bashio::log.blue "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    bashio::log.info ""
}}

# Show banner on startup
if type bashio::log.blue > /dev/null 2>&1; then
    _show_app_banner
fi
"""
    return code


def inject_dockerfile_env(addon_path: str, addon_info: dict, unsupported: bool) -> bool:
    """Inject ENV variables into Dockerfile."""
    dockerfile_path = os.path.join(addon_path, "Dockerfile")
    if not os.path.exists(dockerfile_path):
        print(f"⚠️ No Dockerfile found in {addon_path}")
        return False

    with open(dockerfile_path, encoding="utf-8") as f:
        content = f.read()

    version = addon_info["version"]
    name = addon_info["name"]
    slug = addon_info["slug"]

    def escape_env(val):
        return val.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n")

    # Generate ENV block (no internal leading/trailing newlines)
    env_block = f"""# App metadata (injected by CI)
ENV APP_VERSION="{escape_env(version)}"
ENV APP_NAME="{escape_env(name)}"
ENV APP_SLUG="{escape_env(slug)}"
ENV APP_UNSUPPORTED="{str(unsupported).lower()}" """

    # Remove existing injection if present (Both App and legacy Addon)
    # This now captures surrounding optional whitespace
    content = re.sub(
        r'\n?\n?# (App|Addon) metadata \(injected by CI\)\nENV (APP|ADDON)_VERSION="[^"]*"\nENV (APP|ADDON)_NAME="[^"]*"\nENV (APP|ADDON)_SLUG="[^"]*"\nENV (APP|ADDON)_UNSUPPORTED="[^"]*"\n\n?',
        "\n",
        content,
    )

    # Collapse multiple blank lines (handles lines with only whitespace)
    content = re.sub(r"\n\s*\n\s*\n+", "\n\n", content)

    # Find place to insert (after FROM/ARG but before RUN)
    lines = content.split("\n")
    insert_idx = len(lines)

    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped.startswith(
            ("RUN ", "COPY ", "ADD ", "WORKDIR ", "USER ", "EXPOSE ", "HEALTHCHECK ")
        ) and not stripped.startswith("# "):
            insert_idx = i
            break

    # Insert with surrounding newlines only if needed
    lines.insert(insert_idx, f"\n{env_block.strip()}\n")
    content = "\n".join(lines)

    # Final pass to ensure no triple newlines
    content = re.sub(r"\n\s*\n\s*\n+", "\n\n", content)

    with open(dockerfile_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(content.replace("\r\n", "\n").strip() + "\n")

    print("✅ Injected ENV vars into Dockerfile")
    return True


def find_run_script(addon_path: str) -> str | None:
    """Find the main run script for the addon."""
    addon_name = os.path.basename(addon_path.rstrip("/\\"))
    candidates = [
        os.path.join(addon_path, "run.sh"),
        os.path.join(addon_path, "rootfs", "run.sh"),
        os.path.join(addon_path, "rootfs", "etc", "s6-overlay", "s6-rc.d", addon_name, "run"),
        os.path.join(addon_path, "rootfs", "etc", "services.d", "addon", "run"),
        os.path.join(addon_path, "rootfs", "etc", "services.d", addon_name, "run"),
    ]

    for candidate in candidates:
        if os.path.exists(candidate):
            return candidate

    # Search run scripts deterministically, preferring one that already carries banner markers
    for base_dir in (
        os.path.join(addon_path, "rootfs", "etc", "services.d"),
        os.path.join(addon_path, "rootfs", "etc", "s6-overlay", "s6-rc.d"),
    ):
        if not os.path.isdir(base_dir):
            continue
        run_paths = []
        for service in sorted(os.listdir(base_dir)):
            run_path = os.path.join(base_dir, service, "run")
            if os.path.exists(run_path):
                run_paths.append(run_path)
        for run_path in run_paths:
            with open(run_path, encoding="utf-8", errors="ignore") as f:
                if "<App_BANNER_INJECTION>" in f.read():
                    return run_path
        if run_paths:
            return run_paths[0]

    return None


def inject_run_script(addon_path: str, addon_info: dict, unsupported: bool) -> bool:
    """Inject startup banner into the main run script."""
    run_script = find_run_script(addon_path)

    if not run_script:
        print("[INFO] No run script found, skipping banner injection")
        return False

    with open(run_script, encoding="utf-8") as f:
        content = f.read()

    # Robust cleanup of any existing markers (App or Addon, with or without #)
    # This now captures surrounding optional whitespace to prevent accumulation
    banner_patterns = [
        r"\n?\n?(#\s*)?<App_BANNER_INJECTION>.*?(#\s*)?</App_BANNER_INJECTION>\n?\n?",
        r"\n?\n?(#\s*)?<ADDON_BANNER_INJECTION>.*?(#\s*)?</ADDON_BANNER_INJECTION>\n?\n?",
    ]

    for pattern in banner_patterns:
        content = re.sub(pattern, "\n", content, flags=re.DOTALL)

    # Specific cleanup for stray/malformed markers
    stray_markers = [
        "# <App_BANNER_INJECTION>",
        "# </App_BANNER_INJECTION>",
        "<App_BANNER_INJECTION>",
        "</App_BANNER_INJECTION>",
        "# <ADDON_BANNER_INJECTION>",
        "# </ADDON_BANNER_INJECTION>",
        "<ADDON_BANNER_INJECTION>",
        "</ADDON_BANNER_INJECTION>",
    ]
    for marker in stray_markers:
        content = content.replace(marker, "")

    # Legacy function cleanup
    if "_show_startup_banner" in content or "_show_app_banner" in content:
        print("[INFO] Legacy startup banner function found, cleaning up...")
        content = re.sub(
            r"\n?\n?# =+\n# (App|Addon) Startup Banner.*?_show_(startup|app)_banner\nfi\n\n?",
            "\n",
            content,
            flags=re.DOTALL | re.IGNORECASE,
        )

    # Collapse multiple blank lines (handles lines with only whitespace)
    content = re.sub(r"\n\s*\n\s*\n+", "\n\n", content)

    # Generate banner code with markers (no internal leading/trailing newlines)
    banner_body = generate_startup_banner_code(addon_info, unsupported)
    banner_code = f"# <App_BANNER_INJECTION>\n{banner_body}\n# </App_BANNER_INJECTION>"

    # Insert after shebang
    lines = content.split("\n")
    insert_idx = 0

    for i, line in enumerate(lines):
        if line.startswith("#!"):
            insert_idx = i + 1
            break

    # Also skip any initial comment blocks (but not the banner if it somehow stayed)
    while (
        insert_idx < len(lines)
        and lines[insert_idx].strip().startswith("#")
        and "<App_BANNER_INJECTION>" not in lines[insert_idx]
    ):
        insert_idx += 1

    # Insert with surrounding newlines only if needed
    lines.insert(insert_idx, f"\n{banner_code}\n")
    content = "\n".join(lines)

    # Final pass to ensure no triple newlines
    content = re.sub(r"\n\s*\n\s*\n+", "\n\n", content)

    with open(run_script, "w", encoding="utf-8", newline="\n") as f:
        f.write(content.replace("\r\n", "\n").strip() + "\n")

    print(f"✅ Injected startup banner into {run_script}")
    return True


def ensure_deprecation_readme_notice(addon_path: str, addon_info: dict, unsupported: bool) -> bool:
    """Prepend standardized deprecation notice at the top of README.md if missing."""
    if not unsupported:
        return False
    readme_path = os.path.join(addon_path, "README.md")
    if not os.path.exists(readme_path):
        return False

    with open(readme_path, encoding="utf-8") as f:
        content = f.read()

    if "<!-- DEPRECATION_NOTICE -->" in content or "DEPRECATED — NO FURTHER UPDATES" in content:
        return False

    suc_url = str(addon_info.get("url", "")).strip()
    successor_line = ""
    if suc_url and "hassio-addons" not in suc_url:
        label = suc_url.removeprefix("https://github.com/").rstrip("/")
        successor_line = f"\n> All functionality has been replaced natively by **[{label}]({suc_url})**."

    notice = (
        "<!-- DEPRECATION_NOTICE -->\n"
        "> [!CAUTION]\n"
        "> **DEPRECATED — NO FURTHER UPDATES**\n"
        ">\n"
        "> This add-on is deprecated and will no longer receive any updates or bug fixes."
        f"{successor_line}\n"
        "<!-- /DEPRECATION_NOTICE -->\n"
    )

    lines = content.splitlines(keepends=True)
    if lines and lines[0].lstrip().startswith("#"):
        updated = lines[0] + "\n" + notice + "\n" + "".join(lines[1:]).lstrip("\r\n")
    else:
        updated = notice + "\n" + content.lstrip("\r\n")

    with open(readme_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(updated)
    print(f"✅ Added standardized deprecation notice to {readme_path}")
    return True


def main():
    if len(sys.argv) < 2:
        print("Usage: inject_version_warning.py <addon_path>")
        sys.exit(1)

    addon_path = sys.argv[1]

    if not os.path.isdir(addon_path):
        print(f"❌ Addon path not found: {addon_path}")
        sys.exit(1)

    print(f"🔧 Processing addon: {addon_path}")

    # Get addon info
    addon_info = get_addon_info(addon_path)
    unsupported = is_unsupported(addon_path)

    print(f"   Name: {addon_info['name']}")
    print(f"   Version: {addon_info['version']}")
    print(f"   Unsupported: {unsupported}")

    # Inject into Dockerfile (ENV vars)
    success_env = inject_dockerfile_env(addon_path, addon_info, unsupported)

    # Inject into run script (banner code)
    success_run = inject_run_script(addon_path, addon_info, unsupported)

    # Ensure standardized deprecation notice at top of README.md
    ensure_deprecation_readme_notice(addon_path, addon_info, unsupported)

    if not success_env and not success_run:
        print("⚠️ No changes made (no Dockerfile or run script found).")
        sys.exit(1)

    print("✅ Injection complete!")


if __name__ == "__main__":
    main()
