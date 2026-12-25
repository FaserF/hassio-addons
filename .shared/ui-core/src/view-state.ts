/**
 * @faserf/ui-core unified async view state contract (v6).
 *
 * Every data view resolves into exactly one of four explicit states:
 *   `loading` (skeleton) | `empty` (faserf-empty-state) | `error` (faserf-error-state + retry) | `data`.
 *
 * Views using `resolveAsyncViewState`, `matchAsyncView`, or `renderAsyncView` cannot render
 * blank cards or raw `undefined`, `null`, `NaN`, `Invalid Date`, or `[object Object]`.
 */
import { html, type TemplateResult } from "lit";
import { errorMessage, isMissing } from "./format.js";
import "./components/states.js";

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
  /** Custom emptiness predicate. Defaults to null/undefined, empty array, empty string, or empty plain object. */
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

/** Resolve raw async fields `{ loading, error, data }` into a discriminated `AsyncViewState<T>`. */
export function resolveAsyncViewState<T>(input: AsyncViewInput<T> | AsyncViewState<T>): AsyncViewState<T> {
  if (isAsyncViewState<T>(input)) {
    if (input.status === "error") {
      return { ...input, message: input.message || errorMessage(input.error) };
    }
    return input;
  }
  if (input.loading) {
    return { status: "loading" };
  }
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

/** Framework-agnostic exhaustive matcher for `AsyncViewState<T>`. */
export function matchAsyncView<T, R>(
  input: AsyncViewState<T> | AsyncViewInput<T>,
  handlers: AsyncViewHandlers<T, R>,
): R {
  const state = resolveAsyncViewState(input);
  switch (state.status) {
    case "loading":
      return handlers.loading();
    case "error":
      return handlers.error(state.message, state);
    case "empty":
      return handlers.empty(state);
    case "data":
      return handlers.data(state.data);
  }
}

export interface RenderAsyncViewOptions<T> {
  renderData: (data: T) => TemplateResult | unknown;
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
}

/** Lit template helper enforcing the 4-state contract using `<faserf-skeleton>`, `<faserf-empty-state>`, and `<faserf-error-state>`. */
export function renderAsyncView<T>(
  input: AsyncViewState<T> | AsyncViewInput<T>,
  options: RenderAsyncViewOptions<T>,
): TemplateResult | unknown {
  return matchAsyncView(input, {
    loading: () => html`
      <faserf-skeleton
        .count=${options.skeletonCount ?? 3}
        .height=${options.skeletonHeight ?? "1.25rem"}
        .label=${options.skeletonLabel ?? "Loading…"}
      ></faserf-skeleton>
    `,
    error: (message, st) => html`
      <faserf-error-state
        .heading=${st.heading ?? options.errorHeading ?? "Something went wrong"}
        .message=${message}
        .retryLabel=${st.retryLabel ?? options.retryLabel ?? "Retry"}
        ?hide-retry=${!options.onRetry}
        @retry=${() => options.onRetry?.()}
      ></faserf-error-state>
    `,
    empty: (st) => html`
      <faserf-empty-state
        .heading=${st.heading ?? options.emptyHeading ?? "No data available"}
        .description=${st.description ?? options.emptyDescription ?? ""}
        .actionLabel=${st.actionLabel ?? options.emptyActionLabel ?? ""}
        @action=${() => options.onEmptyAction?.()}
      ></faserf-empty-state>
    `,
    data: (data) => options.renderData(data),
  });
}
