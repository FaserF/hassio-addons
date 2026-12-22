import React from "react";
import { Sparkles } from "lucide-react";
import { ModalSheet } from "./ModalSheet";

export interface ChangelogEntry {
  version: string;
  date?: string;
  highlights: string[];
}

export interface ChangelogModalProps {
  open: boolean;
  onClose: () => void;
  entries: ChangelogEntry[];
  title?: string;
}

export function ChangelogModal({
  open,
  onClose,
  entries,
  title = "Release Notes",
}: ChangelogModalProps) {
  return (
    <ModalSheet open={open} onClose={onClose} title={title} maxWidthClass="max-w-xl">
      <div className="space-y-4">
        {entries.length === 0 ? (
          <p className="text-sm text-slate-400">No changelog entries available.</p>
        ) : (
          entries.map((entry) => (
            <section
              key={entry.version}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="inline-flex items-center gap-1.5 font-semibold text-sm text-slate-100">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--faserf-accent, #03a9f4)" }} />
                  {entry.version}
                </h4>
                {entry.date && <span className="text-xs text-slate-400 font-mono">{entry.date}</span>}
              </div>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-300">
                {entry.highlights.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </ModalSheet>
  );
}
