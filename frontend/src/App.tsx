import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { API_URL, ApiError, getMetadata, predict } from "./api";
import InputCards from "./components/InputCards";
import ResultPanel from "./components/ResultPanel";
import TopBar from "./components/TopBar";
import { Toast } from "./components/ui";
import { PRESETS, type Preset } from "./presets";
import type { FormState, HistoryEntry, Metadata, NumKey, Prediction, StrKey } from "./types";
import { validate } from "./validation";

const DEBOUNCE_MS = 450;

export default function App() {
  const [meta, setMeta] = useState<Metadata | null>(null);
  const [metaLoading, setMetaLoading] = useState(true);
  const [form, setForm] = useState<FormState | null>(null);
  const [pred, setPred] = useState<Prediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [online, setOnline] = useState(true);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; retry?: boolean } | null>(null);
  const hid = useRef(0);

  const loadMeta = useCallback(async () => {
    setMetaLoading(true);
    try {
      const m = await getMetadata();
      setMeta(m); setForm((f) => f ?? m.defaults); setOnline(true); setToast(null);
    } catch {
      setOnline(false);
      setToast({ message: `Can't reach the valuation API at ${API_URL}. Start the backend and retry.`, retry: true });
    } finally { setMetaLoading(false); }
  }, []);
  useEffect(() => { void loadMeta(); }, [loadMeta]);

  const errors = useMemo(() => (meta && form ? validate(form, meta) : {}), [meta, form]);
  const invalid = Object.keys(errors).length > 0;

  // Live valuation, debounced; stale requests are aborted.
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    if (!form || !meta || invalid) return;
    const ctrl = new AbortController();
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await predict(form, ctrl.signal);
        setPred(res); setOnline(true);
        setHistory((h) => {
          if (h[0] && JSON.stringify(h[0].form) === JSON.stringify(form)) return h;
          return [{ id: ++hid.current, at: Date.now(), price: res.predicted_price, form, neighborhood: form.Neighborhood }, ...h].slice(0, 5);
        });
        setLoading(false);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setLoading(false);
        if (e instanceof ApiError && e.offline) {
          setOnline(false);
          setToast({ message: `Can't reach the valuation API at ${API_URL}. Is the backend running?`, retry: true });
        } else setToast({ message: (e as Error).message });
      }
    }, DEBOUNCE_MS);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [form, meta, invalid, nonce]);

  const setNum = (k: NumKey, v: number | null) => { setActivePreset(null); setForm((f) => (f ? { ...f, [k]: v } : f)); };
  const setStr = (k: StrKey, v: string) => { setActivePreset(null); setForm((f) => (f ? { ...f, [k]: v } : f)); };
  const applyPreset = (p: Preset) => { if (meta) { setForm({ ...meta.defaults, ...p.patch }); setActivePreset(p.id); } };
  const reset = () => { if (meta) { setForm(meta.defaults); setActivePreset(null); } };
  const nbLabel = useCallback((v: string) => meta?.neighborhoods.find((n) => n.value === v)?.label ?? v, [meta]);
  const retry = () => { setToast(null); if (!meta) void loadMeta(); else setNonce((n) => n + 1); };

  return (
    <div className="min-h-screen">
      <TopBar meta={meta} presets={PRESETS} activePreset={activePreset} onPreset={applyPreset} online={online} />
      <main className="mx-auto max-w-[1280px] px-4 pb-28 pt-8 sm:px-8">
        <div className="mb-8 max-w-2xl rise">
          <p className="eyebrow">Ames, Iowa · Gradient-boosted valuation</p>
          <h1 className="mt-2 text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-[2.6rem]">
            What is this house <span className="text-copper">worth</span>?
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone">
            Describe the property below. Anything you leave at its default falls back to the typical Ames home, and the estimate updates as you edit.
          </p>
        </div>

        {metaLoading && !meta ? (
          <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]" aria-busy>
            <div className="space-y-5">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-56 !rounded-2xl" />)}</div>
            <div className="skeleton h-72 !rounded-2xl" />
          </div>
        ) : !meta || !form ? (
          <div className="rounded-2xl border border-hairline bg-surface p-10 text-center shadow-card">
            <h2 className="text-lg font-bold">Valuation service offline</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-stone">
              Start the API with <code className="num rounded bg-stone-tint px-1.5 py-0.5">uvicorn app.main:app --reload</code> in <code className="num">backend/</code>, then retry.
            </p>
            <button onClick={retry} className="mt-5 rounded-lg bg-copper px-4 py-2.5 text-sm font-semibold text-white hover:bg-copper-dark">Retry connection</button>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
            <InputCards form={form} meta={meta} errors={errors} setNum={setNum} setStr={setStr} />
            <div id="result" className="scroll-mt-24 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pb-2 lg:pr-1">
              <ResultPanel meta={meta} form={form} pred={pred} loading={loading} invalid={invalid}
                history={history} onRestore={(h) => { setForm(h.form); setActivePreset(null); }} onReset={reset}
                onToast={(m) => setToast({ message: m })} nbLabel={nbLabel} />
            </div>
          </div>
        )}

        <footer className="mt-14 border-t border-hairline pt-6 text-[11px] leading-relaxed text-stone">
          {meta ? <>Trained on {meta.model_info.trained_on}. Validation RMSE ≈ <span className="num">${Math.round(meta.model_info.rmse_usd).toLocaleString()}</span>.</> : null}{" "}
          Estimates are statistical, not appraisals. Unspecified attributes use training-set medians and modes.
        </footer>
      </main>
      {pred && form && !invalid && (
        <a href="#result" className="num fixed inset-x-0 bottom-0 z-30 flex items-center justify-between bg-ink px-5 py-3 text-white shadow-lift lg:hidden">
          <span className="text-[11px] uppercase tracking-[0.14em] text-white/60">{loading ? "Valuing…" : "Estimate"}</span>
          <span className="text-lg font-semibold">{Math.round(pred.predicted_price).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })}</span>
          <span className="text-xs text-copper">View ↓</span>
        </a>
      )}
      {toast && <Toast message={toast.message} onClose={() => setToast(null)} action={toast.retry ? { label: "Retry", run: retry } : undefined} />}
    </div>
  );
}
