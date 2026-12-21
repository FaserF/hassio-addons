import json
import os
import uuid

filters: dict[str, list[str]] = {}
# Apps excluded from CI builds/tests (only built during release)
# These Apps are too large or resource-intensive for CI
CI_EXCLUDED_APPS: set[str] = set()

# Scan for config.yaml to identify Apps
for root, _dirs, files in os.walk("."):
    if "config.yaml" in files:
        app_name = os.path.relpath(root, ".")
        if app_name == ".":
            continue

        # Standardize path separators
        app_name = app_name.replace(os.path.sep, "/")

        # Skip hidden directories except .dev (which contains in-development add-ons)
        parts = app_name.split("/")
        if parts[0].startswith(".") and parts[0] != ".dev":
            continue
        if any(p.startswith(".") and p != ".dev" for p in parts):
            # Skip any path containing other hidden directories
            continue

        # Skip CI-excluded Apps (heavy/long-running, only built on release)
        if app_name in CI_EXCLUDED_APPS:
            print(f"Skipping CI-excluded App: {app_name}")
            continue

        filters[app_name] = [f"{app_name}/**"]

# Dump as JSON (valid YAML)
json_content = json.dumps(filters)

delimiter = str(uuid.uuid4())
with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as f:
    f.write(f"filters<<{delimiter}\n")
    f.write(json_content)
    f.write(f"\n{delimiter}\n")
