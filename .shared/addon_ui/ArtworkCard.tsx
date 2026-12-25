import type { ReactNode } from "react";
import { Disc3, MoreHorizontal, Play } from "lucide-react";

export interface ArtworkCardProps {
  title: string;
  subtitle?: string;
  artwork?: string;
  shape?: "square" | "circle" | "video";
  badge?: string;
  fallbackIcon?: ReactNode;
  onClick: () => void;
  onPlay?: () => void;
  onContextAction?: () => void;
  className?: string;
}

/**
 * Borderless Apple Music / Revera Immersive artwork card.
 * Prioritizes full-bleed rounded artwork, subtle elevation shadow, hover play pill, and clean 2-line typography.
 */
export function ArtworkCard({
  title,
  subtitle,
  artwork,
  shape = "square",
  badge,
  fallbackIcon,
  onClick,
  onPlay,
  onContextAction,
  className = "",
}: ArtworkCardProps) {
  const aspectClass = shape === "video" ? "aspect-video" : "aspect-square";
  const radiusClass = shape === "circle" ? "rounded-full" : "rounded-2xl";

  return (
    <article className={`group relative flex flex-col ${className}`}>
      <div className={`relative w-full overflow-hidden ${aspectClass} ${radiusClass} bg-[var(--faserf-glass-surface-2)] shadow-[0_10px_28px_rgba(0,0,0,0.22)] transition-transform duration-300 ease-out group-hover:-translate-y-0.5`}>
        <button
          type="button"
          onClick={onClick}
          aria-label={title}
          className="block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)]"
        >
          {artwork ? (
            <img
              src={artwork}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-[color-mix(in_oklch,var(--faserf-accent,var(--faserf-media-accent-fallback))_24%,var(--faserf-surface-2))] to-[var(--faserf-surface)] text-[var(--faserf-text-muted)]">
              {fallbackIcon ?? <Disc3 className="h-10 w-10 opacity-75" />}
            </div>
          )}
        </button>

        {badge && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full border border-white/20 bg-black/55 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-md">
            {badge}
          </span>
        )}

        {onPlay && (
          <button
            type="button"
            aria-label={`Play ${title}`}
            onClick={(e) => {
              e.stopPropagation();
              onPlay();
            }}
            className="absolute bottom-2.5 right-2.5 grid h-11 w-11 translate-y-1 place-items-center rounded-full border border-white/20 bg-[var(--faserf-accent,var(--faserf-media-accent-fallback))] text-white opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.42)] transition-all duration-200 hover:scale-105 hover:brightness-110 focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <Play className="h-4 w-4 translate-x-[1px]" fill="currentColor" />
          </button>
        )}
      </div>

      <div className={`mt-2.5 flex items-start justify-between gap-1 ${shape === "circle" ? "text-center" : ""}`}>
        <button
          type="button"
          onClick={onClick}
          className={`min-w-0 flex-1 ${shape === "circle" ? "text-center" : "text-left"}`}
        >
          <div className="truncate text-[13px] font-semibold leading-snug text-[var(--faserf-text)]">{title}</div>
          {subtitle && (
            <div className="truncate text-xs leading-snug text-[var(--faserf-text-muted)]">{subtitle}</div>
          )}
        </button>
        {onContextAction && (
          <button
            type="button"
            aria-label={`More options for ${title}`}
            onClick={(e) => {
              e.stopPropagation();
              onContextAction();
            }}
            className="grid min-h-[32px] min-w-[32px] shrink-0 place-items-center rounded-full text-[var(--faserf-text-muted)] opacity-75 transition hover:bg-[var(--faserf-glass-surface-2)] hover:text-[var(--faserf-text)] hover:opacity-100"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        )}
      </div>
    </article>
  );
}
