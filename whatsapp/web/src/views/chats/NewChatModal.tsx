import { useState } from "react";
import { MessageSquarePlus, Users } from "lucide-react";
import { ModalSheet } from "@faserf/addon-ui";
import { apiFetch } from "../../lib/api";

interface NewChatModalProps {
  open: boolean;
  onClose: () => void;
  sessionId: string;
  onOpenChat: (jid: string, name?: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function NewChatModal({ open, onClose, sessionId, onOpenChat, onNotify }: NewChatModalProps) {
  const [mode, setMode] = useState<"direct" | "group">("direct");
  const [phoneOrJid, setPhoneOrJid] = useState("");
  const [subject, setSubject] = useState("");
  const [participants, setParticipants] = useState("");
  const [busy, setBusy] = useState(false);

  const handleDirect = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phoneOrJid.trim();
    if (!cleaned) return;
    const jid = cleaned.includes("@") ? cleaned : `${cleaned.replace(/[^\d]/g, "")}@s.whatsapp.net`;
    if (!jid || jid === "@s.whatsapp.net") {
      onNotify("Enter a valid phone number or JID", true);
      return;
    }
    onOpenChat(jid, cleaned);
    setPhoneOrJid("");
    onClose();
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const list = participants
      .split(",")
      .map((s) => s.replace(/[^\d]/g, "").trim())
      .filter(Boolean);
    if (!subject.trim() || list.length === 0) {
      onNotify("Group name and at least one participant are required", true);
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch<{ id?: string; jid?: string; data?: { id?: string } }>(
        `groups/create?session_id=${encodeURIComponent(sessionId)}`,
        {
          method: "POST",
          body: JSON.stringify({
            session_id: sessionId,
            subject: subject.trim(),
            participants: list,
          }),
        },
      );
      const createdJid = res?.id || res?.jid || res?.data?.id;
      onNotify("Group created");
      if (createdJid) onOpenChat(createdJid, subject.trim());
      setSubject("");
      setParticipants("");
      onClose();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to create group", true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalSheet open={open} onClose={onClose} title="New Conversation" maxWidthClass="max-w-md">
      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={() => setMode("direct")}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold ${
            mode === "direct"
              ? "bg-[var(--faserf-accent)] text-white"
              : "border border-[var(--faserf-glass-border)] bg-white/[0.04]"
          }`}
        >
          <MessageSquarePlus className="h-3.5 w-3.5" />
          Direct Chat
        </button>
        <button
          type="button"
          onClick={() => setMode("group")}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold ${
            mode === "group"
              ? "bg-[var(--faserf-accent)] text-white"
              : "border border-[var(--faserf-glass-border)] bg-white/[0.04]"
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          Create Group
        </button>
      </div>

      {mode === "direct" ? (
        <form onSubmit={(e) => void handleDirect(e)} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--secondary-text-color)]">
              Phone Number or Chat JID
            </label>
            <input
              type="text"
              value={phoneOrJid}
              onChange={(e) => setPhoneOrJid(e.target.value)}
              placeholder="4917612345678 or ...@s.whatsapp.net"
              className="w-full rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-2 text-xs focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--faserf-glass-border)] px-3.5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[var(--faserf-accent)] px-3.5 py-2 text-xs font-semibold text-white"
            >
              Open Chat
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={(e) => void handleCreateGroup(e)} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--secondary-text-color)]">
              Group Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Project Team Chat"
              className="w-full rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-2 text-xs focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--secondary-text-color)]">
              Participant Numbers (comma separated)
            </label>
            <input
              type="text"
              value={participants}
              onChange={(e) => setParticipants(e.target.value)}
              placeholder="491761234567, 491769876543"
              className="w-full rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-2 text-xs focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--faserf-glass-border)] px-3.5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[var(--faserf-accent)] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              Create &amp; Open
            </button>
          </div>
        </form>
      )}
    </ModalSheet>
  );
}
