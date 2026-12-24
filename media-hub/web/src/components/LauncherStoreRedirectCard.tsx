import { useState } from "react";
import { ExternalLink, RefreshCw, Store } from "lucide-react";
import { apiFetch, type AvailableExtension, type ExtensionSummary } from "../lib/api";

export interface StoreRepoInfo {
  url: string;
  extensions?: unknown[];
  error?: string | null;
}

export interface LauncherStoreRedirectCardProps {
  extensions: ExtensionSummary[];
  availableExtensions?: AvailableExtension[];
  repos?: (string | StoreRepoInfo)[];
  onRefresh: () => void;
  onNotify?: (msg: string) => void;
}

const LAUNCHER_STORE_URI = "faserf-app://store";
const OFFICIAL_PLUGINS_REPO_URL = "https://github.com/FaserF/smarthome-launcher/tree/main/plugins";

interface CheckUpdatesResponse {
  checked_repos?: number;
  updates_available?: number;
}

export function LauncherStoreRedirectCard({
  extensions,
  repos = [],
  onRefresh,
  onNotify,
}: LauncherStoreRedirectCardProps) {
  const [syncing, setSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const activeCount = extensions.filter((ext) => ext.enabled !== false).length;
  const pendingUpdateCount = extensions.filter((ext) => Boolean(ext.pending_update)).length;
  const repoCount = repos.length;

  const handleSync = async () => {
    setSyncing(true);
    setErrorMessage("");
    setStatusMessage("");
    try {
      const result = await apiFetch<CheckUpdatesResponse>("/api/v1/extensions/check-updates", {
        method: "POST",
      });
      const checked = result?.checked_repos ?? repoCount;
      const updates = result?.updates_available ?? 0;
      const message =
        updates > 0
          ? `Synced ${checked} source(s) · ${updates} update(s) available in SmartHome Launcher Store.`
          : `Synced ${checked} source(s) · Installed audio extensions are up to date.`;
      setStatusMessage(message);
      onNotify?.(message);
      onRefresh();
    } catch (err) {
      const msg = (err as Error)?.message || "Could not sync installed audio extensions.";
      setErrorMessage(msg);
      onNotify?.(`Sync failed: ${msg}`);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <section
      aria-label="SmartHome Launcher Store"
      className="glass-panel space-y-5 rounded-3xl border border-white/10 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--faserf-accent)]/15 text-[var(--faserf-accent)]">
            <Store className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">
              Managed in SmartHome Launcher Store
            </h2>
            <p className="max-w-xl text-xs leading-relaxed text-white/65 sm:text-sm">
              Plugin discovery, installation, configuration, and AI customization have moved to the unified
              SmartHome Launcher Store. This hub keeps its headless audio extension runtime and sync API active.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            data-testid="active-audio-extensions-badge"
            className="inline-flex items-center rounded-full border border-[var(--faserf-accent)]/30 bg-[var(--faserf-accent)]/15 px-3 py-1 text-xs font-semibold text-[var(--faserf-accent)]"
          >
            {activeCount} active audio extension{activeCount === 1 ? "" : "s"}
          </span>
          {pendingUpdateCount > 0 && (
            <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-200">
              {pendingUpdateCount} update{pendingUpdateCount === 1 ? "" : "s"} available
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={LAUNCHER_STORE_URI}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--faserf-accent)] px-4 py-2.5 text-xs font-bold text-black transition hover:brightness-105 active:scale-[0.98] sm:text-sm"
        >
          <Store className="h-4 w-4" />
          Open SmartHome Launcher Store
        </a>

        <a
          href={OFFICIAL_PLUGINS_REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/[0.14] sm:text-sm"
        >
          <ExternalLink className="h-4 w-4" />
          Official Plugins Repository
        </a>

        <button
          type="button"
          onClick={() => void handleSync()}
          disabled={syncing}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white/90 transition hover:bg-white/[0.12] disabled:opacity-60 sm:text-sm"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? "faserf-nonlinear-spin" : ""}`} />
          {syncing ? "Syncing..." : "Sync Installed Audio Extensions"}
        </button>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-2xl border border-[var(--faserf-accent)]/25 bg-[var(--faserf-accent)]/10 px-3.5 py-2.5 text-xs text-[var(--faserf-ok)]"
        >
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
        >
          {errorMessage}
        </div>
      )}
    </section>
  );
}
