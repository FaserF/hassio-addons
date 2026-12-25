import { LitElement, css, html, type PropertyValues } from "lit";
import { property, query } from "lit/decorators.js";

export class FaserfAboutSheet extends LitElement {
  static styles = css`
    dialog {
      padding: 0;
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      border-radius: var(--faserf-radius-xl, 24px);
      background: var(--faserf-surface, #141923);
      color: var(--faserf-text, #f3f6fb);
      box-shadow: var(--faserf-shadow-4, 0 24px 64px rgba(0, 0, 0, 0.45));
      width: min(34rem, calc(100vw - 2rem));
      max-height: min(86dvh, 42rem);
      overflow: hidden;
      opacity: 1;
      transform: translate3d(0, 0, 0) scale(1);
      transition:
        opacity var(--faserf-duration-base, 220ms) var(--faserf-ease-emphasized, cubic-bezier(0.22, 1, 0.36, 1)),
        transform var(--faserf-duration-base, 220ms) var(--faserf-ease-emphasized, cubic-bezier(0.22, 1, 0.36, 1)),
        overlay var(--faserf-duration-base, 220ms) allow-discrete,
        display var(--faserf-duration-base, 220ms) allow-discrete;
    }
    @starting-style {
      dialog[open] {
        opacity: 0;
        transform: translate3d(0, 14px, 0) scale(0.97);
      }
      dialog[open]::backdrop {
        opacity: 0;
      }
    }
    dialog::backdrop {
      background: var(--faserf-overlay, rgba(0, 0, 0, 0.6));
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      opacity: 1;
      transition:
        opacity var(--faserf-duration-base, 220ms) ease,
        overlay var(--faserf-duration-base, 220ms) allow-discrete,
        display var(--faserf-duration-base, 220ms) allow-discrete;
    }
    @media (prefers-reduced-motion: reduce) {
      dialog,
      dialog::backdrop {
        transition: none;
        transform: none;
      }
      dialog::backdrop {
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
      }
    }
    .panel {
      display: flex;
      flex-direction: column;
      max-height: min(86dvh, 42rem);
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--faserf-space-sm, 0.75rem);
      padding: var(--faserf-space-md, 1rem) var(--faserf-space-lg, 1.5rem);
      border-bottom: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
    }
    h2 {
      margin: 0;
      font-size: var(--faserf-text-lg, 1.125rem);
      font-weight: 700;
    }
    .meta {
      margin: 2px 0 0;
      font-size: var(--faserf-text-xs, 0.8rem);
      color: var(--faserf-text-muted, #94a3b8);
    }
    .close {
      appearance: none;
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.12));
      color: var(--faserf-text, #f3f6fb);
      min-width: var(--faserf-tap-min, 44px);
      min-height: var(--faserf-tap-min, 44px);
      border-radius: var(--faserf-radius-full, 999px);
      cursor: pointer;
      font: inherit;
      font-weight: 600;
    }
    .close:focus-visible,
    .action:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
    .body {
      padding: var(--faserf-space-lg, 1.5rem);
      overflow-y: auto;
      overscroll-behavior: contain;
      display: flex;
      flex-direction: column;
      gap: var(--faserf-space-md, 1rem);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--faserf-space-xs, 0.5rem);
    }
    .action {
      min-height: var(--faserf-tap-min, 44px);
      padding: 0 var(--faserf-space-md, 1rem);
      border-radius: var(--faserf-radius-full, 999px);
      display: inline-flex;
      align-items: center;
      text-decoration: none;
      font-size: var(--faserf-text-sm, 0.875rem);
      font-weight: 600;
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      color: var(--faserf-text, #f3f6fb);
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.12));
    }
    .action.primary {
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      color: var(--faserf-on-accent, #ffffff);
      border-color: transparent;
    }
    .credits {
      display: flex;
      flex-wrap: wrap;
      gap: var(--faserf-space-2xs, 0.35rem);
    }
    .chip {
      padding: 4px 10px;
      border-radius: var(--faserf-radius-full, 999px);
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.12));
      font-size: var(--faserf-text-xs, 0.78rem);
    }
  `;

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String }) heading = "About";
  @property({ type: String }) version = "";
  @property({ type: String }) license = "MIT";
  @property({ type: String, attribute: "github-repo" }) githubRepo = "";
  @property({ type: Array }) credits: string[] = [];

  @query("dialog") private _dialog?: HTMLDialogElement;
  private _lastFocus: HTMLElement | null = null;

  private _getDeepActiveElement(): HTMLElement | null {
    let active: Element | null = globalThis.document?.activeElement ?? null;
    while (active && "shadowRoot" in active && (active as HTMLElement).shadowRoot?.activeElement) {
      active = (active as HTMLElement).shadowRoot!.activeElement;
    }
    return active as HTMLElement | null;
  }

  override updated(changed: PropertyValues<this>): void {
    if (!changed.has("open")) return;
    const dlg = this._dialog;
    if (!dlg) return;
    if (this.open) {
      this._lastFocus = this._getDeepActiveElement();
      if (!dlg.open) {
        if (typeof dlg.showModal === "function") dlg.showModal();
        else dlg.setAttribute("open", "");
      }
    } else if (dlg.open) {
      if (typeof dlg.close === "function") dlg.close();
      else dlg.removeAttribute("open");
      this._lastFocus?.focus?.();
      this._lastFocus = null;
    }
  }

  private _requestClose(): void {
    if (this.open) {
      this.open = false;
      this.dispatchEvent(new CustomEvent("close", { bubbles: true, composed: true }));
    }
  }

  private _onBackdropClick(e: MouseEvent): void {
    if (e.target === this._dialog) this._requestClose();
  }

  override render() {
    const repoUrl = this.githubRepo ? `https://github.com/${this.githubRepo}` : "";
    const issueUrl = repoUrl ? `${repoUrl}/issues/new/choose` : "";
    return html`
      <dialog
        aria-labelledby="about-sheet-title"
        @cancel=${(e: Event) => {
          e.preventDefault();
          this._requestClose();
        }}
        @click=${this._onBackdropClick}
      >
        <div class="panel">
          <header>
            <div>
              <h2 id="about-sheet-title">${this.heading}</h2>
              <p class="meta">
                ${this.version ? `v${this.version} · ` : ""}${this.license}
              </p>
            </div>
            <button type="button" class="close" aria-label="Close dialog" @click=${this._requestClose}>
              ✕
            </button>
          </header>
          <div class="body">
            <div class="actions">
              ${repoUrl
                ? html`<a class="action" href=${repoUrl} target="_blank" rel="noopener noreferrer">GitHub Repo ↗</a>`
                : null}
              ${issueUrl
                ? html`<a class="action primary" href=${issueUrl} target="_blank" rel="noopener noreferrer">Report Issue ↗</a>`
                : null}
            </div>
            ${this.credits.length > 0
              ? html`
                  <div class="credits">
                    ${this.credits.map((c) => html`<span class="chip">${c}</span>`)}
                  </div>
                `
              : null}
            <slot></slot>
          </div>
        </div>
      </dialog>
    `;
  }
}

if (!customElements.get("faserf-about-sheet")) {
  customElements.define("faserf-about-sheet", FaserfAboutSheet);
}
