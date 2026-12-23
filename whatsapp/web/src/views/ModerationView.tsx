import { useCallback, useEffect, useState } from "react";
import { Save, Shield } from "lucide-react";
import { GlassCard, InfoTooltip, SettingRow, SettingsSection, SettingToggle } from "@faserf/addon-ui";
import { apiFetch } from "../lib/api";
import { ModerationSubTabs, type ModSubTab } from "./moderation/ModerationSubTabs";
import { ModerationForms, type GroupModConfig } from "./moderation/ModerationForms";

interface ModerationViewProps {
  sessionId: string;
  onNotify: (msg: string, isError?: boolean) => void;
  t: (k: string, fb?: string) => string;
}

interface ModerationStore {
  global_enabled?: boolean;
  global_rules?: string;
  ha_gemini_detected?: boolean;
  groups?: Record<string, GroupModConfig>;
}

interface ChatGroup {
  jid: string;
  name?: string;
  isGroup?: boolean;
}

export function ModerationView({ sessionId, onNotify, t }: ModerationViewProps) {
  const [store, setStore] = useState<ModerationStore>({});
  const [groups, setGroups] = useState<Array<{ id: string; subject: string }>>([]);
  const [selectedGroup, setSelectedGroup] = useState<string>("");
  const [subTab, setSubTab] = useState<ModSubTab>("core");
  const [draft, setDraft] = useState<GroupModConfig>({});
  const [globalRules, setGlobalRules] = useState("");
  const [dirty, setDirty] = useState(false);

  const loadAll = useCallback(() => {
    apiFetch<{ data?: ModerationStore } & ModerationStore>("api/moderation/config")
      .then((res) => {
        const s = res?.data ?? res ?? {};
        setStore(s);
        setGlobalRules(s.global_rules || "");
        if (selectedGroup && s.groups?.[selectedGroup]) {
          setDraft(s.groups[selectedGroup]);
        }
      })
      .catch(() => {});

    apiFetch<ChatGroup[]>(`api/chats?session_id=${encodeURIComponent(sessionId)}`)
      .then((list) => {
        const mapped = (Array.isArray(list) ? list : [])
          .filter((c) => c.isGroup || c.jid?.endsWith("@g.us"))
          .map((g) => ({ id: g.jid, subject: g.name || g.jid }));
        setGroups(mapped);
        setSelectedGroup((prev) => prev || mapped[0]?.id || "");
      })
      .catch(() => setGroups([]));
  }, [sessionId, selectedGroup]);

  useEffect(() => {
    loadAll();
  }, [sessionId]);

  useEffect(() => {
    if (!selectedGroup) return;
    setDraft(store.groups?.[selectedGroup] || {});
    setDirty(false);
  }, [selectedGroup, store.groups]);

  const toggleGlobal = async (enabled: boolean) => {
    setStore((prev) => ({ ...prev, global_enabled: enabled }));
    try {
      await apiFetch("api/moderation/config", {
        method: "POST",
        body: JSON.stringify({ global_enabled: enabled }),
      });
      onNotify(t("common.settings_saved", "Settings saved"));
    } catch {
      onNotify(t("common.settings_save_failed", "Failed to save settings"), true);
    }
  };

  const patchDraft = (patch: GroupModConfig) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  };

  const saveChanges = async () => {
    try {
      await apiFetch("api/moderation/config", {
        method: "POST",
        body: JSON.stringify({
          global_rules: globalRules,
          ...(selectedGroup ? { group_id: selectedGroup, group_config: draft } : {}),
        }),
      });
      setDirty(false);
      onNotify(t("common.settings_saved", "Settings saved"));
      loadAll();
    } catch {
      onNotify(t("common.settings_save_failed", "Failed to save settings"), true);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `moderation-${selectedGroup || "global"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (raw: string) => {
    try {
      const parsed = JSON.parse(raw) as GroupModConfig;
      setDraft(parsed);
      setDirty(true);
      onNotify("Config imported — click Save to apply");
    } catch {
      onNotify("Invalid JSON file", true);
    }
  };

  return (
    <div className="space-y-4">
      <SettingsSection title={t("nav.moderation", "Group Moderation")}>
        <SettingRow
          title="Enable Global Moderation"
          subtitle="Master switch for automated group moderation rules."
          right={
            <SettingToggle
              ariaLabel="Enable Global Moderation"
              checked={Boolean(store.global_enabled)}
              onChange={(v) => void toggleGlobal(v)}
            />
          }
        />
      </SettingsSection>

      <GlassCard className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[var(--faserf-accent)]" />
            <h2 className="text-sm font-bold sm:text-base">Group Configuration</h2>
            <InfoTooltip text="Configure per-group anti-spam, locks, welcome messages, captcha, AI moderation, and federations." />
          </div>
          <select
            aria-label="Select group"
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-2 text-xs sm:w-72"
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

      <ModerationSubTabs active={subTab} onChange={setSubTab} />

      <ModerationForms
        subTab={subTab}
        cfg={draft}
        globalRules={globalRules}
        geminiDetected={Boolean(store.ha_gemini_detected)}
        onPatch={patchDraft}
        onGlobalRulesChange={(val) => {
          setGlobalRules(val);
          setDirty(true);
        }}
        onExport={handleExport}
        onImport={(raw) => void handleImport(raw)}
      />

      {dirty && (
        <div className="sticky bottom-24 z-10 flex items-center justify-between gap-3 rounded-2xl border border-[var(--faserf-accent)]/40 bg-[var(--faserf-glass-elevated)] px-4 py-3 shadow-xl backdrop-blur-xl">
          <span className="text-xs font-semibold">Unsaved moderation changes</span>
          <button
            type="button"
            onClick={() => void saveChanges()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--faserf-accent)] px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </button>
        </div>
      )}
    </div>
  );
}
