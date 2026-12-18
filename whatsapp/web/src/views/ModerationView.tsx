import { useEffect, useState } from "react";
import { Shield } from "lucide-react";
import { GlassCard, InfoTooltip, SettingsSection, SettingToggle, SettingRow } from "@shared/index";
import { apiFetch } from "../lib/api";

interface ModerationViewProps {
  sessionId: string;
  onNotify: (msg: string, isError?: boolean) => void;
  t: (k: string, fb?: string) => string;
}

type ModConfig = Record<string, unknown>;

export function ModerationView({ sessionId, onNotify, t }: ModerationViewProps) {
  const [groups, setGroups] = useState<Array<{ id: string; subject: string }>>([]);
  const [selectedGroup, setSelectedGroup] = useState<string>("");
  const [cfg, setCfg] = useState<ModConfig>({});

  useEffect(() => {
    apiFetch<Array<{ id: string; subject?: string; name?: string }>>(
      `api/moderation/groups?session_id=${encodeURIComponent(sessionId)}`,
    )
      .then((list) => {
        const mapped = (Array.isArray(list) ? list : []).map((g) => ({
          id: g.id,
          subject: g.subject || g.name || g.id,
        }));
        setGroups(mapped);
        if (mapped.length > 0 && !selectedGroup) setSelectedGroup(mapped[0].id);
      })
      .catch(() => setGroups([]));
  }, [sessionId]);

  useEffect(() => {
    if (!selectedGroup) return;
    apiFetch<ModConfig>(
      `api/moderation/groups/${encodeURIComponent(selectedGroup)}?session_id=${encodeURIComponent(sessionId)}`,
    )
      .then((d) => setCfg(d || {}))
      .catch(() => setCfg({}));
  }, [selectedGroup, sessionId]);

  const updateKey = async (key: string, val: unknown) => {
    if (!selectedGroup) return;
    const next = { ...cfg, [key]: val };
    setCfg(next);
    try {
      await apiFetch(
        `api/moderation/groups/${encodeURIComponent(selectedGroup)}?session_id=${encodeURIComponent(sessionId)}`,
        { method: "POST", body: JSON.stringify(next) },
      );
      onNotify(t("common.settings_saved", "Settings saved"));
    } catch {
      onNotify(t("common.settings_save_failed", "Failed to save settings"), true);
    }
  };

  return (
    <div className="space-y-4">
      <GlassCard className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[var(--faserf-accent)]" />
            <h2 className="text-sm font-bold sm:text-base">{t("nav.moderation", "Group Moderation")}</h2>
            <InfoTooltip text="Configure per-group anti-spam, welcome messages, captcha, and AI moderation rules." />
          </div>
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-1.5 text-xs sm:w-72"
          >
            {groups.length === 0 && <option value="">No groups available</option>}
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.subject}
              </option>
            ))}
          </select>
        </div>
      </GlassCard>

      {selectedGroup && (
        <SettingsSection title="Core & Security Rules">
          <SettingRow
            title="Enable Group Moderation"
            subtitle="Activate automated moderation and bot commands in this group."
            right={
              <SettingToggle
                ariaLabel="Enable Group Moderation"
                checked={Boolean(cfg.enabled)}
                onChange={(v) => updateKey("enabled", v)}
              />
            }
          />
          <SettingRow
            title="Anti-Link Protection"
            subtitle="Automatically warn or remove unauthorized invite/external links."
            right={
              <SettingToggle
                ariaLabel="Anti-Link Protection"
                checked={Boolean(cfg.antilink)}
                onChange={(v) => updateKey("antilink", v)}
              />
            }
          />
          <SettingRow
            title="Anti-Spam Flood Guard"
            subtitle="Detect and mute rapid message flooding."
            right={
              <SettingToggle
                ariaLabel="Anti-Spam Flood Guard"
                checked={Boolean(cfg.antispam)}
                onChange={(v) => updateKey("antispam", v)}
              />
            }
          />
          <SettingRow
            title="Welcome Message"
            subtitle="Greet new members joining the group."
            right={
              <SettingToggle
                ariaLabel="Welcome Message"
                checked={Boolean(cfg.welcomeEnabled)}
                onChange={(v) => updateKey("welcomeEnabled", v)}
              />
            }
          />
          <SettingRow
            title="Max Warnings"
            right={
              <input
                type="number"
                min={1}
                max={10}
                value={Number(cfg.maxWarnings ?? 3)}
                onChange={(e) => updateKey("maxWarnings", Number(e.target.value))}
                className="w-20 rounded-lg border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-2.5 py-1 text-xs"
              />
            }
          />
        </SettingsSection>
      )}
    </div>
  );
}
