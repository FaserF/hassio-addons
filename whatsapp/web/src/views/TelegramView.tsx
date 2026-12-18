import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { GlassCard, InfoTooltip, SettingRow, SettingsSection, SettingToggle } from "@shared/index";
import { apiFetch } from "../lib/api";

interface TelegramViewProps {
  sessionId: string;
  onNotify: (msg: string, isError?: boolean) => void;
  t: (k: string, fb?: string) => string;
}

export function TelegramView({ sessionId, onNotify, t }: TelegramViewProps) {
  const [enabled, setEnabled] = useState(false);
  const [bots, setBots] = useState<Array<{ id: string; username?: string; name?: string }>>([]);

  useEffect(() => {
    apiFetch<{ enabled?: boolean }>(`api/telegram/config?session_id=${encodeURIComponent(sessionId)}`)
      .then((c) => setEnabled(Boolean(c?.enabled)))
      .catch(() => {});
    apiFetch<Array<{ id: string; username?: string; name?: string }>>(
      `api/telegram/bots?session_id=${encodeURIComponent(sessionId)}`,
    )
      .then((b) => setBots(Array.isArray(b) ? b : []))
      .catch(() => setBots([]));
  }, [sessionId]);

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
              onChange={toggleBridge}
            />
          }
        />
      </SettingsSection>

      <GlassCard className="p-4">
        <div className="mb-3 flex items-center gap-2">
          <Send className="h-4 w-4 text-[var(--faserf-accent)]" />
          <h3 className="text-sm font-bold">Configured Telegram Bots</h3>
          <InfoTooltip text="Bots registered for the native WhatsApp <-> Telegram bridge." />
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
                className="flex items-center justify-between rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.03] px-3 py-2"
              >
                <span className="truncate font-semibold">{b.username || b.name || b.id}</span>
                <span className="text-[var(--secondary-text-color)]">{b.id}</span>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
    </div>
  );
}
