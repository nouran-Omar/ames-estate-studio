import { useState } from "react";
import type { FormState, HistoryEntry, Metadata, Prediction } from "../types";
import { fmtInt, fmtK, fmtSigned, fmtUSD } from "../format";
import { Card } from "./ui";

interface Props {
  meta: Metadata; form: FormState; pred: Prediction | null; loading: boolean; invalid: boolean;
  history: HistoryEntry[]; onRestore: (h: HistoryEntry) => void; onReset: () => void; onToast: (m: string) => void;
  nbLabel: (v: string) => string;
}

export default function ResultPanel({ meta, form, pred, loading, invalid, history, onRestore, onReset, onToast, nbLabel }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!pred) return;
    const text = `Ames Estate Studio valuation: ${fmtUSD(pred.predicted_price)} (likely range ${fmtUSD(pred.price_low)}–${fmtUSD(pred.price_high)})\n` +
      `${nbLabel(form.Neighborhood)} · Quality ${form.OverallQual}/10 · ${fmtInt(pred.engineered_features.TotalSF)} total sq ft · built ${form.YearBuilt}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600); }
    catch { onToast("Couldn't access the clipboard in this browser."); }
  };

  return (
    <div className="space-y-5">
      <Hero meta={meta} pred={pred} loading={loading} invalid={invalid} copied={copied} onCopy={copy} onReset={onReset} />
      {pred && <Drivers meta={meta} form={form} pred={pred} stale={loading} />}
      <History history={history} onRestore={onRestore} nbLabel={nbLabel} />
    </div>
  );
}

/* ------------------------------------------------------------------ Hero */
function Hero({ meta, pred, loading, invalid, copied, onCopy, onReset }: {
  meta: Metadata; pred: Prediction | null; loading: boolean; invalid: boolean; copied: boolean; onCopy: () => void; onReset: () => void;
}) {
  const mi = meta.model_info;
  const pos = pred ? 50 : 50;
  return (
    <section className="relative overflow-hidden rounded-2xl bg-ink p-6 text-white shadow-lift sm:p-7" aria-live="polite" aria-busy={loading}>
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-copper/25 blur-3xl" />
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">Estimated market value</span>
          <span className={`flex items-center gap-1.5 text-[11px] ${loading ? "text-copper" : "text-white/55"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${loading ? "animate-pulse bg-copper" : "bg-sage-tint"}`} />
            {loading ? "Valuing…" : "Live"}
          </span>
        </div>

        <div className="mt-3 min-h-[4.5rem]">
          {!pred && loading ? (
            <div className="space-y-3"><div className="skeleton h-12 w-64 !bg-white/10" /><div className="skeleton h-4 w-48 !bg-white/10" /></div>
          ) : pred ? (
            <div className={`transition-opacity ${loading ? "opacity-50" : "opacity-100"}`}>
              <div className="num text-[2.9rem] font-semibold leading-none tracking-tight sm:text-6xl">{fmtUSD(pred.predicted_price)}</div>
              <div className="num mt-3 text-sm text-white/70">
                Likely range <span className="text-white">{fmtUSD(pred.price_low)}</span> – <span className="text-white">{fmtUSD(pred.price_high)}</span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-white/60">{invalid ? "Fix the highlighted fields to see a valuation." : "Waiting for the valuation service…"}</p>
          )}
        </div>

        {pred && (
          <div className="mt-6">
            <div className="relative h-2 rounded-full bg-white/10">
              <div className="absolute inset-y-0 rounded-full bg-gradient-to-r from-copper/30 via-copper to-copper/30" style={{ left: "8%", right: "8%" }} />
              <div className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-white shadow" style={{ left: `${pos}%` }} />
            </div>
            <div className="num mt-2 flex justify-between text-[11px] text-white/50">
              <span>{fmtK(pred.price_low)}</span>
              <span>±{(mi.log_rmse * 100).toFixed(1)}% · 1 validation RMSE (log)</span>
              <span>{fmtK(pred.price_high)}</span>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2.5">
          <button onClick={onCopy} disabled={!pred}
            className="rounded-lg bg-copper px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-copper-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-copper/40 disabled:opacity-40">
            {copied ? "Copied ✓" : "Copy valuation"}
          </button>
          <button onClick={onReset}
            className="rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-white/90 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20">
            Reset to defaults
          </button>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Drivers */
function Drivers({ meta, form, pred, stale }: { meta: Metadata; form: FormState; pred: Prediction; stale: boolean }) {
  const s = meta.dataset_stats;
  const eng = pred.engineered_features;
  const rows: { label: string; value: number; avg: number; fmt: (n: number) => string; lowerIsBetter?: boolean }[] = [
    { label: "Living area", value: form.GrLivArea ?? 0, avg: s.GrLivArea.mean, fmt: (n) => `${fmtInt(n)} sf` },
    { label: "Total floor area", value: eng.TotalSF, avg: s.TotalSF.mean, fmt: (n) => `${fmtInt(n)} sf` },
    { label: "Overall quality", value: form.OverallQual ?? 0, avg: s.OverallQual.mean, fmt: (n) => `${n.toFixed(1).replace(/\.0$/, "")}/10` },
    { label: "Age at sale", value: eng.HouseAgeAtSale, avg: s.HouseAgeAtSale.mean, fmt: (n) => `${Math.round(n)} yr`, lowerIsBetter: true },
    { label: "Garage area", value: form.GarageArea ?? 0, avg: s.GarageArea.mean, fmt: (n) => `${fmtInt(n)} sf` },
    { label: "Lot area", value: form.LotArea ?? 0, avg: s.LotArea.mean, fmt: (n) => `${fmtInt(n)} sf` },
  ];
  const maxImpact = Math.max(...pred.drivers.map((d) => Math.abs(d.impact_usd)), 1);

  return (
    <Card title="Key price drivers" subtitle="How this home compares with the average Ames sale, and what each attribute is worth" className={`transition-opacity ${stale ? "opacity-60" : ""}`}>
      <h3 className="eyebrow mb-3">Versus Ames average</h3>
      <ul className="space-y-3.5">
        {rows.map((r) => {
          const scale = Math.max(r.value, r.avg) * 1.15 || 1;
          const diff = r.avg ? (r.value / r.avg - 1) * 100 : 0;
          const good = r.lowerIsBetter ? diff <= 0 : diff >= 0;
          return (
            <li key={r.label}>
              <div className="mb-1 flex items-baseline justify-between text-xs">
                <span className="font-semibold">{r.label}</span>
                <span className="flex items-center gap-2">
                  <span className="num font-medium">{r.fmt(r.value)}</span>
                  <span className={`num rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${good ? "bg-sage-tint text-sage" : "bg-stone-tint text-stone"}`}>
                    {diff >= 0 ? "+" : "−"}{Math.abs(diff).toFixed(0)}%
                  </span>
                </span>
              </div>
              <div className="relative h-2 rounded-full bg-stone-tint">
                <div className={`h-full rounded-full transition-[width] duration-500 ${good ? "bg-sage" : "bg-stone"}`} style={{ width: `${Math.min(100, (r.value / scale) * 100)}%` }} />
                <div className="absolute -top-1 h-4 w-0.5 rounded bg-ink" style={{ left: `${(r.avg / scale) * 100}%` }} title={`Average ${r.fmt(r.avg)}`} />
              </div>
              <div className="num mt-0.5 text-right text-[10px] text-stone">avg {r.fmt(r.avg)}</div>
            </li>
          );
        })}
      </ul>

      <h3 className="eyebrow mb-1 mt-7">Impact vs. a typical home</h3>
      <p className="mb-3 text-[11px] text-stone">Each group is reset to the training-set baseline and re-valued; the difference is its contribution.</p>
      <ul className="space-y-2.5">
        {pred.drivers.map((d) => {
          const w = (Math.abs(d.impact_usd) / maxImpact) * 50;
          const pos = d.impact_usd >= 0;
          return (
            <li key={d.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
              <span className="truncate text-xs font-medium">{d.label}</span>
              <span className={`num text-xs font-semibold ${pos ? "text-sage" : "text-copper-dark"}`}>{fmtSigned(d.impact_usd)}</span>
              <div className="relative col-span-2 h-1.5 rounded-full bg-stone-tint" aria-hidden>
                <div className="absolute inset-y-0 left-1/2 w-px bg-ink/25" />
                <div className={`absolute inset-y-0 rounded-full transition-all duration-500 ${pos ? "left-1/2 bg-sage" : "right-1/2 bg-copper"}`} style={{ width: `${w}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* --------------------------------------------------------------- History */
function History({ history, onRestore, nbLabel }: { history: HistoryEntry[]; onRestore: (h: HistoryEntry) => void; nbLabel: (v: string) => string }) {
  return (
    <Card title="Recent valuations" subtitle="Your last five estimates this session — click to restore">
      {history.length === 0 ? (
        <p className="text-xs text-stone">Estimates will appear here as you adjust the property.</p>
      ) : (
        <ol className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
          {history.map((h, i) => {
            const prev = history[i + 1];
            const delta = prev ? h.price - prev.price : null;
            return (
              <li key={h.id} className="shrink-0">
                <button onClick={() => onRestore(h)}
                  className={`w-40 rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-copper/20 ${i === 0 ? "border-copper bg-copper-tint/50" : "border-hairline bg-white"}`}>
                  <div className="num text-base font-semibold">{fmtUSD(h.price)}</div>
                  <div className="num mt-0.5 h-4 text-[11px] font-medium">
                    {delta !== null && delta !== 0 && <span className={delta > 0 ? "text-sage" : "text-copper-dark"}>{fmtSigned(delta)}</span>}
                  </div>
                  <div className="mt-1.5 truncate text-[11px] text-stone">{nbLabel(h.neighborhood)}</div>
                  <div className="num truncate text-[11px] text-stone">Q{h.form.OverallQual} · {fmtInt(h.form.GrLivArea ?? 0)} sf</div>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}
