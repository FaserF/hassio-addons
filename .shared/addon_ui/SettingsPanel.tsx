import type { ReactNode } from "react";

export interface SettingsSectionProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
}

export function SettingsSection({ title, description, icon, children }: SettingsSectionProps) {
  return (
    <section className="space-y-2.5">
      <div className="px-1">
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/60">
          {icon}
          <span>{title}</span>
        </h3>
        {description && <p className="mt-0.5 text-[11px] text-white/45">{description}</p>}
      </div>
      <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.045] backdrop-blur-xl">
        {children}
      </div>
    </section>
  );
}

export interface SettingRowProps {
  title: string;
  subtitle?: string;
  right: ReactNode;
}

export function SettingRow({ title, subtitle, right }: SettingRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-white">{title}</div>
        {subtitle && <div className="text-xs text-white/50">{subtitle}</div>}
      </div>
      <div className="shrink-0">{right}</div>
    </div>
  );
}

export interface SettingToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
  disabled?: boolean;
}

export function SettingToggle({ checked, onChange, ariaLabel, disabled = false }: SettingToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 disabled:opacity-45 ${
        checked ? "bg-[#1ed760]" : "bg-white/15"
      }`}
    >
      <span
        className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? "translate-x-5.5" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export interface SettingSelectProps {
  value: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  onChange: (value: string) => void;
  ariaLabel: string;
}

export function SettingSelect({ value, options, onChange, ariaLabel }: SettingSelectProps) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-[#1ed760]"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value} className="bg-[#111218] text-white">
          {opt.label}
        </option>
      ))}
    </select>
  );
}
