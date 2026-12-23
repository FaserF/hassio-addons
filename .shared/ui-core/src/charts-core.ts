/**
 * Pure non-Lit SVG chart geometry helpers for @faserf/ui-core/pure.
 */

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
    return `M ${pts[0]!.x.toFixed(1)},${pts[0]!.y.toFixed(1)} L ${pts[1]!.x.toFixed(1)},${pts[1]!.y.toFixed(1)}`;
  }
  const dx: number[] = new Array(n - 1);
  const d: number[] = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1]!.x - pts[i]!.x;
    d[i] = dx[i] !== 0 ? (pts[i + 1]!.y - pts[i]!.y) / dx[i]! : 0;
  }
  const m: number[] = new Array(n);
  m[0] = d[0]!;
  m[n - 1] = d[n - 2]!;
  for (let i = 1; i < n - 1; i++) {
    m[i] = d[i - 1]! * d[i]! <= 0 ? 0 : (d[i - 1]! + d[i]!) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(d[i]!) < 1e-12) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const alpha = m[i]! / d[i]!;
    const beta = m[i + 1]! / d[i]!;
    const sq = alpha * alpha + beta * beta;
    if (sq > 9) {
      const tau = 3 / Math.sqrt(sq);
      m[i] = tau * alpha * d[i]!;
      m[i + 1] = tau * beta * d[i]!;
    }
  }
  let path = `M ${pts[0]!.x.toFixed(1)},${pts[0]!.y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i]! / 3;
    const c1x = pts[i]!.x + h;
    const c1y = pts[i]!.y + m[i]! * h;
    const c2x = pts[i + 1]!.x - h;
    const c2y = pts[i + 1]!.y - m[i + 1]! * h;
    path += ` C ${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${pts[i + 1]!.x.toFixed(1)},${pts[i + 1]!.y.toFixed(1)}`;
  }
  return path;
}
