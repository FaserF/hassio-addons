import { useState } from "react";
import { Check, ChevronDown, ChevronRight, Copy, X } from "lucide-react";

export interface ChatActionItem {
  action_id: string;
  label: string;
  destructive?: boolean;
  copy_text?: string | null;
  confirm_token?: string | null;
  resolved_by?: string | null;
  resolved_status?: string | null;
}

export interface AddonChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  author?: string;
  text: string;
  timestamp?: string;
  status?: "sending" | "sent" | "error";
  expandable_details?: string | null;
  copy_snippets?: ReadonlyArray<{ label: string; text: string }>;
  actions?: ReadonlyArray<ChatActionItem>;
  resolved_by?: string | null;
  occurrence_count?: number;
}
export interface ChatStreamProps {
  messages: ReadonlyArray<AddonChatMessage>;
  placeholder?: string;
  sending?: boolean;
  draftText?: string | null;
  onSend: (text: string) => void | Promise<void>;
  onAction?: (messageId: string, action: ChatActionItem, confirmed: boolean) => void | Promise<void>;
}

export function CopyTextButton({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await globalThis.navigator?.clipboard?.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* Clipboard API unavailable in restricted context */ }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={`Copy ${label}`}
      className="inline-flex items-center gap-1 rounded-lg border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3,rgba(127,127,127,0.12))] px-2 py-1 text-[11px] font-medium text-[var(--primary-text-color)] hover:bg-[var(--faserf-surface-3,rgba(127,127,127,0.2))]"
    >
      {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3 opacity-75" />}
      <span>{copied ? "Kopiert" : label}</span>
    </button>
  );
}

function ExpandableDetailsBlock({ details }: { details: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2 rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3,rgba(127,127,127,0.08))]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center gap-1.5 px-2.5 py-1.5 text-left text-[11px] font-semibold text-[var(--secondary-text-color)]"
      >
        {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        <span>Details anzeigen</span>
      </button>
      {open && (
        <blockquote
          data-expandable="true"
          className="border-t border-[var(--faserf-glass-border)] px-3 py-2 font-mono text-[11px] whitespace-pre-wrap break-words text-[var(--secondary-text-color)]"
        >
          {details}
        </blockquote>
      )}
    </div>
  );
}

export function ChatStream({
  messages,
  placeholder = "Nachricht senden…",
  sending = false,
  draftText = null,
  onSend,
  onAction,
}: ChatStreamProps) {
  const [draft, setDraft] = useState("");
  const [pendingConfirm, setPendingConfirm] = useState<string | null>(null);

  const submit = async () => {
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    setDraft("");
    await onSend(trimmed);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex max-h-[55vh] flex-col gap-2.5 overflow-y-auto pr-1">
        {messages.length === 0 && !draftText ? (
          <div className="py-8 text-center text-xs text-[var(--secondary-text-color)]">Noch keine Nachrichten.</div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[85%] rounded-2xl border px-3.5 py-2.5 text-sm text-[var(--primary-text-color)] ${
                m.role === "user"
                  ? "self-end border-[color-mix(in_srgb,var(--faserf-accent,#03a9f4)_35%,transparent)] bg-[color-mix(in_srgb,var(--faserf-accent,#03a9f4)_14%,transparent)]"
                  : m.role === "system"
                    ? "self-center border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3,rgba(127,127,127,0.08))] text-xs text-[var(--secondary-text-color)]"
                    : "self-start border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-bg)]"
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-3 text-[11px] text-[var(--secondary-text-color)]">
                <span className="font-medium">{m.author ?? m.role}</span>
                <div className="flex items-center gap-1.5">
                  {m.occurrence_count && m.occurrence_count > 1 && (
                    <span className="rounded-full bg-[var(--faserf-surface-3,rgba(127,127,127,0.18))] px-1.5 py-0.5 font-mono text-[10px]">
                      ×{m.occurrence_count}
                    </span>
                  )}
                  {m.resolved_by && (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-400">
                      Erledigt: {m.resolved_by}
                    </span>
                  )}
                  {m.status && m.status !== "sent" && (
                    <span className="rounded-full bg-[var(--faserf-surface-3,rgba(127,127,127,0.16))] px-2 py-0.5 text-[10px]">
                      {m.status}
                    </span>
                  )}
                </div>
              </div>
              <div className="whitespace-pre-wrap break-words leading-relaxed">{m.text}</div>
              {m.expandable_details && <ExpandableDetailsBlock details={m.expandable_details} />}
              {m.copy_snippets && m.copy_snippets.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {m.copy_snippets.map((snip) => (
                    <CopyTextButton key={`${m.id}:${snip.label}`} label={snip.label} text={snip.text} />
                  ))}
                </div>
              )}
              {m.actions && m.actions.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {m.actions.map((act) => {
                    if (act.copy_text) {
                      return <CopyTextButton key={`${m.id}:${act.action_id}`} label={act.label} text={act.copy_text} />;
                    }
                    const key = `${m.id}:${act.action_id}`;
                    if (pendingConfirm === key && act.destructive) {
                      return (
                        <div key={key} className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px]">
                          <span>{act.label}?</span>
                          <button
                            type="button"
                            aria-label={`Confirm ${act.label}`}
                            onClick={() => {
                              setPendingConfirm(null);
                              void onAction?.(m.id, act, true);
                            }}
                            className="rounded p-0.5 text-emerald-400 hover:bg-emerald-500/20"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Cancel ${act.label}`}
                            onClick={() => {
                              setPendingConfirm(null);
                              void onAction?.(m.id, act, false);
                            }}
                            className="rounded p-0.5 text-rose-400 hover:bg-rose-500/20"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    }
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={Boolean(act.resolved_by)}
                        onClick={() => {
                          if (act.destructive) {
                            setPendingConfirm(key);
                          } else {
                            void onAction?.(m.id, act, true);
                          }
                        }}
                        className="rounded-lg border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3,rgba(127,127,127,0.12))] px-2.5 py-1 text-[11px] font-medium text-[var(--primary-text-color)] disabled:opacity-50"
                      >
                        {act.resolved_by ? `✅ ${act.label} (${act.resolved_by})` : act.label}
                      </button>
                    );
                  })}
                </div>
              )}
              {m.timestamp && (
                <div className="mt-1 text-right text-[10px] text-[var(--secondary-text-color)] opacity-75">{m.timestamp}</div>
              )}
            </div>
          ))
        )}
        {draftText && (
          <div
            data-sse-draft="true"
            className="max-w-[85%] self-start rounded-2xl border border-dashed border-[var(--faserf-accent,#03a9f4)] bg-[var(--faserf-glass-bg)] px-3.5 py-2.5 text-sm text-[var(--primary-text-color)]"
          >
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--faserf-accent,#03a9f4)]">
              Live Draft…
            </div>
            <div className="whitespace-pre-wrap break-words leading-relaxed">{draftText}</div>
          </div>
        )}
      </div>

      <div className="glass-panel flex items-end gap-2 rounded-2xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-bg)] p-2">
        <textarea
          rows={1}
          value={draft}
          disabled={sending}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submit(); }
          }}
          className="max-h-32 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-[var(--primary-text-color)] outline-none placeholder:text-[var(--secondary-text-color)]"
        />
        <button
          type="button"
          disabled={sending || !draft.trim()}
          onClick={() => void submit()}
          className="rounded-xl bg-[var(--faserf-accent,#03a9f4)] px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
        >
          {sending ? "..." : "Senden"}
        </button>
      </div>
    </div>
  );
}
