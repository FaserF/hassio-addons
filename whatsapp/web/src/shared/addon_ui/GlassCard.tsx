import type { ReactNode } from "react";

export interface GlassCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  /** `"surface"` (default) uses solid `--faserf-surface` for data cards; `"chrome"` uses translucent glass blur. */
  variant?: "surface" | "chrome";
  onClick?: () => void;
}

export function GlassCard({ children, className = "", interactive = false, variant = "surface", onClick }: GlassCardProps) {
  const isButton = Boolean(interactive || onClick);
  const surfaceClasses =
    variant === "chrome"
      ? "glass-panel border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-bg)] shadow-[var(--faserf-shadow-2)] backdrop-blur-xl"
      : "border-[var(--faserf-border)] bg-[var(--faserf-surface)] shadow-[var(--faserf-shadow-1)]";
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
      className={`faserf-gpu-layer faserf-tab-enter rounded-[var(--faserf-radius-lg,18px)] border p-[var(--faserf-density-pad,1rem)] transition-all duration-200 hover:border-[color-mix(in_oklch,var(--faserf-accent)_32%,var(--faserf-border))] ${surfaceClasses} ${
        interactive ? "faserf-spring min-h-[var(--faserf-tap-min,44px)] cursor-pointer hover:-translate-y-0.5 hover:shadow-[var(--faserf-shadow-3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)]" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
