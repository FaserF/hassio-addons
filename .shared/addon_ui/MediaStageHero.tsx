// SPDX-License-Identifier: MIT
import type { ReactNode } from "react";
import { Info, Play, Star } from "lucide-react";

export interface MediaStageHeroBadge {
  label: string;
  color?: string;
  filled?: boolean;
}

export interface MediaStageHeroProps {
  title: string;
  subtitle?: string;
  overview?: string;
  backdropUrl?: string;
  logoUrl?: string;
  ratingLabel?: string;
  year?: string;
  runtimeLabel?: string;
  badges?: MediaStageHeroBadge[];
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimary?: () => void;
  onSecondary?: () => void;
  extraActions?: ReactNode;
  className?: string;
}

/** Subtle-ambient glass spotlight hero with ClearLogo, ratings, codec/availability badges, and CTAs. */
export function MediaStageHero({
  title,
  subtitle,
  overview,
  backdropUrl,
  logoUrl,
  ratingLabel,
  year,
  runtimeLabel,
  badges = [],
  primaryLabel = "Play",
  secondaryLabel = "Details",
  onPrimary,
  onSecondary,
  extraActions,
  className = "",
}: MediaStageHeroProps) {
  return (
    <section
      className={`relative min-h-[240px] w-full overflow-hidden rounded-3xl border border-white/12 bg-[#070b14] shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:min-h-[290px] ${className}`}
    >
      {backdropUrl && (
        <img
          src={backdropUrl}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover opacity-80 transition-opacity duration-500"
          loading="lazy"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(7,11,20,0.95)_0%,rgba(7,11,20,0.72)_48%,rgba(7,11,20,0.18)_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,11,20,0.08)_0%,rgba(7,11,20,0.38)_58%,rgba(7,11,20,0.92)_100%)]" />
      <div className="relative z-10 flex min-h-[240px] max-w-2xl flex-col justify-end gap-2.5 p-5 sm:min-h-[290px] sm:p-7">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={title}
            className="max-h-16 w-auto max-w-[300px] object-contain object-left sm:max-h-20"
          />
        ) : (
          <h2 className="line-clamp-2 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            {title}
          </h2>
        )}

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-300">
          {ratingLabel && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-black/45 px-2.5 py-0.5 font-bold text-white">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {ratingLabel}
            </span>
          )}
          {year && <span>{year}</span>}
          {runtimeLabel && <span>• {runtimeLabel}</span>}
          {subtitle && <span>• {subtitle}</span>}
        </div>

        {badges.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {badges.slice(0, 6).map((b) => (
              <span
                key={b.label}
                style={{
                  borderColor: b.color ?? "rgba(56,189,248,0.5)",
                  backgroundColor: b.filled ? (b.color ?? "#38bdf8") : "rgba(15,23,42,0.55)",
                  color: b.filled ? "#070b14" : "#f8fafc",
                }}
                className="rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
              >
                {b.label}
              </span>
            ))}
          </div>
        )}

        {overview && (
          <p className="line-clamp-2 max-w-xl text-xs leading-relaxed text-slate-200/90 sm:text-sm">
            {overview}
          </p>
        )}

        <div className="mt-1 flex flex-wrap items-center gap-2.5">
          {onPrimary && (
            <button
              type="button"
              onClick={onPrimary}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[var(--faserf-accent)] px-5 text-sm font-bold text-[var(--faserf-on-accent)] shadow-lg transition hover:brightness-110 active:scale-95"
            >
              <Play className="h-4 w-4 fill-current" />
              {primaryLabel}
            </button>
          )}
          {onSecondary && (
            <button
              type="button"
              onClick={onSecondary}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/25 bg-slate-900/55 px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-slate-800/75 active:scale-95"
            >
              <Info className="h-4 w-4" />
              {secondaryLabel}
            </button>
          )}
          {extraActions}
        </div>
      </div>
    </section>
  );
}
