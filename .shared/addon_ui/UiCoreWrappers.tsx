import { createElement, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import "@faserf/ui-core";
import {
  createSubmitGuard,
  matchAsyncView,
  type AsyncViewInput,
  type AsyncViewState,
  type ConnectorStatus,
  type DiscoveredPeer,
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

export interface ConnectorStatusBadgeProps {
  service: string;
  label?: string;
  status: ConnectorStatus;
  latencyMs?: number;
  href?: string;
  actionLabel?: string;
  onConnect?: (detail: { service: string; status: ConnectorStatus; href: string }) => void;
  onReauth?: (detail: { service: string; status: ConnectorStatus; href: string }) => void;
}

export function ConnectorStatusBadge({
  service,
  label,
  status,
  latencyMs,
  href,
  actionLabel,
  onConnect,
  onReauth,
}: ConnectorStatusBadgeProps) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handleConnect = (e: Event) => onConnect?.((e as CustomEvent).detail);
    const handleReauth = (e: Event) => onReauth?.((e as CustomEvent).detail);
    if (onConnect) el.addEventListener("connect", handleConnect);
    if (onReauth) el.addEventListener("reauth", handleReauth);
    return () => {
      if (onConnect) el.removeEventListener("connect", handleConnect);
      if (onReauth) el.removeEventListener("reauth", handleReauth);
    };
  }, [onConnect, onReauth]);
  return createElement("faserf-connector-badge", {
    ref,
    service,
    label,
    status,
    "latency-ms": latencyMs,
    href,
    "action-label": actionLabel,
  });
}

export interface PeerOnboardingCardProps {
  peers: DiscoveredPeer[];
  scanning?: boolean;
  heading?: string;
  description?: string;
  allowManual?: boolean;
  onRefresh?: () => void;
  onPair?: (peer: DiscoveredPeer) => void;
  onReauth?: (peer: DiscoveredPeer) => void;
  onManualConnect?: (baseUrl: string) => void;
}

export function PeerOnboardingCard({
  peers,
  scanning = false,
  heading,
  description,
  allowManual = true,
  onRefresh,
  onPair,
  onReauth,
  onManualConnect,
}: PeerOnboardingCardProps) {
  const ref = useRef<(HTMLElement & { peers?: DiscoveredPeer[] }) | null>(null);
  useEffect(() => {
    if (ref.current) ref.current.peers = peers;
  }, [peers]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const hRefresh = () => onRefresh?.();
    const hPair = (e: Event) => onPair?.((e as CustomEvent<DiscoveredPeer>).detail);
    const hReauth = (e: Event) => onReauth?.((e as CustomEvent<DiscoveredPeer>).detail);
    const hManual = (e: Event) =>
      onManualConnect?.((e as CustomEvent<{ base_url: string }>).detail.base_url);
    if (onRefresh) el.addEventListener("refresh", hRefresh);
    if (onPair) el.addEventListener("pair", hPair);
    if (onReauth) el.addEventListener("reauth", hReauth);
    if (onManualConnect) el.addEventListener("manual-connect", hManual);
    return () => {
      if (onRefresh) el.removeEventListener("refresh", hRefresh);
      if (onPair) el.removeEventListener("pair", hPair);
      if (onReauth) el.removeEventListener("reauth", hReauth);
      if (onManualConnect) el.removeEventListener("manual-connect", hManual);
    };
  }, [onRefresh, onPair, onReauth, onManualConnect]);
  return createElement("faserf-peer-onboarding", {
    ref,
    scanning: scanning || undefined,
    heading,
    description,
    "allow-manual": allowManual,
  });
}

/** React hook preventing duplicate async submissions on rapid clicks. */
export function useSubmitGuard() {
  const guardRef = useRef(createSubmitGuard());
  const [busy, setBusy] = useState(false);
  const run = useCallback(async <T,>(task: () => Promise<T>, button?: HTMLButtonElement | null) => {
    if (guardRef.current.busy) return undefined;
    setBusy(true);
    try {
      return await guardRef.current.run(task, button);
    } finally {
      setBusy(false);
    }
  }, []);
  return { busy, run };
}
