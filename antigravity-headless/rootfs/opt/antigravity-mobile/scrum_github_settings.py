"""Environment seeding helper for AGY Scrum GitHub Projects settings."""

from __future__ import annotations

import os
from typing import Any

from scrum_store import ScrumStore


def seed_github_settings_from_env(store: ScrumStore) -> None:
    """Seed Scrum autonomy & GitHub Projects settings from add-on env vars."""
    patch: dict[str, Any] = {}
    for env_key, setting_key in (
        ("GITHUB_PROJECTS_ENABLED", "github_projects_enabled"),
        ("SCRUM_QUOTANAP_GATE", "quotanap_gate_enabled"),
        ("SCRUM_FLEET_ROUTING", "fleet_routing_enabled"),
        ("SCRUM_PASEO_ROUTING", "paseo_routing_enabled"),
        ("SCRUM_AUTO_INTAKE_GITHUB", "auto_intake_github_enabled"),
    ):
        raw = os.environ.get(env_key, "").strip().lower()
        if raw in ("true", "1", "yes"):
            patch[setting_key] = True
        elif raw in ("false", "0", "no"):
            patch[setting_key] = False
    for env_key, setting_key in (
        ("GITHUB_PROJECTS_OWNER", "github_projects_owner"),
        ("GITHUB_PROJECTS_TITLE", "github_projects_title"),
        ("GITHUB_PROJECTS_TOKEN", "github_projects_token"),
        ("PASEO_URL", "paseo_url"),
        ("PASEO_API_KEY", "paseo_api_key"),
    ):
        val = os.environ.get(env_key, "").strip()
        if val:
            patch[setting_key] = val
    raw_num = os.environ.get("GITHUB_PROJECTS_NUMBER", "").strip()
    if raw_num.isdigit() and int(raw_num) > 0:
        patch["github_projects_number"] = int(raw_num)
    if patch:
        store.update_settings(patch)
