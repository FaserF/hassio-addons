import { useEffect, useState } from "react";
import { ModalSheet } from "@faserf/addon-ui";
import { apiFetch } from "../../lib/api";

export interface TelegramBot {
  id: string;
  name?: string;
  username?: string;
  enabled?: boolean;
}

export interface TelegramMapping {
  id: string;
  bot_id?: string;
  whatsapp_jid?: string;
  telegram_chat_id?: string;
  name?: string;
  enabled?: boolean;
}

interface AddBotModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function AddTelegramBotModal({ open, onClose, onSaved, onNotify }: AddBotModalProps) {
  const [name, setName] = useState("");
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;
    setBusy(true);
    try {
      await apiFetch("api/telegram/bots", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), token: token.trim(), enabled: true }),
      });
      onNotify("Telegram bot connected");
      setName("");
      setToken("");
      onSaved();
      onClose();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to add Telegram bot", true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalSheet open={open} onClose={onClose} title="Add Telegram Bot" maxWidthClass="max-w-md">
      <form onSubmit={(e) => void submit(e)} className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--secondary-text-color)]">
            Display Name (optional)
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Family Bridge Bot"
            className="w-full rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-2 text-xs focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--secondary-text-color)]">
            Bot Token (from @BotFather)
          </label>
          <input
            type="password"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="123456:ABC-DEF..."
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
            Connect Bot
          </button>
        </div>
      </form>
    </ModalSheet>
  );
}

interface MappingModalProps {
  open: boolean;
  onClose: () => void;
  bots: TelegramBot[];
  editing: TelegramMapping | null;
  onSaved: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function TelegramMappingModal({
  open,
  onClose,
  bots,
  editing,
  onSaved,
  onNotify,
}: MappingModalProps) {
  const [name, setName] = useState("");
  const [botId, setBotId] = useState("");
  const [waJid, setWaJid] = useState("");
  const [tgChatId, setTgChatId] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setName(editing?.name || "");
    setBotId(editing?.bot_id || bots[0]?.id || "");
    setWaJid(editing?.whatsapp_jid || "");
    setTgChatId(editing?.telegram_chat_id || "");
  }, [editing, bots, open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waJid.trim() || !tgChatId.trim()) return;
    setBusy(true);
    try {
      await apiFetch("api/telegram/mappings", {
        method: "POST",
        body: JSON.stringify({
          id: editing?.id,
          name: name.trim(),
          bot_id: botId || bots[0]?.id,
          whatsapp_jid: waJid.trim(),
          telegram_chat_id: tgChatId.trim(),
          enabled: editing?.enabled ?? true,
        }),
      });
      onNotify(editing ? "Mapping updated" : "Mapping created");
      onSaved();
      onClose();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to save mapping", true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={editing ? "Edit Chat Mapping" : "Add Chat Mapping"}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={(e) => void submit(e)} className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--secondary-text-color)]">
            Label (optional)
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Home Group Mirror"
            className="w-full rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-2 text-xs focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--secondary-text-color)]">
            Telegram Bot
          </label>
          <select
            value={botId}
            onChange={(e) => setBotId(e.target.value)}
            className="w-full rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-2 text-xs focus:outline-none"
          >
            {bots.map((b) => (
              <option key={b.id} value={b.id}>
                {b.username ? `@${b.username}` : b.name || b.id}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--secondary-text-color)]">
            WhatsApp JID
          </label>
          <input
            type="text"
            required
            value={waJid}
            onChange={(e) => setWaJid(e.target.value)}
            placeholder="120363...@g.us"
            className="w-full rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-2 text-xs focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--secondary-text-color)]">
            Telegram Chat ID
          </label>
          <input
            type="text"
            required
            value={tgChatId}
            onChange={(e) => setTgChatId(e.target.value)}
            placeholder="-1001234567890"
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
            disabled={busy || bots.length === 0}
            className="rounded-xl bg-[var(--faserf-accent)] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            Save Mapping
          </button>
        </div>
      </form>
    </ModalSheet>
  );
}
