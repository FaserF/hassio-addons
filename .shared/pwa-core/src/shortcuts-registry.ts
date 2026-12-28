/**
 * CUSM-derived Keyboard Shortcut registry, formatting, and event matching helpers.
 */

export interface ShortcutDefinition {
  id: string;
  category: string;
  label: string;
  combo: string;
  description?: string;
  allowInInputs?: boolean;
}

export function formatShortcutKeycaps(combo: string): string[] {
  return combo
    .split("+")
    .map((part) => {
      const norm = part.trim().toLowerCase();
      if (norm === "ctrl" || norm === "control") return "Ctrl";
      if (norm === "alt") return "Alt";
      if (norm === "shift") return "Shift";
      if (norm === "meta" || norm === "cmd") return "Cmd";
      if (norm === "space") return "Space";
      if (norm === "escape" || norm === "esc") return "Esc";
      if (norm === "arrowleft" || norm === "left") return "←";
      if (norm === "arrowright" || norm === "right") return "→";
      if (norm === "arrowup" || norm === "up") return "↑";
      if (norm === "arrowdown" || norm === "down") return "↓";
      return part.trim().length === 1 ? part.trim().toUpperCase() : part.trim();
    })
    .filter(Boolean);
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof (target as HTMLElement).tagName !== "string") return false;
  const el = target as HTMLElement;
  const tag = el.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return true;
  return Boolean(el.isContentEditable);
}

export function matchesShortcutEvent(
  event: Pick<KeyboardEvent, "key" | "ctrlKey" | "altKey" | "shiftKey" | "metaKey">,
  combo: string,
): boolean {
  const parts = combo
    .trim()
    .toLowerCase()
    .split("+")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return false;
  const key = parts[parts.length - 1];
  const needCtrl = parts.includes("ctrl") || parts.includes("control");
  const needAlt = parts.includes("alt");
  const needShift = parts.includes("shift");
  const needMeta = parts.includes("meta") || parts.includes("cmd");

  const evKey = event.key.toLowerCase();
  const normalizedEvKey = evKey === " " ? "space" : evKey;
  if (normalizedEvKey !== key) return false;

  // For shifted symbol keys like "?", browsers set shiftKey=true implicitly.
  const isShiftedSymbol = key === "?" && !needShift;
  if (Boolean(event.ctrlKey) !== needCtrl) return false;
  if (Boolean(event.altKey) !== needAlt) return false;
  if (Boolean(event.metaKey) !== needMeta) return false;
  if (!isShiftedSymbol && Boolean(event.shiftKey) !== needShift) return false;
  return true;
}

export class ShortcutRegistry {
  private entries = new Map<string, ShortcutDefinition>();

  register(def: ShortcutDefinition): () => void {
    this.entries.set(def.id, def);
    return () => {
      this.entries.delete(def.id);
    };
  }

  list(): ShortcutDefinition[] {
    return Array.from(this.entries.values());
  }

  grouped(): Record<string, ShortcutDefinition[]> {
    const out: Record<string, ShortcutDefinition[]> = {};
    for (const def of this.entries.values()) {
      (out[def.category] ??= []).push(def);
    }
    return out;
  }

  search(query: string): ShortcutDefinition[] {
    const q = query.trim().toLowerCase();
    if (!q) return this.list();
    return this.list().filter(
      (d) =>
        d.label.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.combo.toLowerCase().includes(q) ||
        (d.description ?? "").toLowerCase().includes(q),
    );
  }
}
