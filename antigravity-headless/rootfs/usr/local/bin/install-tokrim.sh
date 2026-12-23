#!/usr/bin/env bash
set -euo pipefail

# Install or update devxdh/tokrim (tkr) from the newest GitHub release
# that actually ships prebuilt SHA-256-verified assets for this architecture.
# renovate: datasource=github-releases depName=devxdh/tokrim
TOKRIM_PINNED_VERSION="${TOKRIM_PINNED_VERSION:-1.14.1}"
TOKRIM_REPO="devxdh/tokrim"
INSTALL_DIR="${TOKRIM_INSTALL_DIR:-/usr/local/bin}"
BIN_PATH="${INSTALL_DIR}/tkr"
CHECK_ONLY=0
UPDATE_MODE=0

for arg in "$@"; do
	case "$arg" in
	--check) CHECK_ONLY=1 ;;
	--update) UPDATE_MODE=1 ;;
	*)
		echo "[tokrim] Unknown arg: $arg" >&2
		exit 2
		;;
	esac
done

detect_target() {
	case "$(uname -m)" in
	x86_64 | amd64) echo "x86_64-unknown-linux-gnu" ;;
	aarch64 | arm64) echo "aarch64-unknown-linux-gnu" ;;
	*)
		echo "Unsupported arch: $(uname -m)" >&2
		exit 1
		;;
	esac
}

TARGET="$(detect_target)"
ARCHIVE="tkr-${TARGET}.tar.gz"

resolve_release_tag() {
	local api_json="" tag tmp_json=""
	if [ -f /usr/lib/bashio/faserf_github_api.sh ]; then
		# shellcheck source=/dev/null
		source /usr/lib/bashio/faserf_github_api.sh 2>/dev/null || true
	fi
	if command -v faserf_github_api_get >/dev/null 2>&1; then
		tmp_json="$(mktemp)"
		if [ "$(faserf_github_api_get "/repos/${TOKRIM_REPO}/releases?per_page=10" "$tmp_json" "" 15 2>/dev/null || echo "000")" = "200" ]; then
			api_json="$(cat "$tmp_json")"
		fi
		rm -f "$tmp_json"
	else
		api_json="$(curl -fsSL --max-time 15 -H "Accept: application/vnd.github+json" \
			"https://api.github.com/repos/${TOKRIM_REPO}/releases?per_page=10" 2>/dev/null || true)"
	fi
	if [ -n "$api_json" ]; then
		tag="$(echo "$api_json" | jq -r --arg archive "$ARCHIVE" '
			map(select(.draft == false and .prerelease == false))
			| map(select((.assets | map(.name)) as $a | ($a | index($archive)) and ($a | index("SHA256SUMS.txt"))))
			| .[0].tag_name // empty
		' 2>/dev/null || true)"
		if [ -n "$tag" ]; then
			echo "$tag"
			return 0
		fi
	fi
	echo "v${TOKRIM_PINNED_VERSION}"
}

TAG="$(resolve_release_tag)"
CURRENT=""
if [ -x "$BIN_PATH" ]; then
	CURRENT="$("$BIN_PATH" --version 2>/dev/null | awk '{print $2}' || true)"
fi

if [ "$CHECK_ONLY" -eq 1 ]; then
	echo "[tokrim] installed=${CURRENT:-none} latest_with_assets=${TAG}"
	exit 0
fi

if [ -n "$CURRENT" ] && [ "v${CURRENT}" = "$TAG" ] && [ "$UPDATE_MODE" -eq 1 ]; then
	echo "[tokrim] Already up to date (${TAG})"
	exit 0
fi

BASE_URL="https://github.com/${TOKRIM_REPO}/releases/download/${TAG}"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

echo "[tokrim] Downloading ${ARCHIVE} (${TAG})..."
curl -fsSL --max-time 60 "${BASE_URL}/${ARCHIVE}" -o "${TMP_DIR}/${ARCHIVE}"
curl -fsSL --max-time 30 "${BASE_URL}/SHA256SUMS.txt" -o "${TMP_DIR}/SHA256SUMS.txt"

EXPECTED="$(awk -v f="${ARCHIVE}" '$2 == f { print $1 }' "${TMP_DIR}/SHA256SUMS.txt")"
if [ -z "$EXPECTED" ]; then
	echo "[tokrim] Missing checksum for ${ARCHIVE} in SHA256SUMS.txt" >&2
	exit 1
fi
ACTUAL="$(sha256sum "${TMP_DIR}/${ARCHIVE}" | awk '{ print $1 }')"
if [ "$EXPECTED" != "$ACTUAL" ]; then
	echo "[tokrim] SHA-256 mismatch: expected=${EXPECTED} actual=${ACTUAL}" >&2
	exit 1
fi

mkdir -p "$INSTALL_DIR"
tar -xzf "${TMP_DIR}/${ARCHIVE}" -C "$TMP_DIR"
install -m 0755 "${TMP_DIR}/tkr" "$BIN_PATH"
echo "[tokrim] Installed ${TAG} -> ${BIN_PATH}"
