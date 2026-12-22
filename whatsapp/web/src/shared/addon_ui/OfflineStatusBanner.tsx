import { RefreshCw, WifiOff } from "lucide-react";
import type { ConnectivityState } from "@faserf/pwa-core";

export interface OfflineStatusBannerProps {
  status: ConnectivityState;
  queuedCount: number;
  secondsToRetry: number;
  isRetrying: boolean;
  onRetryNow?: () => void;
}

export function OfflineStatusBanner({
  status,
  queuedCount,
  secondsToRetry,
  isRetrying,
  onRetryNow,
}: OfflineStatusBannerProps) {
  if (status === "online" && queuedCount === 0) return null;

  const isOffline = status === "offline";
  const label = isOffline
    ? `Server unreachable — retrying in ${secondsToRetry}s`
    : status === "connecting"
      ? "Reconnecting…"
      : "Synchronizing queued changes…";

  return (
    <div
      role="status"
      aria-live="polite"
      className="faserf-slide-down fixed top-3 left-1/2 z-[var(--faserf-z-toast,100)] -translate-x-1/2 flex items-center gap-3 rounded-full border border-[var(--faserf-warn)]/40 bg-[var(--faserf-surface-2)] px-4 py-2 text-xs text-[var(--faserf-text)] shadow-[var(--faserf-shadow-3)] backdrop-blur-md"
    >
      <WifiOff className={`h-3.5 w-3.5 shrink-0 ${isOffline ? "text-[var(--faserf-err)]" : "text-[var(--faserf-warn)]"}`} aria-hidden="true" />
      <span>{label}</span>
      {queuedCount > 0 && (
        <span className="rounded-full bg-[var(--faserf-warn-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--faserf-warn)]">
          {queuedCount} queued
        </span>
      )}
      {onRetryNow && (
        <button
          type="button"
          onClick={onRetryNow}
          disabled={isRetrying}
          className="inline-flex min-h-[var(--faserf-tap-min,44px)] items-center gap-1.5 rounded-full border border-[var(--faserf-border)] bg-[var(--faserf-surface-3)] px-3 text-xs font-medium text-[var(--faserf-text)] hover:opacity-85 focus-visible:outline-2 focus-visible:outline-[var(--faserf-focus-ring)] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRetrying ? "faserf-nonlinear-spin" : ""}`} aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}
