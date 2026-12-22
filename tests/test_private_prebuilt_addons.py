"""Tests validating BuildKit secret pre-baking, graduation, and workflow token injection."""

from __future__ import annotations

import sys
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT / ".scripts"))

from addons_config import DEV_ADDONS  # noqa: E402

PRIVATE_PREBUILT_ADDONS = [
    REPO_ROOT / "AegisBot",
    REPO_ROOT / "EntraMirror",
    REPO_ROOT / ".dev" / "Alivro",
    REPO_ROOT / ".dev" / "solumati",
]


def test_private_prebuilt_dockerfiles_use_buildkit_secret() -> None:
    """Ensure private/upstream Dockerfiles use BuildKit secret mount without ARG GITHUB_TOKEN."""
    for addon_dir in PRIVATE_PREBUILT_ADDONS:
        df = (addon_dir / "Dockerfile").read_text(encoding="utf-8")
        assert "--mount=type=secret,id=github_token" in df, (
            f"Missing BuildKit github_token secret mount in {addon_dir / 'Dockerfile'}"
        )
        assert "REQUIRE_PREBUILT" in df, f"Missing REQUIRE_PREBUILT guard in {addon_dir / 'Dockerfile'}"
        assert "ARG GITHUB_TOKEN" not in df, f"Forbidden build-arg ARG GITHUB_TOKEN found in {addon_dir / 'Dockerfile'}"


def test_entramirror_run_sh_no_redacted_admin_password() -> None:
    """Verify EntraMirror preserves configured first_admin_password instead of literal placeholder."""
    run_sh = (REPO_ROOT / "EntraMirror" / "run.sh").read_text(encoding="utf-8")
    config_sh = (REPO_ROOT / "EntraMirror" / "rootfs" / "usr" / "local" / "lib" / "entramirror" / "config.sh").read_text(
        encoding="utf-8"
    )
    assert "REDACTED_SECRET_91040" not in run_sh
    assert "REDACTED_SECRET_91040" not in config_sh
    assert 'export ENTRAMIRROR_FIRST_ADMIN_PASSWORD="$FIRST_ADMIN_PASSWORD"' in config_sh


def test_aegisbot_and_entramirror_graduated_to_stable_root() -> None:
    """Verify AegisBot and EntraMirror live at root, keep stage: experimental, and are unblacklisted."""
    for name, slug in (("AegisBot", "aegisbot"), ("EntraMirror", "entramirror")):
        assert (REPO_ROOT / name / "config.yaml").is_file()
        assert not (REPO_ROOT / ".dev" / name).exists()
        assert slug not in DEV_ADDONS

        cfg = yaml.safe_load((REPO_ROOT / name / "config.yaml").read_text(encoding="utf-8"))
        assert cfg["stage"] == "experimental"
        assert cfg["image"] == f"ghcr.io/faserf/hassio-addons-{slug}-{{arch}}"

    release_wf = (REPO_ROOT / ".github" / "workflows" / "orchestrator-release.yaml").read_text(encoding="utf-8")
    release_data = yaml.safe_load(release_wf)
    ignored = {line.strip().lower() for line in release_data["env"]["AUTO_RELEASE_IGNORE"].splitlines() if line.strip()}
    assert "aegisbot" not in ignored
    assert "entramirror" not in ignored


def test_workflows_mint_github_app_token_for_buildkit_secret() -> None:
    """Verify release and CI workflows mint scoped App token and pass github_token BuildKit secret."""
    for wf_name in ("orchestrator-release.yaml", "orchestrator-ci.yaml"):
        wf_text = (REPO_ROOT / ".github" / "workflows" / wf_name).read_text(encoding="utf-8")
        assert "actions/create-github-app-token@v3" in wf_text
        assert "steps.upstream_token.outputs.token" in wf_text
        assert "REQUIRE_PREBUILT=" in wf_text
        assert "github_token={0}" in wf_text
