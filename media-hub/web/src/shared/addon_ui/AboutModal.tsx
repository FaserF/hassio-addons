import { useEffect } from "react";
import { OpenIssuesList } from "./OpenIssuesList";

export interface AboutModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  version: string;
  license?: string;
  githubRepo: string;
  credits?: string[];
}

export function AboutModal({
  open,
  onClose,
  title,
  version,
  license = "MIT / GPL-3.0",
  githubRepo,
  credits = [],
}: AboutModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const repoUrl = githubRepo ? `https://github.com/${githubRepo}` : "";
  const newIssueUrl = repoUrl ? `${repoUrl}/issues/new/choose` : "";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xl"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-panel max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-elevated)] p-5 text-[var(--primary-text-color)] shadow-[var(--faserf-shadow-float)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="text-xs text-[var(--secondary-text-color)]">
              v{version} • {license}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[var(--faserf-surface-3,rgba(127,127,127,0.16))] px-3 py-1 text-xs font-semibold text-[var(--primary-text-color)] hover:opacity-80"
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
              className="rounded-full bg-[var(--faserf-surface-3,rgba(127,127,127,0.16))] px-3 py-1.5 text-xs font-semibold text-[var(--primary-text-color)] hover:opacity-80"
            >
              GitHub Repo ↗
            </a>
          )}
          {newIssueUrl && (
            <a
              href={newIssueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[var(--faserf-accent,#03a9f4)] px-3 py-1.5 text-xs font-bold text-white"
            >
              Report Issue ↗
            </a>
          )}
        </div>

        {credits.length > 0 && (
          <div className="mt-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--secondary-text-color)]">Credits</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {credits.map((c) => (
                <span key={c} className="rounded-full bg-[var(--faserf-surface-3,rgba(127,127,127,0.16))] px-2.5 py-0.5 text-xs">
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {githubRepo && (
          <div className="mt-5">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--secondary-text-color)]">Open Issues</div>
            <OpenIssuesList githubRepo={githubRepo} />
          </div>
        )}
      </div>
    </div>
  );
}
