import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";
import { fmtValue } from "../format.js";

export type StatTrend = "neutral" | "ok" | "warn" | "err";

export class FaserfStat extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    .stat {
      display: flex;
      flex-direction: column;
      gap: var(--faserf-space-2xs, 0.25rem);
      padding: var(--faserf-space-md, 1rem);
      border-radius: var(--faserf-radius-md, 14px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
      background: var(--faserf-surface, rgba(20, 25, 35, 0.8));
    }
    .label {
      font-size: var(--faserf-text-xs, 0.78rem);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--faserf-text-muted, #94a3b8);
    }
    .value {
      font-size: var(--faserf-text-3xl, clamp(1.5rem, 3vw, 2.1rem));
      font-weight: 800;
      letter-spacing: -0.025em;
      font-variant-numeric: tabular-nums;
      color: var(--faserf-text, #f3f6fb);
    }
    .meta {
      display: flex;
      align-items: center;
      gap: var(--faserf-space-xs, 0.5rem);
      font-size: var(--faserf-text-xs, 0.8rem);
      color: var(--faserf-text-muted, #94a3b8);
    }
    .delta {
      font-weight: 700;
      padding: 2px 8px;
      border-radius: var(--faserf-radius-full, 999px);
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.14));
    }
    .delta.ok {
      color: var(--faserf-ok, #22c55e);
      background: var(--faserf-ok-soft, rgba(34, 197, 94, 0.14));
    }
    .delta.warn {
      color: var(--faserf-warn, #f59e0b);
      background: var(--faserf-warn-soft, rgba(245, 158, 11, 0.14));
    }
    .delta.err {
      color: var(--faserf-err, #ef4444);
      background: var(--faserf-err-soft, rgba(239, 68, 68, 0.14));
    }
  `;

  @property({ type: String }) label = "";
  @property({ type: String }) value = "";
  @property({ type: String }) delta = "";
  @property({ type: String }) trend: StatTrend = "neutral";
  @property({ type: String }) subtitle = "";

  override render() {
    return html`
      <div class="stat" data-faserf-stat>
        <div class="label">${this.label}</div>
        <div class="value">${fmtValue(this.value)}</div>
        ${this.delta || this.subtitle
          ? html`
              <div class="meta">
                ${this.delta ? html`<span class=${`delta ${this.trend}`}>${this.delta}</span>` : null}
                ${this.subtitle ? html`<span>${this.subtitle}</span>` : null}
              </div>
            `
          : null}
      </div>
    `;
  }
}

if (!customElements.get("faserf-stat")) {
  customElements.define("faserf-stat", FaserfStat);
}
