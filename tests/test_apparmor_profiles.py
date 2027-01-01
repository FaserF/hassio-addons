"""Regression tests for add-on AppArmor profiles and DBF runtime patches."""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parent.parent

REQUIRED_S6_APPARMOR_RULES = (
    "/ r,",
    "/dev/tty rw,",
    "/init rix,",
    "/command/** mrwix,",
    "/package/** mrwix,",
    "/run/{,**} mrwkl,",
    "/run/s6/** mrwklix,",
)


def _iter_apparmor_profiles() -> list[Path]:
    return sorted(REPO_ROOT.glob("*/apparmor.txt"))


def test_apparmor_profiles_found() -> None:
    profiles = _iter_apparmor_profiles()
    assert profiles, "Expected at least one add-on apparmor.txt profile"
    assert (REPO_ROOT / "dbf" / "apparmor.txt") in profiles


@pytest.mark.parametrize(
    "profile_path",
    _iter_apparmor_profiles(),
    ids=lambda p: p.parent.name,
)
def test_apparmor_allows_s6_overlay_startup(profile_path: Path) -> None:
    """Every add-on with a custom AppArmor profile must allow s6-overlay /init startup."""
    content = profile_path.read_text(encoding="utf-8")
    missing = [rule for rule in REQUIRED_S6_APPARMOR_RULES if rule not in content]
    if "/etc/s6-overlay/** rwix," not in content and "/etc/s6-overlay/** rix," not in content:
        missing.append("/etc/s6-overlay/** (rwix|rix),")
    assert not missing, (
        f"{profile_path.relative_to(REPO_ROOT)} is missing s6-overlay AppArmor rules: {', '.join(missing)}"
    )


def test_dbf_patch_ingress_guards() -> None:
    """DBF patch script must guard destroyed Mojo transactions and missing Cache::File entries."""
    patch_file = REPO_ROOT / "dbf" / "patch_ingress.pl"
    content = patch_file.read_text(encoding="utf-8")
    assert "Transaction already destroyed" in content
    assert "missing index entry for " in content
    assert "size_limit" in content
    if shutil.which("perl"):
        proc = subprocess.run(
            ["perl", "-c", str(patch_file)],
            capture_output=True,
            text=True,
            check=False,
        )
        assert proc.returncode == 0, proc.stderr


def test_dbf_apparmor_allows_homeassistant_config() -> None:
    """DBF AppArmor profile must allow access to mapped /homeassistant config dir."""
    content = (REPO_ROOT / "dbf" / "apparmor.txt").read_text(encoding="utf-8")
    assert "/homeassistant/{,**} rwk," in content or "/homeassistant/** rwk," in content


def test_dbf_integration_manager_creates_custom_components_before_mktemp() -> None:
    """DBF integration manager must create custom_components before calling mktemp -d."""
    script_path = REPO_ROOT / "dbf" / "rootfs" / "usr" / "bin" / "dbf-integration-manager"
    content = script_path.read_text(encoding="utf-8")
    mkdir_idx = content.find('mkdir -p "${HA_CONFIG_ROOT}/custom_components"')
    mktemp_idx = content.find("mktemp -d")
    assert mkdir_idx != -1, "Expected mkdir -p for custom_components directory"
    assert mktemp_idx != -1, "Expected mktemp -d staging directory creation"
    assert mkdir_idx < mktemp_idx, "custom_components directory must be created before mktemp -d"
    bash = shutil.which("bash")
    if bash:
        proc = subprocess.run(
            [bash, "-n", str(script_path)],
            capture_output=True,
            text=True,
            check=False,
        )
        assert proc.returncode == 0, proc.stderr


def test_dbf_persists_mojo_secret() -> None:
    """DBF must persist a random Mojolicious secret and load it in patch_ingress.pl."""
    run_content = (REPO_ROOT / "dbf" / "rootfs" / "etc" / "s6-overlay" / "s6-rc.d" / "dbf" / "run").read_text(
        encoding="utf-8"
    )
    patch_content = (REPO_ROOT / "dbf" / "patch_ingress.pl").read_text(encoding="utf-8")
    assert "/data/.mojo_secret" in run_content
    assert 'chmod 600 "$MOJO_SECRET_FILE"' in run_content
    assert "export DBF_MOJO_SECRET" in run_content
    assert "$self->secrets([$ENV{DBF_MOJO_SECRET}])" in patch_content


def test_nginx_var_lib_permissions() -> None:
    """NGINX must keep /var/lib/nginx world-traversable for www-data workers."""
    dockerfile = (REPO_ROOT / "nginx" / "Dockerfile").read_text(encoding="utf-8")
    web_setup = (REPO_ROOT / "nginx" / "rootfs" / "usr" / "local" / "lib" / "nginx" / "web_setup.sh").read_text(
        encoding="utf-8"
    )
    assert "chmod 755 /var/lib/nginx /var/lib/nginx/html" in dockerfile
    assert "chmod 755 /var/lib/nginx" in web_setup
