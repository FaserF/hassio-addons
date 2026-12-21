import { LitElement, css, html } from "lit";
import { property, state } from "lit/decorators.js";

export type StatusBannerMode = "hidden" | "offline" | "update" | "offline-ready" | "info";

export class FaserfStatusBanner extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    .banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--faserf-space-sm, 0.75rem);
      padding: var(--faserf-space-sm, 0.75rem) var(--faserf-space-md, 1rem);
      border-radius: var(--faserf-radius-md, 14px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, #18202c);
      color: var(--faserf-text, #f3f6fb);
      box-shadow: var(--faserf-shadow-2, 0 8px 28px rgba(0, 0, 0, 0.2));
      font-size: var(--faserf-text-sm, 0.875rem);
    }
    .banner.warn {
      border-color: color-mix(in oklch, var(--faserf-warn, #f59e0b) 45%, transparent);
      background: var(--faserf-warn-soft, rgba(245, 158, 11, 0.12));
    }
    .banner.ok {
      border-color: color-mix(in oklch, var(--faserf-ok, #22c55e) 45%, transparent);
      background: var(--faserf-ok-soft, rgba(34, 197, 94, 0.12));
    }
    .banner.info {
      border-color: color-mix(in oklch, var(--faserf-info, var(--faserf-accent)) 45%, transparent);
      background: var(--faserf-info-soft, var(--faserf-accent-soft));
    }
    .actions {
      display: flex;
      align-items: center;
      gap: var(--faserf-space-xs, 0.5rem);
    }
    button {
      appearance: none;
      min-height: var(--faserf-tap-min, 44px);
      padding: 0 var(--faserf-space-md, 1rem);
      border-radius: var(--faserf-radius-full, 999px);
      border: 1px solid var(--faserf-border-strong, rgba(127, 127, 127, 0.35));
      background: var(--faserf-surface, transparent);
      color: var(--faserf-text, #f3f6fb);
      font: inherit;
      font-size: var(--faserf-text-xs, 0.8rem);
      font-weight: 600;
      cursor: pointer;
    }
    button.primary {
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      color: var(--faserf-on-accent, #ffffff);
      border-color: transparent;
    }
    button:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
  `;

  @property({ type: String }) mode: StatusBannerMode = "hidden";
  @property({ type: String }) message = "";
  @property({ type: Boolean, attribute: "auto-listen" }) autoListen = true;

  @state() private _updateCallback: (() => void) | null = null;

  private _onNeedRefresh = (e: Event) => {
    const detail = (e as CustomEvent<{ updateSW?: () => void; message?: string }>).detail;
    this._updateCallback = typeof detail?.updateSW === "function" ? detail.updateSW : null;
    this.mode = "update";
    this.message = detail?.message ?? "A new version is available.";
  };

  private _onOfflineReady = (e: Event) => {
    const detail = (e as CustomEvent<{ message?: string }>).detail;
    this.mode = "offline-ready";
    this.message = detail?.message ?? "App is ready to work offline.";
  };

  private _onOffline = () => {
    this.mode = "offline";
    this.message = "You are offline. Changes will sync when reconnected.";
  };

  private _onOnline = () => {
    if (this.mode === "offline") {
      this.mode = "hidden";
    }
  };

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.autoListen && typeof globalThis.window !== "undefined") {
      globalThis.window.addEventListener("faserf:sw-need-refresh", this._onNeedRefresh);
      globalThis.window.addEventListener("faserf:sw-offline-ready", this._onOfflineReady);
      globalThis.window.addEventListener("offline", this._onOffline);
      globalThis.window.addEventListener("online", this._onOnline);
      if (typeof globalThis.navigator !== "undefined" && globalThis.navigator.onLine === false && this.mode === "hidden") {
        this._onOffline();
      }
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (typeof globalThis.window !== "undefined") {
      globalThis.window.removeEventListener("faserf:sw-need-refresh", this._onNeedRefresh);
      globalThis.window.removeEventListener("faserf:sw-offline-ready", this._onOfflineReady);
      globalThis.window.removeEventListener("offline", this._onOffline);
      globalThis.window.removeEventListener("online", this._onOnline);
    }
  }

  private _onReload(): void {
    if (this._updateCallback) {
      this._updateCallback();
    } else {
      globalThis.location?.reload();
    }
    this.dispatchEvent(new CustomEvent("reload", { bubbles: true, composed: true }));
  }

  private _onDismiss(): void {
    this.mode = "hidden";
    this.dispatchEvent(new CustomEvent("dismiss", { bubbles: true, composed: true }));
  }

  override render() {
    if (this.mode === "hidden") return null;
    const tone =
      this.mode === "offline"
        ? "warn"
        : this.mode === "offline-ready"
          ? "ok"
          : "info";
    const text =
      this.message ||
      (this.mode === "offline"
        ? "You are currently offline."
        : this.mode === "update"
          ? "A new version is available."
          : "App is ready to work offline.");
    return html`
      <div class=${`banner ${tone}`} role="status" aria-live="polite" data-faserf-status-banner=${this.mode}>
        <span>${text}</span>
        <div class="actions">
          ${this.mode === "update"
            ? html`<button type="button" class="primary" @click=${this._onReload}>Reload</button>`
            : null}
          <button type="button" aria-label="Dismiss status message" @click=${this._onDismiss}>Dismiss</button>
        </div>
      </div>
    `;
  }
}

if (!customElements.get("faserf-status-banner")) {
  customElements.define("faserf-status-banner", FaserfStatusBanner);
}
