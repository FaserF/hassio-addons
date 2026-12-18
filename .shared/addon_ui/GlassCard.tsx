import type { ReactNode } from "react";

export interface GlassCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}

export function GlassCard({ children, className = "", interactive = false, onClick }: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      className={`glass-panel faserf-gpu-layer faserf-tab-enter rounded-2xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-bg)] p-4 shadow-[var(--faserf-shadow-soft)] backdrop-blur-xl transition-all duration-200 hover:border-[color-mix(in_srgb,var(--faserf-accent,#00a884)_28%,var(--faserf-glass-border))] ${
        interactive ? "faserf-spring cursor-pointer hover:-translate-y-0.5 hover:shadow-[var(--faserf-shadow-float)]" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
