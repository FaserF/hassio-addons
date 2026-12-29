#!/usr/bin/env python3
"""Intelligent Weekly Beta Release Evaluator for @FaserF Fleet Repositories."""

from __future__ import annotations

import argparse
import datetime
import json
import logging
import os
import re
import subprocess

try:
    from version_manager import (
        _read_hermes_config,
        calculate_version,
        get_current_version,
    )
except ModuleNotFoundError:
    from scripts.version_manager import (
        _read_hermes_config,
        calculate_version,
        get_current_version,
    )

__version__ = "12.6.5"

BOT_AUTHORS = ("renovate", "dependabot", "github-actions", "faserf-hermes-agent")
IGNORED_SUBJECT_RE = re.compile(
    r"^(?:Merge\b|chore\((?:deps|dev|ci|release)\):|docs:|style:|test:|build\(deps\):|\[skip[- ]ci\])",
    re.IGNORECASE,
)
MEANINGFUL_SUBJECT_RE = re.compile(
    r"^(?:feat|fix|bugfix|hotfix|security|sec|perf|refactor)(?:\([^)]*\))?!?:|\b(?:fix(?:es|ed)?|feat(?:ure)?|security|perf)\b",
    re.IGNORECASE,
)


def _run_git(args: list[str]) -> str:
    res = subprocess.run(["git", *args], capture_output=True, text=True, check=False)
    return res.stdout.strip() if res.returncode == 0 else ""


def _latest_release_timestamp(latest_tag: str) -> datetime.datetime | None:
    """Resolve timestamp of latest GitHub release or git tag commit."""
    res = subprocess.run(
        ["gh", "release", "list", "--limit", "1", "--json", "publishedAt"],
        capture_output=True,
        text=True,
        check=False,
    )
    if res.returncode == 0 and res.stdout.strip():
        try:
            items = json.loads(res.stdout)
            if items and items[0].get("publishedAt"):
                ts = items[0]["publishedAt"].replace("Z", "+00:00")
                return datetime.datetime.fromisoformat(ts)
        except (ValueError, KeyError, json.JSONDecodeError) as err:
            logging.getLogger(__name__).debug("Could not parse release timestamp: %s", err)

    if latest_tag:
        epoch_str = _run_git(["log", "-1", "--format=%ct", latest_tag])
        if epoch_str.isdigit():
            return datetime.datetime.fromtimestamp(int(epoch_str), tz=datetime.UTC)
    return None


def evaluate_smart_beta(
    *,
    cooldown_days: int = 7,
    min_meaningful: int = 1,
    min_non_bot: int = 3,
    force: bool = False,
    now: datetime.datetime | None = None,
) -> tuple[bool, str, str, str]:
    """Evaluate whether an automated weekly beta release should be published.

    Returns (should_release, new_version, prev_tag, reason).
    """
    now = now or datetime.datetime.now(datetime.UTC)
    cfg = _read_hermes_config()
    if str(cfg.get("type", "")).lower() == "ha-addon":
        return False, "", "", "skipped: ha-addon uses edge branch instead of beta tags"
    rel = cfg.get("releases")
    if isinstance(rel, dict) and rel.get("auto_beta") is False and not force:
        return False, "", "", "skipped: releases.auto_beta is disabled"

    tags = [
        t.strip()
        for t in _run_git(["tag", "--sort=-v:refname"]).splitlines()
        if re.match(r"^v?\d+\.\d+\.\d+", t.strip())
    ]
    latest_tag = tags[0] if tags else ""

    if not force and latest_tag:
        last_dt = _latest_release_timestamp(latest_tag)
        if last_dt is not None:
            age = now - last_dt
            if age < datetime.timedelta(days=cooldown_days):
                days_ago = round(age.total_seconds() / 86400, 1)
                return (
                    False,
                    "",
                    latest_tag,
                    f"skipped: last release {latest_tag} was {days_ago}d ago (< {cooldown_days}d cooldown)",
                )

    rev_range = f"{latest_tag}..HEAD" if latest_tag else "HEAD"
    raw_lines = _run_git(
        ["log", rev_range, "--pretty=format:%h||%an||%ae||%s"]
    ).splitlines()
    if not raw_lines:
        return (
            False,
            "",
            latest_tag,
            f"skipped: no commits since {latest_tag or 'start'}",
        )

    meaningful_count = 0
    non_bot_count = 0
    for line in raw_lines:
        parts = line.split("||", 3)
        if len(parts) < 4:
            continue
        _, author, email, subject = parts
        author_l = f"{author} {email}".lower()
        subj_s = subject.strip()
        if any(b in author_l for b in BOT_AUTHORS) or "[bot]" in author_l:
            continue
        if IGNORED_SUBJECT_RE.search(subj_s):
            continue
        non_bot_count += 1
        if MEANINGFUL_SUBJECT_RE.search(subj_s):
            meaningful_count += 1

    if not force and meaningful_count < min_meaningful and non_bot_count < min_non_bot:
        return (
            False,
            "",
            latest_tag,
            f"skipped: insufficient signal (meaningful={meaningful_count}, non_bot={non_bot_count})",
        )

    curr = latest_tag.lstrip("vV") if latest_tag else get_current_version()
    new_ver = calculate_version("beta", "patch", curr=curr, now=now)
    return (
        True,
        new_ver,
        latest_tag,
        f"qualified: {meaningful_count} meaningful / {non_bot_count} non-bot commits since {latest_tag or 'init'}",
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Smart Weekly Beta Evaluator")
    parser.add_argument(
        "--version", action="version", version=f"%(prog)s {__version__}"
    )
    parser.add_argument("--cooldown-days", type=int, default=7)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    should, new_ver, prev_tag, reason = evaluate_smart_beta(
        cooldown_days=args.cooldown_days, force=args.force
    )
    print(f"Smart Beta Decision: should_release={should} | {reason}")
    if gh_out := os.environ.get("GITHUB_OUTPUT"):
        with open(gh_out, "a", encoding="utf-8") as fh:
            fh.write(
                f"should_release={'true' if should else 'false'}\n"
                f"version={new_ver}\n"
                f"tag=v{new_ver}\n"
                f"prev_tag={prev_tag}\n"
                f"reason={reason}\n"
            )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
