import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";

export type ToastTone = "info" | "ok" | "warn" | "err";

export class FaserfToast extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    .toast {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--faserf-space-sm, 0.75rem);
      padding: var(--faserf-space-xs, 0.5rem) var(--faserf-space-md, 1rem);
      border-radius: var(--faserf-radius-full, 999px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, #18202c);
      color: var(--faserf-text, #f3f6fb);
      box-shadow: var(--faserf-shadow-3, 0 18px 44px rgba(0, 0, 0, 0.35));
      font-size: var(--faserf-text-sm, 0.875rem);
    }
    .toast.ok {
      border-color: color-mix(in oklch, var(--faserf-ok, #22c55e) 50%, transparent);
    }
    .toast.warn {
      border-color: color-mix(in oklch, var(--faserf-warn, #f59e0b) 50%, transparent);
    }
    .toast.err {
      border-color: color-mix(in oklch, var(--faserf-err, #ef4444) 50%, transparent);
    }
    .actions {
      display: flex;
      align-items: center;
      gap: var(--faserf-space-2xs, 0.25rem);
    }
    button {
      appearance: none;
      border: none;
      background: transparent;
      color: var(--faserf-text, #f3f6fb);
      min-width: var(--faserf-tap-min, 44px);
      min-height: var(--faserf-tap-min, 44px);
      padding-inline: var(--faserf-space-xs, 0.5rem);
      border-radius: var(--faserf-radius-full, 999px);
      cursor: pointer;
      font: inherit;
      font-weight: 600;
    }
    button:hover {
      background: var(--faserf-surface-3, rgba(127, 127, 127, 0.14));
    }
    button:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
  `;

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String }) message = "";
  @property({ type: String }) tone: ToastTone = "info";
  @property({ type: String, attribute: "action-label" }) actionLabel = "";

  override render() {
    if (!this.open || !this.message) return null;
    return html`
      <div class=${`toast ${this.tone}`} role="status" aria-live="polite" data-faserf-toast>
        <span>${this.message}</span>
        <div class="actions">
          ${this.actionLabel
            ? html`
                <button
                  type="button"
                  @click=${() =>
                    this.dispatchEvent(new CustomEvent("action", { bubbles: true, composed: true }))}
                >
                  ${this.actionLabel}
                </button>
              `
            : null}
          <button
            type="button"
            aria-label="Dismiss notification"
            @click=${() => {
              this.open = false;
              this.dispatchEvent(new CustomEvent("dismiss", { bubbles: true, composed: true }));
            }}
          >
            ✕
          </button>
        </div>
      </div>
    `;
  }
}

if (!customElements.get("faserf-toast")) {
  customElements.define("faserf-toast", FaserfToast);
}
