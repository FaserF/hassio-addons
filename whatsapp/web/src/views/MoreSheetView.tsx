import { useEffect, useState } from "react";
import { BookOpen, ExternalLink, FileText, Terminal, Trash2 } from "lucide-react";
import { GlassCard } from "@shared/index";
import { apiFetch } from "../lib/api";
import type { DashboardData, LogEntry } from "../lib/types";

interface MoreSheetViewProps {
  data: DashboardData | null;
  sessionId: string;
  onNotify: (msg: string, isError?: boolean) => void;
  t: (k: string, fb?: string) => string;
}

export function MoreSheetView({ data, sessionId, onNotify, t }: MoreSheetViewProps) {
  const [subTab, setSubTab] = useState<"logs" | "system">("logs");
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const loadLogs = () => {
    apiFetch<LogEntry[]>(`logs?session_id=${encodeURIComponent(sessionId)}`)
      .then((list) => setLogs(Array.isArray(list) ? list : []))
      .catch(() => setLogs([]));
  };

  useEffect(() => {
    if (subTab === "logs") loadLogs();
  }, [subTab, sessionId]);

  const clearLogs = async () => {
    try {
      await apiFetch(`api/logs/clear?session_id=${encodeURIComponent(sessionId)}`, { method: "POST" });
      setLogs([]);
      onNotify("Logs cleared");
    } catch {
      onNotify("Failed to clear logs", true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSubTab("logs")}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            subTab === "logs"
              ? "bg-[var(--faserf-accent)]/20 text-[var(--faserf-accent-strong)]"
              : "bg-white/[0.05] text-[var(--secondary-text-color)]"
          }`}
        >
          <Terminal className="h-3.5 w-3.5" />
          {t("nav.logs", "Daemon Logs")}
        </button>
        <button
          type="button"
          onClick={() => setSubTab("system")}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            subTab === "system"
              ? "bg-[var(--faserf-accent)]/20 text-[var(--faserf-accent-strong)]"
              : "bg-white/[0.05] text-[var(--secondary-text-color)]"
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          {t("shell.system_properties", "System & Links")}
        </button>
      </div>

      {subTab === "logs" ? (
        <div className="space-y-2.5">
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={loadLogs}
              className="rounded-lg border border-[var(--faserf-glass-border)] bg-white/[0.05] px-2.5 py-1 text-xs font-semibold"
            >
              {t("common.refresh", "Refresh")}
            </button>
            <button
              type="button"
              onClick={() => void clearLogs()}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-400"
            >
              <Trash2 className="h-3 w-3" />
              {t("common.clear", "Clear")}
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto rounded-xl border border-[var(--faserf-glass-border)] bg-black/30 p-3 font-mono text-[11px] leading-relaxed">
            {logs.length === 0 ? (
              <div className="text-[var(--secondary-text-color)]">No logs available.</div>
            ) : (
              logs.map((l, idx) => (
                <div key={idx} className="break-words py-0.5">
                  <span className="mr-2 text-[var(--secondary-text-color)]">{l.timestamp}</span>
                  <span>{l.msg}</span>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <GlassCard className="p-3.5">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--secondary-text-color)]">
              {t("shell.system_properties", "System Properties")}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
              {[
                ["Addon", data?.addonVersion],
                ["Integration", data?.integrationVersion],
                ["Baileys", data?.baileysVersion],
                ["Node.js", data?.nodeVersion],
                ["Express", data?.expressVersion],
                ["Alpine", data?.alpineVersion],
              ].map(([k, v]) => (
                <div key={String(k)} className="rounded-lg bg-white/[0.04] px-2.5 py-2">
                  <div className="text-[10px] text-[var(--secondary-text-color)]">{k}</div>
                  <div className="truncate font-semibold">{v || "—"}</div>
                </div>
              ))}
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              { label: t("nav.docs", "Documentation"), href: "https://faserf.github.io/ha-whatsapp/" },
              { label: t("shell.integration_repo", "Integration Repo"), href: "https://github.com/FaserF/ha-whatsapp" },
              { label: t("shell.ha_app_repo", "HA App Repo"), href: "https://github.com/FaserF/hassio-addons" },
              { label: t("shell.raw_connection_logs", "Raw Connection Logs"), href: `logs?session_id=${encodeURIComponent(sessionId)}` },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.04] px-3 py-2.5 text-xs font-semibold transition-colors hover:bg-white/[0.08]"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5 text-[var(--faserf-accent)]" />
                  {item.label}
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-[var(--secondary-text-color)]" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
