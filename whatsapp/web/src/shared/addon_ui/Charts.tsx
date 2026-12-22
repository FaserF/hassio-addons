import { useState } from "react";
import {
  CHART_PALETTE,
  buildSmoothPath,
  buildSparklinePoints,
  fmtNumber,
  fmtValue,
  type BarComparisonItem,
  type ChartPoint,
  type DonutSegment,
} from "@faserf/ui-core";
import { EmptyState } from "./UiCoreWrappers";

export interface SparklineProps {
  values: ReadonlyArray<number>;
  width?: number;
  height?: number;
  color?: string;
  label?: string;
  className?: string;
}

export function Sparkline({
  values,
  width = 64,
  height = 22,
  color = "var(--faserf-accent)",
  label = "Trend sparkline",
  className = "",
}: SparklineProps) {
  const points = buildSparklinePoints(values, width, height);
  if (!points) return null;
  return (
    <svg
      role="img"
      aria-label={label}
      className={`shrink-0 overflow-visible ${className}`}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export interface AreaTimeChartProps {
  points: ReadonlyArray<ChartPoint>;
  title?: string;
  height?: number;
  color?: string;
  gradientId?: string;
  emptyHeading?: string;
  formatValue?: (v: number) => string;
  className?: string;
}

export function AreaTimeChart({
  points,
  title = "Area time series chart",
  height = 190,
  color = "var(--faserf-accent)",
  gradientId = "faserf-addon-area-grad",
  emptyHeading = "Not enough data points yet",
  formatValue = (v) => fmtNumber(v),
  className = "",
}: AreaTimeChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const valid = points.filter((p) => typeof p.value === "number" && Number.isFinite(p.value));
  if (valid.length < 2) {
    return <EmptyState heading={emptyHeading} />;
  }
  const w = 720;
  const padL = 56;
  const padR = 12;
  const padY = 16;
  const plotW = w - padL - padR;
  const vals = valid.map((p) => p.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;

  const xy = valid.map((p, i) => ({
    x: padL + (i / (valid.length - 1)) * plotW,
    y: height - ((p.value - min) / span) * (height - padY * 2) - padY,
    p,
  }));
  const line = buildSmoothPath(xy);
  const area = `${line} L ${xy[xy.length - 1].x.toFixed(1)},${height - padY} L ${padL},${height - padY} Z`;
  const activeIdx = hoverIdx !== null && hoverIdx >= 0 && hoverIdx < xy.length ? hoverIdx : xy.length - 1;
  const active = xy[activeIdx];

  return (
    <div className={`w-full min-w-0 ${className}`}>
      <div className="mb-2 flex flex-wrap items-baseline gap-2.5 text-sm">
        {active.p.label ? <strong className="text-[var(--faserf-text)]">{active.p.label}</strong> : null}
        <span className="faserf-num font-bold" style={{ color }}>
          {formatValue(active.p.value)}
        </span>
        {active.p.sub ? <span className="text-xs text-[var(--faserf-text-muted)]">{active.p.sub}</span> : null}
      </div>
      <svg
        role="img"
        aria-label={title}
        viewBox={`0 0 ${w} ${height}`}
        className="block w-full touch-pan-y"
        style={{ height }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          if (!rect.width) return;
          const relX = ((e.clientX - rect.left) / rect.width) * w;
          const ratio = Math.max(0, Math.min(1, (relX - padL) / plotW));
          setHoverIdx(Math.round(ratio * (xy.length - 1)));
        }}
        onPointerLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.32" />
            <stop offset="70%" stopColor={color} stopOpacity="0.08" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[
          { y: padY, val: max },
          { y: height / 2, val: (max + min) / 2 },
          { y: height - padY, val: min },
        ].map((g) => (
          <g key={g.y}>
            <line x1={padL} y1={g.y} x2={w - padR} y2={g.y} stroke="var(--faserf-border)" strokeDasharray="4 4" />
            <text x={padL - 8} y={g.y + 4} textAnchor="end" fill="var(--faserf-text-muted)" fontSize="11" style={{ fontVariantNumeric: "tabular-nums" }}>
              {formatValue(g.val)}
            </text>
          </g>
        ))}
        <path d={area} fill={`url(#${gradientId})`} />
        <path d={line} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={active.x} y1={padY} x2={active.x} y2={height - padY} stroke={color} strokeOpacity={0.45} strokeDasharray="3 3" />
        <circle cx={active.x} cy={active.y} r={7} fill={color} fillOpacity={0.18} />
        <circle cx={active.x} cy={active.y} r={4} fill={color} stroke="var(--faserf-surface)" strokeWidth={2} />
      </svg>
      <div className="mt-1 flex justify-between text-xs text-[var(--faserf-text-muted)]" style={{ paddingLeft: padL }}>
        <span>{fmtValue(valid[0].label ?? valid[0].x)}</span>
        <span>{fmtValue(valid[Math.floor(valid.length / 2)].label ?? valid[Math.floor(valid.length / 2)].x)}</span>
        <span>{fmtValue(valid[valid.length - 1].label ?? valid[valid.length - 1].x)}</span>
      </div>
    </div>
  );
}

export interface DonutAllocationChartProps {
  segments: ReadonlyArray<DonutSegment>;
  title?: string;
  centerLabel?: string;
  centerValue?: string;
  size?: number;
  emptyHeading?: string;
  formatValue?: (v: number) => string;
  className?: string;
}

export function DonutAllocationChart({
  segments,
  title = "Distribution chart",
  centerLabel = "Total",
  centerValue,
  size = 164,
  emptyHeading = "No allocation data yet",
  formatValue = (v) => fmtNumber(v),
  className = "",
}: DonutAllocationChartProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const positive = segments.filter((s) => typeof s.value === "number" && Number.isFinite(s.value) && s.value > 0);
  const total = positive.reduce((acc, s) => acc + s.value, 0);
  if (total <= 0) {
    return <EmptyState heading={emptyHeading} />;
  }
  const cx = size / 2;
  const cy = size / 2;
  const r = Math.max(24, size * 0.35);
  const circ = 2 * Math.PI * r;
  const active = selectedIdx !== null && selectedIdx >= 0 && selectedIdx < positive.length ? positive[selectedIdx] : null;
  let offset = 0;

  return (
    <div className={`flex flex-wrap items-center gap-4 ${className}`}>
      <svg
        role="img"
        aria-label={title}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="shrink-0 cursor-pointer"
        onClick={() => setSelectedIdx(null)}
      >
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--faserf-surface-2)" strokeWidth={18} />
        {positive.map((seg, i) => {
          const dash = (seg.value / total) * circ;
          const curOffset = offset;
          offset += dash;
          const isSel = selectedIdx === i;
          const dim = selectedIdx !== null && !isSel;
          const stroke = seg.color ?? CHART_PALETTE[i % CHART_PALETTE.length];
          return (
            <circle
              key={`${seg.label}-${i}`}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={stroke}
              strokeWidth={isSel ? 22 : 18}
              opacity={dim ? 0.42 : 1}
              strokeDasharray={`${dash.toFixed(2)} ${(circ - dash).toFixed(2)}`}
              strokeDashoffset={(-curOffset).toFixed(2)}
              transform={`rotate(-90 ${cx} ${cy})`}
              className="transition-all duration-150"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIdx(isSel ? null : i);
              }}
            />
          );
        })}
        <text x={cx} y={cy - 6} textAnchor="middle" fill="var(--faserf-text-muted)" fontSize="11">
          {(active ? active.label : centerLabel).slice(0, 18)}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" fill="var(--faserf-text)" fontSize="13" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }}>
          {active ? `${((active.value / total) * 100).toFixed(1)}%` : (centerValue ?? formatValue(total))}
        </text>
      </svg>
      <div className="flex min-w-0 flex-1 basis-[180px] flex-col gap-1.5">
        {positive.map((seg, i) => {
          const isSel = selectedIdx === i;
          const color = seg.color ?? CHART_PALETTE[i % CHART_PALETTE.length];
          return (
            <button
              key={`${seg.label}-${i}`}
              type="button"
              onClick={() => setSelectedIdx(isSel ? null : i)}
              className={`flex min-h-[44px] items-center justify-between gap-2 rounded-[var(--faserf-radius-sm,10px)] border px-2.5 py-1.5 text-left text-sm transition ${
                isSel
                  ? "border-[var(--faserf-accent)] bg-[var(--faserf-accent-soft)]"
                  : "border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] hover:border-[var(--faserf-border-strong)]"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                <span className="truncate">{seg.label}</span>
              </span>
              <span className="faserf-num whitespace-nowrap font-semibold">
                {formatValue(seg.value)}{" "}
                <span className="font-normal text-[var(--faserf-text-muted)]">
                  ({((seg.value / total) * 100).toFixed(1)}%)
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface BarComparisonChartProps {
  items: ReadonlyArray<BarComparisonItem>;
  maxItems?: number;
  defaultColor?: string;
  emptyHeading?: string;
  onSelect?: (label: string) => void;
  className?: string;
}

export function BarComparisonChart({
  items,
  maxItems = 12,
  defaultColor = "var(--faserf-accent)",
  emptyHeading = "No breakdown data available",
  onSelect,
  className = "",
}: BarComparisonChartProps) {
  if (!items.length) {
    return <EmptyState heading={emptyHeading} />;
  }
  const sliced = items.slice(0, maxItems);
  const maxVal = Math.max(...sliced.map((i) => Math.max(0, i.pct ?? i.value)), 1);
  return (
    <div className={`flex flex-col gap-2.5 ${className}`}>
      {sliced.map((item) => {
        const ratio = Math.min(100, Math.max(0, ((item.pct ?? item.value) / maxVal) * 100));
        const color = item.color ?? defaultColor;
        const inner = (
          <>
            <div className="flex justify-between gap-2 text-sm">
              <span>{item.label}</span>
              <span className="faserf-num">
                <strong>{item.displayValue ?? fmtNumber(item.value)}</strong>
                {item.pct !== undefined ? (
                  <span className="text-[var(--faserf-text-muted)]"> · {item.pct.toFixed(1)}%</span>
                ) : null}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--faserf-surface-2)]">
              <div
                className="h-full rounded-full transition-[width] duration-200"
                style={{ width: `${ratio.toFixed(1)}%`, backgroundColor: color }}
              />
            </div>
          </>
        );
        return onSelect ? (
          <button
            key={item.label}
            type="button"
            onClick={() => onSelect(item.label)}
            className="flex min-h-[44px] flex-col justify-center gap-1 rounded-[var(--faserf-radius-sm,10px)] p-1 text-left transition hover:bg-[var(--faserf-surface-2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)]"
          >
            {inner}
          </button>
        ) : (
          <div key={item.label} className="flex flex-col gap-1">
            {inner}
          </div>
        );
      })}
    </div>
  );
}
