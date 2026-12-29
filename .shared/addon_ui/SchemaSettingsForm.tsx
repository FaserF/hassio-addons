import { useState } from "react";
import { Eye, EyeOff, RotateCcw } from "lucide-react";

export type SchemaChoice = string | { value: string; label?: string };

export interface SchemaField {
  key?: string;
  name?: string;
  label?: string;
  title?: string;
  type?: string;
  description?: string;
  subtitle?: string;
  default?: unknown;
  placeholder?: string;
  choices?: SchemaChoice[];
  options?: SchemaChoice[];
  min?: number;
  max?: number;
  step?: number;
}

export interface SchemaSettingsFormProps {
  schema: SchemaField[];
  values: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  onResetDefaults?: () => void;
  emptyText?: string;
}

export function SchemaSettingsForm({
  schema,
  values,
  onChange,
  onResetDefaults,
  emptyText = "This item does not declare configurable schema fields.",
}: SchemaSettingsFormProps) {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  if (schema.length === 0) {
    return <p className="rounded-2xl border border-[var(--faserf-border)] bg-white/[0.03] p-4 text-xs text-white/60">{emptyText}</p>;
  }

  const handleReset = () => {
    if (onResetDefaults) {
      onResetDefaults();
      return;
    }
    schema.forEach((field, i) => {
      const k = String(field.key || field.name || `opt_${i}`);
      if (field.default !== undefined) onChange(k, field.default);
    });
  };

  return (
    <div className="space-y-3.5">
      {schema.map((field, i) => {
        const k = String(field.key || field.name || `opt_${i}`);
        const label = String(field.label || field.title || field.name || k);
        const desc = field.description || field.subtitle || "";
        const rawType = String(field.type || "text").toLowerCase();
        const curVal = values[k] !== undefined ? values[k] : field.default;
        const hasDefault = field.default !== undefined && field.default !== "" && field.default !== null;
        const isModified = hasDefault && String(curVal ?? "") !== String(field.default ?? "");
        const choices = (field.choices || field.options || []).map((c) =>
          typeof c === "string" ? { value: c, label: c } : { value: String(c.value), label: String(c.label ?? c.value) }
        );

        if (rawType === "toggle" || rawType === "boolean" || rawType === "bool") {
          const checked = Boolean(curVal);
          return (
            <div key={k} className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--faserf-border)] bg-white/[0.04] p-3.5">
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white">
                  <span>{label}</span>
                  {isModified && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-normal text-white/60">Modified</span>}
                </div>
                {desc && <p className="text-[11px] leading-relaxed text-white/60">{desc}</p>}
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                onClick={() => onChange(k, !checked)}
                className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${
                  checked ? "bg-[var(--faserf-accent)]" : "bg-white/20"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    checked ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          );
        }

        if (rawType === "choice" || rawType === "select" || rawType === "enum" || choices.length > 0) {
          return (
            <div key={k} className="space-y-1.5 rounded-2xl border border-[var(--faserf-border)] bg-white/[0.04] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-white">{label}</label>
                {hasDefault && (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/55">
                    Default: {String(field.default)}
                  </span>
                )}
              </div>
              {desc && <p className="text-[11px] leading-relaxed text-white/60">{desc}</p>}
              <select
                value={String(curVal ?? "")}
                onChange={(e) => onChange(k, e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-xs text-white outline-none focus:border-[var(--faserf-accent)]"
              >
                {choices.map((c) => (
                  <option key={c.value} value={c.value} className="bg-[var(--faserf-surface,#111113)] text-white">
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          );
        }

        if (rawType === "secret" || rawType === "password") {
          const isShown = Boolean(revealed[k]);
          return (
            <div key={k} className="space-y-1.5 rounded-2xl border border-[var(--faserf-border)] bg-white/[0.04] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-white">{label}</label>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-300">Secret</span>
              </div>
              {desc && <p className="text-[11px] leading-relaxed text-white/60">{desc}</p>}
              <div className="flex items-center gap-1.5">
                <input
                  type={isShown ? "text" : "password"}
                  value={String(curVal ?? "")}
                  placeholder={field.placeholder || "Paste value…"}
                  onChange={(e) => onChange(k, e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 font-mono text-xs text-white outline-none focus:border-[var(--faserf-accent)]"
                />
                <button
                  type="button"
                  aria-label={isShown ? "Hide value" : "Show value"}
                  onClick={() => setRevealed((prev) => ({ ...prev, [k]: !isShown }))}
                  className="grid h-8.5 w-8.5 shrink-0 place-items-center rounded-xl bg-white/10 text-white/75 hover:bg-white/20"
                >
                  {isShown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          );
        }

        if (rawType === "number" || rawType === "int" || rawType === "float" || rawType === "range") {
          const numVal = Number(curVal ?? field.min ?? 0);
          return (
            <div key={k} className="space-y-1.5 rounded-2xl border border-[var(--faserf-border)] bg-white/[0.04] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-white">{label}</label>
                <span className="font-mono text-xs text-[var(--faserf-accent)]">{numVal}</span>
              </div>
              {desc && <p className="text-[11px] leading-relaxed text-white/60">{desc}</p>}
              {field.min !== undefined && field.max !== undefined ? (
                <input
                  type="range"
                  min={field.min}
                  max={field.max}
                  step={field.step ?? 1}
                  value={numVal}
                  onChange={(e) => onChange(k, Number(e.target.value))}
                  className="w-full accent-[var(--faserf-accent)]"
                />
              ) : (
                <input
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={String(curVal ?? "")}
                  onChange={(e) => onChange(k, e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-xs text-white outline-none focus:border-[var(--faserf-accent)]"
                />
              )}
            </div>
          );
        }

        return (
          <div key={k} className="space-y-1.5 rounded-2xl border border-[var(--faserf-border)] bg-white/[0.04] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-white">{label}</label>
              {hasDefault && (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/55">
                  Default: {String(field.default)}
                </span>
              )}
            </div>
            {desc && <p className="text-[11px] leading-relaxed text-white/60">{desc}</p>}
            <input
              type="text"
              value={String(curVal ?? "")}
              placeholder={field.placeholder || ""}
              onChange={(e) => onChange(k, e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-xs text-white outline-none focus:border-[var(--faserf-accent)]"
            />
          </div>
        );
      })}

      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/75 hover:bg-white/12 hover:text-white"
        >
          <RotateCcw className="h-3 w-3" /> Reset to defaults
        </button>
      </div>
    </div>
  );
}
