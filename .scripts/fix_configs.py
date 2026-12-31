import json
import os
import re
import sys
from urllib.parse import urlparse

_URL_RE = re.compile(r"https?://[^\s'\"`<>()]+")


def _uses_github_api_url(text: str) -> bool:
    for match in _URL_RE.finditer(text):
        host = (urlparse(match.group(0)).hostname or "").lower()
        if host == "api.github.com":
            return True
    return False


def fix_config(path):
    try:
        with open(path) as f:
            content = f.readlines()
    except OSError as e:
        print(f"Error reading {path}: {e}")
        return

    new_content = []
    changed = False

    for line in content:
        stripped = line.strip()

        # Remove deprecated keys if they are causing linter errors (usually defaults)
        # Note: We are removing lines purely based on key presence as requested by linter
        if stripped.startswith("startup:") or stripped.startswith("boot:"):
            print(f"Removing deprecated line in {path}: {stripped}")
            changed = True
            continue

        # Exception: Netboot requires full_access for functionality (user request)
        if stripped.startswith("full_access:") and "netboot" not in path:
            print(f"Removing deprecated line in {path}: {stripped}")
            changed = True
            continue

        if stripped == "ingress: false":
            print(f"Removing redundant ingress line in {path}")
            changed = True
            continue

        # Fix Map config -> homeassistant_config
        if "- config:rw" in line:
            print(f"Updating map config in {path}")
            line = line.replace("config:rw", "homeassistant_config:rw")
            changed = True

        # Remove empty options/schema if causing issues?
        # User log: "'options' should be removed, it uses a default value" (homeassistant-test-instance)
        # We will strip them if they appear empty "options: {}"
        if stripped == "options: {}" or stripped == "schema: {}":
            print(f"Removing empty options/schema in {path}")
            changed = True
            continue

        new_content.append(line)

    if changed:
        try:
            with open(path, "w") as f:
                f.writelines(new_content)
        except OSError as e:
            print(f"Error writing {path}: {e}")


def fix_build_json(path):
    """Remove empty 'args' objects from build.json files using proper JSON parsing."""
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except OSError as e:
        print(f"Error reading {path}: {e}")
        return
    except json.JSONDecodeError as e:
        print(f"Error parsing JSON in {path}: {e}")
        return

    # Remove empty 'args' key if present
    changed = False
    if "args" in data and data["args"] == {}:
        print(f"Removing empty args in {path}")
        del data["args"]
        changed = True

    if changed:
        try:
            with open(path, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
                f.write("\n")  # Add trailing newline
        except OSError as e:
            print(f"Error writing {path}: {e}")


SKIP_DIRS = {
    ".git",
    "node_modules",
    ".vscode",
    "dist",
    "build",
    "coverage",
    ".venv",
    "env",
    "tmp",
}

GH_TOKEN_EN = (
    "GitHub Personal Access Token (optional)",
    "Optional GitHub API token for higher rate limits (5,000 req/h). "
    "If HA Sentinel is installed and connected to GitHub, it is used automatically.",
)
GH_TOKEN_DE = (
    "GitHub Personal Access Token (optional)",
    "Optionaler GitHub-API-Token für höhere Limits (5.000 Anfr./h). "
    "Wenn HA Sentinel installiert und mit GitHub verbunden ist, wird es automatisch genutzt.",
)


def addon_uses_github_api(addon_dir: str) -> bool:
    """Return True if any non-binary text file in addon_dir calls api.github.com or faserf_github_api."""
    for root, dirs, files in os.walk(addon_dir):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for fname in files:
            if fname in ("config.yaml", "faserf_github_api.sh"):
                continue
            fpath = os.path.join(root, fname)
            try:
                if os.path.getsize(fpath) > 512_000:
                    continue
                with open(fpath, encoding="utf-8", errors="ignore") as f:
                    txt = f.read()
            except OSError:
                continue
            if _uses_github_api_url(txt) or "faserf_github_api" in txt:
                return True
    return False


def ensure_github_api_config(addon_dir: str) -> bool:
    """Ensure homeassistant_api, github_token option/schema, and EN/DE translations exist."""
    import yaml

    if not addon_uses_github_api(addon_dir):
        return False
    cfg_path = os.path.join(addon_dir, "config.yaml")
    if not os.path.isfile(cfg_path):
        return False
    with open(cfg_path, encoding="utf-8") as f:
        raw = f.read()
    data = yaml.safe_load(raw)
    if not isinstance(data, dict):
        return False
    changed = False
    if data.get("homeassistant_api") is not True:
        data["homeassistant_api"] = True
        changed = True
    opts = data.get("options")
    if not isinstance(opts, dict):
        opts = {}
        data["options"] = opts
        changed = True
    if "github_token" not in opts:
        opts["github_token"] = ""
        changed = True
    schema = data.get("schema")
    if not isinstance(schema, dict):
        schema = {}
        data["schema"] = schema
        changed = True
    if "github_token" not in schema:
        schema["github_token"] = "password?"
        changed = True
    if changed:
        with open(cfg_path, "w", encoding="utf-8", newline="\n") as f:
            yaml.safe_dump(data, f, sort_keys=False, allow_unicode=True)

    tr_changed = False
    for lang, (name, desc) in (("en", GH_TOKEN_EN), ("de", GH_TOKEN_DE)):
        tr_path = os.path.join(addon_dir, "translations", f"{lang}.yaml")
        if not os.path.isfile(tr_path):
            continue
        with open(tr_path, encoding="utf-8") as f:
            tr = yaml.safe_load(f) or {}
        if not isinstance(tr, dict):
            continue
        cfg_sec = tr.setdefault("configuration", {})
        if isinstance(cfg_sec, dict) and "github_token" not in cfg_sec:
            cfg_sec["github_token"] = {"name": name, "description": desc}
            with open(tr_path, "w", encoding="utf-8", newline="\n") as f:
                yaml.safe_dump(tr, f, sort_keys=False, allow_unicode=True)
            tr_changed = True
    return changed or tr_changed


def main():
    targets = sys.argv[1:] if len(sys.argv) > 1 else ["."]

    for target in targets:
        if os.path.isfile(target):
            if target.endswith("config.yaml"):
                fix_config(target)
                ensure_github_api_config(os.path.dirname(target) or ".")
            if target.endswith("build.json"):
                fix_build_json(target)
        elif os.path.isdir(target):
            for root, dirs, files in os.walk(target):
                dirs[:] = [d for d in dirs if d not in SKIP_DIRS]

                if "config.yaml" in files:
                    fix_config(os.path.join(root, "config.yaml"))
                    ensure_github_api_config(root)
                if "build.json" in files:
                    fix_build_json(os.path.join(root, "build.json"))


if __name__ == "__main__":
    main()
