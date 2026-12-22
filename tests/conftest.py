"""Root pytest compatibility hooks for CI."""

from __future__ import annotations

import contextlib
import importlib

import pytest


def pytest_configure() -> None:
    """Shim habluetooth.util.recover_adapter when removed in newer releases.

    pytest-homeassistant-custom-component's autouse mock_bluetooth_adapters
    fixture patches habluetooth.util.recover_adapter unconditionally.
    """
    with contextlib.suppress(ImportError):
        util = importlib.import_module("habluetooth.util")
        if not hasattr(util, "recover_adapter"):
            util.recover_adapter = lambda *_args, **_kwargs: None  # type: ignore[attr-defined]


@pytest.fixture(autouse=True)
def configure_event_loop() -> None:
    """Override plugin async autouse fixture for repo-level sync tests."""
    return None


@pytest.fixture(autouse=True)
def _allow_local_sockets() -> None:
    """Allow localhost sockets for aiohttp TestServer tests in this repo."""
    with contextlib.suppress(ImportError):
        pytest_socket = importlib.import_module("pytest_socket")
        pytest_socket.enable_socket()
