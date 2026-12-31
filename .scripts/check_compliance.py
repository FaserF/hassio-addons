import os
import re
import sys
from urllib.parse import urlparse

import yaml

_URL_RE = re.compile(r"https?://[^\s'\"`<>()]+")


def _uses_github_api_url(text: str) -> bool:
    for match in _URL_RE.finditer(text):
        host = (urlparse(match.group(0)).hostname or "").lower()
        if host == "api.github.com":
            return True
    return False


def check_addon(addon_path):
    errors: list[str] = []
    warnings: list[str] = []

    dockerfile_path = os.path.join(addon_path, "Dockerfile")
    build_yaml_path = os.path.join(addon_path, "build.yaml")

    # Files to check
    translations_dir = os.path.join(addon_path, "translations")
    icon_path = os.path.join(addon_path, "icon.png")
    logo_path = os.path.join(addon_path, "logo.png")

    # Check 7: Unsupported Addons (Must NOT have image tag pointing to GitHub)
    if ".unsupported" in addon_path:
        # Simple string check in config.yaml
        config_path = os.path.join(addon_path, "config.yaml")
        if os.path.exists(config_path):
            with open(config_path, encoding="utf-8") as f:
                cfg_content = f.read()

            # Use regex to find image tag pointing to ghcr.io precisely
            # This prevents bypasses like "image: my-ghcr.io/..." or "image: ghcr.io.attacker.com/..."
            ghcr_pattern = r"^\s*image:\s*['\"]?ghcr\.io/faserf/"

            matched = False
            for line in cfg_content.splitlines():
                if re.search(ghcr_pattern, line, re.IGNORECASE):
                    matched = True
                    break

            if matched:
                errors.append(
                    "Unsupported addon has 'image' tag pointing to GHCR. Unsupported addons must build locally."
                )

    if not os.path.exists(dockerfile_path):
        errors.append("Dockerfile missing")
        return False, errors, warnings

    with open(dockerfile_path, encoding="utf-8") as f:
        content = f.read()

    # Check 1: S6 Overlay
    if "S6_" not in content and "s6-overlay" not in content and "/usr/bin/with-contenv" not in content:
        # Some add-ons might use base image with pre-configured S6, but it's good practice to be explicit or use standard patterns
        warnings.append("S6 Overlay not explicitly detected (checked for S6_ vars, s6-overlay string, or with-contenv)")

    # Check 2: Healthcheck
    if "HEALTHCHECK" not in content:
        errors.append("Missing HEALTHCHECK instruction in Dockerfile")

    # Check 3: OCI Labels
    if "org.opencontainers.image.title" not in content or "org.opencontainers.image.description" not in content:
        warnings.append("Missing OCI Labels (org.opencontainers.image...)")

    def validate_base_image(img, ctx):
        # Validation Intent: Accept official/trusted namespaces (ghcr.io/hassio-addons/ or ghcr.io/home-assistant/)
        # as sufficient validation. Downstream controls provide the trust boundary here.
        if not (img.startswith("ghcr.io/hassio-addons/") or img.startswith("ghcr.io/home-assistant/")):
            warnings.append(f"{ctx} Base image '{img}' does not look like an official HA/Hassio-Addons base image.")

    # Check 4: Base Image (Official)
    # Parse FROM instruction or build.yaml
    detected_base = False
    if os.path.exists(build_yaml_path):
        try:
            with open(build_yaml_path) as b:
                build_config = yaml.safe_load(b)
                if "build_from" in build_config:
                    base_images = build_config["build_from"]
                    # logic to check if these are official
                    # Usually: ghcr.io/hassio-addons/base/... or ghcr.io/home-assistant/...
                    for arch, image in base_images.items():
                        validate_base_image(image, f"build.yaml ({arch})")
                    detected_base = True
        except Exception as e:
            errors.append(f"Failed to parse build.yaml: {e}")

    if not detected_base:
        # Fallback to Dockerfile FROM / ARG BUILD_FROM check
        arg_build_from = None
        for line in content.splitlines():
            clean_l = line.strip()
            if clean_l.startswith("ARG BUILD_FROM="):
                arg_build_from = clean_l.split("=", 1)[1].strip().strip("\"'")
            elif clean_l.startswith("FROM"):
                parts = clean_l.split()
                if len(parts) > 1:
                    img = parts[1]
                    if img in ("$BUILD_FROM", "${BUILD_FROM}") and arg_build_from:
                        img = arg_build_from
                    validate_base_image(img, "Dockerfile")

    # Check 5: Translations
    if not os.path.exists(os.path.join(translations_dir, "en.yaml")):
        errors.append("Missing English translation (translations/en.yaml)")

    if not os.path.exists(os.path.join(translations_dir, "de.yaml")):
        errors.append("Missing German translation (translations/de.yaml)")

    # Check 6: Images (Presence, Format, and Dimensions)
    if not os.path.exists(icon_path):
        errors.append("Missing icon.png")
    else:
        try:
            from PIL import Image

            icon_im = Image.open(icon_path)
            if icon_im.format != "PNG":
                errors.append(f"icon.png is not in PNG format (found {icon_im.format})")
            if icon_im.width != icon_im.height:
                warnings.append(f"icon.png should be square 1:1 ratio (found {icon_im.size})")
        except Exception as e:
            errors.append(f"icon.png is unreadable or corrupted: {e}")

    if not os.path.exists(logo_path):
        errors.append("Missing logo.png")
    else:
        try:
            from PIL import Image

            logo_im = Image.open(logo_path)
            if logo_im.format != "PNG":
                errors.append(f"logo.png is not in PNG format (found {logo_im.format})")
            if logo_im.width == logo_im.height:
                warnings.append("logo.png is square (should be a landscape banner, e.g. 512x180)")
        except Exception as e:
            errors.append(f"logo.png is unreadable or corrupted: {e}")

    # Check 7: Log Level Configuration
    config_path = os.path.join(addon_path, "config.yaml")
    if os.path.exists(config_path):
        try:
            with open(config_path, encoding="utf-8") as f:
                config = yaml.safe_load(f)

            has_log_level_option = "options" in config and "log_level" in config["options"]
            has_log_level_schema = "schema" in config and "log_level" in config["schema"]

            if not has_log_level_option:
                warnings.append("Missing 'log_level' in config.yaml options")

            if not has_log_level_schema:
                warnings.append("Missing 'log_level' in config.yaml schema")

            uses_gh = False
            for r_dir, d_names, f_names in os.walk(addon_path):
                d_names[:] = [d for d in d_names if d not in {".git", "node_modules"}]
                for fn in f_names:
                    if fn in ("config.yaml", "faserf_github_api.sh"):
                        continue
                    fp = os.path.join(r_dir, fn)
                    try:
                        if os.path.getsize(fp) <= 512_000:
                            with open(fp, encoding="utf-8", errors="ignore") as fh:
                                if _uses_github_api_url(fh.read()):
                                    uses_gh = True
                                    break
                    except OSError:
                        continue
                if uses_gh:
                    break
            if uses_gh:
                if config.get("homeassistant_api") is not True:
                    warnings.append("Uses GitHub API but missing 'homeassistant_api: true' for HA Sentinel proxy")
                if not isinstance(config.get("options"), dict) or "github_token" not in config["options"]:
                    warnings.append("Uses GitHub API but missing 'options.github_token'")
                if not isinstance(config.get("schema"), dict) or "github_token" not in config["schema"]:
                    warnings.append("Uses GitHub API but missing 'schema.github_token'")

        except (yaml.YAMLError, KeyError) as e:
            errors.append(f"Failed to parse config.yaml for log_level check: {e}")
        except Exception as e:
            errors.append(f"Unexpected error parsing config.yaml: {e}")

    if errors or warnings:
        print(f"--- Compliance Report for {addon_path} ---")
        if errors:
            print("\n  [ERR] Errors:")
            for err in errors:
                print(f"  - {err}")
        if warnings:
            print("\n  [WARN] Warnings:")
            for warn in warnings:
                print(f"  - {warn}")
        print("\n" + "-" * 50 + "\n")

        if errors:
            return False, errors, warnings
        return True, errors, warnings

    print(f"OK: {addon_path} passed all basic compliance checks.")
    return True, [], []


def main():
    if len(sys.argv) < 2:
        print(
            "Usage: python check_compliance.py <addon_dir> [addon_dir2 ...]",
            file=sys.stderr,
        )
        sys.exit(0)  # Don't error if no args, just exit (simplifies workflow)

    failed = False

    args = sys.argv[1:]
    for addon in args:
        if not os.path.exists(addon):
            # Skip if not a directory (e.g. file passed by mistake)
            continue
        if not os.path.exists(os.path.join(addon, "config.yaml")):
            # Not an addon directory
            continue

        passed, _errors, _warnings = check_addon(addon)
        if not passed:
            failed = True

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
