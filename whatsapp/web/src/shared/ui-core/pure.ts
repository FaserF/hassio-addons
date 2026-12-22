/**
 * Pure TypeScript entry for @faserf/ui-core (zero Lit dependency).
 * Used by React add-on SPAs (whatsapp/web, media-hub/web) via tsconfig/vite alias.
 */
export * from "./theme";
export * from "./format";
import { errorMessage, isMissing } from "./format";

export type StatTrend = "up" | "down" | "flat" | "neutral";
export type StatusBannerMode = "offline" | "reconnecting" | "stale" | "info" | "warning" | "error";
export type ToastTone = "info" | "success" | "warning" | "error";
export interface FaserfDataTableColumn<T = Record<string, unknown>> {
  key: string;
  label: string;
  align?: "left" | "right" | "center";
  sortable?: boolean;
  width?: string;
  render?: (row: T) => unknown;
}

export const CHART_PALETTE = [
  "var(--faserf-accent)",
  "var(--faserf-ok)",
  "var(--faserf-info)",
  "var(--faserf-warn)",
  "var(--faserf-err)",
  "var(--faserf-accent-300)",
] as const;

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
  if (pts.length < 2) return "";
  if (pts.length === 2) {
    return `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)},${pts[1].y.toFixed(1)}`;
  }
  let d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

export type AsyncViewStatus = "loading" | "empty" | "error" | "data";

export type AsyncViewState<T> =
  | { status: "loading" }
  | { status: "empty"; heading?: string; description?: string; actionLabel?: string }
  | { status: "error"; error: unknown; message: string; heading?: string; retryLabel?: string }
  | { status: "data"; data: T };

export interface AsyncViewInput<T> {
  loading?: boolean;
  error?: unknown;
  data?: T | null | undefined;
  isEmpty?: (data: T) => boolean;
  emptyHeading?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  errorHeading?: string;
  retryLabel?: string;
}

export function isAsyncViewState<T>(value: unknown): value is AsyncViewState<T> {
  if (!value || typeof value !== "object") return false;
  const status = (value as { status?: unknown }).status;
  return status === "loading" || status === "empty" || status === "error" || status === "data";
}

function defaultIsEmpty(value: unknown): boolean {
  if (isMissing(value)) return true;
  if (Array.isArray(value)) return value.length === 0;
  if (value instanceof Map || value instanceof Set) return value.size === 0;
  if (typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.keys(value as object).length === 0;
  }
  return false;
}

export function resolveAsyncViewState<T>(input: AsyncViewInput<T>): AsyncViewState<T> {
  if (input.loading) return { status: "loading" };
  if (input.error !== undefined && input.error !== null && input.error !== false) {
    return {
      status: "error",
      error: input.error,
      message: errorMessage(input.error),
      heading: input.errorHeading,
      retryLabel: input.retryLabel,
    };
  }
  const data = input.data;
  const empty =
    data === undefined ||
    data === null ||
    (input.isEmpty ? input.isEmpty(data) : defaultIsEmpty(data));
  if (empty) {
    return {
      status: "empty",
      heading: input.emptyHeading,
      description: input.emptyDescription,
      actionLabel: input.emptyActionLabel,
    };
  }
  return { status: "data", data };
}

export interface AsyncViewHandlers<T, R> {
  loading: () => R;
  empty: (state: Extract<AsyncViewState<T>, { status: "empty" }>) => R;
  error: (message: string, state: Extract<AsyncViewState<T>, { status: "error" }>) => R;
  data: (data: T) => R;
}

export function matchAsyncView<T, R>(
  input: AsyncViewState<T> | AsyncViewInput<T>,
  handlers: AsyncViewHandlers<T, R>,
): R {
  const state = isAsyncViewState<T>(input) ? input : resolveAsyncViewState(input);
  switch (state.status) {
    case "loading":
      return handlers.loading();
    case "empty":
      return handlers.empty(state);
    case "error":
      return handlers.error(state.message, state);
    case "data":
      return handlers.data(state.data);
  }
}
