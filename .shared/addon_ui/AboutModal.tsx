import { useEffect, useRef } from "react";
import { OpenIssuesList } from "./OpenIssuesList";

export interface ProjectStats {
  version?: string;
  commit_id?: string;
  commit_count?: number;
  generated_at?: string;
  code?: {
    total: { files: number; lines: number };
  };
  tests?: {
    files?: number;
    cases?: number;
    total?: { files: number; tests?: number; cases?: number };
  };
}

export interface AboutModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  version: string;
  license?: string;
  githubRepo: string;
  credits?: string[];
  stats?: ProjectStats;
}

export function AboutModal({
  open,
  onClose,
  title,
  version,
  license = "MIT / GPL-3.0",
  githubRepo,
  credits = [],
  stats,
}: AboutModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      lastFocusRef.current = document.activeElement as HTMLElement | null;
      if (!dlg.open) {
        if (typeof dlg.showModal === "function") dlg.showModal();
        else dlg.setAttribute("open", "");
      }
    } else if (dlg.open) {
      if (typeof dlg.close === "function") dlg.close();
      else dlg.removeAttribute("open");
      lastFocusRef.current?.focus?.();
      lastFocusRef.current = null;
    }
  }, [open]);

  const repoUrl = githubRepo ? `https://github.com/${githubRepo}` : "";
  const newIssueUrl = repoUrl ? `${repoUrl}/issues/new/choose` : "";

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="faserf-dialog m-auto max-h-[85dvh] w-[min(32rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-[var(--faserf-border)] bg-[var(--faserf-surface)] p-5 text-[var(--faserf-text)] shadow-[var(--faserf-shadow-4)] backdrop:bg-black/65 backdrop:backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">{title}</h2>
          <p className="text-xs text-[var(--faserf-text-muted)]">
            v{version} • {license}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex min-h-[var(--faserf-tap-min,44px)] min-w-[var(--faserf-tap-min,44px)] items-center justify-center rounded-full bg-[var(--faserf-surface-3)] px-3 text-xs font-semibold text-[var(--faserf-text)] hover:opacity-80 focus-visible:outline-2 focus-visible:outline-[var(--faserf-focus-ring)] focus-visible:outline-offset-2"
        >
          Close
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {repoUrl && (
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[var(--faserf-tap-min,44px)] items-center rounded-full bg-[var(--faserf-surface-3)] px-4 text-xs font-semibold text-[var(--faserf-text)] hover:opacity-80"
          >
            GitHub Repo ↗
          </a>
        )}
        {newIssueUrl && (
          <a
            href={newIssueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[var(--faserf-tap-min,44px)] items-center rounded-full bg-[var(--faserf-accent)] px-4 text-xs font-bold text-[var(--faserf-on-accent)]"
          >
            Report Issue ↗
          </a>
        )}
      </div>

      {stats && (
        <div
          className="mt-4 flex flex-wrap gap-1.5"
          aria-label="Project statistics"
        >
          {stats.code?.total && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--faserf-surface-3)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--faserf-text)]">
              Code {stats.code.total.files}f · {stats.code.total.lines.toLocaleString()} LOC
            </span>
          )}
          {(stats.tests?.total || stats.tests?.files !== undefined) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--faserf-surface-3)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--faserf-text)]">
              Tests {stats.tests.total?.cases ?? stats.tests.total?.tests ?? stats.tests.cases ?? 0} in{" "}
              {stats.tests.total?.files ?? stats.tests.files ?? 0}f
            </span>
          )}
          {stats.commit_id && stats.commit_id !== "unknown" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--faserf-surface-3)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--faserf-text-muted)]">
              {stats.commit_id}
              {typeof stats.commit_count === "number" && stats.commit_count > 0
                ? ` (#${stats.commit_count})`
                : ""}
            </span>
          )}
        </div>
      )}

      {credits.length > 0 && (
        <div className="mt-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--faserf-text-muted)]">
            Credits
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {credits.map((c) => (
              <span key={c} className="rounded-full bg-[var(--faserf-surface-3)] px-2.5 py-0.5 text-xs">
                {c}
              </span>
            ))}
          </div>
        </div>
      )}

      {githubRepo && (
        <div className="mt-5">
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--faserf-text-muted)]">
            Open Issues
          </div>
          <OpenIssuesList githubRepo={githubRepo} />
        </div>
      )}
    </dialog>
  );
}
