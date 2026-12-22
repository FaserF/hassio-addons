import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";
import {
  applyTheme,
  getStoredThemeState,
  watchSystemTheme,
  type FaserfThemePreference,
  type FaserfThemeState,
} from "../theme";

export class FaserfThemeSwitch extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--faserf-space-xs, 0.5rem);
      flex-wrap: wrap;
    }
    .group {
      display: inline-flex;
      align-items: center;
      padding: 3px;
      border-radius: var(--faserf-radius-full, 999px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.1));
      gap: 2px;
    }
    button {
      appearance: none;
      border: 1px solid transparent;
      background: transparent;
      color: var(--faserf-text-muted, #94a3b8);
      font: inherit;
      font-size: var(--faserf-text-xs, 0.78rem);
      font-weight: 600;
      min-height: var(--faserf-tap-min, 44px);
      min-width: var(--faserf-tap-min, 44px);
      padding: 0 var(--faserf-space-sm, 0.75rem);
      border-radius: var(--faserf-radius-full, 999px);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition:
        background-color var(--faserf-duration-fast, 140ms) var(--faserf-ease-standard, ease),
        color var(--faserf-duration-fast, 140ms) var(--faserf-ease-standard, ease),
        border-color var(--faserf-duration-fast, 140ms) var(--faserf-ease-standard, ease);
    }
    button:hover:not(:disabled) {
      color: var(--faserf-text, #f3f6fb);
    }
    button[aria-pressed="true"],
    button[aria-checked="true"] {
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      color: var(--faserf-on-accent, #ffffff);
    }
    button:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent, oklch(0.58 0.17 265)));
      outline-offset: 2px;
    }
    .oled {
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.1));
    }
    .oled:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    @media (prefers-reduced-motion: reduce) {
      button {
        transition: none;
      }
    }
  `;

  @property({ type: String }) theme: FaserfThemePreference = "auto";
  @property({ type: Boolean }) oled = false;
  @property({ type: Boolean, attribute: "hide-oled" }) hideOled = false;

  private _unwatch?: () => void;
  private _onExternalChange = (e: Event) => {
    const detail = (e as CustomEvent<FaserfThemeState>).detail;
    if (!detail) return;
    this.theme = detail.theme;
    this.oled = detail.oled;
  };

  override connectedCallback(): void {
    super.connectedCallback();
    const state = getStoredThemeState();
    this.theme = state.theme;
    this.oled = state.oled;
    applyTheme(this.theme, this.oled, { persist: false });
    this._unwatch = watchSystemTheme((next) => {
      this.theme = next.theme;
      this.oled = next.oled;
    });
    globalThis.document?.documentElement?.addEventListener("faserf:theme-change", this._onExternalChange);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._unwatch?.();
    globalThis.document?.documentElement?.removeEventListener("faserf:theme-change", this._onExternalChange);
  }

  private _selectTheme(next: FaserfThemePreference): void {
    this.theme = next;
    const state = applyTheme(next, this.oled, { persist: true });
    this.dispatchEvent(new CustomEvent<FaserfThemeState>("change", { bubbles: true, composed: true, detail: state }));
  }

  private _toggleOled(): void {
    this.oled = !this.oled;
    const state = applyTheme(this.theme, this.oled, { persist: true });
    this.dispatchEvent(new CustomEvent<FaserfThemeState>("change", { bubbles: true, composed: true, detail: state }));
  }

  override render() {
    const options: Array<{ id: FaserfThemePreference; label: string }> = [
      { id: "auto", label: "Auto" },
      { id: "light", label: "Light" },
      { id: "dark", label: "Dark" },
    ];
    const oledDisabled = this.theme === "light";
    return html`
      <div class="group" role="radiogroup" aria-label="Color theme">
        ${options.map(
          (opt) => html`
            <button
              type="button"
              role="radio"
              data-theme-option=${opt.id}
              aria-checked=${String(this.theme === opt.id)}
              @click=${() => this._selectTheme(opt.id)}
            >
              ${opt.label}
            </button>
          `,
        )}
      </div>
      ${this.hideOled
        ? null
        : html`
            <button
              type="button"
              class="oled"
              data-oled-toggle
              aria-pressed=${String(this.oled && !oledDisabled)}
              ?disabled=${oledDisabled}
              @click=${this._toggleOled}
            >
              OLED
            </button>
          `}
    `;
  }
}

if (!customElements.get("faserf-theme-switch")) {
  customElements.define("faserf-theme-switch", FaserfThemeSwitch);
}
