import React from "react";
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
      className="faserf-slide-down fixed top-3 left-1/2 z-[100] -translate-x-1/2 flex items-center gap-3 rounded-full border border-amber-400/35 bg-slate-950/90 px-4 py-2 text-xs text-amber-100 shadow-xl backdrop-blur-md"
    >
      <WifiOff className={`w-3.5 h-3.5 shrink-0 ${isOffline ? "text-rose-400" : "text-amber-400"}`} />
      <span>{label}</span>
      {queuedCount > 0 && (
        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] text-amber-200">
          {queuedCount} queued
        </span>
      )}
      {onRetryNow && (
        <button
          type="button"
          onClick={onRetryNow}
          disabled={isRetrying}
          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium hover:bg-white/20 disabled:opacity-50"
        >
          <RefreshCw className={`w-3 h-3 ${isRetrying ? "faserf-nonlinear-spin" : ""}`} />
          Retry
        </button>
      )}
    </div>
  );
}
