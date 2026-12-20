import { Shield, Lock, Sparkles, Globe2, Download } from "lucide-react";

export type ModSubTab = "core" | "security" | "intelligence" | "federation" | "backup";

interface ModerationSubTabsProps {
  active: ModSubTab;
  onChange: (tab: ModSubTab) => void;
}

const ITEMS: Array<{ id: ModSubTab; label: string; icon: typeof Shield }> = [
  { id: "core", label: "Core", icon: Shield },
  { id: "security", label: "Security", icon: Lock },
  { id: "intelligence", label: "AI", icon: Sparkles },
  { id: "federation", label: "Federation", icon: Globe2 },
  { id: "backup", label: "Backup", icon: Download },
];

export function ModerationSubTabs({ active, onChange }: ModerationSubTabsProps) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
              isActive
                ? "bg-[var(--faserf-accent)] text-white"
                : "border border-[var(--faserf-glass-border)] bg-white/[0.04] text-[var(--secondary-text-color)] hover:bg-white/[0.08]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
