"""Standalone fallback GitHub Projects v2 sync & external-comment publisher for AGY Scrum."""

from __future__ import annotations

import logging
import os
import time
from typing import Any

import aiohttp
from repo_discovery import discover_repos
from scrum_github_mapping import (
    CUSTOM_FIELDS,
    PROJECT_TO_SCRUM_STATUS,
    SCRUM_TO_PROJECT_STATUS,
    SECURITY_ALERT_SOURCES,
    _config_fingerprint,
    _is_scope_error,
    _priority_from_labels,
    _resolve_token,
    is_security_alert_task,
)
from scrum_router import redact_for_github
from scrum_store import ScrumStore

logger = logging.getLogger("antigravity.scrum_github_projects")
GITHUB_GRAPHQL_URL = "https://api.github.com/graphql"
GITHUB_REST_URL = "https://api.github.com"

__all__ = [
    "CUSTOM_FIELDS",
    "PROJECT_TO_SCRUM_STATUS",
    "SCRUM_TO_PROJECT_STATUS",
    "SECURITY_ALERT_SOURCES",
    "_is_scope_error",
    "_priority_from_labels",
    "is_security_alert_task",
]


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


class ScrumGitHubProjectsSync:
    """Bidirectional Scrum <-> GitHub Projects v2 sync (standalone fallback when Sentinel is absent)."""

    def __init__(self, store: ScrumStore, http_client: aiohttp.ClientSession) -> None:
        self.store = store
        self.http_client = http_client
        self._last_sync_at: float | None = None
        self._last_error = ""
        self._synced_count = 0
        self._scope_ok: bool | None = None
        self._project_meta: dict[str, Any] = {}
        self._config_fp = ""

    def _invalidate_if_changed(self, token: str, settings: dict[str, Any]) -> None:
        fp = _config_fingerprint(token, settings)
        if fp != self._config_fp:
            self._config_fp = fp
            self._scope_ok = None
            self._project_meta = {}
            self._last_error = ""

    async def _graphql(self, token: str, query: str, variables: dict[str, Any] | None = None) -> dict[str, Any]:
        headers = {"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"}
        async with self.http_client.post(
            GITHUB_GRAPHQL_URL,
            json={"query": query, "variables": variables or {}},
            headers=headers,
            timeout=aiohttp.ClientTimeout(total=20),
        ) as resp:
            if resp.status in (401, 403):
                self._scope_ok = False
                return {"errors": [{"message": f"HTTP {resp.status}: Token missing GitHub 'project' scope"}]}
            data = await resp.json()
            if isinstance(data, dict) and data.get("errors") and _is_scope_error(data["errors"]):
                self._scope_ok = False
            return data if isinstance(data, dict) else {"errors": [{"message": "invalid_graphql_response"}]}

    async def _rest(self, method: str, token: str, path: str, json_body: dict[str, Any] | None = None) -> Any:
        headers = {"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"}
        async with self.http_client.request(
            method,
            f"{GITHUB_REST_URL}{path}",
            json=json_body,
            headers=headers,
            timeout=aiohttp.ClientTimeout(total=15),
        ) as resp:
            if resp.status >= 400:
                return None
            return await resp.json()

    async def check_status(self, *, force: bool = False) -> dict[str, Any]:
        """Return sync status without throwing on missing GitHub 'project' scope."""
        settings = self.store.get_settings()
        token = _resolve_token(settings)
        self._invalidate_if_changed(token, settings)
        if force:
            self._scope_ok = None
        enabled = bool(settings.get("github_projects_enabled", False))
        owner = str(settings.get("github_projects_owner") or "").strip()
        number = int(settings.get("github_projects_number") or 0)
        title = str(settings.get("github_projects_title") or "FaserF Fleet Scrum").strip()
        if enabled and token and self._scope_ok is None:
            res = await self._graphql(token, "query { viewer { login projectsV2(first: 1) { nodes { number } } } }")
            if res.get("errors"):
                self._last_error = (
                    "Token missing GitHub 'project' scope"
                    if _is_scope_error(res["errors"])
                    else str(res["errors"][0].get("message") or "graphql_error")
                )
            else:
                self._scope_ok = True
                owner = owner or str(((res.get("data") or {}).get("viewer") or {}).get("login") or "")
        return {
            "enabled": enabled,
            "configured": bool(enabled and (owner or number or token)),
            "has_token": bool(token),
            "scope_ok": self._scope_ok if token else False,
            "project_number": int(self._project_meta.get("number") or number or 0),
            "project_title": str(self._project_meta.get("title") or title),
            "project_url": str(self._project_meta.get("url") or ""),
            "last_sync_at": self._last_sync_at,
            "last_error": self._last_error,
            "synced_count": self._synced_count,
        }

    async def ensure_project_and_fields(
        self, owner: str, project_number: int, title: str, auto_create: bool
    ) -> dict[str, Any]:
        settings = self.store.get_settings()
        token = _resolve_token(settings)
        if not token:
            return {"ok": False, "error": "missing_token"}
        v_res = await self._graphql(token, "query { viewer { id login } }")
        if v_res.get("errors"):
            err = (
                "Token missing GitHub 'project' scope"
                if _is_scope_error(v_res["errors"])
                else str(v_res["errors"][0].get("message") or "viewer_error")
            )
            return {"ok": False, "error": err}
        viewer = (v_res.get("data") or {}).get("viewer") or {}
        resolved_owner = owner or str(viewer.get("login") or "")
        q_list = (
            "query($login:String!){user(login:$login){id projectsV2(first:25){nodes{"
            "id number title url fields(first:30){nodes{"
            "... on ProjectV2Field{id name dataType}"
            "... on ProjectV2SingleSelectField{id name dataType options{id name}}"
            "}}}}}}"
        )
        l_res = await self._graphql(token, q_list, {"login": resolved_owner})
        u_node = (l_res.get("data") or {}).get("user") or {}
        if not u_node and not _is_scope_error(l_res.get("errors") or ""):
            o_res = await self._graphql(
                token, q_list.replace("user(login:", "organization(login:"), {"login": resolved_owner}
            )
            org_node = (o_res.get("data") or {}).get("organization") or {}
            if org_node:
                u_node, l_res = org_node, o_res
        if l_res.get("errors") and not u_node:
            err = (
                "Token missing GitHub 'project' scope"
                if _is_scope_error(l_res["errors"])
                else str(l_res["errors"][0].get("message") or "lookup_failed")
            )
            return {"ok": False, "error": err}
        owner_id = str(u_node.get("id") or viewer.get("id") or "")
        project = next(
            (
                n
                for n in ((u_node.get("projectsV2") or {}).get("nodes") or [])
                if (project_number and int(n.get("number") or 0) == int(project_number))
                or (not project_number and str(n.get("title") or "").strip().lower() == title.strip().lower())
            ),
            None,
        )
        if project is None and auto_create and owner_id:
            c_mut = (
                "mutation($o:ID!,$t:String!){createProjectV2(input:{ownerId:$o,title:$t}){"
                "projectV2{id number title url fields(first:20){nodes{... on ProjectV2SingleSelectField{id name options{id name}}}}}}}"
            )
            c_res = await self._graphql(token, c_mut, {"o": owner_id, "t": title})
            if c_res.get("errors"):
                return {"ok": False, "error": str(c_res["errors"][0].get("message") or "create_project_failed")}
            project = ((c_res.get("data") or {}).get("createProjectV2") or {}).get("projectV2")
        if not project:
            return {"ok": False, "error": "project_not_found"}

        self._scope_ok = True
        fields = {str(f["name"]): f for f in ((project.get("fields") or {}).get("nodes") or []) if f.get("name")}
        for fname, ftype, opts in CUSTOM_FIELDS:
            if fname in fields:
                continue
            if ftype == "SINGLE_SELECT":
                mut = "mutation($p:ID!,$n:String!,$o:[ProjectV2SingleSelectFieldOptionInput!]!){createProjectV2Field(input:{projectId:$p,dataType:SINGLE_SELECT,name:$n,singleSelectOptions:$o}){projectV2Field{... on ProjectV2SingleSelectField{id name options{id name}}}}}"
                vars_ = {
                    "p": project["id"],
                    "n": fname,
                    "o": [{"name": o, "color": "GRAY", "description": ""} for o in opts],
                }
            else:
                mut = "mutation($p:ID!,$n:String!){createProjectV2Field(input:{projectId:$p,dataType:TEXT,name:$n}){projectV2Field{... on ProjectV2Field{id name}}}}"
                vars_ = {"p": project["id"], "n": fname}
            f_res = await self._graphql(token, mut, vars_)
            created = ((f_res.get("data") or {}).get("createProjectV2Field") or {}).get("projectV2Field")
            if isinstance(created, dict) and created.get("id"):
                fields[fname] = created
        meta = {
            "ok": True,
            "id": project["id"],
            "number": int(project.get("number") or 0),
            "title": str(project.get("title") or title),
            "url": str(project.get("url") or ""),
            "fields": fields,
        }
        self._project_meta = meta
        return meta

    async def sync_external_comments(self, token: str, task: dict[str, Any]) -> int:
        """Push unsynced EXTERNAL comments (redacted) to GitHub Issue/PR; skip alert-backed cards."""
        if is_security_alert_task(task):
            return 0
        repo_full = str(task.get("repo_full_name") or "").strip()
        target_num = task.get("pr_number") or task.get("issue_number")
        if not repo_full or not target_num:
            return 0
        unsynced = self.store.list_comments(str(task["task_id"]), visibility="external", unsynced_only=True)
        pushed = 0
        marker = f"<!-- agy-scrum-id: {task['task_id']} -->"
        for cmt in unsynced:
            body = redact_for_github(str(cmt.get("body") or ""))
            if marker not in body:
                body = f"{marker}\n{body}"
            res = await self._rest(
                "POST", token, f"/repos/{repo_full}/issues/{int(target_num)}/comments", {"body": body}
            )
            if isinstance(res, dict) and res.get("id"):
                self.store.mark_comment_synced(str(cmt["comment_id"]), str(res["id"]))
                pushed += 1
        return pushed

    async def _run_github_intake(self, token: str, settings: dict[str, Any]) -> int:
        if not settings.get("auto_intake_github_enabled", False):
            return 0
        labels_filter = {
            str(lbl).strip().lower() for lbl in (settings.get("auto_intake_labels") or ["status:ai-ready", "bug"])
        }
        auto_run = bool(settings.get("auto_intake_auto_run", False))
        repos = await discover_repos(list(settings.get("workspace_roots") or []), settings.get("custom_repos") or [])
        max_repos = max(1, int(settings.get("auto_intake_max_repos") or 100))
        if len(repos) > max_repos:
            logger.warning("GitHub intake capped at %d of %d discovered repos", max_repos, len(repos))
        created = 0
        for repo in repos[:max_repos]:
            full_name = str(repo.get("repo_full_name") or "").strip()
            if not full_name:
                continue
            issues = await self._rest("GET", token, f"/repos/{full_name}/issues?state=open&per_page=50")
            if not isinstance(issues, list):
                continue
            for iss in issues:
                if not isinstance(iss, dict) or iss.get("pull_request"):
                    continue
                lbls = [str(lb.get("name") or "") for lb in (iss.get("labels") or []) if isinstance(lb, dict)]
                lbls_low = {lb.lower() for lb in lbls}
                if labels_filter and not (labels_filter & lbls_low):
                    continue
                num = iss.get("number")
                if num is None or self.store.find_task_by_github(full_name, issue_number=int(num)):
                    continue
                prio = _priority_from_labels(lbls)
                status = "planned" if (auto_run or "status:ai-ready" in lbls_low or prio in ("P0", "P1")) else "backlog"
                self.store.upsert_task(
                    {
                        "title": str(iss.get("title") or f"{full_name}#{num}")[:180],
                        "repo_path": str(repo.get("path") or ""),
                        "repo_full_name": full_name,
                        "prompt": str(iss.get("body") or iss.get("title") or ""),
                        "priority": prio,
                        "status": status,
                        "source": "github_issue",
                        "dedup_key": f"gh:{full_name}#{int(num)}",
                        "issue_number": int(num),
                        "issue_url": str(iss.get("html_url") or ""),
                        "autonomy_mode": str(settings.get("default_autonomy_mode") or "branch_pr"),
                    }
                )
                created += 1
        return created

    async def _resolve_content_node_id(self, token: str, task: dict[str, Any]) -> str:
        repo_full = str(task.get("repo_full_name") or "").strip()
        pr_num = task.get("pr_number")
        issue_num = task.get("issue_number")
        if not repo_full or (not pr_num and not issue_num):
            return ""
        path = f"/repos/{repo_full}/pulls/{int(pr_num)}" if pr_num else f"/repos/{repo_full}/issues/{int(issue_num)}"
        data = await self._rest("GET", token, path)
        return str(data["node_id"]) if isinstance(data, dict) and data.get("node_id") else ""

    async def _push_task_to_project(self, token: str, meta: dict[str, Any], task: dict[str, Any]) -> bool:
        if is_security_alert_task(task) or bool(task.get("internal_only")):
            return False
        item_id = str(task.get("github_project_item_id") or "").strip()
        tid = str(task.get("task_id") or "")
        if not item_id:
            content_id = await self._resolve_content_node_id(token, task)
            if content_id:
                add_mut = "mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}"
                add_res = await self._graphql(token, add_mut, {"p": meta["id"], "c": content_id})
                item_id = str(
                    (((add_res.get("data") or {}).get("addProjectV2ItemById") or {}).get("item") or {}).get("id") or ""
                )
        if not item_id:
            mut = "mutation($p:ID!,$t:String!,$b:String!){addProjectV2DraftIssue(input:{projectId:$p,title:$t,body:$b}){projectItem{id}}}"
            body_lines = [f"<!-- agy-scrum-id: {tid} -->", redact_for_github(str(task.get("prompt") or ""))[:1200]]
            if task.get("issue_url"):
                body_lines.append(f"\nIssue: {task['issue_url']}")
            if task.get("pr_url"):
                body_lines.append(f"\nPR: {task['pr_url']}")
            res = await self._graphql(
                token,
                mut,
                {
                    "p": meta["id"],
                    "t": f"[{task.get('priority', 'P2')}] {task.get('title', 'Task')}",
                    "b": "\n".join(body_lines),
                },
            )
            item_id = str(
                (((res.get("data") or {}).get("addProjectV2DraftIssue") or {}).get("projectItem") or {}).get("id") or ""
            )
            if not item_id:
                return False

        fields = meta.get("fields") or {}
        set_select_mut = "mutation($p:ID!,$i:ID!,$f:ID!,$v:String!){updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,value:{singleSelectOptionId:$v}}){projectV2Item{id}}}"
        for fname, target in (
            ("Status", SCRUM_TO_PROJECT_STATUS.get(str(task.get("status") or "backlog"), "Backlog")),
            ("Priority", str(task.get("priority") or "").strip().upper()),
        ):
            finfo = fields.get(fname)
            if target and isinstance(finfo, dict) and finfo.get("id"):
                opt_id = next(
                    (
                        str(o["id"])
                        for o in (finfo.get("options") or [])
                        if str(o.get("name") or "").lower() == target.lower()
                    ),
                    None,
                )
                if opt_id:
                    await self._graphql(
                        token, set_select_mut, {"p": meta["id"], "i": item_id, "f": finfo["id"], "v": opt_id}
                    )
        for fname, fval in (
            ("Scrum ID", tid),
            ("Node", str(task.get("target_node") or "")),
            ("Autonomy Source", str(task.get("source") or "manual")),
            ("Branch / PR", str(task.get("pr_url") or task.get("branch_name") or "")),
            ("Fixed Version", str(task.get("fixed_version") or "")),
        ):
            finfo = fields.get(fname)
            if fval and isinstance(finfo, dict) and finfo.get("id"):
                await self._graphql(
                    token,
                    "mutation($p:ID!,$i:ID!,$f:ID!,$v:String!){updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,value:{text:$v}}){projectV2Item{id}}}",
                    {"p": meta["id"], "i": item_id, "f": finfo["id"], "v": fval},
                )

        await self.sync_external_comments(token, task)
        self.store.upsert_task(
            {
                "task_id": tid,
                "github_project_item_id": item_id,
                "github_project_number": meta["number"],
                "github_synced_at": time.time(),
            }
        )
        return True

    async def sync_single_task(self, task: dict[str, Any]) -> None:
        if is_security_alert_task(task):
            return
        settings = self.store.get_settings()
        if not settings.get("github_projects_enabled", False):
            return
        token = _resolve_token(settings)
        if not token:
            return
        self._invalidate_if_changed(token, settings)
        try:
            meta = self._project_meta or await self.ensure_project_and_fields(
                str(settings.get("github_projects_owner") or ""),
                int(settings.get("github_projects_number") or 0),
                str(settings.get("github_projects_title") or "FaserF Fleet Scrum"),
                bool(settings.get("github_projects_auto_create", True)),
            )
            if meta.get("ok"):
                await self._push_task_to_project(token, meta, task)
        except Exception as exc:  # noqa: BLE001
            self._last_error = str(exc)[:240]
            logger.debug("Single-task GitHub Project sync skipped: %s", exc)

    async def sync_now(self) -> dict[str, Any]:
        settings = self.store.get_settings()
        if not settings.get("github_projects_enabled", False):
            return {"ok": False, "skipped": True, "reason": "disabled"}
        token = _resolve_token(settings)
        if not token:
            self._last_error = "missing_token"
            return {"ok": False, "error": "missing_token"}
        self._invalidate_if_changed(token, settings)
        intake = await self._run_github_intake(token, settings)
        meta = await self.ensure_project_and_fields(
            str(settings.get("github_projects_owner") or ""),
            int(settings.get("github_projects_number") or 0),
            str(settings.get("github_projects_title") or "FaserF Fleet Scrum"),
            bool(settings.get("github_projects_auto_create", True)),
        )
        if not meta.get("ok"):
            self._last_error = str(meta.get("error") or "project_error")
            return {"ok": False, "error": self._last_error, "intake_count": intake}
        q_items = (
            "query($id:ID!){node(id:$id){... on ProjectV2{items(first:100){nodes{"
            "id content{... on Issue{number title url state repository{nameWithOwner}}"
            "... on PullRequest{number title url state merged repository{nameWithOwner}}}"
            "fieldValues(first:15){nodes{... on ProjectV2ItemFieldSingleSelectValue{name field{... on ProjectV2FieldCommon{name}}}}}}}}}}"
        )
        pulled = 0
        items_res = await self._graphql(token, q_items, {"id": meta["id"]})
        for item in (((items_res.get("data") or {}).get("node") or {}).get("items") or {}).get("nodes") or []:
            if not isinstance(item, dict):
                continue
            content = item.get("content") or {}
            repo_full = str(((content.get("repository") or {}).get("nameWithOwner")) or "")
            num, merged = content.get("number"), bool(content.get("merged"))
            state = str(content.get("state") or "").upper()
            r_status = next(
                (
                    str(fv.get("name") or "").strip().lower()
                    for fv in ((item.get("fieldValues") or {}).get("nodes") or [])
                    if str(((fv.get("field") or {}).get("name")) or "").lower() == "status"
                ),
                "",
            )
            existing = self.store.find_task_by_github(
                repo_full,
                issue_number=num if not merged else None,
                pr_number=num if merged else None,
                item_id=str(item.get("id") or ""),
            )
            if not existing:
                continue
            if (state in ("CLOSED", "MERGED") or merged) and existing.get("status") != "done":
                self.store.upsert_task(
                    {"task_id": existing["task_id"], "status": "done", "github_synced_at": time.time()}
                )
                pulled += 1
            elif existing.get("status") not in ("running", "queued", "paused_quota"):
                mapped = PROJECT_TO_SCRUM_STATUS.get(r_status)
                if mapped in ("backlog", "planned", "in_review", "done") and mapped != existing.get("status"):
                    self.store.upsert_task(
                        {"task_id": existing["task_id"], "status": mapped, "github_synced_at": time.time()}
                    )
                    pulled += 1
        pushed = 0
        for task in self.store.list_tasks(limit=200):
            if not task.get("github_project_item_id") or float(task.get("updated_at") or 0.0) > float(
                task.get("github_synced_at") or 0.0
            ):
                if await self._push_task_to_project(token, meta, task):
                    pushed += 1
        self._last_sync_at, self._last_error, self._synced_count = time.time(), "", pushed + pulled
        return {
            "ok": True,
            "project_number": meta["number"],
            "project_url": meta["url"],
            "pushed": pushed,
            "pulled": pulled,
            "intake_count": intake,
        }
