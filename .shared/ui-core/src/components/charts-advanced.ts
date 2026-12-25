/**
 * @faserf/ui-core advanced responsive SVG charts (v10.2):
 * - renderMultiSeriesAreaChart: multi-series line/area chart with optional zero baseline & scrubbing
 * - renderPairedBarChart: paired income/expense monthly bars with active callout
 * - renderStackedMonthlyBarChart: stacked monthly bars (e.g. dividend calendar)
 */
import { html, nothing, svg, type TemplateResult } from "lit";
import { fmtNumber } from "../format.js";
import { buildSmoothPath, CHART_PALETTE } from "./charts.js";
import "./states.js";

export interface MultiSeriesLine {
  id: string;
  label: string;
  color?: string;
  values: ReadonlyArray<number | null | undefined>;
  dashed?: boolean;
  area?: boolean;
}

export interface MultiSeriesAreaChartOptions {
  labels: ReadonlyArray<string>;
  series: ReadonlyArray<MultiSeriesLine>;
  width?: number;
  height?: number;
  title?: string;
  zeroBaseline?: boolean;
  emptyHeading?: string;
  formatValue?: (v: number) => string;
  activeIndex?: number | null;
  onHover?: (index: number | null) => void;
}

export function renderMultiSeriesAreaChart(opts: MultiSeriesAreaChartOptions): TemplateResult {
  const n = opts.labels.length;
  const visible = opts.series.filter((s) => s.values.some((v) => typeof v === "number" && Number.isFinite(v)));
  if (n < 2 || !visible.length) {
    return html`<faserf-empty-state heading=${opts.emptyHeading ?? "Not enough data points yet"}></faserf-empty-state>`;
  }
  const w = opts.width ?? 720;
  const h = opts.height ?? 200;
  const padL = 56;
  const padR = 12;
  const padY = 16;
  const plotW = w - padL - padR;
  const allVals: number[] = [];
  for (const s of visible) {
    for (const v of s.values) {
      if (typeof v === "number" && Number.isFinite(v)) allVals.push(v);
    }
  }
  if (opts.zeroBaseline) allVals.push(0);
  const min = Math.min(...allVals);
  const max = Math.max(...allVals);
  const span = max - min || 1;
  const fmt = opts.formatValue ?? ((v: number) => fmtNumber(v));
  const xAt = (i: number) => padL + (i / Math.max(1, n - 1)) * plotW;
  const yAt = (v: number) => h - ((v - min) / span) * (h - padY * 2) - padY;
  const idx = opts.activeIndex != null && opts.activeIndex >= 0 && opts.activeIndex < n ? opts.activeIndex : n - 1;
  const handleMove = (ev: PointerEvent | MouseEvent) => {
    if (!opts.onHover) return;
    const rect = (ev.currentTarget as SVGSVGElement).getBoundingClientRect();
    if (!rect.width) return;
    const relX = ((ev.clientX - rect.left) / rect.width) * w;
    opts.onHover(Math.round(Math.max(0, Math.min(1, (relX - padL) / plotW)) * (n - 1)));
  };
  return html`
    <div style="width:100%;min-width:0;">
      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:baseline;margin-bottom:8px;font-size:var(--faserf-text-sm,0.875rem);">
        <strong>${opts.labels[idx]}</strong>
        ${visible.map((s, si) => {
          const val = s.values[idx];
          const color = s.color ?? CHART_PALETTE[si % CHART_PALETTE.length];
          return html`<span class="faserf-num" style="display:inline-flex;align-items:center;gap:5px;">
            <span style="width:8px;height:8px;border-radius:999px;background:${color};"></span>
            <span style="color:var(--faserf-text-muted);">${s.label}:</span>
            <strong style="color:${color};">${typeof val === "number" && Number.isFinite(val) ? fmt(val) : "—"}</strong>
          </span>`;
        })}
      </div>
      ${svg`
        <svg role="img" aria-label=${opts.title ?? "Multi-series time chart"} viewBox="0 0 ${w} ${h}"
          style="width:100%;height:${h}px;display:block;touch-action:pan-y;"
          @pointermove=${handleMove} @mouseleave=${() => opts.onHover?.(null)}>
          ${[max, (max + min) / 2, min].map((gv) => svg`
            <line x1=${padL} y1=${yAt(gv)} x2=${w - padR} y2=${yAt(gv)} stroke="var(--faserf-border)" stroke-dasharray="4 4" />
            <text x=${padL - 8} y=${yAt(gv) + 4} text-anchor="end" fill="var(--faserf-text-muted)" font-size="11" style="font-variant-numeric:tabular-nums;">${fmt(gv)}</text>
          `)}
          ${opts.zeroBaseline && min < 0 && max > 0 ? svg`
            <line x1=${padL} y1=${yAt(0)} x2=${w - padR} y2=${yAt(0)} stroke="var(--faserf-text-muted)" stroke-opacity="0.7" stroke-dasharray="6 4" />
          ` : nothing}
          ${visible.map((s, si) => {
            const color = s.color ?? CHART_PALETTE[si % CHART_PALETTE.length];
            const pts = s.values
              .map((v, i) => (typeof v === "number" && Number.isFinite(v) ? { x: xAt(i), y: yAt(v) } : null))
              .filter((p): p is { x: number; y: number } => p !== null);
            if (pts.length < 2) return nothing;
            const path = buildSmoothPath(pts);
            const areaPath = `${path} L ${pts[pts.length - 1].x.toFixed(1)},${opts.zeroBaseline ? yAt(0).toFixed(1) : (h - padY).toFixed(1)} L ${pts[0].x.toFixed(1)},${opts.zeroBaseline ? yAt(0).toFixed(1) : (h - padY).toFixed(1)} Z`;
            return svg`
              ${s.area ? svg`<path d=${areaPath} fill=${color} fill-opacity="0.14" />` : nothing}
              <path d=${path} fill="none" stroke=${color} stroke-width="2.2" stroke-dasharray=${s.dashed ? "5 4" : "none"} stroke-linejoin="round" stroke-linecap="round" />
            `;
          })}
          <line x1=${xAt(idx)} y1=${padY} x2=${xAt(idx)} y2=${h - padY} stroke="var(--faserf-accent)" stroke-opacity="0.4" stroke-dasharray="3 3" />
        </svg>
      `}
      <div style="display:flex;justify-content:space-between;font-size:var(--faserf-text-xs,0.75rem);color:var(--faserf-text-muted);margin-top:4px;padding-left:${padL}px;">
        <span>${opts.labels[0]}</span>
        <span>${opts.labels[Math.floor(n / 2)]}</span>
        <span>${opts.labels[n - 1]}</span>
      </div>
    </div>
  `;
}

export interface PairedBarItem {
  label: string;
  primary: number;
  secondary: number;
  note?: string;
}

export interface PairedBarChartOptions {
  primaryLabel?: string;
  secondaryLabel?: string;
  primaryColor?: string;
  secondaryColor?: string;
  height?: number;
  emptyHeading?: string;
  formatValue?: (v: number) => string;
  activeIndex?: number | null;
  onSelect?: (index: number) => void;
}

export function renderPairedBarChart(
  items: ReadonlyArray<PairedBarItem>,
  opts: PairedBarChartOptions = {},
): TemplateResult {
  if (!items.length) {
    return html`<faserf-empty-state heading=${opts.emptyHeading ?? "No monthly data yet"}></faserf-empty-state>`;
  }
  const h = opts.height ?? 160;
  const maxVal = Math.max(...items.flatMap((i) => [Math.max(0, i.primary), Math.max(0, i.secondary)]), 1);
  const pCol = opts.primaryColor ?? "var(--faserf-ok)";
  const sCol = opts.secondaryColor ?? "var(--faserf-err)";
  const fmt = opts.formatValue ?? ((v: number) => fmtNumber(v));
  const activeIdx = opts.activeIndex != null && opts.activeIndex >= 0 && opts.activeIndex < items.length ? opts.activeIndex : items.length - 1;
  const cur = items[activeIdx];
  return html`
    <div style="width:100%;min-width:0;">
      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:baseline;margin-bottom:8px;font-size:var(--faserf-text-sm,0.875rem);">
        <strong>${cur.label}</strong>
        <span class="faserf-num" style="color:${pCol};">${opts.primaryLabel ?? "In"}: <strong>${fmt(cur.primary)}</strong></span>
        <span class="faserf-num" style="color:${sCol};">${opts.secondaryLabel ?? "Out"}: <strong>${fmt(cur.secondary)}</strong></span>
        ${cur.note ? html`<span style="color:var(--faserf-text-muted);font-size:var(--faserf-text-xs,0.75rem);">${cur.note}</span>` : nothing}
      </div>
      <div style="display:flex;align-items:flex-end;gap:10px;overflow-x:auto;padding:4px 2px 6px;height:${h + 24}px;">
        ${items.map((it, i) => {
          const ph = Math.max(2, Math.round((Math.max(0, it.primary) / maxVal) * h));
          const sh = Math.max(2, Math.round((Math.max(0, it.secondary) / maxVal) * h));
          const isAct = i === activeIdx;
          return html`
            <button type="button" @click=${() => opts.onSelect?.(i)}
              aria-label="${it.label}: ${fmt(it.primary)} / ${fmt(it.secondary)}"
              style="flex:1 0 38px;display:flex;flex-direction:column;align-items:center;gap:4px;background:${isAct ? "var(--faserf-surface-2)" : "transparent"};border:none;border-radius:8px;padding:4px;cursor:pointer;color:inherit;">
              <div style="display:flex;align-items:flex-end;gap:3px;height:${h}px;">
                <span style="width:10px;height:${ph}px;border-radius:4px 4px 0 0;background:${pCol};"></span>
                <span style="width:10px;height:${sh}px;border-radius:4px 4px 0 0;background:${sCol};"></span>
              </div>
              <span style="font-size:0.7rem;color:var(--faserf-text-muted);white-space:nowrap;">${it.label}</span>
            </button>
          `;
        })}
      </div>
    </div>
  `;
}

export interface StackedMonthBar {
  label: string;
  segments: ReadonlyArray<{ label: string; value: number; color?: string }>;
}

export function renderStackedMonthlyBarChart(
  items: ReadonlyArray<StackedMonthBar>,
  opts: { height?: number; emptyHeading?: string; formatValue?: (v: number) => string } = {},
): TemplateResult {
  if (!items.length) {
    return html`<faserf-empty-state heading=${opts.emptyHeading ?? "No monthly breakdown yet"}></faserf-empty-state>`;
  }
  const h = opts.height ?? 140;
  const totals = items.map((m) => m.segments.reduce((a, s) => a + Math.max(0, s.value), 0));
  const maxTot = Math.max(...totals, 1);
  const fmt = opts.formatValue ?? ((v: number) => fmtNumber(v));
  return html`
    <div style="display:flex;align-items:flex-end;gap:8px;overflow-x:auto;padding:4px 2px 6px;height:${h + 36}px;">
      ${items.map((m, mi) => {
        const tot = totals[mi];
        const barH = Math.max(tot > 0 ? 4 : 0, Math.round((tot / maxTot) * h));
        return html`
          <div style="flex:1 0 30px;display:flex;flex-direction:column;align-items:center;gap:4px;" title="${m.label}: ${fmt(tot)}">
            <span class="faserf-num" style="font-size:0.68rem;color:var(--faserf-text-muted);">${tot > 0 ? fmt(tot) : ""}</span>
            <div style="width:18px;height:${barH}px;display:flex;flex-direction:column-reverse;border-radius:4px 4px 0 0;overflow:hidden;background:var(--faserf-surface-2);">
              ${m.segments.map((seg, si) => {
                const pct = tot > 0 ? (Math.max(0, seg.value) / tot) * 100 : 0;
                const col = seg.color ?? CHART_PALETTE[si % CHART_PALETTE.length];
                return html`<span style="display:block;width:100%;height:${pct.toFixed(1)}%;background:${col};" title="${seg.label}: ${fmt(seg.value)}"></span>`;
              })}
            </div>
            <span style="font-size:0.7rem;color:var(--faserf-text-muted);white-space:nowrap;">${m.label}</span>
          </div>
        `;
      })}
    </div>
  `;
}
