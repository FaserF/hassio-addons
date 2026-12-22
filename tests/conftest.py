"""Root pytest compatibility hooks for CI."""

from __future__ import annotations

import contextlib
import importlib


def pytest_configure() -> None:
    """Shim habluetooth.util.recover_adapter when removed in newer releases.

    pytest-homeassistant-custom-component's autouse mock_bluetooth_adapters
    fixture patches habluetooth.util.recover_adapter unconditionally.
    """
    with contextlib.suppress(ImportError):
        util = importlib.import_module("habluetooth.util")
        if not hasattr(util, "recover_adapter"):
            util.recover_adapter = lambda *_args, **_kwargs: None  # type: ignore[attr-defined]
