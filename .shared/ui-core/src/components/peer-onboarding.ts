import { LitElement, css, html } from "lit";
import { property, state } from "lit/decorators.js";
import "./connector-badge.js";

export interface DiscoveredPeer {
  service: string;
  instance_id: string;
  version: string;
  base_url: string;
  capabilities: string[];
  auth_modes: string[];
  status?: "connected" | "degraded" | "auth_required" | "discovering" | "unconfigured";
  latency_ms?: number;
}

/**
 * Interactive peer onboarding card/drawer aligned with shared/ecosystem/mutual-discovery-spec.json.
 * Never persists or transmits raw tokens; delegates pairing/reauth via CustomEvents.
 */
export class FaserfPeerOnboarding extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    .panel {
      display: flex;
      flex-direction: column;
      gap: var(--faserf-space-md, 1rem);
      padding: var(--faserf-space-lg, 1.25rem);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.28));
      border-radius: var(--faserf-radius-lg, 18px);
      background: var(--faserf-surface, #141923);
      color: var(--faserf-text, #f3f6fb);
    }
    .head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--faserf-space-sm, 0.75rem);
      flex-wrap: wrap;
    }
    h3 {
      margin: 0;
      font-size: var(--faserf-text-base, 1rem);
      font-weight: 700;
    }
    .sub {
      margin: 0.25rem 0 0;
      font-size: var(--faserf-text-xs, 0.8rem);
      color: var(--faserf-text-muted, #94a3b8);
    }
    .peer-list {
      display: flex;
      flex-direction: column;
      gap: var(--faserf-space-sm, 0.75rem);
    }
    .peer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--faserf-space-sm, 0.75rem);
      flex-wrap: wrap;
      padding: 0.85rem 1rem;
      border-radius: var(--faserf-radius-md, 14px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.24));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.08));
    }
    .peer-info {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      min-width: 0;
      flex: 1 1 200px;
    }
    .peer-url {
      font-size: var(--faserf-text-xs, 0.76rem);
      color: var(--faserf-text-muted, #94a3b8);
      font-family: var(--faserf-font-mono, ui-monospace, monospace);
      word-break: break-all;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.3rem;
    }
    .chip {
      padding: 0.15rem 0.5rem;
      border-radius: var(--faserf-radius-full, 999px);
      background: var(--faserf-surface-3, rgba(127, 127, 127, 0.18));
      font-size: 0.72rem;
      color: var(--faserf-text-muted, #cbd5e1);
    }
    .empty {
      padding: 1.25rem;
      text-align: center;
      border: 1px dashed var(--faserf-border, rgba(127, 127, 127, 0.28));
      border-radius: var(--faserf-radius-md, 14px);
      color: var(--faserf-text-muted, #94a3b8);
      font-size: var(--faserf-text-sm, 0.875rem);
    }
    form.manual {
      display: flex;
      gap: var(--faserf-space-xs, 0.5rem);
      flex-wrap: wrap;
      align-items: flex-start;
      padding-top: var(--faserf-space-xs, 0.5rem);
      border-top: 1px dashed var(--faserf-border, rgba(127, 127, 127, 0.24));
    }
    input[type="url"] {
      flex: 1 1 220px;
      min-height: var(--faserf-tap-min, 44px);
      padding: 0 0.85rem;
      border-radius: var(--faserf-radius-md, 12px);
      border: 1px solid var(--faserf-border-strong, rgba(127, 127, 127, 0.35));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.08));
      color: var(--faserf-text, #f3f6fb);
      font: inherit;
      font-size: var(--faserf-text-sm, 0.875rem);
    }
    input[type="url"]:user-invalid {
      border-color: var(--faserf-err, #ef4444);
    }
    button {
      appearance: none;
      min-height: var(--faserf-tap-min, 44px);
      padding: 0 1rem;
      border-radius: var(--faserf-radius-full, 999px);
      border: 1px solid var(--faserf-border-strong, rgba(127, 127, 127, 0.35));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.16));
      color: var(--faserf-text, #f3f6fb);
      font: inherit;
      font-size: var(--faserf-text-sm, 0.85rem);
      font-weight: 600;
      cursor: pointer;
    }
    button.primary {
      border-color: transparent;
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      color: var(--faserf-on-accent, #ffffff);
    }
    button:focus-visible,
    input:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
    .err-msg {
      width: 100%;
      margin: 0;
      font-size: var(--faserf-text-xs, 0.78rem);
      color: var(--faserf-err, #ef4444);
    }
  `;

  @property({ type: Array }) peers: DiscoveredPeer[] = [];
  @property({ type: Boolean }) scanning = false;
  @property({ type: String }) heading = "Connected FaserF Services";
  @property({ type: String }) description = "Auto-discovered peers on your network via MQTT/mDNS.";
  @property({ type: Boolean, attribute: "allow-manual" }) allowManual = true;
  @state() private _manualUrl = "";
  @state() private _manualError = "";

  private _onManualSubmit(e: Event): void {
    e.preventDefault();
    const raw = this._manualUrl.trim();
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new Error("URL must start with http:// or https://");
      }
      this._manualError = "";
      this.dispatchEvent(
        new CustomEvent("manual-connect", {
          bubbles: true,
          composed: true,
          detail: { base_url: parsed.origin + parsed.pathname.replace(/\/$/, "") },
        }),
      );
      this._manualUrl = "";
    } catch {
      this._manualError = "Enter a valid URL starting with http:// or https://";
    }
  }

  override render() {
    return html`
      <section class="panel" aria-label=${this.heading} data-faserf-peer-onboarding>
        <div class="head">
          <div>
            <h3>${this.heading}</h3>
            <p class="sub">${this.description}</p>
          </div>
          <button
            type="button"
            @click=${() =>
              this.dispatchEvent(new CustomEvent("refresh", { bubbles: true, composed: true }))}
          >
            ${this.scanning ? "Scanning…" : "Scan Again"}
          </button>
        </div>

        ${this.scanning && !this.peers.length
          ? html`<faserf-skeleton count="2" height="3.5rem" label="Scanning for peer services"></faserf-skeleton>`
          : !this.peers.length
            ? html`<div class="empty">No peers discovered yet. Start a peer service or add a URL manually below.</div>`
            : html`
                <div class="peer-list">
                  ${this.peers.map(
                    (peer) => html`
                      <article class="peer" data-peer=${peer.service}>
                        <div class="peer-info">
                          <faserf-connector-badge
                            service=${peer.service}
                            label=${`${peer.service} (${peer.instance_id})`}
                            status=${peer.status ?? "unconfigured"}
                            .latencyMs=${peer.latency_ms}
                            href=${peer.base_url}
                            @connect=${() =>
                              this.dispatchEvent(
                                new CustomEvent("pair", { bubbles: true, composed: true, detail: peer }),
                              )}
                            @reauth=${() =>
                              this.dispatchEvent(
                                new CustomEvent("reauth", { bubbles: true, composed: true, detail: peer }),
                              )}
                          ></faserf-connector-badge>
                          <span class="peer-url">${peer.base_url} · v${peer.version}</span>
                          ${peer.capabilities.length
                            ? html`
                                <div class="chips">
                                  ${peer.capabilities.map(
                                    (cap) => html`<span class="chip">${cap.replace(/_/g, " ")}</span>`,
                                  )}
                                </div>
                              `
                            : null}
                        </div>
                      </article>
                    `,
                  )}
                </div>
              `}
        ${this.allowManual
          ? html`
              <form class="manual" novalidate @submit=${this._onManualSubmit}>
                <input
                  type="url"
                  required
                  placeholder="https://service.local:8080"
                  aria-label="Manual service URL"
                  .value=${this._manualUrl}
                  @input=${(e: Event) => {
                    this._manualUrl = (e.target as HTMLInputElement).value;
                    if (this._manualError) this._manualError = "";
                  }}
                />
                <button type="submit" class="primary">Add URL</button>
                ${this._manualError ? html`<p class="err-msg" role="alert">${this._manualError}</p>` : null}
              </form>
            `
          : null}
      </section>
    `;
  }
}

if (!customElements.get("faserf-peer-onboarding")) {
  customElements.define("faserf-peer-onboarding", FaserfPeerOnboarding);
}
