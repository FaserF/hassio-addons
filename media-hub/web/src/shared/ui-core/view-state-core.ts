/**
 * Pure non-Lit async view state types and resolvers for @faserf/ui-core/pure.
 */
import { errorMessage, isMissing } from "./format";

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
    return Object.keys(value as Record<string, unknown>).length === 0;
  }
  return false;
}

export function resolveAsyncViewState<T>(input: AsyncViewInput<T> | AsyncViewState<T>): AsyncViewState<T> {
  if (isAsyncViewState<T>(input)) {
    if (input.status === "error") {
      return { ...input, message: input.message || errorMessage(input.error) };
    }
    return input;
  }
  if (input.loading) return { status: "loading" };
  if (input.error !== null && input.error !== undefined && input.error !== "") {
    return {
      status: "error",
      error: input.error,
      message: errorMessage(input.error),
      heading: input.errorHeading,
      retryLabel: input.retryLabel,
    };
  }
  const data = input.data;
  if (data === null || data === undefined) {
    return {
      status: "empty",
      heading: input.emptyHeading,
      description: input.emptyDescription,
      actionLabel: input.emptyActionLabel,
    };
  }
  const empty = input.isEmpty ? input.isEmpty(data) : defaultIsEmpty(data);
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

export type StatusBannerMode = "online" | "offline" | "connecting" | "retrying" | "update";
export type ToastTone = "info" | "ok" | "warn" | "err";
export type StatTrend = "up" | "down" | "flat" | "neutral";

export interface FaserfDataTableColumn<T = Record<string, unknown>> {
  key: string;
  label: string;
  sortable?: boolean;
  align?: "left" | "center" | "right";
  render?: (row: T) => unknown;
}

export function matchAsyncView<T, R>(
  state: AsyncViewState<T> | AsyncViewInput<T>,
  handlers: AsyncViewHandlers<T, R>,
): R {
  const resolved = resolveAsyncViewState(state);
  switch (resolved.status) {
    case "loading":
      return handlers.loading();
    case "empty":
      return handlers.empty(resolved);
    case "error":
      return handlers.error(resolved.message, resolved);
    case "data":
      return handlers.data(resolved.data);
  }
}
