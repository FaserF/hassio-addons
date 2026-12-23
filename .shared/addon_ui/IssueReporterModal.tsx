import { useMemo, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { ModalSheet } from "./ModalSheet";

const REDACT_RULES: ReadonlyArray<[RegExp, string]> = [
  [/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g, "[REDACTED_PRIVATE_KEY]"],
  [/\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,255}\b|\bgithub_pat_[A-Za-z0-9_]{20,255}\b/g, "[REDACTED_TOKEN]"],
  [/\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g, "[REDACTED_TOKEN]"],
  [/((?:Authorization|X-Api-Key|X-Auth-Token|Cookie|Set-Cookie)\s*[:=]\s*(?:(?:Bearer|Basic|Token)\s+)?)([^\s;"']+)/gi, "$1[REDACTED_TOKEN]"],
  [/((?:password|passwd|pwd|secret|token|api[_-]?key|access_token|refresh_token|client_secret|pin|passphrase|session_id|cookie)\s*[:=]\s*['"]?)([^\s'",;}\]]+)/gi, "$1[REDACTED_SECRET]"],
  [/\b[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9-]+)*\.(?:ts\.net|local|lan|home\.arpa|internal|fritz\.box)\b/gi, "[REDACTED_HOST]"],
  [/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[REDACTED_EMAIL]"],
  [/\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g, "[REDACTED_IP]"],
  [/\b(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}\b/g, "[REDACTED_MAC]"],
];

export function redactReportText(raw: string): string {
  let out = raw;
  for (const [re, rep] of REDACT_RULES) out = out.replace(re, rep);
  return out;
}

export interface IssueReporterModalProps {
  open: boolean;
  onClose: () => void;
  githubRepo: string;
  initialTitle?: string;
  diagnostics?: string;
  environment?: Record<string, string | number | undefined>;
  labels?: ReadonlyArray<string>;
}

export function IssueReporterModal({
  open,
  onClose,
  githubRepo,
  initialTitle = "",
  diagnostics = "",
  environment,
  labels = [],
}: IssueReporterModalProps) {
  const [title, setTitle] = useState(initialTitle);
  const [desc, setDesc] = useState("");
  const [attachDiag, setAttachDiag] = useState(true);
  const [copied, setCopied] = useState(false);

  const payload = useMemo(() => {
    const envLines = Object.entries(environment ?? {})
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => `- **${k}:** ${redactReportText(String(v))}`);
    return [
      desc.trim() || "(Describe what happened and how to reproduce)",
      envLines.length ? `### Environment\n${envLines.join("\n")}` : "",
      attachDiag && diagnostics.trim()
        ? `### Redacted Diagnostics\n\`\`\`\n${redactReportText(diagnostics.trim()).slice(0, 3500)}\n\`\`\``
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");
  }, [desc, environment, attachDiag, diagnostics]);

  const issueUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (title.trim()) params.set("title", redactReportText(title.trim()));
    params.set("body", payload.slice(0, 6000));
    if (labels.length) params.set("labels", labels.join(","));
    return `https://github.com/${githubRepo.replace(/^\/+|\/+$/g, "")}/issues/new?${params.toString()}`;
  }, [githubRepo, title, payload, labels]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <ModalSheet open={open} onClose={onClose} title="Report an Issue">
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Issue Title
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="[Bug]: Brief summary"
            className="min-h-[44px] rounded-[var(--faserf-radius-sm,10px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-3 text-sm font-normal text-[var(--faserf-text)]"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Description
          <textarea
            rows={4}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Steps to reproduce and expected behavior"
            className="rounded-[var(--faserf-radius-sm,10px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] p-3 text-sm font-normal text-[var(--faserf-text)]"
          />
        </label>
        {diagnostics && (
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={attachDiag}
              onChange={(e) => setAttachDiag(e.target.checked)}
              className="h-4 w-4 accent-[var(--faserf-accent)]"
            />
            Include automatically redacted diagnostics
          </label>
        )}
        <details>
          <summary className="flex min-h-[44px] cursor-pointer items-center text-xs font-semibold text-[var(--faserf-text-muted)]">
            Preview redacted payload
          </summary>
          <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-[var(--faserf-radius-sm,10px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] p-3 font-mono text-xs">
            {payload}
          </pre>
        </details>
        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-4 text-sm font-semibold text-[var(--faserf-text)]"
          >
            {copied ? <Check className="h-4 w-4 text-[var(--faserf-ok)]" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy Report"}
          </button>
          <a
            href={issueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--faserf-accent)] px-5 text-sm font-semibold text-[var(--faserf-on-accent)] no-underline"
          >
            <ExternalLink className="h-4 w-4" />
            Open on GitHub
          </a>
        </div>
      </div>
    </ModalSheet>
  );
}
