import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, MessageSquare, Plus, Smile, Users, X } from "lucide-react";
import { ChatStream, GlassCard, useUrlState, type AddonChatMessage } from "@faserf/addon-ui";
import { apiFetch } from "../lib/api";
import type { ChatMsg, ChatThread } from "../lib/types";
import { NewChatModal } from "./chats/NewChatModal";
import { MessageActionSheet } from "./chats/MessageActionSheet";

interface ChatsViewProps {
  sessionId: string;
  onNotify: (msg: string, isError?: boolean) => void;
  t: (k: string, fb?: string) => string;
}

export function ChatsView({ sessionId, onNotify, t }: ChatsViewProps) {
  const [chats, setChats] = useState<ChatThread[]>([]);
  const [selectedJid, setSelectedJid] = useUrlState<string>("jid", "");
  const [customThreads, setCustomThreads] = useState<Record<string, ChatThread>>({});
  const [messages, setMessages] = useState<AddonChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [actionMsg, setActionMsg] = useState<AddonChatMessage | null>(null);
  const [replyTo, setReplyTo] = useState<AddonChatMessage | null>(null);

  const selected =
    chats.find((c) => c.jid === selectedJid) ||
    customThreads[selectedJid] ||
    (selectedJid ? { jid: selectedJid, name: selectedJid, isGroup: selectedJid.endsWith("@g.us") } : null);

  const fetchChats = useCallback(() => {
    apiFetch<ChatThread[]>(`api/chats?session_id=${encodeURIComponent(sessionId)}`)
      .then((list) => setChats(Array.isArray(list) ? list : []))
      .catch(() => setChats([]));
  }, [sessionId]);

  const fetchMessages = useCallback(
    (jid: string, name?: string, silent = false) => {
      if (!silent) setLoading(true);
      apiFetch<ChatMsg[]>(
        `api/messages?session_id=${encodeURIComponent(sessionId)}&jid=${encodeURIComponent(jid)}`,
      )
        .then((list) => {
          const mapped: AddonChatMessage[] = (Array.isArray(list) ? list : []).map((m, i) => ({
            id: m.id || `${i}`,
            role: m.fromMe ? "user" : "assistant",
            author: m.fromMe ? "You" : m.sender || name || jid,
            text: m.text || "",
            timestamp: m.timestamp ? new Date(m.timestamp * 1000).toLocaleTimeString() : undefined,
          }));
          setMessages(mapped);
        })
        .catch(() => {
          if (!silent) setMessages([]);
        })
        .finally(() => {
          if (!silent) setLoading(false);
        });
    },
    [sessionId],
  );

  useEffect(() => {
    fetchChats();
    const timer = window.setInterval(fetchChats, 8000);
    return () => window.clearInterval(timer);
  }, [fetchChats]);

  useEffect(() => {
    if (!selectedJid) return;
    fetchMessages(selectedJid, selected?.name, false);
    const timer = window.setInterval(() => fetchMessages(selectedJid, selected?.name, true), 8000);
    return () => window.clearInterval(timer);
  }, [selectedJid, fetchMessages]);

  const sendMessage = async (text: string) => {
    if (!selected || !text.trim()) return;
    try {
      const payload: Record<string, unknown> = { number: selected.jid, message: text };
      if (replyTo?.id && !replyTo.id.startsWith("local-")) {
        payload.quotedMessageId = replyTo.id;
      }
      await apiFetch(`send_message?session_id=${encodeURIComponent(sessionId)}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setMessages((prev) => [
        ...prev,
        { id: `local-${Date.now()}`, role: "user", author: "You", text, timestamp: "Now" },
      ]);
      setReplyTo(null);
    } catch {
      onNotify("Failed to send message", true);
    }
  };

  const handleReact = async (msg: AddonChatMessage, emoji: string) => {
    if (!selected) return;
    try {
      await apiFetch(`send_reaction?session_id=${encodeURIComponent(sessionId)}`, {
        method: "POST",
        body: JSON.stringify({
          number: selected.jid,
          messageId: msg.id,
          reaction: emoji,
        }),
      });
      onNotify(emoji ? `Reacted ${emoji}` : "Reaction removed");
    } catch {
      onNotify("Failed to send reaction", true);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify("Copied to clipboard");
    } catch {
      onNotify("Copy failed", true);
    }
  };

  const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;

  return (
    <div className="wa-chat-shell grid grid-cols-1 gap-4 md:grid-cols-[300px_1fr]">
      <GlassCard className={`min-w-0 p-3 ${selected ? "hidden md:block" : "block"}`}>
        <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
          <h2 className="text-sm font-bold">{t("nav.chats", "Chats")}</h2>
          <button
            type="button"
            onClick={() => setNewChatOpen(true)}
            className="inline-flex h-8 items-center gap-1 rounded-xl bg-[var(--faserf-accent)]/20 px-2.5 text-xs font-semibold text-[var(--faserf-accent-strong)] hover:bg-[var(--faserf-accent)]/30"
            aria-label="New conversation"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New</span>
          </button>
        </div>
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
                onClick={() => setSelectedJid(c.jid)}
                className={`flex w-full min-w-0 items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-colors ${
                  active ? "bg-[var(--faserf-accent)]/20" : "hover:bg-white/[0.06]"
                }`}
              >
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--faserf-accent)]/15 text-[var(--faserf-accent)]">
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

      <GlassCard className={`wa-safe-bottom min-w-0 flex-col p-3 sm:p-4 ${selected ? "flex" : "hidden md:flex"}`}>
        {selected ? (
          <>
            <div className="mb-3 flex items-center gap-2 border-b border-[var(--faserf-glass-border)] pb-2.5">
              <button
                type="button"
                onClick={() => setSelectedJid("")}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/[0.06] md:hidden"
                aria-label="Back to chats"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{selected.name || selected.jid}</div>
                <div className="truncate text-[11px] text-[var(--secondary-text-color)]">{selected.jid}</div>
              </div>
              {lastMessage && (
                <button
                  type="button"
                  onClick={() => setActionMsg(lastMessage)}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[var(--faserf-glass-border)] bg-white/[0.04] hover:bg-white/[0.1]"
                  aria-label="Message actions"
                  title="React / Reply / Copy latest message"
                >
                  <Smile className="h-4 w-4 text-[var(--faserf-accent)]" />
                </button>
              )}
            </div>

            {replyTo && (
              <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-[var(--faserf-accent)]/30 bg-[var(--faserf-accent)]/10 px-3 py-1.5 text-[11px]">
                <span className="truncate">
                  Replying to <strong>{replyTo.author}</strong>: {replyTo.text}
                </span>
                <button type="button" onClick={() => setReplyTo(null)} aria-label="Cancel reply">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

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

      <NewChatModal
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        sessionId={sessionId}
        onNotify={onNotify}
        onOpenChat={(jid, name) => {
          setCustomThreads((prev) => ({
            ...prev,
            [jid]: { jid, name: name || jid, isGroup: jid.endsWith("@g.us") },
          }));
          setSelectedJid(jid);
        }}
      />

      <MessageActionSheet
        message={actionMsg}
        onClose={() => setActionMsg(null)}
        onReact={(msg, emoji) => void handleReact(msg, emoji)}
        onReply={(msg) => setReplyTo(msg)}
        onCopy={(txt) => void handleCopy(txt)}
      />
    </div>
  );
}
