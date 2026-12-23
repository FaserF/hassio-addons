import { useCallback, useEffect, useState } from "react";
import { Edit2, Link2, Plus, Send, Trash2 } from "lucide-react";
import { GlassCard, InfoTooltip, SettingRow, SettingsSection, SettingToggle } from "@faserf/addon-ui";
import { apiFetch } from "../lib/api";
import {
  AddTelegramBotModal,
  TelegramMappingModal,
  type TelegramBot,
  type TelegramMapping,
} from "./telegram/TelegramModals";

interface TelegramViewProps {
  sessionId: string;
  onNotify: (msg: string, isError?: boolean) => void;
  t: (k: string, fb?: string) => string;
}

interface TelegramConfigResponse {
  success?: boolean;
  data?: {
    enabled?: boolean;
    bots?: TelegramBot[];
    mappings?: TelegramMapping[];
  };
  enabled?: boolean;
  bots?: TelegramBot[];
  mappings?: TelegramMapping[];
}

export function TelegramView({ sessionId, onNotify, t }: TelegramViewProps) {
  const [enabled, setEnabled] = useState(false);
  const [bots, setBots] = useState<TelegramBot[]>([]);
  const [mappings, setMappings] = useState<TelegramMapping[]>([]);
  const [botModalOpen, setBotModalOpen] = useState(false);
  const [mappingModalOpen, setMappingModalOpen] = useState(false);
  const [editingMapping, setEditingMapping] = useState<TelegramMapping | null>(null);

  const loadConfig = useCallback(() => {
    apiFetch<TelegramConfigResponse>(`api/telegram/config?session_id=${encodeURIComponent(sessionId)}`)
      .then((res) => {
        const cfg = res?.data ?? res ?? {};
        setEnabled(Boolean(cfg.enabled));
        setBots(Array.isArray(cfg.bots) ? cfg.bots : []);
        setMappings(Array.isArray(cfg.mappings) ? cfg.mappings : []);
      })
      .catch(() => {});
  }, [sessionId]);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const toggleBridge = async (next: boolean) => {
    setEnabled(next);
    try {
      await apiFetch(`api/telegram/toggle?session_id=${encodeURIComponent(sessionId)}`, {
        method: "POST",
        body: JSON.stringify({ enabled: next }),
      });
      onNotify(t("common.settings_saved", "Settings saved"));
    } catch {
      onNotify(t("common.settings_save_failed", "Failed to save settings"), true);
    }
  };

  const deleteBot = async (id: string) => {
    try {
      await apiFetch(`api/telegram/bots/${encodeURIComponent(id)}`, { method: "DELETE" });
      onNotify("Bot removed");
      loadConfig();
    } catch {
      onNotify("Failed to remove bot", true);
    }
  };

  const deleteMapping = async (id: string) => {
    try {
      await apiFetch(`api/telegram/mappings/${encodeURIComponent(id)}`, { method: "DELETE" });
      onNotify("Mapping removed");
      loadConfig();
    } catch {
      onNotify("Failed to remove mapping", true);
    }
  };

  const toggleMapping = async (id: string) => {
    try {
      await apiFetch(`api/telegram/mappings/${encodeURIComponent(id)}/toggle`, { method: "POST" });
      loadConfig();
    } catch {
      onNotify("Failed to toggle mapping", true);
    }
  };

  return (
    <div className="space-y-4">
      <SettingsSection
        title={t("nav.telegram", "Telegram Bridge")}
        description="Mirror WhatsApp chats and groups with Telegram bots in real-time."
      >
        <SettingRow
          title="Enable Telegram Bridge"
          subtitle="Forward messages between configured WhatsApp and Telegram mappings."
          right={
            <SettingToggle
              ariaLabel="Enable Telegram Bridge"
              checked={enabled}
              onChange={(v) => void toggleBridge(v)}
            />
          }
        />
      </SettingsSection>

      <GlassCard className={`p-4 ${enabled ? "" : "opacity-65"}`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Send className="h-4 w-4 text-[var(--faserf-accent)]" />
            <h3 className="text-sm font-bold">Configured Telegram Bots</h3>
            <InfoTooltip text="Bots registered for the native WhatsApp <-> Telegram bridge." />
          </div>
          <button
            type="button"
            onClick={() => setBotModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-xl bg-[var(--faserf-accent)]/20 px-2.5 py-1.5 text-xs font-semibold text-[var(--faserf-accent-strong)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Bot
          </button>
        </div>
        {bots.length === 0 ? (
          <p className="text-xs text-[var(--secondary-text-color)]">
            No Telegram bots configured yet.
          </p>
        ) : (
          <ul className="space-y-2 text-xs">
            {bots.map((b) => (
              <li
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.03] px-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold">{b.username ? `@${b.username}` : b.name || b.id}</div>
                  <div className="truncate text-[11px] text-[var(--secondary-text-color)]">{b.id}</div>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteBot(b.id)}
                  className="grid h-8 w-8 place-items-center rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25"
                  aria-label="Delete bot"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>

      <GlassCard className={`p-4 ${enabled ? "" : "opacity-65"}`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-[var(--faserf-accent)]" />
            <h3 className="text-sm font-bold">Chat Mappings</h3>
          </div>
          <button
            type="button"
            disabled={bots.length === 0}
            onClick={() => {
              setEditingMapping(null);
              setMappingModalOpen(true);
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-[var(--faserf-accent)]/20 px-2.5 py-1.5 text-xs font-semibold text-[var(--faserf-accent-strong)] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Mapping
          </button>
        </div>
        {mappings.length === 0 ? (
          <p className="text-xs text-[var(--secondary-text-color)]">
            No chat mappings configured yet.
          </p>
        ) : (
          <ul className="space-y-2 text-xs">
            {mappings.map((m) => (
              <li
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.03] px-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{m.name || m.whatsapp_jid || m.id}</div>
                  <div className="truncate text-[11px] text-[var(--secondary-text-color)]">
                    {m.whatsapp_jid} ↔ {m.telegram_chat_id}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <SettingToggle
                    ariaLabel="Toggle mapping"
                    checked={m.enabled !== false}
                    onChange={() => void toggleMapping(m.id)}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMapping(m);
                      setMappingModalOpen(true);
                    }}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-[var(--faserf-glass-border)] bg-white/[0.04]"
                    aria-label="Edit mapping"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteMapping(m.id)}
                    className="grid h-8 w-8 place-items-center rounded-lg bg-rose-500/15 text-rose-400"
                    aria-label="Delete mapping"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>

      <AddTelegramBotModal
        open={botModalOpen}
        onClose={() => setBotModalOpen(false)}
        onSaved={loadConfig}
        onNotify={onNotify}
      />

      <TelegramMappingModal
        open={mappingModalOpen}
        onClose={() => setMappingModalOpen(false)}
        bots={bots}
        editing={editingMapping}
        onSaved={loadConfig}
        onNotify={onNotify}
      />
    </div>
  );
}
