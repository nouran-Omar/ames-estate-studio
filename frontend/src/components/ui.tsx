import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import type { Option } from "../types";
import type { Language } from "../i18n";

/* ---------- Card ---------- */
export function Card({ index, title, subtitle, children, className = "" }: {
  index?: string; title: string; subtitle?: string; children: ReactNode; className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-hairline bg-surface p-5 shadow-card sm:p-6 ${className}`}>
      <header className="mb-5 flex items-baseline gap-3">
        {index && <span className="num text-xs font-medium text-copper">{index}</span>}
        <div>
          <h2 className="text-[15px] font-bold tracking-tight">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-stone">{subtitle}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}

/* ---------- Field wrapper ---------- */
export function Field({ label, hint, error, children, htmlFor, right }: {
  label: string; hint?: string; error?: string; children: ReactNode; htmlFor?: string; right?: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className="text-xs font-semibold text-ink/80">{label}</label>
        {right}
      </div>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-[11px] font-medium text-copper-dark">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[11px] text-stone">{hint}</p>
      ) : null}
    </div>
  );
}

const inputBase =
  "w-full rounded-lg border bg-white px-3 py-2 text-sm transition focus:outline-none focus:ring-4 focus:ring-copper/15 focus:border-copper";

/* ---------- Number field ---------- */
export function NumberField({ label, value, onChange, error, unit, min, max, step = 1, hint }: {
  label: string; value: number | null; onChange: (v: number | null) => void; error?: string;
  unit?: string; min?: number; max?: number; step?: number; hint?: string;
}) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} htmlFor={id}>
      <div className="relative">
        <input
          id={id} type="number" inputMode="decimal" min={min} max={max} step={step}
          value={value ?? ""} aria-invalid={!!error}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
          className={`${inputBase} num ${unit ? "pr-10" : ""} ${error ? "border-copper bg-copper-tint/40" : "border-hairline"}`}
        />
        {unit && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-stone">{unit}</span>}
      </div>
    </Field>
  );
}

/* ---------- Slider ---------- */
export function SliderField({ label, value, onChange, min, max, tag, error }: {
  label: string; value: number | null; onChange: (v: number) => void; min: number; max: number; tag?: string; error?: string;
}) {
  const id = useId();
  const v = value ?? min;
  const pct = ((v - min) / (max - min)) * 100;
  return (
    <Field
      label={label} htmlFor={id} error={error}
      right={
        <span className="flex items-center gap-2">
          {tag && <span className="slider-tag rounded-full bg-copper-tint px-2 py-0.5 text-[11px] font-semibold text-copper-dark">{tag}</span>}
          <span className="num w-9 rounded-md bg-ink px-1.5 py-0.5 text-center text-xs font-semibold text-white">{v}<span className="text-white/50">/{max}</span></span>
        </span>
      }
    >
      <input id={id} type="range" min={min} max={max} step={1} value={v}
        style={{ ["--p" as string]: `${pct}%` }} onChange={(e) => onChange(Number(e.target.value))} />
      <div className="num mt-0.5 flex justify-between px-0.5 text-[10px] text-stone/70">
        {Array.from({ length: max - min + 1 }, (_, i) => <span key={i}>{min + i}</span>)}
      </div>
    </Field>
  );
}

/* ---------- Stepper ---------- */
export function Stepper({ label, value, onChange, min, max, error, language = "en" }: {
  label: string; value: number | null; onChange: (v: number) => void; min: number; max: number; error?: string;
  language?: Language;
}) {
  const v = value ?? min;
  const btn = "grid h-9 w-9 place-items-center rounded-lg border border-hairline bg-white text-lg leading-none text-ink transition hover:border-ink disabled:opacity-30 disabled:hover:border-hairline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-copper/20";
  return (
    <Field label={label} error={error}>
      <div className="flex items-center gap-2" role="group" aria-label={label}>
        <button type="button" className={btn} aria-label={`${language === "ar" ? "تقليل" : "Decrease"} ${label}`} disabled={v <= min} onClick={() => onChange(v - 1)}>−</button>
        <span className="num w-8 text-center text-base font-semibold" aria-live="polite">{v}</span>
        <button type="button" className={btn} aria-label={`${language === "ar" ? "زيادة" : "Increase"} ${label}`} disabled={v >= max} onClick={() => onChange(v + 1)}>+</button>
      </div>
    </Field>
  );
}

/* ---------- Segmented ---------- */
export function Segmented({ label, value, options, onChange, hint }: {
  label: string; value: string; options: Option[]; onChange: (v: string) => void; hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-lg bg-stone-tint p-1">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)}
              className={`num flex-1 rounded-md px-2 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-copper/20 ${on ? "bg-ink text-white shadow" : "text-stone hover:text-ink"}`}>
              {o.label}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

/* ---------- Select ---------- */
export function SelectField({ label, value, options, onChange }: {
  label: string; value: string; options: Option[]; onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputBase} border-hairline`}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

/* ---------- Searchable combobox ---------- */
export function Combobox({ label, value, options, onChange, error, language = "en" }: {
  label: string; value: string; options: Option[]; onChange: (v: string) => void; error?: string;
  language?: Language;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const selected = options.find((o) => o.value === value);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hi, setHi] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? options.filter((o) => o.label.toLowerCase().includes(s) || o.value.toLowerCase().includes(s)) : options;
  }, [q, options]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) { setOpen(false); setQ(""); } };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const pick = (o: Option) => { onChange(o.value); setOpen(false); setQ(""); };

  return (
    <Field label={label} htmlFor={id} error={error}>
      <div ref={root} className="relative">
        <input
          id={id} role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list" autoComplete="off"
          value={open ? q : selected ? selected.label : ""} placeholder={open ? (language === "ar" ? "ابحثي عن حي…" : "Search neighborhoods…") : (language === "ar" ? "اختاري…" : "Select…")}
          onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setHi(0); setOpen(true); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, filtered.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
            else if (e.key === "Enter" && open && filtered[hi]) { e.preventDefault(); pick(filtered[hi]); }
            else if (e.key === "Escape") { setOpen(false); setQ(""); }
          }}
          className={`${inputBase} pr-8 ${error ? "border-copper" : "border-hairline"}`}
        />
        <svg aria-hidden className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" viewBox="0 0 20 20" fill="currentColor"><path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" /></svg>
        {open && (
          <ul id={listId} role="listbox" className="absolute z-30 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-hairline bg-white p-1 shadow-lift">
            {filtered.length === 0 && <li className="px-3 py-2 text-xs text-stone">{language === "ar" ? "لا توجد نتائج" : "No matches"}</li>}
            {filtered.map((o, i) => (
              <li key={o.value} role="option" aria-selected={o.value === value}
                onMouseEnter={() => setHi(i)} onMouseDown={(e) => { e.preventDefault(); pick(o); }}
                className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm ${i === hi ? "bg-stone-tint" : ""} ${o.value === value ? "font-semibold text-copper-dark" : ""}`}>
                <span>{o.label}</span><span className="num text-[11px] text-stone">{o.value}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Field>
  );
}

/* ---------- Chip ---------- */
export function Chip({ label, value, tone = "stone", hint }: {
  label: string; value: string; tone?: "stone" | "sage" | "copper"; hint?: string;
}) {
  const tones = { stone: "bg-stone-tint text-ink", sage: "bg-sage-tint text-sage", copper: "bg-copper-tint text-copper-dark" };
  return (
    <div className={`rounded-xl px-3.5 py-2.5 ${tones[tone]}`} title={hint}>
      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] opacity-70">{label}</div>
      <div className="num mt-0.5 text-lg font-semibold">{value}</div>
    </div>
  );
}

/* ---------- Toast ---------- */
export function Toast({ message, onClose, action }: { message: string; onClose: () => void; action?: { label: string; run: () => void } }) {
  useEffect(() => { const t = setTimeout(onClose, 9000); return () => clearTimeout(t); }, [message, onClose]);
  return (
    <div role="alert" className="rise fixed bottom-5 left-1/2 z-50 flex w-[min(92vw,30rem)] -translate-x-1/2 items-start gap-3 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-lift">
      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-copper" />
      <p className="flex-1 leading-snug">{message}</p>
      {action && <button onClick={action.run} className="shrink-0 font-semibold text-copper hover:underline">{action.label}</button>}
      <button onClick={onClose} aria-label="Dismiss" className="shrink-0 text-white/60 hover:text-white">✕</button>
    </div>
  );
}
