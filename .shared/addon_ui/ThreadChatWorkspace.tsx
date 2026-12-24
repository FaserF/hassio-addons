import { useEffect, useState } from "react";
import { Pin, Shield } from "lucide-react";
import { ChatStream, type AddonChatMessage, type ChatActionItem } from "./ChatStream";

export interface ThreadSummary {
  id: string;
  title: string;
  badge?: string;
  specialist?: string;
  unread_count?: number;
  last_message?: string;
  role_level?: number;
  pinned_card?: string | null;
}

export interface ThreadChatSsePayload {
  event: "draft" | "message" | "action_sync" | "pin_update";
  thread_id: string;
  text?: string;
  message?: AddonChatMessage;
  message_id?: string;
  action_id?: string;
  resolved_by?: string;
  pinned_card?: string;
}

export interface ThreadChatWorkspaceProps {
  threads: ReadonlyArray<ThreadSummary>;
  activeThreadId: string;
  messages: ReadonlyArray<AddonChatMessage>;
  onSelectThread: (threadId: string) => void;
  onSend: (threadId: string, text: string) => void | Promise<void>;
  onAction?: (
    threadId: string,
    messageId: string,
    action: ChatActionItem,
    confirmed: boolean,
  ) => void | Promise<void>;
  sseUrl?: string;
  sending?: boolean;
  placeholder?: string;
  className?: string;
}

export function formatRoleBadge(level?: number): string {
  const n = level ?? 10;
  if (n >= 100) return "Admin";
  if (n >= 40) return "Owner";
  if (n >= 30) return "Mod+";
  if (n >= 20) return "Mod";
  return "Member";
}

export function ThreadChatWorkspace({
  threads,
  activeThreadId,
  messages,
  onSelectThread,
  onSend,
  onAction,
  sseUrl,
  sending = false,
  placeholder = "Nachricht an diesen Thread…",
  className = "",
}: ThreadChatWorkspaceProps) {
  const [liveDraft, setLiveDraft] = useState<string | null>(null);
  const [livePin, setLivePin] = useState<string | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];
  const pinnedCard = livePin ?? activeThread?.pinned_card ?? null;

  useEffect(() => {
    setLiveDraft(null);
    setLivePin(null);
  }, [activeThreadId]);

  useEffect(() => {
    if (!sseUrl || typeof globalThis.EventSource === "undefined") return;
    const source = new globalThis.EventSource(sseUrl);
    const onDraft = (evt: MessageEvent) => {
      try {
        const data = JSON.parse(String(evt.data)) as ThreadChatSsePayload;
        if (data.thread_id === activeThreadId) {
          setLiveDraft(data.text ?? "");
        }
      } catch {
        // ignore malformed SSE draft chunk
      }
    };
    const onMessage = (evt: MessageEvent) => {
      try {
        const data = JSON.parse(String(evt.data)) as ThreadChatSsePayload;
        if (data.thread_id === activeThreadId) {
          setLiveDraft(null);
        }
      } catch {
        // ignore malformed SSE message event
      }
    };
    const onPin = (evt: MessageEvent) => {
      try {
        const data = JSON.parse(String(evt.data)) as ThreadChatSsePayload;
        if (data.thread_id === activeThreadId && data.pinned_card) {
          setLivePin(data.pinned_card);
        }
      } catch {
        // ignore malformed SSE pin event
      }
    };
    source.addEventListener("draft", onDraft);
    source.addEventListener("message", onMessage);
    source.addEventListener("pin_update", onPin);
    return () => {
      source.close();
    };
  }, [sseUrl, activeThreadId]);

  return (
    <div className={`grid gap-3 md:grid-cols-[240px_1fr] ${className}`}>
      <aside className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-x-visible">
        {threads.map((thread) => {
          const selected = thread.id === activeThread?.id;
          return (
            <button
              key={thread.id}
              type="button"
              onClick={() => onSelectThread(thread.id)}
              className={`flex shrink-0 flex-col gap-1 rounded-2xl border px-3 py-2 text-left transition-colors ${
                selected
                  ? "border-[var(--faserf-accent,#03a9f4)] bg-[color-mix(in_srgb,var(--faserf-accent,#03a9f4)_14%,transparent)]"
                  : "border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-bg)] hover:bg-[var(--faserf-surface-3,rgba(127,127,127,0.12))]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-[var(--primary-text-color)]">
                  {thread.badge ? `${thread.badge} ` : ""}
                  {thread.title}
                </span>
                {thread.unread_count && thread.unread_count > 0 ? (
                  <span className="rounded-full bg-[var(--faserf-accent,#03a9f4)] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {thread.unread_count}
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-[var(--secondary-text-color)]">
                <Shield className="h-3 w-3 opacity-70" />
                <span>{formatRoleBadge(thread.role_level)}</span>
                {thread.last_message && <span className="truncate opacity-75">· {thread.last_message}</span>}
              </div>
            </button>
          );
        })}
      </aside>

      <section className="flex min-w-0 flex-col gap-2.5">
        {pinnedCard && (
          <div
            data-pinned-card="true"
            className="flex items-start gap-2 rounded-2xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3,rgba(127,127,127,0.1))] px-3.5 py-2.5 text-xs text-[var(--primary-text-color)]"
          >
            <Pin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--faserf-accent,#03a9f4)]" />
            <div className="whitespace-pre-wrap break-words leading-relaxed">{pinnedCard}</div>
          </div>
        )}
        <ChatStream
          messages={messages}
          sending={sending}
          draftText={liveDraft}
          placeholder={placeholder}
          onSend={(text) => onSend(activeThread?.id ?? activeThreadId, text)}
          onAction={
            onAction
              ? (msgId, act, confirmed) => onAction(activeThread?.id ?? activeThreadId, msgId, act, confirmed)
              : undefined
          }
        />
      </section>
    </div>
  );
}
