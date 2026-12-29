/**
 * @faserf/ui-core zero-dependency responsive SVG data visualization helpers (v6.2).
 * Uses semantic --faserf-* tokens, tabular-nums, accessible roles, and safe empty fallbacks.
 */
import { html, svg, type TemplateResult } from "lit";
import { fmtNumber, fmtValue } from "../format.js";
import "./states.js";

export interface ChartPoint {
  x?: number | string;
  label?: string;
  value: number;
  sub?: string;
}

export interface DonutSegment {
  label: string;
  value: number;
  color?: string;
}

export interface BarComparisonItem {
  label: string;
  value: number;
  pct?: number;
  displayValue?: string;
  color?: string;
}

export const CHART_PALETTE = [
  "var(--faserf-accent)",
  "var(--faserf-ok)",
  "var(--faserf-info)",
  "var(--faserf-warn)",
  "var(--faserf-err)",
  "var(--faserf-accent-300)",
] as const;

export function buildSparklinePoints(
  values: ReadonlyArray<number>,
  width = 64,
  height = 22,
  pad = 2,
): string {
  const finite = values.filter((v) => typeof v === "number" && Number.isFinite(v));
  if (finite.length < 2) return "";
  const min = Math.min(...finite);
  const max = Math.max(...finite);
  const span = max - min || 1;
  const usableH = Math.max(1, height - pad * 2);
  return finite
    .map((v, i) => {
      const x = (i / (finite.length - 1)) * width;
      const y = height - pad - ((v - min) / span) * usableH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export function buildSmoothPath(pts: ReadonlyArray<{ x: number; y: number }>): string {
  const n = pts.length;
  if (n < 2) return "";
  if (n === 2) {
    return `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)},${pts[1].y.toFixed(1)}`;
  }
  // Fritsch-Carlson monotone cubic Hermite interpolation (never overshoots min/max or 0).
  const dx: number[] = new Array(n - 1);
  const d: number[] = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1].x - pts[i].x;
    d[i] = dx[i] !== 0 ? (pts[i + 1].y - pts[i].y) / dx[i] : 0;
  }
  const m: number[] = new Array(n);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (d[i - 1] + d[i]) / 2;
    }
  }
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(d[i]) < 1e-12) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const alpha = m[i] / d[i];
    const beta = m[i + 1] / d[i];
    const sq = alpha * alpha + beta * beta;
    if (sq > 9) {
      const tau = 3 / Math.sqrt(sq);
      m[i] = tau * alpha * d[i];
      m[i + 1] = tau * beta * d[i];
    }
  }
  let path = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    const c1x = pts[i].x + h;
    const c1y = pts[i].y + m[i] * h;
    const c2x = pts[i + 1].x - h;
    const c2y = pts[i + 1].y - m[i + 1] * h;
    path += ` C ${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${pts[i + 1].x.toFixed(1)},${pts[i + 1].y.toFixed(1)}`;
  }
  return path;
}

export interface SparklineOptions {
  width?: number;
  height?: number;
  color?: string;
  label?: string;
}

export function renderSparklineSvg(
  values: ReadonlyArray<number>,
  opts: SparklineOptions = {},
): TemplateResult | null {
  const width = opts.width ?? 64;
  const height = opts.height ?? 22;
  const points = buildSparklinePoints(values, width, height);
  if (!points) return null;
  const color = opts.color ?? "var(--faserf-accent)";
  const label = opts.label ?? "Trend sparkline";
  return html`
    <svg
      role="img"
      aria-label=${label}
      viewBox="0 0 ${width} ${height}"
      preserveAspectRatio="none"
      style="width:${width}px;height:${height}px;overflow:visible;flex-shrink:0;"
    >
      <polyline
        fill="none"
        stroke=${color}
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        points=${points}
      />
    </svg>
  `;
}

export interface AreaTimeChartOptions {
  title?: string;
  width?: number;
  height?: number;
  color?: string;
  gradientId?: string;
  emptyHeading?: string;
  formatValue?: (v: number) => string;
  activeIndex?: number | null;
  onHover?: (index: number | null) => void;
}

export function renderAreaTimeChartSvg(
  points: ReadonlyArray<ChartPoint>,
  opts: AreaTimeChartOptions = {},
): TemplateResult {
  const valid = points.filter((p) => typeof p.value === "number" && Number.isFinite(p.value));
  if (valid.length < 2) {
    return html`<faserf-empty-state heading=${opts.emptyHeading ?? "Not enough data points yet"}></faserf-empty-state>`;
  }
  const w = opts.width ?? 720;
  const h = opts.height ?? 190;
  const padL = 56;
  const padR = 12;
  const padY = 16;
  const plotW = w - padL - padR;
  const values = valid.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const color = opts.color ?? "var(--faserf-accent)";
  const gradId = opts.gradientId ?? "faserf-area-grad";
  const fmt = opts.formatValue ?? ((v: number) => fmtNumber(v));

  const xy = valid.map((p, i) => ({
    x: padL + (i / (valid.length - 1)) * plotW,
    y: h - ((p.value - min) / span) * (h - padY * 2) - padY,
    p,
  }));
  const line = buildSmoothPath(xy);
  const area = `${line} L ${xy[xy.length - 1].x.toFixed(1)},${h - padY} L ${padL},${h - padY} Z`;
  const idx =
    opts.activeIndex != null && opts.activeIndex >= 0 && opts.activeIndex < xy.length
      ? opts.activeIndex
      : xy.length - 1;
  const active = xy[idx];

  const handleMove = (ev: PointerEvent | MouseEvent) => {
    if (!opts.onHover) return;
    const rect = (ev.currentTarget as SVGSVGElement).getBoundingClientRect();
    if (!rect.width) return;
    const relX = ((ev.clientX - rect.left) / rect.width) * w;
    const ratio = Math.max(0, Math.min(1, (relX - padL) / plotW));
    opts.onHover(Math.round(ratio * (xy.length - 1)));
  };

  return html`
    <div style="width:100%;min-width:0;">
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:baseline;margin-bottom:8px;font-size:var(--faserf-text-sm,0.875rem);">
        ${active.p.label ? html`<strong>${active.p.label}</strong>` : null}
        <span class="faserf-num" style="font-weight:700;color:${color};">${fmt(active.p.value)}</span>
        ${active.p.sub ? html`<span style="color:var(--faserf-text-muted);font-size:var(--faserf-text-xs,0.75rem);">${active.p.sub}</span>` : null}
      </div>
      ${svg`
        <svg
          role="img"
          aria-label=${opts.title ?? "Area time series chart"}
          viewBox="0 0 ${w} ${h}"
          style="width:100%;height:${h}px;display:block;touch-action:pan-y;"
          @pointermove=${handleMove}
          @mouseleave=${() => opts.onHover?.(null)}
        >
          <defs>
            <linearGradient id=${gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color=${color} stop-opacity="0.32" />
              <stop offset="70%" stop-color=${color} stop-opacity="0.08" />
              <stop offset="100%" stop-color=${color} stop-opacity="0" />
            </linearGradient>
          </defs>
          ${[
            { y: padY, val: max },
            { y: h / 2, val: (max + min) / 2 },
            { y: h - padY, val: min },
          ].map(
            (g) => svg`
              <line x1=${padL} y1=${g.y} x2=${w - padR} y2=${g.y} stroke="var(--faserf-border)" stroke-dasharray="4 4" />
              <text x=${padL - 8} y=${g.y + 4} text-anchor="end" fill="var(--faserf-text-muted)" font-size="11" style="font-variant-numeric:tabular-nums;">${fmt(g.val)}</text>
            `,
          )}
          <path d=${area} fill="url(#${gradId})" />
          <path d=${line} fill="none" stroke=${color} stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
          <line x1=${active.x} y1=${padY} x2=${active.x} y2=${h - padY} stroke=${color} stroke-opacity="0.45" stroke-dasharray="3 3" />
          <circle cx=${active.x} cy=${active.y} r="7" fill=${color} fill-opacity="0.18" />
          <circle cx=${active.x} cy=${active.y} r="4" fill=${color} stroke="var(--faserf-surface)" stroke-width="2" />
        </svg>
      `}
      <div style="display:flex;justify-content:space-between;font-size:var(--faserf-text-xs,0.75rem);color:var(--faserf-text-muted);margin-top:4px;padding-left:${padL}px;">
        <span>${fmtValue(valid[0].label ?? valid[0].x)}</span>
        <span>${fmtValue(valid[Math.floor(valid.length / 2)].label ?? valid[Math.floor(valid.length / 2)].x)}</span>
        <span>${fmtValue(valid[valid.length - 1].label ?? valid[valid.length - 1].x)}</span>
      </div>
    </div>
  `;
}

export interface DonutChartOptions {
  title?: string;
  centerLabel?: string;
  centerValue?: string;
  selectedIndex?: number | null;
  size?: number;
  emptyHeading?: string;
  formatValue?: (v: number) => string;
  onSelect?: (index: number | null) => void;
}

export function renderDonutChartSvg(
  segments: ReadonlyArray<DonutSegment>,
  opts: DonutChartOptions = {},
): TemplateResult {
  const positive = segments.filter((s) => typeof s.value === "number" && Number.isFinite(s.value) && s.value > 0);
  const total = positive.reduce((sum, s) => sum + s.value, 0);
  if (total <= 0) {
    return html`<faserf-empty-state heading=${opts.emptyHeading ?? "No allocation data yet"}></faserf-empty-state>`;
  }
  const size = opts.size ?? 164;
  const cx = size / 2;
  const cy = size / 2;
  const r = Math.max(24, size * 0.35);
  const circ = 2 * Math.PI * r;
  const fmt = opts.formatValue ?? ((v: number) => fmtNumber(v));
  const selIdx = opts.selectedIndex ?? null;
  const active = selIdx !== null && selIdx >= 0 && selIdx < positive.length ? positive[selIdx] : null;
  const cLabel = active ? active.label : (opts.centerLabel ?? "Total");
  const cValue = active
    ? `${fmt(active.value)} (${((active.value / total) * 100).toFixed(1)}%)`
    : (opts.centerValue ?? fmt(total));
  let offset = 0;

  return html`
    <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;">
      ${svg`
        <svg
          role="img"
          aria-label=${opts.title ?? "Distribution chart"}
          width=${size}
          height=${size}
          viewBox="0 0 ${size} ${size}"
          style="flex-shrink:0;cursor:${opts.onSelect ? "pointer" : "default"};"
          @click=${() => opts.onSelect?.(null)}
        >
          <circle cx=${cx} cy=${cy} r=${r} fill="none" stroke="var(--faserf-surface-2)" stroke-width="18" />
          ${positive.map((seg, i) => {
            const dash = (seg.value / total) * circ;
            const curOffset = offset;
            offset += dash;
            const isSel = selIdx === i;
            const dim = selIdx !== null && !isSel;
            const stroke = seg.color ?? CHART_PALETTE[i % CHART_PALETTE.length];
            return svg`
              <circle
                cx=${cx}
                cy=${cy}
                r=${r}
                fill="none"
                stroke=${stroke}
                stroke-width=${isSel ? 22 : 18}
                opacity=${dim ? 0.42 : 1}
                stroke-dasharray="${dash.toFixed(2)} ${(circ - dash).toFixed(2)}"
                stroke-dashoffset=${(-curOffset).toFixed(2)}
                transform="rotate(-90 ${cx} ${cy})"
                style="transition:stroke-width 160ms ease, opacity 160ms ease;"
                @click=${(e: Event) => {
                  e.stopPropagation();
                  opts.onSelect?.(isSel ? null : i);
                }}
              />
            `;
          })}
          <text x=${cx} y=${cy - 6} text-anchor="middle" fill="var(--faserf-text-muted)" font-size="11">${cLabel.slice(0, 18)}</text>
          <text x=${cx} y=${cy + 14} text-anchor="middle" fill="var(--faserf-text)" font-size="13" font-weight="700" style="font-variant-numeric:tabular-nums;">${cValue}</text>
        </svg>
      `}
      <div style="display:flex;flex-direction:column;gap:6px;flex:1 1 180px;min-width:0;">
        ${positive.map((seg, i) => {
          const isSel = selIdx === i;
          const color = seg.color ?? CHART_PALETTE[i % CHART_PALETTE.length];
          const pct = ((seg.value / total) * 100).toFixed(1);
          return html`
            <button
              type="button"
              style="display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:var(--faserf-tap-min,44px);padding:6px 10px;border-radius:var(--faserf-radius-sm,10px);border:1px solid ${isSel ? "var(--faserf-accent)" : "var(--faserf-border)"};background:${isSel ? "var(--faserf-accent-soft)" : "var(--faserf-surface-2)"};color:var(--faserf-text);font:inherit;font-size:var(--faserf-text-sm,0.875rem);cursor:pointer;text-align:left;"
              @click=${() => opts.onSelect?.(isSel ? null : i)}
            >
              <span style="display:inline-flex;align-items:center;gap:8px;min-width:0;">
                <span style="width:10px;height:10px;border-radius:999px;background:${color};flex-shrink:0;"></span>
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${seg.label}</span>
              </span>
              <span class="faserf-num" style="white-space:nowrap;font-weight:600;">
                ${fmt(seg.value)} <span style="color:var(--faserf-text-muted);font-weight:400;">(${pct}%)</span>
              </span>
            </button>
          `;
        })}
      </div>
    </div>
  `;
}

export interface BarComparisonOptions {
  maxItems?: number;
  defaultColor?: string;
  emptyHeading?: string;
  onSelect?: (label: string) => void;
}

export function renderBarComparison(
  items: ReadonlyArray<BarComparisonItem>,
  opts: BarComparisonOptions = {},
): TemplateResult {
  if (!items.length) {
    return html`<faserf-empty-state heading=${opts.emptyHeading ?? "No breakdown data available"}></faserf-empty-state>`;
  }
  const sliced = items.slice(0, opts.maxItems ?? 12);
  const maxVal = Math.max(...sliced.map((i) => Math.max(0, i.pct ?? i.value)), 1);
  return html`
    <div style="display:flex;flex-direction:column;gap:10px;">
      ${sliced.map((item) => {
        const ratio = Math.min(100, Math.max(0, ((item.pct ?? item.value) / maxVal) * 100));
        const color = item.color ?? opts.defaultColor ?? "var(--faserf-accent)";
        const valText = item.displayValue ?? fmtNumber(item.value);
        const pctText = item.pct !== undefined ? `${item.pct.toFixed(1)}%` : null;
        return html`
          <div
            role=${opts.onSelect ? "button" : "presentation"}
            tabindex=${opts.onSelect ? "0" : "-1"}
            style="display:flex;flex-direction:column;gap:4px;cursor:${opts.onSelect ? "pointer" : "default"};"
            @click=${() => opts.onSelect?.(item.label)}
            @keydown=${(e: KeyboardEvent) => {
              if (opts.onSelect && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                opts.onSelect(item.label);
              }
            }}
          >
            <div style="display:flex;justify-content:space-between;gap:8px;font-size:var(--faserf-text-sm,0.875rem);">
              <span>${item.label}</span>
              <span class="faserf-num">
                <strong>${valText}</strong>
                ${pctText ? html` <span style="color:var(--faserf-text-muted);">· ${pctText}</span>` : null}
              </span>
            </div>
            <div style="height:8px;border-radius:999px;background:var(--faserf-surface-2);overflow:hidden;">
              <div style="height:100%;width:${ratio.toFixed(1)}%;border-radius:999px;background:${color};transition:width 240ms var(--faserf-ease-emphasized);"></div>
            </div>
          </div>
        `;
      })}
    </div>
  `;
}
