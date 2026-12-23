import { Download, Upload } from "lucide-react";
import { GlassCard, SettingRow, SettingsSection, SettingSelect, SettingToggle } from "@faserf/addon-ui";
import type { ModSubTab } from "./ModerationSubTabs";

export type GroupModConfig = Record<string, unknown>;

const LOCK_KEYS: Array<{ key: string; label: string }> = [
  { key: "image", label: "Images" },
  { key: "video", label: "Videos" },
  { key: "audio", label: "Audio / Voice" },
  { key: "document", label: "Documents" },
  { key: "sticker", label: "Stickers" },
  { key: "url", label: "External URLs" },
  { key: "invite", label: "Group Invites" },
  { key: "poll", label: "Polls" },
  { key: "contact", label: "Contacts" },
  { key: "location", label: "Locations" },
  { key: "forwarded", label: "Forwarded" },
  { key: "rtl", label: "RTL Text" },
];

interface ModerationFormsProps {
  subTab: ModSubTab;
  cfg: GroupModConfig;
  globalRules: string;
  geminiDetected: boolean;
  onPatch: (patch: GroupModConfig) => void;
  onGlobalRulesChange: (val: string) => void;
  onExport: () => void;
  onImport: (raw: string) => void;
}

export function ModerationForms({
  subTab,
  cfg,
  globalRules,
  geminiDetected,
  onPatch,
  onGlobalRulesChange,
  onExport,
  onImport,
}: ModerationFormsProps) {
  const locks = (cfg.locks && typeof cfg.locks === "object" ? cfg.locks : {}) as Record<string, boolean>;
  const warnings = (cfg.warnings && typeof cfg.warnings === "object" ? cfg.warnings : {}) as Record<string, unknown>;
  const antispam = (cfg.antispam && typeof cfg.antispam === "object" ? cfg.antispam : {}) as Record<string, unknown>;
  const captcha = (cfg.captcha && typeof cfg.captcha === "object" ? cfg.captcha : {}) as Record<string, unknown>;
  const greetings = (cfg.greetings && typeof cfg.greetings === "object" ? cfg.greetings : {}) as Record<string, unknown>;
  const ai = (cfg.ai && typeof cfg.ai === "object" ? cfg.ai : {}) as Record<string, unknown>;

  if (subTab === "core") {
    const rawMaxWarnings = warnings.max ?? cfg.maxWarnings ?? 3;
    const maxWarnings = Number.isFinite(Number(rawMaxWarnings)) ? Number(rawMaxWarnings) : 3;

    return (
      <div className="space-y-4">
        <SettingsSection title="Core Group Rules">
          <SettingRow
            title="Enable Group Moderation"
            subtitle="Activate automated moderation and bot commands in this group."
            right={
              <SettingToggle
                ariaLabel="Enable Group Moderation"
                checked={Boolean(cfg.enabled)}
                onChange={(v) => onPatch({ enabled: v })}
              />
            }
          />
          <SettingRow
            title="Welcome Message"
            subtitle="Greet new members joining the group."
            right={
              <SettingToggle
                ariaLabel="Welcome Message"
                checked={Boolean(greetings.welcomeEnabled ?? cfg.welcomeEnabled)}
                onChange={(v) =>
                  onPatch({ welcomeEnabled: v, greetings: { ...greetings, welcomeEnabled: v } })
                }
              />
            }
          />
          <SettingRow
            title="Captcha Verification"
            subtitle="Require newly joined members to verify before chatting."
            right={
              <SettingToggle
                ariaLabel="Captcha Verification"
                checked={Boolean(captcha.enabled)}
                onChange={(v) => onPatch({ captcha: { ...captcha, enabled: v } })}
              />
            }
          />
          <SettingRow
            title="Max Warnings"
            right={
              <input
                type="number"
                min={1}
                max={20}
                value={maxWarnings}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  const safeVal = Number.isFinite(parsed) ? Math.min(20, Math.max(1, parsed)) : 3;
                  onPatch({ maxWarnings: safeVal, warnings: { ...warnings, max: safeVal } });
                }}
                className="w-20 rounded-lg border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-2.5 py-1 text-xs tabular-nums focus:outline-none"
              />
            }
          />
          <SettingRow
            title="Warning Action"
            right={
              <SettingSelect
                ariaLabel="Warning Action"
                value={String(warnings.action ?? "kick")}
                options={[
                  { value: "kick", label: "Kick" },
                  { value: "ban", label: "Ban" },
                  { value: "mute", label: "Mute" },
                ]}
                onChange={(v) => onPatch({ warnings: { ...warnings, action: v } })}
              />
            }
          />
        </SettingsSection>

        <GlassCard className="space-y-2 p-4">
          <label className="block text-xs font-bold">Global Moderation Rules</label>
          <textarea
            rows={3}
            value={globalRules}
            onChange={(e) => onGlobalRulesChange(e.target.value)}
            placeholder="Shared rules applied across moderated groups..."
            className="w-full rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-2 text-xs focus:outline-none"
          />
        </GlassCard>
      </div>
    );
  }

  if (subTab === "security") {
    return (
      <div className="space-y-4">
        <SettingsSection title="Anti-Spam & Flood Guard">
          <SettingRow
            title="Anti-Link Protection"
            subtitle="Warn or remove unauthorized external links."
            right={
              <SettingToggle
                ariaLabel="Anti-Link Protection"
                checked={Boolean(cfg.antilink ?? locks.url)}
                onChange={(v) => onPatch({ antilink: v, locks: { ...locks, url: v } })}
              />
            }
          />
          <SettingRow
            title="Flood Detection"
            subtitle="Detect and restrict rapid message flooding."
            right={
              <SettingToggle
                ariaLabel="Flood Detection"
                checked={Boolean(antispam.floodEnabled ?? cfg.antispam)}
                onChange={(v) =>
                  onPatch({ antispam: { ...antispam, floodEnabled: v } })
                }
              />
            }
          />
          <SettingRow
            title="Anti-Raid Guard"
            subtitle="Automatically lock joins during sudden member spikes."
            right={
              <SettingToggle
                ariaLabel="Anti-Raid Guard"
                checked={Boolean(antispam.antiRaidEnabled)}
                onChange={(v) =>
                  onPatch({ antispam: { ...antispam, antiRaidEnabled: v } })
                }
              />
            }
          />
        </SettingsSection>

        <SettingsSection title="Content Locks">
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {LOCK_KEYS.map((item) => (
              <SettingRow
                key={item.key}
                title={item.label}
                right={
                  <SettingToggle
                    ariaLabel={`Lock ${item.label}`}
                    checked={Boolean(locks[item.key])}
                    onChange={(v) => onPatch({ locks: { ...locks, [item.key]: v } })}
                  />
                }
              />
            ))}
          </div>
        </SettingsSection>
      </div>
    );
  }

  if (subTab === "intelligence") {
    return (
      <SettingsSection
        title="AI Moderation (Gemini / OpenAI)"
        description={
          geminiDetected
            ? "Home Assistant AI API key detected automatically."
            : "Configure an AI API key in add-on settings or Home Assistant."
        }
      >
        <SettingRow
          title="Enable AI Moderation"
          subtitle="Evaluate flagged messages for toxicity, scams, and spam."
          right={
            <SettingToggle
              ariaLabel="Enable AI Moderation"
              checked={Boolean(ai.enabled)}
              onChange={(v) => onPatch({ ai: { ...ai, enabled: v } })}
            />
          }
        />
        <SettingRow
          title="AI Action Mode"
          right={
            <SettingSelect
              ariaLabel="AI Action Mode"
              value={String(ai.mode ?? "warn")}
              options={[
                { value: "log", label: "Log only" },
                { value: "warn", label: "Warn user" },
                { value: "delete", label: "Delete message" },
              ]}
              onChange={(v) => onPatch({ ai: { ...ai, mode: v } })}
            />
          }
        />
      </SettingsSection>
    );
  }

  if (subTab === "federation") {
    return (
      <GlassCard className="space-y-2 p-4">
        <h3 className="text-sm font-bold">Federation & Shared Bans</h3>
        <p className="text-xs text-[var(--secondary-text-color)]">
          Manage shared ban federations across multiple WhatsApp groups via{" "}
          <code>/api/moderation/federations</code>.
        </p>
        <SettingRow
          title="Join Federation Enforcement"
          subtitle="Sync bans from assigned federations into this group."
          right={
            <SettingToggle
              ariaLabel="Federation Enforcement"
              checked={Boolean(cfg.federationEnabled)}
              onChange={(v) => onPatch({ federationEnabled: v })}
            />
          }
        />
      </GlassCard>
    );
  }

  return (
    <GlassCard className="space-y-3 p-4">
      <h3 className="text-sm font-bold">Import / Export Group Config</h3>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--faserf-accent)]/20 px-3.5 py-2 text-xs font-semibold text-[var(--faserf-accent-strong)]"
        >
          <Download className="h-3.5 w-3.5" />
          Export JSON
        </button>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.04] px-3.5 py-2 text-xs font-semibold hover:bg-white/[0.08]">
          <Upload className="h-3.5 w-3.5" />
          Import JSON
          <input
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              file.text().then(onImport).catch(() => {});
              e.target.value = "";
            }}
          />
        </label>
      </div>
    </GlassCard>
  );
}
