// SPDX-License-Identifier: MIT
import { useEffect } from "react";

export type PillToastKind = "achievement" | "quest" | "level_up" | "elo";

export interface PlayGamesPillToastProps {
  visible: boolean;
  kind: PillToastKind;
  title: string;
  subtitle?: string;
  xpReward?: number;
  autoHideMs?: number;
  onDismiss: () => void;
}

const KIND_ICONS: Record<PillToastKind, string> = {
  achievement: "🏆",
  quest: "🎯",
  level_up: "⭐",
  elo: "📈",
};

/** Google Play Games-style slide-down achievement / quest / level-up / Elo pill toast. */
export function PlayGamesPillToast({
  visible,
  kind,
  title,
  subtitle,
  xpReward,
  autoHideMs = 4200,
  onDismiss,
}: PlayGamesPillToastProps) {
  useEffect(() => {
    if (!visible || autoHideMs <= 0) return;
    const timer = window.setTimeout(onDismiss, autoHideMs);
    return () => window.clearTimeout(timer);
  }, [visible, autoHideMs, onDismiss]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-play-games-toast="true"
      className="fixed left-1/2 top-4 z-[9999] flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/15 bg-slate-950/95 px-4 py-2 text-white shadow-2xl backdrop-blur-xl"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-600/30 text-base" aria-hidden="true">
        {KIND_ICONS[kind]}
      </span>
      <div className="min-w-0 pr-1">
        <div className="truncate text-xs font-bold leading-tight">{title}</div>
        {subtitle && <div className="truncate text-[10px] text-slate-300">{subtitle}</div>}
      </div>
      {typeof xpReward === "number" && xpReward > 0 && (
        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
          +{xpReward} XP
        </span>
      )}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss toast"
        className="ml-1 rounded-full px-1.5 py-0.5 text-xs text-slate-400 hover:bg-white/10 hover:text-white"
      >
        ×
      </button>
    </div>
  );
}
