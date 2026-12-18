import { useEffect, useState } from "react";
import { ArrowLeft, MessageSquare, Users } from "lucide-react";
import { ChatStream, GlassCard, type AddonChatMessage } from "@shared/index";
import { apiFetch } from "../lib/api";
import type { ChatMsg, ChatThread } from "../lib/types";

interface ChatsViewProps {
  sessionId: string;
  onNotify: (msg: string, isError?: boolean) => void;
  t: (k: string, fb?: string) => string;
}

export function ChatsView({ sessionId, onNotify, t }: ChatsViewProps) {
  const [chats, setChats] = useState<ChatThread[]>([]);
  const [selected, setSelected] = useState<ChatThread | null>(null);
  const [messages, setMessages] = useState<AddonChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiFetch<ChatThread[]>(`api/chats?session_id=${encodeURIComponent(sessionId)}`)
      .then((list) => setChats(Array.isArray(list) ? list : []))
      .catch(() => setChats([]));
  }, [sessionId]);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    apiFetch<ChatMsg[]>(
      `api/messages?session_id=${encodeURIComponent(sessionId)}&jid=${encodeURIComponent(selected.jid)}`,
    )
      .then((list) => {
        const mapped: AddonChatMessage[] = (Array.isArray(list) ? list : []).map((m, i) => ({
          id: m.id || `${i}`,
          role: m.fromMe ? "user" : "assistant",
          author: m.fromMe ? "You" : m.sender || selected.name,
          text: m.text || "",
          timestamp: m.timestamp ? new Date(m.timestamp * 1000).toLocaleTimeString() : undefined,
        }));
        setMessages(mapped);
      })
      .catch(() => setMessages([]))
      .finally(() => setLoading(false));
  }, [selected, sessionId]);

  const sendMessage = async (text: string) => {
    if (!selected || !text.trim()) return;
    try {
      await apiFetch(`send_message?session_id=${encodeURIComponent(sessionId)}`, {
        method: "POST",
        body: JSON.stringify({ number: selected.jid, message: text }),
      });
      setMessages((prev) => [
        ...prev,
        { id: `local-${Date.now()}`, role: "user", author: "You", text, timestamp: "Now" },
      ]);
    } catch {
      onNotify("Failed to send message", true);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[300px_1fr]">
      <GlassCard className={`min-w-0 p-3 ${selected ? "hidden md:block" : "block"}`}>
        <h2 className="mb-2.5 px-1 text-sm font-bold">{t("nav.chats", "Chats")}</h2>
        <div className="max-h-[62dvh] space-y-1 overflow-y-auto pr-1">
          {chats.length === 0 && (
            <p className="px-2 py-6 text-center text-xs text-[var(--secondary-text-color)]">
              No recent chats loaded.
            </p>
          )}
          {chats.map((c) => {
            const active = selected?.jid === c.jid;
            return (
              <button
                key={c.jid}
                type="button"
                onClick={() => setSelected(c)}
                className={`flex w-full min-w-0 items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                  active ? "bg-[var(--faserf-accent)]/20" : "hover:bg-white/[0.06]"
                }`}
              >
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--faserf-accent)]/15 text-[var(--faserf-accent)]">
                  {c.isGroup ? <Users className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold">{c.name || c.jid}</div>
                  {c.lastMessage && (
                    <div className="truncate text-[11px] text-[var(--secondary-text-color)]">{c.lastMessage}</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </GlassCard>

      <GlassCard className={`min-w-0 flex-col p-3 sm:p-4 ${selected ? "flex" : "hidden md:flex"}`}>
        {selected ? (
          <>
            <div className="mb-3 flex items-center gap-2 border-b border-[var(--faserf-glass-border)] pb-2.5">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/[0.06] md:hidden"
                aria-label="Back to chats"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{selected.name || selected.jid}</div>
                <div className="truncate text-[11px] text-[var(--secondary-text-color)]">{selected.jid}</div>
              </div>
            </div>

            {loading ? (
              <p className="py-8 text-center text-xs text-[var(--secondary-text-color)]">
                {t("common.loading", "Loading...")}
              </p>
            ) : (
              <ChatStream messages={messages} onSend={sendMessage} />
            )}
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center py-16 text-xs text-[var(--secondary-text-color)]">
            Select a conversation to view messages.
          </div>
        )}
      </GlassCard>
    </div>
  );
}
