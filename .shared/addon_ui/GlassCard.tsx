import type { ReactNode } from 'react';

export interface GlassCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}

export function GlassCard({
  children,
  className = '',
  interactive = false,
  onClick,
}: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      className={`glass-panel faserf-gpu-layer rounded-2xl p-4 ${
        interactive
          ? 'faserf-spring cursor-pointer hover:-translate-y-0.5 hover:border-white/25'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
