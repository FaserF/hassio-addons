"""Zero-dependency pure-Python MCP Streamable HTTP JSON-RPC 2.0 core.

Supports MCP specification 2025-03-26 (stateless Streamable HTTP):
- initialize, notifications/initialized, ping, tools/list, tools/call
- Single and batch JSON-RPC 2.0 requests
- Constant-time bearer / query-parameter token verification
- Optional read-only filtering and enforcement
- Secret redaction in error messages
"""

from __future__ import annotations

import hmac
import inspect
import json
import logging
import re
from collections.abc import Awaitable, Callable, Mapping
from dataclasses import dataclass, field
from typing import Any

_LOGGER = logging.getLogger(__name__)

MCP_PROTOCOL_VERSION = "2025-03-26"
JSONRPC_VERSION = "2.0"

_SECRET_PATTERN = re.compile(
    r"(?i)(token|secret|password|api[_-]?key|authorization|bearer)([\"'\s:=]+)([A-Za-z0-9._\-+/=]{8,})"
)

ToolHandler = Callable[..., Any | Awaitable[Any]]


def redact_secrets(text: str) -> str:
    """Mask likely secret values in error strings before returning them to MCP clients."""
    return _SECRET_PATTERN.sub(r"\1\2[REDACTED]", text)


@dataclass(frozen=True)
class McpToolSpec:
    """Declarative specification for a single MCP tool."""

    name: str
    description: str
    input_schema: dict[str, Any]
    handler: ToolHandler
    read_only: bool = False
    category: str = "general"
    tags: tuple[str, ...] = field(default_factory=tuple)

    def to_descriptor(self) -> dict[str, Any]:
        """Serialize tool metadata for tools/list."""
        return {
            "name": self.name,
            "description": self.description,
            "inputSchema": self.input_schema
            or {"type": "object", "properties": {}, "additionalProperties": False},
            "annotations": {
                "readOnlyHint": self.read_only,
                "destructiveHint": not self.read_only,
                "openWorldHint": False,
            },
        }


@dataclass(frozen=True)
class McpServerConfig:
    """Runtime configuration returned dynamically by a server's config_provider."""

    enabled: bool = False
    api_token: str = ""
    read_only: bool = False
    path: str = "/api/mcp"


def extract_token(
    headers: Mapping[str, str],
    query_params: Mapping[str, str] | None = None,
) -> str:
    """Extract bearer token from Authorization header or ?token= query parameter."""
    lower_headers = {str(k).lower(): str(v) for k, v in headers.items()}
    auth_header = lower_headers.get("authorization", "").strip()
    if auth_header:
        low = auth_header.lower()
        if low.startswith("bearer "):
            return auth_header[7:].strip()
        if low.startswith("token "):
            return auth_header[6:].strip()
        return auth_header
    if query_params:
        token = str(query_params.get("token") or "").strip()
        if token:
            return token
    return ""


def verify_token(provided: str, expected: str) -> bool:
    """Verify MCP API token using constant-time comparison."""
    if not provided or not expected:
        return False
    return hmac.compare_digest(provided.encode("utf-8"), expected.encode("utf-8"))


def _jsonrpc_result(req_id: Any, result: Any) -> dict[str, Any]:
    return {"jsonrpc": JSONRPC_VERSION, "id": req_id, "result": result}


def _jsonrpc_error(
    req_id: Any, code: int, message: str, data: Any = None
) -> dict[str, Any]:
    err: dict[str, Any] = {"code": code, "message": redact_secrets(message)}
    if data is not None:
        err["data"] = data
    return {"jsonrpc": JSONRPC_VERSION, "id": req_id, "error": err}


class McpServerCore:
    """Transport-agnostic MCP JSON-RPC 2.0 dispatcher."""

    def __init__(
        self,
        server_name: str,
        server_version: str,
        instructions: str = "",
    ) -> None:
        self.server_name = server_name
        self.server_version = server_version
        self.instructions = instructions
        self._tools: dict[str, McpToolSpec] = {}

    def register_tool(self, spec: McpToolSpec) -> None:
        """Register or replace a tool specification."""
        if not spec.name or not isinstance(spec.name, str):
            raise ValueError("MCP tool name must be a non-empty string")
        self._tools[spec.name] = spec

    def tool(
        self,
        name: str,
        description: str,
        input_schema: dict[str, Any] | None = None,
        *,
        read_only: bool = False,
        category: str = "general",
        tags: tuple[str, ...] = (),
    ) -> Callable[[ToolHandler], ToolHandler]:
        """Decorator to register an async or sync callable as an MCP tool."""
        schema = input_schema or {
            "type": "object",
            "properties": {},
            "additionalProperties": True,
        }

        def _decorator(fn: ToolHandler) -> ToolHandler:
            self.register_tool(
                McpToolSpec(
                    name=name,
                    description=description,
                    input_schema=schema,
                    handler=fn,
                    read_only=read_only,
                    category=category,
                    tags=tags,
                )
            )
            return fn

        return _decorator

    def list_tools(self, *, read_only: bool = False) -> list[dict[str, Any]]:
        """Return tool descriptors, hiding mutating tools when read_only is True."""
        return [
            spec.to_descriptor()
            for spec in self._tools.values()
            if not read_only or spec.read_only
        ]

    @property
    def tool_names(self) -> list[str]:
        """Return registered tool names."""
        return list(self._tools.keys())

    async def handle_jsonrpc(
        self,
        payload: Any,
        *,
        read_only: bool = False,
    ) -> dict[str, Any] | list[dict[str, Any]] | None:
        """Dispatch a single or batch JSON-RPC 2.0 request.

        Returns ``None`` for notifications so transports can emit HTTP 202 Accepted.
        """
        if isinstance(payload, list):
            if not payload:
                return _jsonrpc_error(None, -32600, "Invalid Request: empty batch")
            responses: list[dict[str, Any]] = []
            for item in payload:
                res = await self._handle_single(item, read_only=read_only)
                if res is not None:
                    responses.append(res)
            return responses or None
        return await self._handle_single(payload, read_only=read_only)

    async def _handle_single(
        self,
        req: Any,
        *,
        read_only: bool,
    ) -> dict[str, Any] | None:
        if not isinstance(req, dict) or req.get("jsonrpc") != JSONRPC_VERSION:
            return _jsonrpc_error(
                req.get("id") if isinstance(req, dict) else None,
                -32600,
                "Invalid Request: expected JSON-RPC 2.0 object",
            )
        method = req.get("method")
        req_id = req.get("id")
        is_notification = "id" not in req or req_id is None
        params = req.get("params") if isinstance(req.get("params"), dict) else {}

        if not isinstance(method, str):
            return _jsonrpc_error(req_id, -32600, "Invalid Request: missing method")

        if method.startswith("notifications/"):
            return None

        if method == "initialize":
            result: dict[str, Any] = {
                "protocolVersion": MCP_PROTOCOL_VERSION,
                "capabilities": {"tools": {"listChanged": False}},
                "serverInfo": {
                    "name": self.server_name,
                    "version": self.server_version,
                },
            }
            if self.instructions:
                result["instructions"] = self.instructions
            return None if is_notification else _jsonrpc_result(req_id, result)

        if method == "ping":
            return None if is_notification else _jsonrpc_result(req_id, {})

        if method == "tools/list":
            tools = self.list_tools(read_only=read_only)
            return (
                None if is_notification else _jsonrpc_result(req_id, {"tools": tools})
            )

        if method == "tools/call":
            return await self._call_tool(req_id, params, read_only=read_only)

        if is_notification:
            return None
        return _jsonrpc_error(req_id, -32601, f"Method not found: {method}")

    async def _call_tool(
        self,
        req_id: Any,
        params: dict[str, Any],
        *,
        read_only: bool,
    ) -> dict[str, Any]:
        name = str(params.get("name") or "").strip()
        arguments = params.get("arguments")
        if arguments is None:
            arguments = {}
        if not isinstance(arguments, dict):
            return _jsonrpc_error(
                req_id, -32602, "Invalid params: arguments must be an object"
            )
        spec = self._tools.get(name)
        if spec is None:
            return _jsonrpc_error(req_id, -32602, f"Unknown tool: {name}")
        if read_only and not spec.read_only:
            return _jsonrpc_result(
                req_id,
                {
                    "content": [
                        {
                            "type": "text",
                            "text": json.dumps(
                                {
                                    "error": "read_only_mode",
                                    "message": f"Tool '{name}' is disabled because mcp_read_only is enabled.",
                                }
                            ),
                        }
                    ],
                    "isError": True,
                },
            )
        try:
            outcome = spec.handler(arguments)
            if inspect.isawaitable(outcome):
                outcome = await outcome
            text = (
                outcome
                if isinstance(outcome, str)
                else json.dumps(outcome, ensure_ascii=False, default=str)
            )
            return _jsonrpc_result(
                req_id,
                {"content": [{"type": "text", "text": text}], "isError": False},
            )
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("MCP tool '%s' failed: %s", name, redact_secrets(str(err)))
            return _jsonrpc_result(
                req_id,
                {
                    "content": [
                        {
                            "type": "text",
                            "text": json.dumps(
                                {
                                    "error": type(err).__name__,
                                    "message": redact_secrets(str(err)),
                                }
                            ),
                        }
                    ],
                    "isError": True,
                },
            )
