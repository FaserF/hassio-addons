import { LitElement, css, html, unsafeCSS } from "lit";
import { property } from "lit/decorators.js";
import {
  applyTheme,
  getStoredThemeState,
  watchSystemTheme,
  type FaserfThemePreference,
  type FaserfThemeState,
} from "../theme";
import { FASERF_SPRING_LINEAR, runFaserfViewTransition } from "../motion";

const TAB_PILL_EASING = unsafeCSS(FASERF_SPRING_LINEAR.tabPill.linear);
const TAB_PILL_DUR = unsafeCSS(`${FASERF_SPRING_LINEAR.tabPill.durationMs}ms`);

export class FaserfThemeSwitch extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--faserf-space-xs, 0.5rem);
      flex-wrap: wrap;
    }
    .group {
      position: relative;
      display: inline-flex;
      align-items: center;
      padding: 3px;
      border-radius: var(--faserf-radius-full, 999px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.1));
      gap: 2px;
      isolation: isolate;
    }
    .thumb {
      position: absolute;
      top: 3px;
      bottom: 3px;
      left: 0;
      z-index: 0;
      border-radius: var(--faserf-radius-full, 999px);
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      pointer-events: none;
      opacity: 0;
      transform: translate3d(var(--thumb-x, 3px), 0, 0);
      width: var(--thumb-w, 0px);
      transition:
        transform var(--faserf-spring-tab-pill-dur, ${TAB_PILL_DUR}) var(--faserf-spring-tab-pill, ${TAB_PILL_EASING}),
        width var(--faserf-spring-tab-pill-dur, ${TAB_PILL_DUR}) var(--faserf-spring-tab-pill, ${TAB_PILL_EASING}),
        opacity var(--faserf-duration-fast, 140ms) var(--faserf-ease-standard, ease);
    }
    .group[data-thumb-ready="true"] .thumb {
      opacity: 1;
    }
    button {
      position: relative;
      z-index: 1;
      appearance: none;
      border: 1px solid transparent;
      background: transparent;
      color: var(--faserf-text-muted, oklch(0.712 0.012 286));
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
        color var(--faserf-duration-fast, 140ms) var(--faserf-ease-standard, ease),
        border-color var(--faserf-duration-fast, 140ms) var(--faserf-ease-standard, ease),
        transform var(--faserf-duration-xs, 120ms) var(--faserf-ease-emphasized, ease-out);
    }
    button:hover:not(:disabled) {
      color: var(--faserf-text, oklch(0.985 0 0));
    }
    button:active:not(:disabled) {
      transform: scale(0.97);
    }
    button[aria-pressed="true"],
    button[aria-checked="true"] {
      color: var(--faserf-on-accent, oklch(0.99 0 0));
    }
    .group:not([data-thumb-ready="true"]) button[aria-checked="true"],
    .oled[aria-pressed="true"] {
      background: var(--faserf-accent, oklch(0.58 0.17 265));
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
      .thumb,
      button {
        transition: none;
      }
      button:active:not(:disabled) {
        transform: none;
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

  override updated(): void {
    this._syncThumb();
  }

  private _syncThumb(): void {
    const group = this.renderRoot.querySelector<HTMLElement>(".group");
    const active = group?.querySelector<HTMLButtonElement>('[role="radio"][aria-checked="true"]');
    if (!group || !active) return;
    const width = active.offsetWidth;
    if (width > 0) {
      group.style.setProperty("--thumb-x", `${active.offsetLeft}px`);
      group.style.setProperty("--thumb-w", `${width}px`);
      group.dataset.thumbReady = "true";
    }
  }

  private _selectTheme(next: FaserfThemePreference): void {
    void runFaserfViewTransition(() => {
      this.theme = next;
      const state = applyTheme(next, this.oled, { persist: true });
      this.dispatchEvent(new CustomEvent<FaserfThemeState>("change", { bubbles: true, composed: true, detail: state }));
    });
  }

  private _toggleOled(): void {
    void runFaserfViewTransition(() => {
      this.oled = !this.oled;
      const state = applyTheme(this.theme, this.oled, { persist: true });
      this.dispatchEvent(new CustomEvent<FaserfThemeState>("change", { bubbles: true, composed: true, detail: state }));
    });
  }

  private _onRadioKeyDown(e: KeyboardEvent, index: number): void {
    const options: FaserfThemePreference[] = ["auto", "light", "dark"];
    let nextIndex = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex = (index + 1) % options.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex = (index - 1 + options.length) % options.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = options.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    const next = options[nextIndex];
    this._selectTheme(next);
    const buttons = this.renderRoot.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons[nextIndex]?.focus();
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
        <span class="thumb" aria-hidden="true"></span>
        ${options.map(
          (opt, idx) => html`
            <button
              type="button"
              role="radio"
              data-theme-option=${opt.id}
              aria-checked=${String(this.theme === opt.id)}
              tabindex=${this.theme === opt.id ? 0 : -1}
              @click=${() => this._selectTheme(opt.id)}
              @keydown=${(e: KeyboardEvent) => this._onRadioKeyDown(e, idx)}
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
