import type { ReactNode } from "react";

export interface GlassCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  /** `"surface"` (default) uses solid `--faserf-surface` for data cards; `"chrome"` uses translucent glass blur. */
  variant?: "surface" | "chrome";
  /** Opt-in spatial elevation layer (`"card"` for dual-shadow + rim; `"hero"` adds subtle hover 3D tilt). */
  spatial?: "none" | "card" | "hero";
  onClick?: () => void;
}

export function GlassCard({
  children,
  className = "",
  interactive = false,
  variant = "surface",
  spatial = "card",
  onClick,
}: GlassCardProps) {
  const isButton = Boolean(interactive || onClick);
  const surfaceClasses =
    variant === "chrome"
      ? "glass-panel border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-bg)] shadow-[var(--faserf-shadow-2)] backdrop-blur-xl"
      : "border-[var(--faserf-border)] bg-[var(--faserf-surface)] shadow-[var(--faserf-shadow-1)]";
  const spatialClasses =
    spatial === "hero"
      ? "faserf-spatial-hero faserf-spatial-tilt-hover"
      : spatial === "card"
        ? "faserf-spatial-card"
        : "";
  return (
    <div
      onClick={onClick}
      role={isButton ? "button" : undefined}
      tabIndex={isButton ? 0 : undefined}
      onKeyDown={
        isButton && onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`faserf-tab-enter rounded-[var(--faserf-radius-lg,18px)] border p-[var(--faserf-density-pad,1rem)] transition-all duration-200 hover:border-[color-mix(in_oklch,var(--faserf-accent)_32%,var(--faserf-border))] motion-reduce:transition-none ${surfaceClasses} ${spatialClasses} ${
        interactive ? "faserf-spring min-h-[var(--faserf-tap-min,44px)] cursor-pointer hover:-translate-y-0.5 hover:shadow-[var(--faserf-shadow-3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)] motion-reduce:hover:translate-y-0" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
