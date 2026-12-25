import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";
import { errorMessage, fmtValue } from "../format.js";
import "./states.js";

export interface FaserfDataTableColumn {
  key: string;
  label: string;
  align?: "left" | "right" | "center";
}

export class FaserfDataTable extends LitElement {
  static styles = css`
    :host {
      display: block;
      container-type: inline-size;
    }
    .table-wrap {
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
      border-radius: var(--faserf-radius-lg, 18px);
      background: var(--faserf-surface, rgba(20, 25, 35, 0.8));
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--faserf-text-sm, 0.875rem);
    }
    th,
    td {
      padding: var(--faserf-space-sm, 0.75rem) var(--faserf-space-md, 1rem);
      border-bottom: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.16));
      text-align: start;
      font-variant-numeric: tabular-nums;
    }
    .align-left {
      text-align: start;
    }
    .align-right {
      text-align: end;
    }
    .align-center {
      text-align: center;
    }
    th {
      font-size: var(--faserf-text-xs, 0.75rem);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--faserf-text-muted, #94a3b8);
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.06));
    }
    tr:last-child td {
      border-bottom: none;
    }
    @container (max-width: 34rem) {
      table,
      thead,
      tbody,
      tr,
      td {
        display: block;
        width: 100%;
        box-sizing: border-box;
      }
      thead {
        display: none;
      }
      tr {
        border-bottom: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
        padding: var(--faserf-space-xs, 0.5rem) var(--faserf-space-sm, 0.75rem);
      }
      td,
      td.align-left,
      td.align-right,
      td.align-center {
        display: flex;
        justify-content: space-between;
        gap: var(--faserf-space-sm, 0.75rem);
        border-bottom: none;
        padding: 4px 0;
        text-align: end;
      }
      td::before {
        content: attr(data-label);
        font-weight: 600;
        color: var(--faserf-text-muted, #94a3b8);
        text-align: start;
      }
    }
  `;

  @property({ type: Array }) columns: FaserfDataTableColumn[] = [];
  @property({ type: Array }) rows: Array<Record<string, unknown>> = [];
  @property({ type: Boolean }) loading = false;
  @property({ type: String }) error = "";
  @property({ type: String, attribute: "empty-title" }) emptyTitle = "No records found";
  @property({ type: String, attribute: "empty-description" }) emptyDescription = "";
  @property({ type: String }) caption = "";

  override render() {
    if (this.loading) {
      return html`<faserf-skeleton count="4" height="2.25rem"></faserf-skeleton>`;
    }
    if (this.error) {
      return html`
        <faserf-error-state
          heading="Failed to load data"
          .message=${errorMessage(this.error)}
          @retry=${(e: Event) => {
            e.stopPropagation();
            this.dispatchEvent(new CustomEvent("retry", { bubbles: true, composed: true }));
          }}
        ></faserf-error-state>
      `;
    }
    if (!this.rows.length) {
      return html`
        <faserf-empty-state
          .heading=${this.emptyTitle}
          .description=${this.emptyDescription}
        ></faserf-empty-state>
      `;
    }
    return html`
      <div class="table-wrap" data-faserf-data-table>
        <table role="table">
          ${this.caption ? html`<caption>${this.caption}</caption>` : null}
          <thead role="rowgroup">
            <tr role="row">
              ${this.columns.map(
                (col) =>
                  html`<th scope="col" role="columnheader" class=${`align-${col.align ?? "left"}`}>${col.label}</th>`,
              )}
            </tr>
          </thead>
          <tbody role="rowgroup">
            ${this.rows.map(
              (row) => html`
                <tr role="row">
                  ${this.columns.map(
                    (col) => html`
                      <td role="cell" data-label=${col.label} class=${`align-${col.align ?? "left"}`}>
                        ${fmtValue(row[col.key])}
                      </td>
                    `,
                  )}
                </tr>
              `,
            )}
          </tbody>
        </table>
      </div>
    `;
  }
}

if (!customElements.get("faserf-data-table")) {
  customElements.define("faserf-data-table", FaserfDataTable);
}
