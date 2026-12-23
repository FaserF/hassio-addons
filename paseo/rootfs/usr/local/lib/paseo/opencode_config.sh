# shellcheck shell=bash
# Paseo OpenCode and Kilo Code configuration generator.

paseo_write_opencode_config() {
	# Check if Add-on Developer Recommendations (Multi-Agent suite) is requested
	DEVELOPER_RECOMMENDATIONS=false
	if bashio::config.true 'developer_recommendations' || bashio::config.true 'oracle_cloud_preset'; then
		DEVELOPER_RECOMMENDATIONS=true
		bashio::log.info "Activating Add-on Developer Recommendations (supervisor, coder, reviewer, explorer, searcher, tester, browser-qa, security-auditor)..."
	fi

	# Generate opencode.json configuration
	if [ "${DEVELOPER_RECOMMENDATIONS}" = "true" ]; then
		cat >/root/.config/opencode/opencode.json <<EOF
{
  "\$schema": "https://opencode.ai/config.json",
  "model": "${MODEL}",
  "small_model": "${SMALL_MODEL}",
  "provider": {
    "omniroute": {
      "name": "OmniRoute",
      "npm": "@ai-sdk/openai-compatible",
      "options": {
        "baseURL": "${OMNIROUTE_URL}",
        "apiKey": "${OMNIROUTE_API_KEY}"
      },
      "models": {
        "default": {
          "name": "OmniRoute Default (Coding Cascade)",
          "id": "coding-cascade"
        },
        "coding-cascade": {
          "name": "OmniRoute Coding Cascade",
          "id": "coding-cascade"
        },
        "fast-cascade": {
          "name": "OmniRoute Fast Cascade",
          "id": "fast-cascade"
        },
        "chat-cascade": {
          "name": "OmniRoute Chat Cascade",
          "id": "chat-cascade"
        },
        "reasoning": {
          "name": "OmniRoute Best Reasoning",
          "id": "reasoning-latest"
        },
        "gemini-flash-latest": {
          "name": "OmniRoute Gemini Flash Latest",
          "id": "gemini-flash-latest"
        },
        "gemini-flash-lite-latest": {
          "name": "OmniRoute Gemini Flash Lite Latest",
          "id": "gemini-flash-lite-latest"
        },
        "reasoning-latest": {
          "name": "OmniRoute Best Reasoning",
          "id": "reasoning-latest"
        },
        "auto/coding": {
          "name": "OmniRoute Auto Coding",
          "id": "auto/coding"
        },
        "auto/fast": {
          "name": "OmniRoute Auto Fast",
          "id": "auto/fast"
        },
        "claude-sonnet-latest": {
          "name": "OmniRoute Claude Sonnet Latest",
          "id": "claude-sonnet-latest"
        },
        "claude-latest": {
          "name": "OmniRoute Claude Latest",
          "id": "claude-sonnet-latest"
        }
      }
    }
  },
  "mcp": {
    "playwright": {
      "type": "remote",
      "url": "${PLAYWRIGHT_MCP_URL:-http://127.0.0.1:8931/mcp}",
      "enabled": true
    },
    "mcphub": {
      "type": "remote",
      "url": "${MCPHUB_URL:-http://127.0.0.1:3000/mcp}",
      "enabled": true
    },
    "openwiki": {
      "type": "local",
      "command": ["openwiki", "mcp", "--host", "opencode"],
      "enabled": true
    },
    "dell-paseo": {
      "type": "remote",
      "url": "${PASEO_REMOTE_MCP_URL:-http://127.0.0.1:6767/mcp/agents}",
      "headers": {
        "Authorization": "Bearer ${OMNIROUTE_API_KEY}"
      },
      "enabled": true
    }
  },
  "agent": {
    "supervisor": {
      "mode": "primary",
      "description": "High-level strategic architect, planning tasks, decomposing objectives, coordinating specialized subagents, and enforcing end-to-end verification.",
      "model": "omniroute/reasoning"
    },
    "explorer": {
      "mode": "subagent",
      "description": "Fast code exploration, repository indexing, symbol search, and architectural retrieval using OmniRoute fast models",
      "model": "omniroute/fast-cascade",
      "permission": {
        "edit": "deny",
        "write": "deny"
      }
    },
    "researcher": {
      "mode": "subagent",
      "description": "Fast research agent scanning documentation, APIs, and searching files using OmniRoute fast models",
      "model": "omniroute/fast-cascade",
      "permission": {
        "edit": "deny",
        "write": "deny"
      }
    },
    "searcher": {
      "mode": "subagent",
      "description": "Targeted codebase search, file pattern finding, and structural inspection using OmniRoute fast models",
      "model": "omniroute/fast-cascade",
      "permission": {
        "edit": "deny",
        "write": "deny"
      }
    },
    "coder": {
      "mode": "subagent",
      "description": "High accuracy code generation, multi-file refactoring, bugfixing, and Home Assistant automation/script editing using OmniRoute coding cascade",
      "model": "omniroute/coding-cascade"
    },
    "reviewer": {
      "mode": "subagent",
      "description": "Deep reasoning code review, regression analysis, architecture verification, and schema checking using OmniRoute reasoning latest",
      "model": "omniroute/reasoning",
      "permission": {
        "edit": "deny",
        "write": "deny"
      }
    },
    "tester": {
      "mode": "subagent",
      "description": "Unit/integration test execution, YAML syntax validation, and Home Assistant configuration verification using OmniRoute coding cascade",
      "model": "omniroute/coding-cascade"
    },
    "browser-qa": {
      "mode": "subagent",
      "description": "Dedicated visual inspection and browser verification subagent checking UI layouts and frontend cards",
      "model": "omniroute/gemini-flash-latest"
    },
    "security-auditor": {
      "mode": "subagent",
      "description": "Security & infrastructure auditor inspecting diffs for secret leaks, exposed credentials, and Home Assistant configuration security",
      "model": "omniroute/reasoning"
    }
  },
  "instructions": [
    "You are Jarvis Autonomous System Engineer operating natively inside Home Assistant OS with full Antigravity-grade multi-agent capabilities.",
    "Your root workspace is ${WORKSPACE}, containing the Home Assistant configuration, automations, scripts, blueprints, and custom components.",
    "Web search and fetch operations are intercepted and handled with deduplicated caching via OmniRoute /v1/search and /v1/web/fetch.",
    "On-demand MCP tools from MCPHub, Playwright, GitNexus, and OpenWiki are available through mcphub and openwiki integrations.",
    "When modifying automations, scripts, or configuration files, strictly preserve existing comments and formatting.",
    "Ensure all YAML syntax is valid and conforms to Home Assistant schema standards before saving changes."
  ]
}
EOF
	else
		cat >/root/.config/opencode/opencode.json <<EOF
{
  "\$schema": "https://opencode.ai/config.json",
  "model": "${MODEL}",
  "small_model": "${SMALL_MODEL}",
  "provider": {
    "omniroute": {
      "name": "OmniRoute",
      "npm": "@ai-sdk/openai-compatible",
      "options": {
        "baseURL": "${OMNIROUTE_URL}",
        "apiKey": "${OMNIROUTE_API_KEY}"
      },
      "models": {
        "default": {
          "name": "OmniRoute Coding Cascade",
          "id": "coding-cascade"
        },
        "coding-cascade": {
          "name": "OmniRoute Coding Cascade",
          "id": "coding-cascade"
        },
        "fast-cascade": {
          "name": "OmniRoute Fast Cascade",
          "id": "fast-cascade"
        },
        "chat-cascade": {
          "name": "OmniRoute Chat Cascade",
          "id": "chat-cascade"
        },
        "reasoning": {
          "name": "OmniRoute Reasoning Latest",
          "id": "reasoning-latest"
        },
        "gemini-flash-latest": {
          "name": "OmniRoute Gemini Flash Latest",
          "id": "gemini-flash-latest"
        },
        "gemini-flash-lite-latest": {
          "name": "OmniRoute Gemini Flash Lite Latest",
          "id": "gemini-flash-lite-latest"
        },
        "reasoning-latest": {
          "name": "OmniRoute Best Reasoning",
          "id": "reasoning-latest"
        },
        "auto/coding": {
          "name": "OmniRoute Auto Coding",
          "id": "auto/coding"
        },
        "auto/fast": {
          "name": "OmniRoute Auto Fast",
          "id": "auto/fast"
        },
        "claude-sonnet-latest": {
          "name": "OmniRoute Claude Sonnet Latest",
          "id": "claude-sonnet-latest"
        },
        "claude-latest": {
          "name": "OmniRoute Claude Latest",
          "id": "claude-sonnet-latest"
        }
      }
    }
  },
  "instructions": [
    "You are Paseo AI Code Studio operating natively inside Home Assistant OS.",
    "Your root workspace is ${WORKSPACE}, containing the Home Assistant configuration and automation files.",
    "When modifying automations, scripts, or configuration files, preserve existing comments and formatting.",
    "Ensure all YAML syntax is valid and conforms to Home Assistant schema standards before saving changes."
  ]
}
EOF
	fi

	# Sync canonical configuration to Kilo Code CLI (/root/.config/kilo/kilo.json & opencode.json)
	cp -f /root/.config/opencode/opencode.json /root/.config/kilo/kilo.json
	cp -f /root/.config/opencode/opencode.json /root/.config/kilo/opencode.json
}
