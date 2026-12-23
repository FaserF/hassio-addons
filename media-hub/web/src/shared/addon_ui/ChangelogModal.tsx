import { useState } from "react";
import { ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { renderMarkdown } from "@faserf/update-client";
import { ModalSheet } from "./ModalSheet";

export interface ChangelogEntry {
  version: string;
  date?: string;
  markdown?: string;
  highlights?: string[];
  prerelease?: boolean;
  htmlUrl?: string;
}

export interface ChangelogModalProps {
  open: boolean;
  onClose: () => void;
  entries: ChangelogEntry[];
  title?: string;
  githubRepo?: string;
}

export function ChangelogModal({
  open,
  onClose,
  entries,
  title = "Release Notes",
  githubRepo,
}: ChangelogModalProps) {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({ 0: true });

  const toggle = (idx: number) =>
    setExpanded((prev) => ({ ...prev, [idx]: !prev[idx] }));

  return (
    <ModalSheet open={open} onClose={onClose} title={title} maxWidthClass="max-w-2xl">
      <div className="space-y-3">
        {entries.length === 0 ? (
          <p className="text-sm text-slate-400">No changelog entries available.</p>
        ) : (
          entries.map((entry, idx) => {
            const isOpen = expanded[idx] ?? idx === 0;
            const bodyMd =
              entry.markdown ||
              (entry.highlights?.length
                ? entry.highlights.map((h) => `- ${h}`).join("\n")
                : "");
            return (
              <section
                key={`${entry.version}-${idx}`}
                className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left hover:bg-white/[0.03]"
                >
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                    <Sparkles
                      className="h-3.5 w-3.5"
                      style={{ color: "var(--faserf-accent, #03a9f4)" }}
                    />
                    {entry.version}
                    {entry.prerelease && (
                      <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] text-amber-200">
                        pre-release
                      </span>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-2 text-xs text-slate-400 font-mono">
                    {entry.date && <span>{entry.date.slice(0, 10)}</span>}
                    {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </span>
                </button>
                {isOpen && (
                  <div className="border-t border-white/10 px-4 py-3 text-sm text-slate-300 space-y-2">
                    {bodyMd ? (
                      <div
                        className="prose prose-invert prose-sm max-w-none"
                        dangerouslySetInnerHTML={{
                          __html: renderMarkdown(bodyMd, { githubRepo }),
                        }}
                      />
                    ) : (
                      <p className="text-xs text-slate-400">No release notes provided.</p>
                    )}
                    {entry.htmlUrl && (
                      <a
                        href={entry.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-xs text-[var(--faserf-accent,#38bdf8)] hover:underline"
                      >
                        View on GitHub ↗
                      </a>
                    )}
                  </div>
                )}
              </section>
            );
          })
        )}
      </div>
    </ModalSheet>
  );
}
