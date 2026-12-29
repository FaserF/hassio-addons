import { useMemo, useState } from "react";
import { Check, Copy, ExternalLink, Kanban } from "lucide-react";
import { buildRedactedIssueUrl, redactSecrets } from "@faserf/ui-core";
import { ModalSheet } from "./ModalSheet";

/** Shared canonical diagnostic secret redactor (from @faserf/ui-core & shared/issue-reporter/redactor-rules.json). */
export function redactReportText(raw: string): string {
  return redactSecrets(raw);
}

export type IssueReportTarget = "github" | "scrum" | "both";

export interface IssueReporterModalProps {
  open: boolean;
  onClose: () => void;
  githubRepo: string;
  initialTitle?: string;
  diagnostics?: string;
  environment?: Record<string, string | number | undefined>;
  labels?: ReadonlyArray<string>;
  defaultTarget?: IssueReportTarget;
  availableTargets?: ReadonlyArray<IssueReportTarget>;
  onSubmitScrum?: (payload: {
    title: string;
    body: string;
    labels: string[];
    target: IssueReportTarget;
  }) => Promise<{ ok: boolean; issue_key?: string; scrum_url?: string; error?: string }>;
}

export function IssueReporterModal({
  open,
  onClose,
  githubRepo,
  initialTitle = "",
  diagnostics = "",
  environment,
  labels = [],
  defaultTarget = "github",
  availableTargets,
  onSubmitScrum,
}: IssueReporterModalProps) {
  const [title, setTitle] = useState(initialTitle);
  const [desc, setDesc] = useState("");
  const [attachDiag, setAttachDiag] = useState(true);
  const [copied, setCopied] = useState(false);
  const [target, setTarget] = useState<IssueReportTarget>(defaultTarget);
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState("");

  const targets = availableTargets ?? (onSubmitScrum ? (["scrum", "github", "both"] as const) : (["github"] as const));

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

  const issueUrl = useMemo(
    () => buildRedactedIssueUrl(githubRepo, title, payload, labels),
    [githubRepo, title, payload, labels],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleScrumSubmit = async () => {
    if (!onSubmitScrum) return;
    setSubmitting(true);
    setSubmitMsg("");
    try {
      const res = await onSubmitScrum({
        title: title.trim() || "[Bug]: Reported issue",
        body: payload,
        labels: [...labels],
        target,
      });
      if (res.ok) {
        setSubmitMsg(res.issue_key ? `Submitted to Scrum as ${res.issue_key}` : "Submitted to Scrum Board.");
        if (target === "both") {
          window.open(issueUrl, "_blank", "noopener,noreferrer");
        }
      } else {
        setSubmitMsg(res.error || "Submission failed");
      }
    } catch {
      setSubmitMsg("Network error submitting issue");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalSheet open={open} onClose={onClose} title="Report an Issue">
      <div className="flex flex-col gap-3">
        {targets.length > 1 && (
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Report target">
            {targets.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={target === t}
                onClick={() => setTarget(t)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  target === t
                    ? "bg-[var(--faserf-accent)] text-[var(--faserf-on-accent)]"
                    : "border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] text-[var(--faserf-text)]"
                }`}
              >
                {t === "scrum" ? "Internal Scrum" : t === "github" ? "GitHub Issue" : "Both"}
              </button>
            ))}
          </div>
        )}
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
        {submitMsg && <p className="text-xs font-medium text-[var(--faserf-text-muted)]">{submitMsg}</p>}
        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-4 text-sm font-semibold text-[var(--faserf-text)]"
          >
            {copied ? <Check className="h-4 w-4 text-[var(--faserf-ok)]" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy Report"}
          </button>
          {(target === "scrum" || target === "both") && onSubmitScrum ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleScrumSubmit()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--faserf-accent)] px-5 text-sm font-semibold text-[var(--faserf-on-accent)]"
            >
              <Kanban className="h-4 w-4" />
              {submitting ? "Submitting…" : target === "both" ? "Submit to Both" : "Send to Scrum"}
            </button>
          ) : (
            <a
              href={issueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--faserf-accent)] px-5 text-sm font-semibold text-[var(--faserf-on-accent)] no-underline"
            >
              <ExternalLink className="h-4 w-4" />
              Open on GitHub
            </a>
          )}
        </div>
      </div>
    </ModalSheet>
  );
}
