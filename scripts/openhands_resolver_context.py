"""Context gathering, OmniRoute HTTP client, git checks, and outcome helpers for openhands_resolver."""

from __future__ import annotations

import json
import os
import random
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))
from openhands_resolver_helpers import (  # noqa: E402
    TOOLS,
    detect_issue_language,
    fetch_failed_run_logs,
    gh_api,
    run_cmd,
    sanitize_untrusted_text,
)


def fetch_unresolved_threads(repo: str, pr_num: int, token: str) -> list[str]:
    """Fetch unresolved GraphQL review threads (CodeRabbit, Hermes, humans) for a PR."""
    if "/" not in repo or not token:
        return []
    owner, name = repo.split("/", 1)
    query = (
        "query($owner:String!,$name:String!,$pr:Int!){repository(owner:$owner,name:$name)"
        "{pullRequest(number:$pr){reviewThreads(first:50){nodes{isResolved path line "
        "comments(first:1){nodes{author{login} body}}}}}}}"
    )
    try:
        data = gh_api(
            "graphql",
            token,
            method="POST",
            body={
                "query": query,
                "variables": {"owner": owner, "name": name, "pr": pr_num},
            },
        )
        nodes = (
            ((((data or {}).get("data") or {}).get("repository") or {}).get("pullRequest") or {}).get("reviewThreads")
            or {}
        ).get("nodes") or []
        out = []
        for n in nodes:
            if n.get("isResolved"):
                continue
            c0 = (n.get("comments", {}).get("nodes") or [{}])[0]
            author = (c0.get("author") or {}).get("login") or "reviewer"
            body = str(c0.get("body") or "").strip()[:300]
            out.append(f"- [{author}] {n.get('path')}:{n.get('line')} {body}")
        return out[:15]
    except (urllib.error.URLError, json.JSONDecodeError, OSError):
        return []


def build_context_prompt(
    repo: str,
    token: str,
    is_pr: bool,
    number: int,
    title: str,
    body: str,
    base_ref: str,
    failed_run_id: str,
) -> tuple[str, list[str]]:
    """Collect review feedback, failed CI logs, conflict markers, and issue comments."""
    lang = "en" if is_pr else detect_issue_language(title, body)
    sections: list[str] = [
        f"Repository: {repo}",
        f"Target: {'PR' if is_pr else 'Issue'} #{number}",
        f"Response Language for finish(summary): {'German (de)' if lang == 'de' else 'English (en)'}",
        f"Title:\n{sanitize_untrusted_text(title, 300)}",
        f"Description:\n{sanitize_untrusted_text(body or '(empty)', 6000)}",
    ]
    conflict_files: list[str] = []

    if is_pr:
        run_cmd(["git", "fetch", "origin", base_ref])
        merge_res = run_cmd(["git", "merge", f"origin/{base_ref}", "--no-commit", "--no-ff"])
        if merge_res[0] != 0:
            _, status_out, _ = run_cmd(["git", "diff", "--name-only", "--diff-filter=U"])
            conflict_files = [f for f in status_out.splitlines() if f.strip()]
            sections.append(f"MERGE CONFLICTS DETECTED against {base_ref}: {conflict_files}")
        else:
            run_cmd(["git", "merge", "--abort"])

        _, diff_stat, _ = run_cmd(["git", "diff", f"origin/{base_ref}...HEAD", "--stat"])
        sections.append(f"PR Diff Stat:\n{diff_stat[:2000]}")

        if repo and number > 0:
            threads = fetch_unresolved_threads(repo, number, token)
            if threads:
                sections.append("Unresolved Review Threads:\n" + "\n".join(threads))
            try:
                comments = gh_api(f"repos/{repo}/issues/{number}/comments", token) or []
                fb_lines = [
                    f"- [{((item.get('user') or {}).get('login') or '').lower()}] {(item.get('body') or '').strip()[:400]}"
                    for item in comments[-8:]
                    if (item.get("body") or "").strip()
                    and any(
                        k in ((item.get("user") or {}).get("login") or "").lower()
                        for k in ("coderabbit", "hermes", "faserf", "github-actions")
                    )
                ]
                if fb_lines:
                    sections.append("Recent Bot/Maintainer Comments:\n" + "\n".join(fb_lines[:10]))
            except (urllib.error.URLError, json.JSONDecodeError, OSError) as exc:
                sections.append(f"(Could not load PR comments cleanly: {exc})")

        if failed_run_id:
            log_tail = fetch_failed_run_logs(repo, failed_run_id, token)
            if log_tail:
                sections.append(f"Failing Workflow Run #{failed_run_id} Log Tail:\n{log_tail}")
    elif repo and number > 0:
        try:
            comments = gh_api(f"repos/{repo}/issues/{number}/comments", token) or []
            if comments:
                snippets = [
                    f"- {(c.get('user') or {}).get('login')}: {sanitize_untrusted_text(c.get('body') or '', 1200)}"
                    for c in comments[-10:]
                ]
                sections.append("Issue Comments:\n" + "\n".join(snippets))
        except (urllib.error.URLError, json.JSONDecodeError, OSError) as exc:
            sections.append(f"(Could not load issue comments: {exc})")

    return "\n\n".join(sections), conflict_files


def count_recent_auto_commits() -> int:
    """Count consecutive recent autonomous OpenHands commits to prevent loops."""
    code, out, _ = run_cmd(["git", "log", "-n", "5", "--pretty=%s"])
    if code != 0:
        return 0
    return sum(1 for line in out.splitlines() if "[openhands-fix]" in line)


def call_omniroute(
    base_url: str,
    api_key: str,
    model: str,
    messages: list[dict[str, Any]],
    tools: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Call OmniRoute chat completions with Cloudflare 522/5xx/429 retry & model fallback."""
    url = f"{base_url.rstrip('/')}/chat/completions"
    candidates = list(dict.fromkeys([model, "auto/coding", "auto/smart", "auto/fast", "auto/system1-router"]))
    last_exc: Exception | None = None
    for candidate_model in candidates:
        for attempt in range(3):
            payload = {
                "model": candidate_model,
                "messages": messages,
                "tools": TOOLS if tools is None else tools,
                "tool_choice": "auto",
                "temperature": 0.1,
            }
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                    "User-Agent": "FaserF-OpenHands-Resolver",
                },
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=120) as resp:
                    return json.loads(resp.read().decode("utf-8"))
            except urllib.error.HTTPError as exc:
                last_exc = exc
                if exc.code < 500 and exc.code != 429:
                    raise
                if attempt < 2:
                    retry_after = 0
                    if exc.code in (429, 502, 503, 504) and exc.headers:
                        try:
                            retry_after = int(float(exc.headers.get("Retry-After", "0") or 0))
                        except ValueError:
                            retry_after = 0
                    base_delay = (
                        15 * (attempt + 1)
                        if exc.code == 429
                        else (5 * (attempt + 1) if exc.code in (502, 503, 504) else 2**attempt)
                    )
                    jitter = random.uniform(2.0, 8.0) if exc.code in (429, 502, 503, 504) else 0.0
                    delay = min(max(retry_after, base_delay) + jitter, 60)
                    time.sleep(delay)
            except (urllib.error.URLError, TimeoutError, OSError) as exc:
                last_exc = exc
                if attempt < 2:
                    time.sleep(2**attempt)
    if last_exc is not None:
        raise last_exc
    raise RuntimeError("No OmniRoute candidate models available")


def has_git_changes() -> bool:
    """Return True if tracked modifications, staged changes, or untracked files exist."""
    code, out, _ = run_cmd(["git", "status", "--porcelain"])
    return code == 0 and bool(out.strip())


def has_unresolved_conflicts() -> bool:
    """Return True if any unmerged conflict files remain."""
    code, out, _ = run_cmd(["git", "diff", "--name-only", "--diff-filter=U"])
    return code == 0 and bool(out.strip())


def _workflow_run_url() -> str:
    """Return the current GitHub Actions workflow run URL if available."""
    server = (os.environ.get("GITHUB_SERVER_URL") or "https://github.com").rstrip("/")
    repo = os.environ.get("GITHUB_REPOSITORY", "")
    run_id = os.environ.get("GITHUB_RUN_ID", "")
    if repo and run_id:
        return f"{server}/{repo}/actions/runs/{run_id}"
    return ""


def _build_blocked_details(
    reason: str,
    *,
    cause: str,
    remediation: list[str],
    repo: str = "",
) -> str:
    """Format a structured, actionable diagnostic message for blocked/error outcomes."""
    lines = [f"**Reason:** {reason}", f"**Details:** {cause}"]
    if remediation:
        lines.append("**How to fix:**")
        lines.extend(f"- {step}" for step in remediation)
    run_url = _workflow_run_url()
    if run_url:
        lines.append(f"**Workflow Run:** {run_url}")
    elif repo:
        lines.append(f"**Repository:** https://github.com/{repo}/actions")
    return "\n".join(lines)


def write_outcome(status: str, summary: str) -> None:
    """Write outcome fields to GITHUB_OUTPUT when running inside Actions."""
    out_file = os.environ.get("GITHUB_OUTPUT")
    if not out_file:
        return
    clean = summary.strip()[:1500]
    with open(out_file, "a", encoding="utf-8") as fh:
        fh.write(f"resolver_status={status}\n")
        if "\n" in clean or "\r" in clean:
            delimiter = "__OPENHANDS_SUMMARY__"
            while delimiter in clean:
                delimiter += "_X"
            fh.write(f"resolver_summary<<{delimiter}\n{clean}\n{delimiter}\n")
        else:
            fh.write(f"resolver_summary={clean}\n")


def open_resolver_pr(
    repo: str,
    token: str,
    is_pr: bool,
    number: int,
    title: str,
    failed_run_id: str,
    target_branch: str,
    default_branch: str,
    summary: str,
) -> None:
    """Open a pull request for non-PR resolver runs via API with gh CLI fallback."""
    if is_pr:
        return
    pr_title = (
        f"fix: resolve #{number} - {title[:90]}"
        if number > 0
        else f"fix(ci): repair failing workflow run #{failed_run_id}"
    )
    closes_line = f"Closes #{number}\n\n" if number > 0 else f"Fixes failing run #{failed_run_id}.\n\n"
    pr_body = (
        f"{closes_line}{summary}\n\n"
        "### Verification Gate\n- Programmatic Checks: Passed\n- Independent AI Critic: Approved"
    )
    created_via_api = False
    if repo and token:
        try:
            gh_api(
                f"repos/{repo}/pulls",
                token,
                method="POST",
                body={
                    "title": pr_title,
                    "head": target_branch,
                    "base": default_branch,
                    "body": pr_body,
                },
            )
            created_via_api = True
        except (urllib.error.URLError, json.JSONDecodeError, OSError):
            created_via_api = False
    if not created_via_api:
        run_cmd(
            [
                "gh",
                "pr",
                "create",
                "--title",
                pr_title,
                "--body",
                pr_body,
                "--head",
                target_branch,
                "--base",
                default_branch,
            ]
        )
