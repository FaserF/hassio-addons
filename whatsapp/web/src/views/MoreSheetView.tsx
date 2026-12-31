import { useEffect, useState } from "react";
import { BookOpen, Copy, Download, ExternalLink, Eye, EyeOff, FileText, Info, KeyRound, Terminal, Trash2 } from "lucide-react";
import { AboutModal, ChangelogModal, CopyableCell, GlassCard } from "@faserf/addon-ui";
import { apiFetch, getBasePath } from "../lib/api";
import type { DashboardData, LogEntry } from "../lib/types";

interface MoreSheetViewProps {
  data: DashboardData | null;
  sessionId: string;
  onNotify: (msg: string, isError?: boolean) => void;
  pwa: { canInstall: boolean; isInstalled: boolean; isIos: boolean };
  onInstallPwa: () => void;
  t: (k: string, fb?: string) => string;
}

export function MoreSheetView({ data, sessionId, onNotify, pwa, onInstallPwa, t }: MoreSheetViewProps) {
  const [subTab, setSubTab] = useState<"logs" | "system">("logs");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const [apiToken, setApiToken] = useState<string | null>(null);
  const [tokenVisible, setTokenVisible] = useState(false);

  const loadToken = async (): Promise<string | null> => {
    if (apiToken !== null) return apiToken;
    try {
      const res = await apiFetch<{ token?: string }>("api/system/token");
      const val = res?.token || "";
      setApiToken(val);
      return val;
    } catch {
      onNotify("Could not load API token (authentication required)", true);
      return null;
    }
  };

  const toggleToken = async () => {
    if (tokenVisible) {
      setTokenVisible(false);
      return;
    }
    const val = await loadToken();
    if (val !== null) setTokenVisible(true);
  };

  const copyToken = async () => {
    const val = await loadToken();
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      onNotify("API token copied");
    } catch {
      onNotify("Failed to copy API token", true);
    }
  };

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

  const basePath = getBasePath();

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
          <div className="max-h-[55dvh] overflow-y-auto rounded-xl border border-[var(--faserf-glass-border)] bg-black/30 p-3 font-mono text-[11px] leading-relaxed">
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
          {(pwa.canInstall || pwa.isIos) && !pwa.isInstalled && (
            <GlassCard className="flex flex-wrap items-center justify-between gap-2 p-3">
              <div className="min-w-0 text-xs">
                <div className="font-semibold">{t("pwa.install_btn", "Install as App (PWA)")}</div>
                <div className="text-[11px] text-[var(--secondary-text-color)]">
                  {pwa.isIos
                    ? "On iOS Safari: tap Share -> Add to Home Screen."
                    : "Launch WhatsApp Gateway standalone with offline shell caching."}
                </div>
              </div>
              {pwa.canInstall && (
                <button
                  type="button"
                  onClick={onInstallPwa}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--faserf-accent)] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t("pwa.install_btn", "Install App")}
                </button>
              )}
            </GlassCard>
          )}

          <GlassCard className="p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--secondary-text-color)]">
              <KeyRound className="h-3.5 w-3.5" />
              {t("shell.api_token", "Gateway API Token")}
            </div>
            <div className="flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg bg-black/30 px-2.5 py-2 font-mono text-[11px]">
                {tokenVisible && apiToken ? apiToken : "••••••••••••••••••••••••"}
              </code>
              <button
                type="button"
                aria-label={tokenVisible ? "Hide API token" : "Reveal API token"}
                onClick={() => void toggleToken()}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--faserf-glass-border)] bg-white/[0.05] hover:bg-white/[0.1]"
              >
                {tokenVisible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                aria-label="Copy API token"
                onClick={() => void copyToken()}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--faserf-glass-border)] bg-white/[0.05] hover:bg-white/[0.1]"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          </GlassCard>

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
                  <CopyableCell value={v || "—"} className="truncate font-semibold" />
                </div>
              ))}
            </div>
          </GlassCard>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.05] px-3 py-2 text-xs font-semibold hover:bg-white/[0.1]"
            >
              <Info className="h-3.5 w-3.5 text-[var(--faserf-accent)]" />
              About
            </button>
            <button
              type="button"
              onClick={() => setChangelogOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.05] px-3 py-2 text-xs font-semibold hover:bg-white/[0.1]"
            >
              <FileText className="h-3.5 w-3.5 text-[var(--faserf-accent)]" />
              Changelog
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              { label: t("nav.docs", "Documentation"), href: "https://faserf.github.io/ha-whatsapp/" },
              { label: t("shell.integration_repo", "Integration Repo"), href: "https://github.com/FaserF/ha-whatsapp" },
              { label: t("shell.ha_app_repo", "HA App Repo"), href: "https://github.com/FaserF/hassio-addons" },
              {
                label: t("shell.raw_connection_logs", "Raw Connection Logs"),
                href: `${basePath}logs?session_id=${encodeURIComponent(sessionId)}`,
              },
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

      <AboutModal
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title="WhatsApp Gateway"
        version={data?.addonVersion || "—"}
        githubRepo="FaserF/hassio-addons"
      />

      <ChangelogModal
        open={changelogOpen}
        onClose={() => setChangelogOpen(false)}
        title="WhatsApp Gateway — Release Notes"
        entries={[
          {
            version: data?.addonVersion || "Current",
            highlights: [
              "Exposed revealable Gateway API token in System settings.",
              "Added SSE4.2 CPU guard to avoid sharp/libvips crashes on older x86-64 CPUs.",
              "Added webhook timeout and bounded retry handling.",
            ],
          },
        ]}
      />
    </div>
  );
}
