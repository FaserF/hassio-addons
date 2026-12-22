import { useState } from "react";

export interface AddonChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  author?: string;
  text: string;
  timestamp?: string;
  status?: "sending" | "sent" | "error";
}

export interface ChatStreamProps {
  messages: ReadonlyArray<AddonChatMessage>;
  placeholder?: string;
  sending?: boolean;
  onSend: (text: string) => void | Promise<void>;
}

export function ChatStream({ messages, placeholder = "Send message...", sending = false, onSend }: ChatStreamProps) {
  const [draft, setDraft] = useState("");

  const submit = async () => {
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    setDraft("");
    await onSend(trimmed);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex max-h-[55vh] flex-col gap-2.5 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <div className="py-8 text-center text-xs text-[var(--secondary-text-color)]">No messages yet.</div>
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
                <span>{m.author ?? m.role}</span>
                {m.status && m.status !== "sent" && (
                  <span className="rounded-full bg-[var(--faserf-surface-3,rgba(127,127,127,0.16))] px-2 py-0.5 text-[10px]">
                    {m.status}
                  </span>
                )}
              </div>
              <div className="whitespace-pre-wrap break-words leading-relaxed">{m.text}</div>
              {m.timestamp && (
                <div className="mt-1 text-right text-[10px] text-[var(--secondary-text-color)] opacity-75">{m.timestamp}</div>
              )}
            </div>
          ))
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
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void submit();
            }
          }}
          className="max-h-32 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-[var(--primary-text-color)] outline-none placeholder:text-[var(--secondary-text-color)]"
        />
        <button
          type="button"
          disabled={sending || !draft.trim()}
          onClick={() => void submit()}
          className="rounded-xl bg-[var(--faserf-accent,#03a9f4)] px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
        >
          {sending ? "..." : "Send"}
        </button>
      </div>
    </div>
  );
}
