import type { ReactNode } from "react";

export interface SettingsSectionProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
}

export function SettingsSection({ title, description, icon, children }: SettingsSectionProps) {
  return (
    <section className="space-y-2">
      <div className="px-4">
        <h3 className="flex items-center gap-2 text-[0.8125rem] font-medium tracking-wide text-[var(--faserf-accent-text,var(--secondary-text-color))]">
          {icon}
          <span>{title}</span>
        </h3>
        {description && <p className="mt-0.5 text-xs text-[var(--secondary-text-color)] opacity-80">{description}</p>}
      </div>
      <div className="flex flex-col gap-[2px] overflow-hidden rounded-[24px] [&>*]:bg-[var(--faserf-settings-card,var(--faserf-surface,#1d2025))] [&>*:first-child]:rounded-t-[24px] [&>*:last-child]:rounded-b-[24px] [&>*]:rounded-[4px]">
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
    <div className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:brightness-105">
      <div className="min-w-0 flex-1">
        <div className="truncate text-[1rem] leading-5 font-normal text-[var(--primary-text-color,#e6e8ee)]">{title}</div>
        {subtitle && <div className="mt-0.5 line-clamp-2 text-[0.8125rem] leading-[1.0625rem] text-[var(--secondary-text-color,#a7aebc)]">{subtitle}</div>}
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

export interface SettingSliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  formatValue?: (val: number) => string;
  onChange: (value: number) => void;
  ariaLabel: string;
}

export function SettingSlider({
  value,
  min,
  max,
  step = 1,
  formatValue,
  onChange,
  ariaLabel,
}: SettingSliderProps) {
  return (
    <div className="flex items-center gap-2.5">
      <input
        type="range"
        aria-label={ariaLabel}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-24 cursor-pointer accent-[var(--faserf-accent,#03a9f4)] sm:w-28"
      />
      <span className="faserf-num w-12 text-right text-xs font-semibold text-[var(--primary-text-color)]">
        {formatValue ? formatValue(value) : value}
      </span>
    </div>
  );
}

export interface SettingColorPickerProps {
  value: string;
  presets: ReadonlyArray<string>;
  onChange: (hex: string) => void;
  ariaLabel: string;
}

export function SettingColorPicker({ value, presets, onChange, ariaLabel }: SettingColorPickerProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={ariaLabel}>
      {presets.map((hex) => {
        const active = value.toLowerCase() === hex.toLowerCase();
        return (
          <button
            key={hex}
            type="button"
            aria-label={`Select color ${hex}`}
            aria-pressed={active}
            onClick={() => onChange(hex)}
            style={{ backgroundColor: hex }}
            className={`h-6 w-6 rounded-full transition-transform ${
              active ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-black/40" : "opacity-80 hover:opacity-100"
            }`}
          />
        );
      })}
      <input
        type="color"
        aria-label={`${ariaLabel} custom`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-6 w-6 cursor-pointer overflow-hidden rounded-full border border-[var(--faserf-glass-border)] bg-transparent p-0"
      />
    </div>
  );
}

export interface SettingPriorityItem {
  id: string;
  label: string;
  meta?: string;
}

export interface SettingPriorityListProps {
  items: ReadonlyArray<SettingPriorityItem>;
  onMove: (id: string, delta: -1 | 1) => void;
}

export function SettingPriorityList({ items, onMove }: SettingPriorityListProps) {
  return (
    <ul className="divide-y divide-[var(--faserf-glass-border)]">
      {items.map((item, idx) => (
        <li key={item.id} className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="faserf-num grid h-5 w-5 shrink-0 place-items-center rounded-md bg-[var(--faserf-surface-2)] text-[10px] font-bold text-[var(--secondary-text-color)]">
              {idx + 1}
            </span>
            <div className="min-w-0">
              <div className="truncate font-semibold text-[var(--primary-text-color)]">{item.label}</div>
              {item.meta && <div className="truncate text-[10px] text-[var(--secondary-text-color)]">{item.meta}</div>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              disabled={idx === 0}
              aria-label={`Move ${item.label} up`}
              onClick={() => onMove(item.id, -1)}
              className="rounded-lg bg-[var(--faserf-surface-2)] px-2 py-1 text-[11px] font-bold disabled:opacity-30"
            >
              ↑
            </button>
            <button
              type="button"
              disabled={idx === items.length - 1}
              aria-label={`Move ${item.label} down`}
              onClick={() => onMove(item.id, 1)}
              className="rounded-lg bg-[var(--faserf-surface-2)] px-2 py-1 text-[11px] font-bold disabled:opacity-30"
            >
              ↓
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
