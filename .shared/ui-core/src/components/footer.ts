import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";

const DEFAULT_PROFILE = "https://github.com/FaserF";
const DEFAULT_SPONSOR = "https://fabiseitz.de/sponsor.html";
const DEFAULT_ATTRIBUTION = "https://github.com/FaserF/repo-template";
const DEFAULT_AI_NOTICE =
  "AI Transparency: Artificial intelligence assists in developing, reviewing, and maintaining FaserF open-source repositories under human oversight.";

export class FaserfFooter extends LitElement {
  static styles = css`
    :host {
      display: block;
      margin-top: var(--faserf-space-xl, 2rem);
    }
    footer {
      border-top: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
      padding: var(--faserf-space-lg, 1.5rem) var(--faserf-space-md, 1rem) calc(var(--faserf-space-lg, 1.5rem) + env(safe-area-inset-bottom, 0px));
      color: var(--faserf-text-muted, #94a3b8);
      font-size: var(--faserf-text-xs, 0.8rem);
      text-align: center;
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: var(--faserf-space-xs, 0.5rem) var(--faserf-space-md, 1rem);
    }
    a {
      color: var(--faserf-text-muted, #94a3b8);
      text-decoration: none;
      min-height: var(--faserf-tap-min, 44px);
      display: inline-flex;
      align-items: center;
      padding-inline: var(--faserf-space-2xs, 0.25rem);
      border-radius: var(--faserf-radius-sm, 8px);
    }
    a:hover {
      color: var(--faserf-accent-text, var(--faserf-accent, oklch(0.58 0.17 265)));
      text-decoration: underline;
    }
    a:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
    .sponsor {
      color: var(--faserf-accent-text, var(--faserf-accent, oklch(0.58 0.17 265)));
      font-weight: 600;
    }
    .ai {
      margin: var(--faserf-space-sm, 0.75rem) auto 0;
      max-width: 60ch;
      line-height: 1.5;
      color: var(--faserf-text-subtle, #94a3b8);
    }
    .extra {
      margin-bottom: var(--faserf-space-sm, 0.75rem);
    }
  `;

  @property({ type: String, attribute: "repo-url" }) repoUrl = DEFAULT_ATTRIBUTION;
  @property({ type: String, attribute: "profile-url" }) profileUrl = DEFAULT_PROFILE;
  @property({ type: String, attribute: "sponsor-url" }) sponsorUrl = DEFAULT_SPONSOR;
  @property({ type: String, attribute: "attribution-url" }) attributionUrl = DEFAULT_ATTRIBUTION;
  @property({ type: String, attribute: "attribution-label" }) attributionLabel = "FaserF/repo-template";
  @property({ type: Boolean, attribute: "show-ai-notice" }) showAiNotice = true;
  @property({ type: String, attribute: "ai-notice" }) aiNotice = DEFAULT_AI_NOTICE;

  override render() {
    return html`
      <footer data-faserf-footer>
        <div class="extra"><slot></slot></div>
        <div class="links">
          <a href=${this.repoUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-repo>
            GitHub Repository ↗
          </a>
          <a href=${this.profileUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-profile>
            @FaserF ↗
          </a>
          <a href=${this.sponsorUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-sponsor class="sponsor">
            ♥ Support / Donate
          </a>
          <a href=${this.attributionUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-attribution>
            ${this.attributionLabel}
          </a>
        </div>
        ${this.showAiNotice
          ? html`<p class="ai" data-faserf-ai-notice>${this.aiNotice}</p>`
          : null}
      </footer>
    `;
  }
}

if (!customElements.get("faserf-footer")) {
  customElements.define("faserf-footer", FaserfFooter);
}
