/**
 * Canonical diagnostic secret redactor synchronized with shared/issue-reporter/redactor-rules.json.
 * Shared across @faserf/ui-core, @faserf/ha-ui, and @faserf/addon-ui.
 */

export interface RedactorRuleSpec {
  readonly name: string;
  readonly pattern: string;
  readonly replacement: string;
  readonly ignore_case: boolean;
}

export const FASERF_REDACTOR_RULES: ReadonlyArray<RedactorRuleSpec> = [
  {
    name: "private_key",
    pattern: "-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\\s\\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----",
    replacement: "[REDACTED_PRIVATE_KEY]",
    ignore_case: false,
  },
  {
    name: "github_token",
    pattern: "\\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,255}\\b|\\bgithub_pat_[A-Za-z0-9_]{20,255}\\b",
    replacement: "[REDACTED_TOKEN]",
    ignore_case: false,
  },
  {
    name: "jwt",
    pattern: "\\beyJ[A-Za-z0-9_-]{8,}\\.eyJ[A-Za-z0-9_-]{8,}\\.[A-Za-z0-9_-]{8,}\\b",
    replacement: "[REDACTED_TOKEN]",
    ignore_case: false,
  },
  {
    name: "known_api_token",
    pattern: "\\b(?:sk-[A-Za-z0-9_-]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|\\d{8,10}:[A-Za-z0-9_-]{35})\\b",
    replacement: "[REDACTED_TOKEN]",
    ignore_case: false,
  },
  {
    name: "auth_header",
    pattern: "((?:Authorization|X-Api-Key|X-Auth-Token|Cookie|Set-Cookie)\\s*[:=]\\s*(?:(?:Bearer|Basic|Token)\\s+)?)([^\\s;\"']+)",
    replacement: "$1[REDACTED_TOKEN]",
    ignore_case: true,
  },
  {
    name: "bearer_inline",
    pattern: "(\\bBearer\\s+)([A-Za-z0-9._~+/=-]{8,})",
    replacement: "$1[REDACTED_TOKEN]",
    ignore_case: true,
  },
  {
    name: "url_credentials",
    pattern: "\\b([a-zA-Z][a-zA-Z0-9+.-]*://)([^:@/\\s]+):([^@/\\s]+)@",
    replacement: "$1[REDACTED_CRED]@",
    ignore_case: false,
  },
  {
    name: "kv_secret",
    pattern: "((?:password|passwd|pwd|secret|token|api[_-]?key|access_token|refresh_token|client_secret|pin|passphrase|session_id|session_token|cookie)\\s*[:=]\\s*['\"]?)([^\\s'\",;}\\]]+)",
    replacement: "$1[REDACTED_SECRET]",
    ignore_case: true,
  },
  {
    name: "private_domain",
    pattern: "\\b[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\\.[a-zA-Z0-9-]+)*\\.(?:tailnet\\.[a-zA-Z0-9.-]+|ts\\.net|local|lan|home\\.arpa|internal|fritz\\.box)\\b",
    replacement: "[REDACTED_HOST]",
    ignore_case: true,
  },
  {
    name: "email",
    pattern: "\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b",
    replacement: "[REDACTED_EMAIL]",
    ignore_case: false,
  },
  {
    name: "ipv4",
    pattern: "\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b",
    replacement: "[REDACTED_IP]",
    ignore_case: false,
  },
  {
    name: "mac",
    pattern: "\\b(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}\\b",
    replacement: "[REDACTED_MAC]",
    ignore_case: false,
  },
  {
    name: "uuid",
    pattern: "\\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\\b",
    replacement: "[REDACTED_UUID]",
    ignore_case: false,
  },
  {
    name: "unix_user_path",
    pattern: "(?:/home|/Users)/[^/\\s]+",
    replacement: "/home/[REDACTED_USER]",
    ignore_case: false,
  },
  {
    name: "win_user_path",
    pattern: "C:\\\\Users\\\\[^\\\\\\s]+",
    replacement: "C:\\Users\\[REDACTED_USER]",
    ignore_case: true,
  },
];

const COMPILED_RULES: ReadonlyArray<readonly [RegExp, string]> = FASERF_REDACTOR_RULES.map(
  (rule) => [new RegExp(rule.pattern, rule.ignore_case ? "gi" : "g"), rule.replacement] as const,
);

/** Scrub secrets, tokens, credentials, private domains, emails, IPs, MACs, UUIDs, and user paths. */
export function redactSecrets(input: string): string {
  let out = String(input ?? "");
  for (const [re, replacement] of COMPILED_RULES) {
    re.lastIndex = 0;
    out = out.replace(re, replacement);
  }
  return out;
}

/** Build a GitHub new-issue URL with redacted title and body capped for safe query length. */
export function buildRedactedIssueUrl(
  githubRepo: string,
  title: string,
  body: string,
  labels: ReadonlyArray<string> = [],
): string {
  const safeRepo = githubRepo.replace(/^\/+|\/+$/g, "");
  const params = new URLSearchParams();
  if (title.trim()) params.set("title", redactSecrets(title.trim()));
  if (body.trim()) params.set("body", redactSecrets(body.trim()).slice(0, 6000));
  if (labels.length > 0) params.set("labels", labels.join(","));
  return `https://github.com/${safeRepo}/issues/new?${params.toString()}`;
}
