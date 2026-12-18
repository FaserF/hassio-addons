import type { ReactNode } from "react";

export interface GlassCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}

export function GlassCard({ children, className = "", interactive = false, onClick }: GlassCardProps) {
  const isButton = Boolean(interactive || onClick);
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
      className={`glass-panel faserf-gpu-layer faserf-tab-enter rounded-2xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-bg)] p-4 shadow-[var(--faserf-shadow-soft)] backdrop-blur-xl transition-all duration-200 hover:border-[color-mix(in_srgb,var(--faserf-accent,#03a9f4)_28%,var(--faserf-glass-border))] ${
        interactive ? "faserf-spring cursor-pointer hover:-translate-y-0.5 hover:shadow-[var(--faserf-shadow-float)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--faserf-accent,#03a9f4)]" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
