import React, { useEffect } from "react";
import { Keyboard } from "lucide-react";
import { ModalSheet } from "./ModalSheet";

export interface ShortcutItem {
  keys: string[];
  description: string;
  group?: string;
}

export interface KeyboardShortcutsModalProps {
  open: boolean;
  onClose: () => void;
  shortcuts: ShortcutItem[];
  title?: string;
  enableGlobalHotkey?: boolean;
  onToggle?: () => void;
}

export function KeyboardShortcutsModal({
  open,
  onClose,
  shortcuts,
  title = "Keyboard Shortcuts",
  enableGlobalHotkey = true,
  onToggle,
}: KeyboardShortcutsModalProps) {
  useEffect(() => {
    if (!enableGlobalHotkey || !onToggle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if (isInput) return;
      if (e.key === "?" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        onToggle();
      }
    };
    globalThis.window?.addEventListener("keydown", onKeyDown);
    return () => globalThis.window?.removeEventListener("keydown", onKeyDown);
  }, [enableGlobalHotkey, onToggle]);

  const grouped = shortcuts.reduce<Record<string, ShortcutItem[]>>((acc, item) => {
    const key = item.group || "General";
    (acc[key] ??= []).push(item);
    return acc;
  }, {});

  return (
    <ModalSheet open={open} onClose={onClose} title={title} maxWidthClass="max-w-lg">
      <div className="space-y-4">
        {Object.entries(grouped).map(([group, items]) => (
          <div key={group} className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5" />
              {group}
            </h4>
            <ul className="divide-y divide-white/10 rounded-xl border border-[var(--faserf-border)] bg-white/[0.03]">
              {items.map((item) => (
                <li key={item.description} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <span className="text-slate-200">{item.description}</span>
                  <span className="flex items-center gap-1 shrink-0">
                    {item.keys.map((k) => (
                      <kbd
                        key={k}
                        className="rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-slate-100"
                      >
                        {k}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </ModalSheet>
  );
}
