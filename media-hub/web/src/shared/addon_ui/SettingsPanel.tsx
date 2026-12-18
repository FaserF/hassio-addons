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
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--secondary-text-color)]">
          {icon}
          <span>{title}</span>
        </h3>
        {description && <p className="mt-0.5 text-[11px] text-[var(--secondary-text-color)] opacity-80">{description}</p>}
      </div>
      <div className="divide-y divide-[var(--faserf-glass-border)] overflow-hidden rounded-2xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-bg)] backdrop-blur-xl">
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
        <div className="text-sm font-semibold text-[var(--primary-text-color)]">{title}</div>
        {subtitle && <div className="text-xs text-[var(--secondary-text-color)]">{subtitle}</div>}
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
        checked ? "bg-[var(--faserf-accent,#03a9f4)]" : "bg-[var(--faserf-surface-3,rgba(127,127,127,0.22))]"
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
      className="rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-2)] px-3 py-1.5 text-xs font-semibold text-[var(--primary-text-color)] outline-none focus:border-[var(--faserf-accent,#03a9f4)]"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value} className="bg-[var(--faserf-surface-2)] text-[var(--primary-text-color)]">
          {opt.label}
        </option>
      ))}
    </select>
  );
}
