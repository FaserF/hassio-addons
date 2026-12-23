import { useMemo, useState } from "react";
import { Check, Copy, Download, Pause, Play, Search } from "lucide-react";
import { fmtDateTime } from "@faserf/ui-core";
import { EmptyState } from "./UiCoreWrappers";

export type AddonLogLevel = "debug" | "info" | "warning" | "error";

export type AddonLogCategory = "audio_dsp" | "network_relay" | "extensions" | "auth" | "cache" | "general";

export function redactLogSecrets(text: string): string {
  return text
    .replace(/(bearer\s+)[a-zA-Z0-9._\-]+/gi, "$1[REDACTED]")
    .replace(/((?:token|cookie|api[_-]?key|secret|password)\s*[=:]\s*)["']?[^\s"',;]+/gi, "$1[REDACTED]");
}

export interface AddonLogEntry {
  id?: string | number;
  timestamp?: string | number | Date;
  level: AddonLogLevel;
  origin?: "frontend" | "backend";
  category?: AddonLogCategory;
  source?: string;
  trace_id?: string;
  error_type?: string;
  message: string;
}

export interface LogViewerProps {
  entries: ReadonlyArray<AddonLogEntry>;
  title?: string;
  paused?: boolean;
  onTogglePause?: () => void;
  downloadFileName?: string;
  className?: string;
}

const LEVEL_COLORS: Record<AddonLogLevel, string> = {
  error: "text-[var(--faserf-err)] bg-[var(--faserf-err-soft)]",
  warning: "text-[var(--faserf-warn)] bg-[var(--faserf-warn-soft)]",
  info: "text-[var(--faserf-info)] bg-[var(--faserf-info-soft)]",
  debug: "text-[var(--faserf-text-muted)] bg-[var(--faserf-surface-2)]",
};

export function LogViewer({
  entries,
  title = "Logs",
  paused = false,
  onTogglePause,
  downloadFileName = "logs.txt",
  className = "",
}: LogViewerProps) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<AddonLogLevel | "all">("all");
  const [origin, setOrigin] = useState<"all" | "backend" | "frontend">("all");
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (level !== "all" && e.level !== level) return false;
      if (origin !== "all" && (e.origin ?? "backend") !== origin) return false;
      if (!q) return true;
      return `${e.source ?? ""} ${e.trace_id ?? ""} ${e.message}`.toLowerCase().includes(q);
    });
  }, [entries, query, level, origin]);

  const jsonlText = useMemo(
    () =>
      filtered
        .map((e) =>
          JSON.stringify({
            ts: e.timestamp ?? null,
            level: e.level,
            origin: e.origin ?? "backend",
            source: e.source ?? "app",
            ...(e.trace_id ? { trace_id: e.trace_id } : {}),
            ...(e.error_type ? { error_type: e.error_type } : {}),
            message: e.message,
          }),
        )
        .join("\n"),
    [filtered],
  );

  const handleDownloadJsonl = () => {
    const blob = new Blob([jsonlText], { type: "application/x-ndjson;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = downloadFileName.replace(/\.[^.]+$/, "") + ".jsonl";
    a.click();
    URL.revokeObjectURL(url);
  };

  const plainText = useMemo(
    () =>
      filtered
        .map((e) => `[${e.level.toUpperCase()}] ${e.source ? `[${e.source}] ` : ""}${e.message}`)
        .join("\n"),
    [filtered],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(plainText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleDownload = () => {
    const blob = new Blob([plainText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = downloadFileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={`overflow-hidden rounded-[var(--faserf-radius-lg,18px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface)] ${className}`}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] p-3">
        <span className="mr-1 text-sm font-bold text-[var(--faserf-text)]">{title}</span>
        <div className="relative min-w-[160px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--faserf-text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter logs"
            placeholder="Filter logs..."
            className="min-h-[44px] w-full rounded-[var(--faserf-radius-sm,10px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface)] pl-9 pr-3 text-sm text-[var(--faserf-text)]"
          />
        </div>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value as AddonLogLevel | "all")}
          aria-label="Log severity"
          className="min-h-[44px] rounded-[var(--faserf-radius-sm,10px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface)] px-3 text-sm text-[var(--faserf-text)]"
        >
          <option value="all">All levels</option>
          <option value="error">Error</option>
          <option value="warning">Warning</option>
          <option value="info">Info</option>
          <option value="debug">Debug</option>
        </select>
        <select
          value={origin}
          onChange={(e) => setOrigin(e.target.value as "all" | "backend" | "frontend")}
          aria-label="Log origin"
          className="min-h-[44px] rounded-[var(--faserf-radius-sm,10px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface)] px-3 text-sm text-[var(--faserf-text)]"
        >
          <option value="all">All sources</option>
          <option value="backend">Backend</option>
          <option value="frontend">Frontend</option>
        </select>
        {onTogglePause && (
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={paused ? "Resume auto-scroll" : "Pause auto-scroll"}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--faserf-radius-sm,10px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface)] px-3 text-xs font-semibold text-[var(--faserf-text)]"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {paused ? "Resume" : "Pause"}
          </button>
        )}
        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label="Copy filtered logs"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--faserf-radius-sm,10px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface)] px-2.5 text-xs font-semibold text-[var(--faserf-text)]"
        >
          {copied ? <Check className="h-4 w-4 text-[var(--faserf-ok)]" /> : <Copy className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          aria-label="Download filtered logs"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--faserf-radius-sm,10px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface)] px-2.5 text-xs font-semibold text-[var(--faserf-text)]"
        >
          <Download className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleDownloadJsonl}
          aria-label="Export JSONL logs for AI diagnostics"
          className="inline-flex min-h-[44px] items-center gap-1 rounded-[var(--faserf-radius-sm,10px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface)] px-2.5 text-xs font-semibold text-[var(--faserf-text)]"
        >
          JSONL
        </button>
      </div>
      {filtered.length === 0 ? (
        <div className="p-4">
          <EmptyState heading="No matching log entries" description="Adjust search or severity filters." />
        </div>
      ) : (
        <div
          role="log"
          aria-live={paused ? "off" : "polite"}
          className="max-h-[420px] divide-y divide-[var(--faserf-border)] overflow-auto font-mono text-xs"
        >
          {filtered.map((entry, idx) => (
            <div key={entry.id ?? idx} className="grid grid-cols-[auto_auto_1fr] items-baseline gap-2.5 px-3 py-2">
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${LEVEL_COLORS[entry.level]}`}>
                {entry.level}
              </span>
              <span className="faserf-num whitespace-nowrap text-[var(--faserf-text-muted)]">
                {entry.timestamp ? fmtDateTime(entry.timestamp) : "—"}
              </span>
              <span className="break-words text-[var(--faserf-text)]">
                {entry.origin ? (
                  <span className="mr-1.5 rounded bg-[var(--faserf-surface-2)] px-1 py-0.5 text-[10px] font-bold uppercase text-[var(--faserf-text-muted)]">
                    {entry.origin === "frontend" ? "FE" : "BE"}
                  </span>
                ) : null}
                {entry.source ? <strong className="mr-1.5 text-[var(--faserf-accent-text)]">[{entry.source}]</strong> : null}
                {entry.trace_id ? <span className="mr-1.5 text-[var(--faserf-text-muted)]">({entry.trace_id})</span> : null}
                {entry.message}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
