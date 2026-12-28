import type { ReactNode } from "react";
import { Disc3, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { EqualizerBars } from "./EqualizerBars";

export interface FloatingMiniPlayerProps {
  title: string;
  subtitle?: string;
  artwork?: string;
  isPlaying: boolean;
  progressRatio?: number;
  isLive?: boolean;
  onExpand: () => void;
  onTogglePlayPause: () => void;
  onNext?: () => void;
  onPrevious?: () => void;
  trailingActions?: ReactNode;
  variant?: "pill" | "bar";
  dataTestId?: string;
  className?: string;
}

/**
 * Apple Music Liquid Glass floating mini-player.
 * Mounts cleanly inside FloatingDock's miniPlayerSlot (variant="pill") or as a sleek desktop bar (variant="bar").
 */
export function FloatingMiniPlayer({
  title,
  subtitle,
  artwork,
  isPlaying,
  progressRatio = 0,
  isLive = false,
  onExpand,
  onTogglePlayPause,
  onNext,
  onPrevious,
  trailingActions,
  variant = "pill",
  dataTestId,
  className = "",
}: FloatingMiniPlayerProps) {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progressRatio) ? progressRatio : 0));
  const isPill = variant === "pill";

  return (
    <div
      data-testid={dataTestId}
      className={`relative overflow-hidden ${
        isPill
          ? "rounded-2xl border border-[var(--faserf-glass-pill-border,var(--faserf-glass-border-strong))] bg-[var(--faserf-glass-pill-bg,var(--faserf-glass-surface-3))] shadow-[var(--faserf-glass-pill-shadow,var(--faserf-shadow-4))] backdrop-blur-[var(--faserf-glass-blur-lg,28px)] backdrop-saturate-[var(--faserf-glass-saturate,180%)]"
          : "w-full px-4 py-2"
      } ${className}`}
    >
      <div className={`flex items-center justify-between gap-2.5 ${isPill ? "px-2.5 py-2" : "mx-auto max-w-7xl gap-4"}`}>
        <button
          type="button"
          onClick={onExpand}
          aria-label={`Expand player for ${title}`}
          className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3 rounded-xl text-left transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)]"
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[var(--faserf-glass-surface-2)] shadow-[0_6px_18px_rgba(0,0,0,0.28)]">
            {artwork ? (
              <img src={artwork} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-[var(--faserf-accent,var(--faserf-media-accent-fallback))]">
                <Disc3 className="h-5 w-5" />
              </div>
            )}
            {isPlaying && (
              <div className="absolute inset-0 grid place-items-center bg-black/30 backdrop-blur-[2px]">
                <EqualizerBars playing size="xs" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold tracking-tight text-[var(--faserf-text)]">{title}</div>
            {subtitle && (
              <div className="flex items-center gap-1.5 truncate text-xs text-[var(--faserf-text-muted)]">
                {isLive && (
                  <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--faserf-accent,var(--faserf-media-accent-fallback))]" />
                )}
                <span className="truncate">{subtitle}</span>
              </div>
            )}
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          {onPrevious && (
            <button
              type="button"
              aria-label="Previous track"
              onClick={onPrevious}
              className={`${isPill ? "hidden sm:inline-flex" : "inline-flex"} min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--faserf-text-muted)] transition hover:bg-[var(--faserf-glass-surface-2)] hover:text-[var(--faserf-text)]`}
            >
              <SkipBack className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            aria-label={isPlaying ? "Pause" : "Play"}
            onClick={onTogglePlayPause}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[var(--faserf-accent,var(--faserf-media-accent-fallback))] text-[var(--faserf-on-accent,#fafafa)] shadow-[0_6px_18px_color-mix(in_oklch,var(--faserf-accent,var(--faserf-media-accent-fallback))_40%,transparent)] transition hover:brightness-110 active:scale-95"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
          </button>
          {onNext && (
            <button
              type="button"
              aria-label="Next track"
              onClick={onNext}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--faserf-text-muted)] transition hover:bg-[var(--faserf-glass-surface-2)] hover:text-[var(--faserf-text)]"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          )}
          {trailingActions && <div className="hidden items-center gap-1 lg:flex">{trailingActions}</div>}
        </div>
      </div>

      {!isLive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[var(--faserf-glass-border)]"
        >
          <div
            className="h-full origin-left bg-[var(--faserf-accent,var(--faserf-media-accent-fallback))] transition-[transform] duration-200 ease-linear"
            style={{ transform: `scaleX(${clamped})` }}
          />
        </div>
      )}
    </div>
  );
}
