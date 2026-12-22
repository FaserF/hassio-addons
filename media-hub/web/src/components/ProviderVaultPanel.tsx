import { useState } from "react";
import { SecretTokenField } from "../shared/addon_ui/SecretTokenField";

export interface VaultEntryView {
  provider: string;
  configured: boolean;
  preview: string;
  note?: string;
}

export interface ProviderVaultPanelProps {
  entries: ReadonlyArray<VaultEntryView>;
  onSave: (provider: string, value: string) => Promise<void> | void;
  onDelete: (provider: string) => Promise<void> | void;
}

const LABELS: Record<string, string> = {
  spotify: "Spotify Session / Cookie",
  youtube_music: "YouTube Music Cookie",
  lastfm: "Last.fm Session Key",
  listenbrainz: "ListenBrainz Token",
  maloja: "Maloja API Key",
  monochrome_flac: "Monochrome FLAC Relay Token",
  qbdlx_flac: "QBDLX FLAC Relay Token",
  jellyfin: "Jellyfin API Key",
  subsonic: "Subsonic / Navidrome Token",
};

export function ProviderVaultPanel({ entries, onSave, onDelete }: ProviderVaultPanelProps) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-bg)] p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[var(--faserf-text)]">Encrypted Provider Vault</h3>
        <span className="text-[11px] text-[var(--faserf-text-muted)]">Protected by Spoiler Particle Veil</span>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {entries.map((entry) => (
          <div key={entry.provider} className="flex flex-col gap-2 rounded-xl border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] p-3">
            <SecretTokenField
              label={LABELS[entry.provider] ?? entry.provider}
              value={entry.configured ? entry.preview : ""}
              masked
              spoilerVeil
            />
            {editing === entry.provider ? (
              <div className="flex gap-2">
                <input
                  type="password"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Paste token or cookie..."
                  className="min-w-0 flex-1 rounded-lg border border-[var(--faserf-border)] bg-[var(--faserf-surface)] px-2.5 py-1.5 text-xs text-[var(--faserf-text)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    void onSave(entry.provider, draft);
                    setDraft("");
                    setEditing(null);
                  }}
                  className="rounded-lg bg-[var(--faserf-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--faserf-on-accent)]"
                >
                  Save
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(entry.provider);
                    setDraft("");
                  }}
                  className="rounded-lg border border-[var(--faserf-border)] px-2.5 py-1 text-xs font-medium text-[var(--faserf-text)] hover:bg-[var(--faserf-surface-3)]"
                >
                  {entry.configured ? "Rotate" : "Add"}
                </button>
                {entry.configured && (
                  <button
                    type="button"
                    onClick={() => void onDelete(entry.provider)}
                    className="rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--faserf-err)] hover:bg-[var(--faserf-err-soft)]"
                  >
                    Remove
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
