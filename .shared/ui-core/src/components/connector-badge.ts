import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";

export type ConnectorStatus =
  | "connected"
  | "degraded"
  | "auth_required"
  | "discovering"
  | "unconfigured";

const STATUS_META: Record<ConnectorStatus, { label: string; icon: string; tone: string }> = {
  connected: { label: "Connected", icon: "●", tone: "ok" },
  degraded: { label: "Degraded", icon: "◐", tone: "warn" },
  auth_required: { label: "Auth Required", icon: "!", tone: "err" },
  discovering: { label: "Discovering…", icon: "○", tone: "info" },
  unconfigured: { label: "Not Linked", icon: "○", tone: "muted" },
};

/**
 * Semantic peer connector status pill for cross-repo FaserF ecosystem links.
 * Dispatches `connect` or `reauth` CustomEvents when interactive action is invoked.
 */
export class FaserfConnectorBadge extends LitElement {
  static styles = css`
    :host {
      display: inline-block;
      max-width: 100%;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: var(--faserf-space-xs, 0.5rem);
      max-width: 100%;
      padding: 0.35rem 0.75rem;
      border-radius: var(--faserf-radius-full, 999px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.28));
      background: var(--faserf-surface, rgba(25, 32, 46, 0.92));
      color: var(--faserf-text, #f3f6fb);
      font-size: var(--faserf-text-xs, 0.78rem);
      line-height: 1.25;
      vertical-align: middle;
    }
    .badge.ok {
      border-color: color-mix(in oklch, var(--faserf-ok, #22c55e) 42%, transparent);
      background: var(--faserf-ok-soft, rgba(34, 197, 94, 0.12));
    }
    .badge.warn {
      border-color: color-mix(in oklch, var(--faserf-warn, #f59e0b) 45%, transparent);
      background: var(--faserf-warn-soft, rgba(245, 158, 11, 0.12));
    }
    .badge.err {
      border-color: color-mix(in oklch, var(--faserf-err, #ef4444) 48%, transparent);
      background: var(--faserf-err-soft, rgba(239, 68, 68, 0.12));
    }
    .badge.info {
      border-color: color-mix(in oklch, var(--faserf-info, #38bdf8) 45%, transparent);
      background: var(--faserf-info-soft, rgba(56, 189, 248, 0.12));
    }
    .dot {
      font-size: 0.7rem;
      font-weight: 800;
      flex: 0 0 auto;
    }
    .ok .dot {
      color: var(--faserf-ok, #22c55e);
    }
    .warn .dot {
      color: var(--faserf-warn, #f59e0b);
    }
    .err .dot {
      color: var(--faserf-err, #ef4444);
    }
    .info .dot {
      color: var(--faserf-info, #38bdf8);
    }
    .muted .dot {
      color: var(--faserf-text-muted, #94a3b8);
    }
    .label {
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .meta {
      color: var(--faserf-text-muted, #94a3b8);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .action,
    a.link {
      appearance: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: var(--faserf-tap-min, 44px);
      min-width: var(--faserf-tap-min, 44px);
      margin-block: -0.35rem;
      margin-inline-end: -0.5rem;
      padding: 0 0.7rem;
      border: 1px solid var(--faserf-border-strong, rgba(127, 127, 127, 0.35));
      border-radius: var(--faserf-radius-full, 999px);
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.16));
      color: var(--faserf-text, #f3f6fb);
      font: inherit;
      font-size: var(--faserf-text-xs, 0.76rem);
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      white-space: nowrap;
    }
    .action:hover,
    a.link:hover {
      border-color: var(--faserf-accent, oklch(0.58 0.17 265));
    }
    .action:focus-visible,
    a.link:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
  `;

  @property({ type: String }) service = "";
  @property({ type: String }) label = "";
  @property({ type: String }) status: ConnectorStatus = "unconfigured";
  @property({ type: Number, attribute: "latency-ms" }) latencyMs?: number;
  @property({ type: String }) href = "";
  @property({ type: String, attribute: "action-label" }) actionLabel = "";

  private _emit(eventName: "connect" | "reauth"): void {
    this.dispatchEvent(
      new CustomEvent(eventName, {
        bubbles: true,
        composed: true,
        detail: { service: this.service, status: this.status, href: this.href },
      }),
    );
  }

  override render() {
    const meta = STATUS_META[this.status] ?? STATUS_META.unconfigured;
    const displayLabel = this.label || this.service || "Service";
    const showLatency =
      typeof this.latencyMs === "number" && Number.isFinite(this.latencyMs) && this.latencyMs >= 0;
    const defaultAction =
      this.status === "auth_required"
        ? "Re-auth"
        : this.status === "unconfigured"
          ? "Connect"
          : this.href
            ? "Open"
            : "";
    const resolvedAction = this.actionLabel || defaultAction;
    const eventName = this.status === "auth_required" ? "reauth" : "connect";

    return html`
      <span
        class=${`badge ${meta.tone}`}
        role="status"
        data-faserf-connector=${this.service || displayLabel}
        data-status=${this.status}
      >
        <span class="dot" aria-hidden="true">${meta.icon}</span>
        <span class="label">${displayLabel}</span>
        <span class="meta">${meta.label}${showLatency ? ` · ${Math.round(this.latencyMs!)}ms` : ""}</span>
        ${resolvedAction && this.href && this.status === "connected"
          ? html`<a class="link" href=${this.href}>${resolvedAction}</a>`
          : resolvedAction
            ? html`
                <button type="button" class="action" @click=${() => this._emit(eventName)}>
                  ${resolvedAction}
                </button>
              `
            : null}
      </span>
    `;
  }
}

if (!customElements.get("faserf-connector-badge")) {
  customElements.define("faserf-connector-badge", FaserfConnectorBadge);
}
