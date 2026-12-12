import type { Metadata } from "../types";
import type { Preset } from "../presets";

export default function TopBar({ meta, presets, activePreset, onPreset, online }: {
  meta: Metadata | null; presets: Preset[]; activePreset: string | null; onPreset: (p: Preset) => void; online: boolean;
}) {
  const mi = meta?.model_info;
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/85 backdrop-blur">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 32 32" className="h-9 w-9" aria-hidden><rect width="32" height="32" rx="9" fill="#18181B" /><path d="M7 17 16 8l9 9v8h-6v-6h-6v6H7z" fill="#C25934" /></svg>
          <div className="leading-tight">
            <div className="text-[15px] font-extrabold tracking-tight">Ames Estate Studio</div>
            <div className="eyebrow !text-[10px]">Property valuation</div>
          </div>
        </div>

        <nav aria-label="Preset profiles" className="order-3 flex w-full gap-1.5 overflow-x-auto lg:order-none lg:w-auto lg:flex-1 lg:justify-center">
          {presets.map((p) => {
            const on = p.id === activePreset;
            return (
              <button key={p.id} onClick={() => onPreset(p)} title={p.blurb} disabled={!meta}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-copper/20 disabled:opacity-40 ${on ? "border-ink bg-ink text-white" : "border-hairline bg-white text-ink hover:border-ink"}`}>
                {p.name}
              </button>
            );
          })}
        </nav>

        <div className={`num ml-auto flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] ${online ? "border-hairline bg-white" : "border-copper bg-copper-tint text-copper-dark"}`}
          title={mi ? `${mi.model} · ${mi.n_estimators} trees · ${mi.n_features} features · RMSE ≈ $${Math.round(mi.rmse_usd).toLocaleString()}` : "Model offline"}>
          <span className={`h-1.5 w-1.5 rounded-full ${online ? "bg-sage" : "bg-copper"}`} />
          {mi ? <>Model: {mi.label} <span className="text-stone">|</span> Log RMSE: {mi.log_rmse.toFixed(4)} <span className="text-stone">|</span> R²: {mi.r2.toFixed(4)}</> : "Model: offline"}
        </div>
      </div>
    </header>
  );
}
