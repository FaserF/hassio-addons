import React from "react";
import { fmtValue } from "@faserf/ui-core";

export interface BentoKpiCardProps {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  delta?: string;
  deltaTone?: "pos" | "neg" | "warn" | "accent" | "neutral";
  sparkline?: number[];
  onClick?: () => void;
  className?: string;
}

export function BentoKpiCard({
  label,
  value,
  sub,
  delta,
  deltaTone = "neutral",
  sparkline,
  onClick,
  className = "",
}: BentoKpiCardProps) {
  const pillColors: Record<string, string> = {
    pos: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    neg: "bg-rose-500/15 text-rose-400 border-rose-500/25",
    warn: "bg-amber-500/15 text-amber-400 border-amber-500/25",
    accent: "bg-sky-500/15 text-sky-400 border-sky-500/25",
    neutral: "bg-white/10 text-slate-300 border-white/10",
  };
  const strokeColor =
    deltaTone === "pos"
      ? "#10b981"
      : deltaTone === "neg"
        ? "#ef4444"
        : deltaTone === "warn"
          ? "#f59e0b"
          : "#03a9f4";

  let poly = "";
  if (sparkline && sparkline.length >= 2) {
    const min = Math.min(...sparkline);
    const max = Math.max(...sparkline);
    const span = max - min || 1;
    poly = sparkline
      .map((v, i) => {
        const x = (i / (sparkline.length - 1)) * 64;
        const y = 20 - ((v - min) / span) * 18;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }

  const content = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-bold uppercase tracking-wider opacity-70">{label}</span>
        {delta ? (
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${pillColors[deltaTone]}`}>
            {delta}
          </span>
        ) : null}
      </div>
      <div className="faserf-num text-xl font-extrabold tracking-tight">
        {typeof value === "string" || typeof value === "number" || value === null || value === undefined
          ? fmtValue(value)
          : value}
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 pt-0.5">
        <span className="truncate text-xs opacity-65">{sub}</span>
        {poly ? (
          <svg className="h-[22px] w-[64px] shrink-0 overflow-visible" viewBox="0 0 64 22" preserveAspectRatio="none">
            <polyline fill="none" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" points={poly} />
          </svg>
        ) : null}
      </div>
    </>
  );

  const base =
    "flex min-w-0 flex-col gap-1 rounded-[var(--faserf-radius-lg,18px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface)] p-[var(--faserf-density-pad,1rem)] text-left shadow-[var(--faserf-shadow-1)] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)] " +
    className;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${base} min-h-[var(--faserf-tap-min,44px)] cursor-pointer`}>
        {content}
      </button>
    );
  }
  return <div className={base}>{content}</div>;
}
