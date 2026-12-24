"""Unit tests for opt-in setup-ssh-config.sh helper."""

from __future__ import annotations

import os
import stat
import subprocess
from pathlib import Path

SCRIPT = (
    Path(__file__).resolve().parents[1]
    / "rootfs"
    / "usr"
    / "local"
    / "bin"
    / "setup-ssh-config.sh"
)


def _run(env_overrides: dict[str, str]) -> subprocess.CompletedProcess[str]:
    env = os.environ.copy()
    env.update(env_overrides)
    return subprocess.run(
        ["bash", str(SCRIPT)],
        env=env,
        capture_output=True,
        text=True,
        check=True,
    )


def test_disabled_by_default_is_noop(tmp_path: Path) -> None:
    src = tmp_path / "src"
    dst = tmp_path / "dst"
    src.mkdir()
    (src / "config").write_text("Host demo\n  HostName example.com\n", encoding="utf-8")

    _run(
        {
            "ENABLE_SSH_CONFIG_MAP": "false",
            "SSH_CONFIG_SOURCE_DIR": str(src),
            "SSH_TARGET_DIR": str(dst),
        }
    )
    assert not dst.exists()


def test_copies_config_and_known_hosts_without_keys(tmp_path: Path) -> None:
    src = tmp_path / "src"
    dst = tmp_path / "dst"
    fallback = tmp_path / "host_ssh_key"
    src.mkdir()
    (src / "config").write_text("Host demo\n  HostName example.com\n", encoding="utf-8")
    (src / "known_hosts").write_text("example.com ssh-ed25519 AAAA\n", encoding="utf-8")
    (src / "id_ed25519").write_text("PRIVATE", encoding="utf-8")
    (src / "id_ed25519.pub").write_text("PUBLIC", encoding="utf-8")
    (src / "authorized_keys").write_text("AUTH", encoding="utf-8")
    fallback.write_text("FALLBACK", encoding="utf-8")

    _run(
        {
            "ENABLE_SSH_CONFIG_MAP": "true",
            "SSH_CONFIG_SOURCE_DIR": str(src),
            "SSH_TARGET_DIR": str(dst),
            "SSH_MAP_KEYS": "false",
            "SSH_HOST_KEY_FALLBACK": str(fallback),
        }
    )

    assert stat.S_IMODE(dst.stat().st_mode) == 0o700
    assert stat.S_IMODE((dst / "config").stat().st_mode) == 0o600
    assert stat.S_IMODE((dst / "known_hosts").stat().st_mode) == 0o600
    assert (dst / "id_ed25519").is_symlink()
    assert os.readlink(dst / "id_ed25519") == str(fallback)
    assert not (dst / "id_ed25519.pub").exists()
    assert not (dst / "authorized_keys").exists()


def test_copies_keys_when_enabled_and_skips_authorized_keys(tmp_path: Path) -> None:
    src = tmp_path / "src"
    dst = tmp_path / "dst"
    src.mkdir()
    (src / "config").write_text("Host demo\n  HostName example.com\n", encoding="utf-8")
    (src / "id_ed25519").write_text("PRIVATE", encoding="utf-8")
    (src / "id_ed25519.pub").write_text("PUBLIC", encoding="utf-8")
    (src / "id_rsa").write_text("RSA_PRIVATE", encoding="utf-8")
    (src / "authorized_keys").write_text("AUTH", encoding="utf-8")

    _run(
        {
            "ENABLE_SSH_CONFIG_MAP": "true",
            "SSH_CONFIG_SOURCE_DIR": str(src),
            "SSH_TARGET_DIR": str(dst),
            "SSH_MAP_KEYS": "true",
        }
    )

    assert not (dst / "id_ed25519").is_symlink()
    assert (dst / "id_ed25519").read_text(encoding="utf-8") == "PRIVATE"
    assert stat.S_IMODE((dst / "id_ed25519").stat().st_mode) == 0o600
    assert stat.S_IMODE((dst / "id_rsa").stat().st_mode) == 0o600
    assert stat.S_IMODE((dst / "id_ed25519.pub").stat().st_mode) == 0o644
    assert not (dst / "authorized_keys").exists()
