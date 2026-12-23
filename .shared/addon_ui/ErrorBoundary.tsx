import { Component, type ErrorInfo, type ReactNode } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";
import type { FaserfLogger } from "@faserf/ui-core";
import { ErrorState } from "./UiCoreWrappers";

export interface ErrorBoundaryProps {
  children: ReactNode;
  name?: string;
  logger?: FaserfLogger;
  onError?: (error: Error, info: ErrorInfo) => void;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  componentStack: string;
  copied: boolean;
}

/**
 * React 19 ErrorBoundary rendering @faserf/ui-core ErrorState with copyable error digest & retry.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false,
    error: null,
    componentStack: "",
    copied: false,
  };

  public static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    const componentStack = info.componentStack ?? "";
    this.setState({ componentStack });
    this.props.logger?.error(error.message || "Unexpected rendering error", {
      source: `ErrorBoundary:${this.props.name ?? "App"}`,
      error_type: error.name,
      stack: [error.stack, componentStack].filter(Boolean).join("\n"),
      component: this.props.name ?? "App",
    });
    this.props.onError?.(error, info);
  }

  private readonly handleReset = () => {
    this.setState({ hasError: false, error: null, componentStack: "", copied: false });
  };

  private readonly handleCopy = async () => {
    const err = this.state.error;
    const digest = [
      `Component: ${this.props.name ?? "App"}`,
      `Error: ${err?.message ?? "Unknown error"}`,
      err?.stack ? `Stack:\n${err.stack}` : "",
      this.state.componentStack ? `ComponentStack:\n${this.state.componentStack}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");
    try {
      await navigator.clipboard?.writeText(digest);
      this.setState({ copied: true });
      window.setTimeout(() => this.setState({ copied: false }), 2000);
    } catch {
      // Clipboard unavailable in restricted WebView
    }
  };

  public override render(): ReactNode {
    if (!this.state.hasError || !this.state.error) {
      return this.props.children;
    }
    if (this.props.fallback) {
      return this.props.fallback(this.state.error, this.handleReset);
    }
    return (
      <div className="mx-auto my-6 max-w-xl px-4">
        <ErrorState
          heading={`Something went wrong${this.props.name ? ` in ${this.props.name}` : ""}`}
          message={this.state.error.message || "Unexpected rendering error."}
          retryLabel="Try Again"
          onRetry={this.handleReset}
        />
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-4 text-sm font-semibold text-[var(--faserf-text)] hover:border-[var(--faserf-border-strong)]"
          >
            <RefreshCw className="h-4 w-4" />
            Reload View
          </button>
          <button
            type="button"
            onClick={() => void this.handleCopy()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-4 text-sm font-semibold text-[var(--faserf-text)] hover:border-[var(--faserf-border-strong)]"
          >
            {this.state.copied ? <Check className="h-4 w-4 text-[var(--faserf-ok)]" /> : <Copy className="h-4 w-4" />}
            {this.state.copied ? "Copied Digest" : "Copy Error Digest"}
          </button>
        </div>
      </div>
    );
  }
}
