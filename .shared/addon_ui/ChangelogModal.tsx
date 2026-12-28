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

const UNSAFE_TAGS = new Set(["script", "style", "iframe", "object", "embed", "svg", "math", "link", "meta", "base"]);

/** Defense-in-depth HTML sanitizer for rendered changelog markdown. */
export function sanitizeChangelogHtml(rawHtml: string): string {
  if (typeof DOMParser === "undefined") {
    return rawHtml
      .replace(/<(script|style|iframe|object|embed|svg|math)[^>]*>[\s\S]*?<\/\1>/gi, "")
      .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/\b(?:href|src)\s*=\s*(['"]?)\s*javascript:[^'">\s]*\1/gi, "");
  }
  const doc = new DOMParser().parseFromString(rawHtml, "text/html");
  doc.body.querySelectorAll("*").forEach((el) => {
    const tag = el.tagName.toLowerCase();
    if (UNSAFE_TAGS.has(tag)) {
      el.remove();
      return;
    }
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim();
      if (name.startsWith("on") || name === "srcdoc") {
        el.removeAttribute(attr.name);
      } else if ((name === "href" || name === "src") && /^\s*(?:javascript|vbscript|data):/i.test(val)) {
        el.removeAttribute(attr.name);
      }
    }
  });
  return doc.body.innerHTML;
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
          <p className="text-sm text-[var(--faserf-text-muted)]">No changelog entries available.</p>
        ) : (
          entries.map((entry, idx) => {
            const isOpen = expanded[idx] ?? idx === 0;
            const bodyMd =
              entry.markdown ||
              (entry.highlights?.length
                ? entry.highlights.map((h) => `- ${h}`).join("\n")
                : "");
            const safeHtml = isOpen && bodyMd
              ? sanitizeChangelogHtml(renderMarkdown(bodyMd, { githubRepo }))
              : "";
            return (
              <section
                key={`${entry.version}-${idx}`}
                className="overflow-hidden rounded-xl border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)]"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                  className="flex min-h-[44px] w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-[var(--faserf-surface-3)]"
                >
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--faserf-text)]">
                    <Sparkles
                      className="h-3.5 w-3.5 text-[var(--faserf-accent)]"
                      aria-hidden="true"
                    />
                    {entry.version}
                    {entry.prerelease && (
                      <span className="rounded-full bg-[var(--faserf-warn-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--faserf-warn)]">
                        pre-release
                      </span>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--faserf-text-muted)]">
                    {entry.date && <span>{entry.date.slice(0, 10)}</span>}
                    {isOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <div className="space-y-2 border-t border-[var(--faserf-border)] px-4 py-3 text-sm text-[var(--faserf-text)]">
                    {safeHtml ? (
                      <div
                        className="prose prose-sm max-w-none text-[var(--faserf-text)]"
                        dangerouslySetInnerHTML={{ __html: safeHtml }}
                      />
                    ) : (
                      <p className="text-xs text-[var(--faserf-text-muted)]">No release notes provided.</p>
                    )}
                    {entry.htmlUrl && (
                      <a
                        href={entry.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-xs text-[var(--faserf-accent-text)] hover:underline"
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
