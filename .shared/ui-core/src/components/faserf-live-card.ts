import { LitElement, css, html, nothing } from "lit";
import { property } from "lit/decorators.js";
import type { ToastTone } from "./toast";

export type LiveCardVariant = "card" | "toast";

export interface LiveCardChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface LiveCardAction {
  id: string;
  label: string;
  tone?: "primary" | "danger" | "ghost";
}

export class FaserfLiveCard extends LitElement {
  static styles = css`
    :host {
      display: block;
      container-type: inline-size;
    }
    .shell {
      display: flex;
      flex-direction: column;
      gap: var(--faserf-space-xs, 0.5rem);
      padding: var(--faserf-space-md, 1rem) var(--faserf-space-lg, 1.25rem);
      border-radius: var(--faserf-radius-lg, 18px);
      border: 1px solid var(--faserf-glass-border, var(--faserf-border, rgba(127, 127, 127, 0.22)));
      background: var(--faserf-glass-bg, var(--faserf-surface, #18202c));
      color: var(--faserf-text, #f3f6fb);
      box-shadow: var(--faserf-shadow-2, 0 8px 28px rgba(0, 0, 0, 0.24));
      font-family: var(--faserf-font-sans, system-ui, sans-serif);
    }
    :host([variant="toast"]) .shell {
      padding: var(--faserf-space-xs, 0.5rem) var(--faserf-space-md, 1rem);
      border-radius: var(--faserf-radius-xl, 24px);
    }
    .shell.ok { border-color: color-mix(in oklch, var(--faserf-ok, #22c55e) 50%, transparent); }
    .shell.warn { border-color: color-mix(in oklch, var(--faserf-warn, #f59e0b) 50%, transparent); }
    .shell.err { border-color: color-mix(in oklch, var(--faserf-err, #ef4444) 55%, transparent); }
    .top, .pills, .progress-meta, .actions {
      display: flex;
      align-items: center;
      gap: var(--faserf-space-2xs, 0.25rem);
      flex-wrap: wrap;
    }
    .top, .progress-meta { justify-content: space-between; }
    .pill {
      display: inline-flex;
      align-items: center;
      padding: 2px var(--faserf-space-xs, 0.5rem);
      border-radius: var(--faserf-radius-full, 999px);
      font-size: var(--faserf-text-xs, 0.75rem);
      font-weight: 600;
      background: var(--faserf-accent-soft, rgba(99, 102, 241, 0.16));
      color: var(--faserf-accent-text, var(--faserf-text, #f3f6fb));
    }
    .pill.count {
      font-family: var(--faserf-font-mono, monospace);
      background: var(--faserf-warn-soft, rgba(245, 158, 11, 0.16));
      color: var(--faserf-warn, #f59e0b);
    }
    .pill.silent {
      background: var(--faserf-surface-3, rgba(127, 127, 127, 0.18));
      color: var(--faserf-text-muted, #94a3b8);
    }
    h3 { margin: 0; font-size: var(--faserf-text-base, 0.95rem); font-weight: 700; }
    .msg { margin: 0; font-size: var(--faserf-text-sm, 0.875rem); color: var(--faserf-text-muted, #cbd5e1); }
    .track {
      width: 100%;
      height: 6px;
      border-radius: var(--faserf-radius-full, 999px);
      background: var(--faserf-surface-3, rgba(127, 127, 127, 0.22));
      overflow: hidden;
    }
    .fill {
      height: 100%;
      border-radius: inherit;
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      transition: width 180ms ease;
    }
    .eta { font-family: var(--faserf-font-mono, monospace); font-size: var(--faserf-text-xs, 0.75rem); color: var(--faserf-text-muted, #94a3b8); }
    .details-box {
      padding: var(--faserf-space-xs, 0.5rem);
      border-radius: var(--faserf-radius-md, 12px);
      background: var(--faserf-surface-2, rgba(15, 23, 42, 0.5));
      font-size: var(--faserf-text-xs, 0.78rem);
      color: var(--faserf-text-muted, #94a3b8);
      white-space: pre-wrap;
    }
    .checklist { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
    .checklist label { display: flex; align-items: center; gap: var(--faserf-space-xs, 0.5rem); font-size: var(--faserf-text-sm, 0.85rem); cursor: pointer; }
    button {
      appearance: none;
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.12));
      color: var(--faserf-text, #f3f6fb);
      min-height: var(--faserf-tap-min, 44px);
      min-width: var(--faserf-tap-min, 44px);
      padding-inline: var(--faserf-space-sm, 0.75rem);
      border-radius: var(--faserf-radius-full, 999px);
      cursor: pointer;
      font: inherit;
      font-size: var(--faserf-text-xs, 0.78rem);
      font-weight: 600;
    }
    button.primary { background: var(--faserf-accent, oklch(0.58 0.17 265)); color: var(--faserf-on-accent, #0b1220); border-color: transparent; }
    button.danger { background: var(--faserf-err-soft, rgba(239, 68, 68, 0.16)); color: var(--faserf-err, #ef4444); }
    button.link { border: none; background: transparent; min-height: 32px; padding-inline: var(--faserf-space-2xs, 0.25rem); color: var(--faserf-accent-text, #38bdf8); }
    button:focus-visible { outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent)); outline-offset: 2px; }
  `;

  @property({ type: Boolean, reflect: true }) open = true;
  @property({ type: String, reflect: true }) variant: LiveCardVariant = "card";
  @property({ type: String, reflect: true }) tone: ToastTone = "info";
  @property({ type: String }) heading = "";
  @property({ type: String }) message = "";
  @property({ type: String }) badge = "";
  @property({ type: Number, attribute: "occurrence-count" }) occurrenceCount = 1;
  @property({ type: Number }) progress: number | null = null;
  @property({ type: String }) eta = "";
  @property({ type: String }) details = "";
  @property({ type: Boolean }) expanded = false;
  @property({ attribute: false }) checklist: LiveCardChecklistItem[] = [];
  @property({ type: Boolean, reflect: true }) silent = false;
  @property({ attribute: false }) actions: LiveCardAction[] = [];
  @property({ type: String, attribute: "undo-label" }) undoLabel = "";
  @property({ type: Boolean }) dismissible = true;

  private emit(name: string, detail?: unknown): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  override render() {
    if (!this.open) return nothing;
    const clamped = this.progress !== null && Number.isFinite(this.progress) ? Math.min(100, Math.max(0, this.progress)) : null;
    const liveMode = this.silent ? "off" : this.tone === "err" ? "assertive" : "polite";
    return html`
      <section class=${`shell ${this.tone}`} role=${this.silent ? "region" : "status"} aria-live=${liveMode} data-faserf-live-card>
        <div class="top">
          <div class="pills">
            ${this.badge ? html`<span class="pill" data-live-badge>${this.badge}</span>` : nothing}
            ${this.occurrenceCount > 1 ? html`<span class="pill count" data-occurrence-count>×${this.occurrenceCount}</span>` : nothing}
            ${this.silent ? html`<span class="pill silent" data-silent-indicator>Silent</span>` : nothing}
            ${this.heading ? html`<h3>${this.heading}</h3>` : nothing}
          </div>
          ${this.dismissible
            ? html`<button type="button" class="link" aria-label="Dismiss notification" data-dismiss-btn @click=${() => { this.open = false; this.emit("dismiss"); }}>✕</button>`
            : nothing}
        </div>
        ${this.message ? html`<p class="msg">${this.message}</p>` : nothing}
        ${clamped !== null || this.eta
          ? html`
              <div class="progress-wrap">
                <div class="progress-meta">
                  ${clamped !== null ? html`<span class="eta">${Math.round(clamped)}%</span>` : nothing}
                  ${this.eta ? html`<span class="eta" data-live-eta>${this.eta}</span>` : nothing}
                </div>
                ${clamped !== null
                  ? html`<div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(clamped)}><div class="fill" style=${`width:${clamped}%`}></div></div>`
                  : nothing}
              </div>
            `
          : nothing}
        ${this.checklist.length > 0
          ? html`
              <ul class="checklist" data-live-checklist>
                ${this.checklist.map((item) => html`
                  <li>
                    <label>
                      <input type="checkbox" .checked=${item.checked} @change=${(e: Event) => this.emit("checklist-toggle", { id: item.id, checked: (e.target as HTMLInputElement).checked })} />
                      <span>${item.label}</span>
                    </label>
                  </li>
                `)}
              </ul>
            `
          : nothing}
        ${this.details
          ? html`
              <div>
                <button type="button" class="link" aria-expanded=${String(this.expanded)} data-details-toggle @click=${() => { this.expanded = !this.expanded; this.emit("details-toggle", { expanded: this.expanded }); }}>
                  ${this.expanded ? "Hide details" : "Show details"}
                </button>
                ${this.expanded ? html`<div class="details-box" data-details-panel>${this.details}</div>` : nothing}
              </div>
            `
          : nothing}
        ${this.actions.length > 0 || this.undoLabel
          ? html`
              <div class="actions">
                ${this.undoLabel ? html`<button type="button" data-undo-btn @click=${() => this.emit("undo")}>${this.undoLabel}</button>` : nothing}
                ${this.actions.map((act) => html`
                  <button type="button" class=${act.tone ?? ""} data-action-id=${act.id} @click=${() => this.emit("live-action", { actionId: act.id })}>${act.label}</button>
                `)}
              </div>
            `
          : nothing}
      </section>
    `;
  }
}

if (!customElements.get("faserf-live-card")) {
  customElements.define("faserf-live-card", FaserfLiveCard);
}
