import { createElement, useEffect, useRef, type ReactNode } from "react";
import "@faserf/ui-core";
import {
  matchAsyncView,
  type AsyncViewInput,
  type AsyncViewState,
  type FaserfDataTableColumn,
  type FaserfThemePreference,
  type FaserfThemeState,
  type StatTrend,
  type StatusBannerMode,
  type ToastTone,
  SpoilerVeilEngine,
  AmbientRibbonEngine,
  type RibbonOptions,
  type SpoilerVeilOptions,
} from "@faserf/ui-core";

export { SpoilerVeilEngine, AmbientRibbonEngine, type RibbonOptions, type SpoilerVeilOptions };

export interface ThemeSwitchProps {
  theme?: FaserfThemePreference;
  oled?: boolean;
  hideOled?: boolean;
  onChange?: (state: FaserfThemeState) => void;
}

export function ThemeSwitch({ theme, oled, hideOled, onChange }: ThemeSwitchProps) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !onChange) return;
    const handler = (e: Event) => onChange((e as CustomEvent<FaserfThemeState>).detail);
    el.addEventListener("change", handler);
    return () => el.removeEventListener("change", handler);
  }, [onChange]);
  return createElement("faserf-theme-switch", {
    ref,
    theme,
    oled: oled || undefined,
    "hide-oled": hideOled || undefined,
  });
}

export interface EmptyStateProps {
  heading?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  children?: ReactNode;
}

export function EmptyState({ heading, description, actionLabel, onAction, children }: EmptyStateProps) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !onAction) return;
    const handler = () => onAction();
    el.addEventListener("action", handler);
    return () => el.removeEventListener("action", handler);
  }, [onAction]);
  return createElement(
    "faserf-empty-state",
    { ref, heading, description, "action-label": actionLabel },
    children,
  );
}

export interface ErrorStateProps {
  heading?: string;
  message?: string;
  retryLabel?: string;
  hideRetry?: boolean;
  onRetry?: () => void;
  children?: ReactNode;
}

export function ErrorState({ heading, message, retryLabel, hideRetry, onRetry, children }: ErrorStateProps) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !onRetry) return;
    const handler = () => onRetry();
    el.addEventListener("retry", handler);
    return () => el.removeEventListener("retry", handler);
  }, [onRetry]);
  return createElement(
    "faserf-error-state",
    { ref, heading, message, "retry-label": retryLabel, "hide-retry": hideRetry || undefined },
    children,
  );
}

export interface SkeletonProps {
  count?: number;
  height?: string;
  label?: string;
}

export function Skeleton({ count = 3, height = "1.25rem", label }: SkeletonProps) {
  return createElement("faserf-skeleton", { count, height, label });
}

export interface StatusBannerProps {
  mode?: StatusBannerMode;
  message?: string;
  autoListen?: boolean;
  onReload?: () => void;
  onDismiss?: () => void;
}

export function StatusBanner({ mode, message, autoListen = true, onReload, onDismiss }: StatusBannerProps) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handleReload = () => onReload?.();
    const handleDismiss = () => onDismiss?.();
    if (onReload) el.addEventListener("reload", handleReload);
    if (onDismiss) el.addEventListener("dismiss", handleDismiss);
    return () => {
      if (onReload) el.removeEventListener("reload", handleReload);
      if (onDismiss) el.removeEventListener("dismiss", handleDismiss);
    };
  }, [onReload, onDismiss]);
  return createElement("faserf-status-banner", {
    ref,
    mode,
    message,
    "auto-listen": autoListen,
  });
}

export interface CoreToastProps {
  open: boolean;
  message: string;
  tone?: ToastTone;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}

export function CoreToast({ open, message, tone = "info", actionLabel, onAction, onDismiss }: CoreToastProps) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handleAction = () => onAction?.();
    const handleDismiss = () => onDismiss?.();
    if (onAction) el.addEventListener("action", handleAction);
    if (onDismiss) el.addEventListener("dismiss", handleDismiss);
    return () => {
      if (onAction) el.removeEventListener("action", handleAction);
      if (onDismiss) el.removeEventListener("dismiss", handleDismiss);
    };
  }, [onAction, onDismiss]);
  return createElement("faserf-toast", {
    ref,
    open: open || undefined,
    message,
    tone,
    "action-label": actionLabel,
  });
}

export interface CardProps {
  heading?: string;
  subtitle?: string;
  interactive?: boolean;
  children?: ReactNode;
}

export function Card({ heading, subtitle, interactive, children }: CardProps) {
  return createElement(
    "faserf-card",
    { heading, subtitle, interactive: interactive || undefined },
    children,
  );
}

export interface StatProps {
  label: string;
  value: string;
  delta?: string;
  trend?: StatTrend;
  subtitle?: string;
}

export function Stat({ label, value, delta, trend = "neutral", subtitle }: StatProps) {
  return createElement("faserf-stat", { label, value, delta, trend, subtitle });
}

export interface DataTableProps {
  columns: FaserfDataTableColumn[];
  rows: Array<Record<string, unknown>>;
  loading?: boolean;
  error?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  caption?: string;
  onRetry?: () => void;
}

export function DataTable({
  columns,
  rows,
  loading = false,
  error = "",
  emptyTitle,
  emptyDescription,
  caption,
  onRetry,
}: DataTableProps) {
  const ref = useRef<(HTMLElement & { columns?: FaserfDataTableColumn[]; rows?: Array<Record<string, unknown>> }) | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.columns = columns;
    el.rows = rows;
  }, [columns, rows]);
  useEffect(() => {
    const el = ref.current;
    if (!el || !onRetry) return;
    const handler = () => onRetry();
    el.addEventListener("retry", handler);
    return () => el.removeEventListener("retry", handler);
  }, [onRetry]);
  return createElement("faserf-data-table", {
    ref,
    loading: loading || undefined,
    error,
    "empty-title": emptyTitle,
    "empty-description": emptyDescription,
    caption,
  });
}

export interface AsyncViewProps<T> {
  state: AsyncViewState<T> | AsyncViewInput<T>;
  onRetry?: () => void;
  onEmptyAction?: () => void;
  skeletonCount?: number;
  skeletonHeight?: string;
  skeletonLabel?: string;
  emptyHeading?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  errorHeading?: string;
  retryLabel?: string;
  children: (data: T) => ReactNode;
}

/** React wrapper enforcing the 4-state contract: Skeleton | EmptyState | ErrorState | data. */
export function AsyncView<T>({
  state,
  onRetry,
  onEmptyAction,
  skeletonCount = 3,
  skeletonHeight = "1.25rem",
  skeletonLabel = "Loading…",
  emptyHeading,
  emptyDescription,
  emptyActionLabel,
  errorHeading,
  retryLabel,
  children,
}: AsyncViewProps<T>): ReactNode {
  return matchAsyncView<T, ReactNode>(state, {
    loading: () => createElement(Skeleton, { count: skeletonCount, height: skeletonHeight, label: skeletonLabel }),
    error: (message, st) =>
      createElement(ErrorState, {
        heading: st.heading ?? errorHeading ?? "Something went wrong",
        message,
        retryLabel: st.retryLabel ?? retryLabel ?? "Retry",
        hideRetry: !onRetry,
        onRetry,
      }),
    empty: (st) =>
      createElement(EmptyState, {
        heading: st.heading ?? emptyHeading ?? "No data available",
        description: st.description ?? emptyDescription,
        actionLabel: st.actionLabel ?? emptyActionLabel,
        onAction: onEmptyAction,
      }),
    data: (data) => children(data),
  });
}
