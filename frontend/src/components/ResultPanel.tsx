import { useState } from "react";
import type { FormState, HistoryEntry, Metadata, Prediction } from "../types";
import { fmtInt, fmtSigned, fmtUSD } from "../format";
import { fieldLabel, t, type Language } from "../i18n";

type View = "estimate" | "drivers" | "context" | "history";
const VIEW_KEYS: { id: View; key: "estimate" | "factors" | "datasetContext" | "scenarios" }[] = [
  { id: "estimate", key: "estimate" }, { id: "drivers", key: "factors" },
  { id: "context", key: "datasetContext" }, { id: "history", key: "scenarios" },
];
const DRIVER_LABELS: Record<string, [string, string]> = {
  quality: ["Overall quality & condition", "جودة البناء وحالته"], living: ["Living & basement area", "المساحة السكنية والقبو"],
  neighborhood: ["Neighborhood & zoning", "الحي والتصنيف العمراني"], age: ["Age & remodel", "العمر والتجديد"],
  kitchen: ["Kitchen & baths", "المطبخ والحمامات"], garage: ["Garage", "الجراج"], lot: ["Lot size", "مساحة الأرض"],
  fireplace: ["Fireplaces & climate", "المدافئ والتكييف"],
};

interface Props {
  view: View; onView: (view: View) => void; meta: Metadata; form: FormState; pred: Prediction | null;
  loading: boolean; invalid: boolean; history: HistoryEntry[]; onRestore: (h: HistoryEntry) => void;
  onReset: () => void; onToast: (m: string) => void; nbLabel: (v: string) => string;
  language: Language;
}

export default function ResultPanel({ view, onView, meta, form, pred, loading, invalid, history, onRestore, onReset, onToast, nbLabel, language }: Props) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!pred) return;
    const summary = `Ames Estate Studio: ${fmtUSD(pred.predicted_price)}; indicative model range ${fmtUSD(pred.price_low)}–${fmtUSD(pred.price_high)}. ${nbLabel(form.Neighborhood)}, quality ${form.OverallQual}/10, ${fmtInt(pred.engineered_features.TotalSF)} total sq ft. Historical Ames model, 2006–2010; not a current appraisal.`;
    try { await navigator.clipboard.writeText(summary); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }
    catch { onToast("Clipboard access is unavailable in this browser."); }
  };
  return <section className="result-workspace" aria-label="Valuation results">
    <nav className="result-tabs" aria-label={language === "ar" ? "تفاصيل التقييم" : "Result details"}>
      {VIEW_KEYS.map((item) => <button key={item.id} type="button" onClick={() => onView(item.id)} aria-current={view === item.id ? "page" : undefined}
        className={`result-tab ${view === item.id ? "result-tab-active" : ""}`}>{t(language, item.key)}</button>)}
    </nav>
    <div className="result-content" aria-live={view === "estimate" ? "polite" : undefined} aria-busy={loading}>
      {view === "estimate" && <>
        <div className="estimate-card">
          <div className="estimate-eyebrow">{t(language, "estimateTitle")} <span className="live-mark">{loading ? t(language, "updating") : t(language, "modelEstimate")}</span></div>
          <div className="estimate-value num">{pred ? fmtUSD(pred.predicted_price) : loading ? "Calculating…" : "—"}</div>
          {pred ? <p className="estimate-range">{t(language, "indicativeRange")} <b>{fmtUSD(pred.price_low)} – {fmtUSD(pred.price_high)}</b></p>
            : <p className="estimate-range">{invalid ? t(language, "fixValues") : t(language, "modelUnavailable")}</p>}
          <div className="estimate-actions"><button type="button" onClick={copy} disabled={!pred} className="action-primary">{copied ? t(language, "copied") : t(language, "copySummary")}</button>
            <button type="button" onClick={onReset} className="action-secondary">{t(language, "reset")}</button></div>
        </div>
        <div className="result-note"><strong>{t(language, "historicalModel")}</strong><span>{meta.model_info.trained_on}. Validation R² {meta.model_info.r2.toFixed(4)} · log RMSE {meta.model_info.log_rmse.toFixed(4)}.</span>
          <span>{t(language, "datasetBand")}</span></div>
      </>}
      {view === "drivers" && pred && <div className="detail-card"><div className="detail-heading"><h2>{t(language, "priceFactorsTitle")}</h2><p>{t(language, "factorsHint")}</p></div>
        <ol className="impact-list">{pred.drivers.map((driver) => <li key={driver.key}><span className="impact-label">{DRIVER_LABELS[driver.key]?.[language === "ar" ? 1 : 0] ?? driver.label}</span><span className={`num impact-value ${driver.impact_usd >= 0 ? "positive" : "negative"}`}>{fmtSigned(driver.impact_usd)}</span>
          <span className="impact-track"><span className={driver.impact_usd >= 0 ? "impact-positive" : "impact-negative"} style={{ width: `${Math.max(2, Math.abs(driver.impact_pct))}%` }} /></span></li>)}</ol>
      </div>}
      {view === "context" && pred && <div className="detail-card"><div className="detail-heading"><h2>{t(language, "comparisonTitle")}</h2><p>{t(language, "comparisonHint")}</p></div>
        <div className="context-grid">{[
          [t(language, "living"), form.GrLivArea ?? 0, meta.dataset_stats.GrLivArea.mean, (n: number) => `${fmtInt(n)} sq ft`],
          [t(language, "totalArea"), pred.engineered_features.TotalSF, meta.dataset_stats.TotalSF.mean, (n: number) => `${fmtInt(n)} sq ft`],
          [fieldLabel(language, "OverallQual"), form.OverallQual ?? 0, meta.dataset_stats.OverallQual.mean, (n: number) => `${n.toFixed(1)}/10`],
          [t(language, "age"), pred.engineered_features.HouseAgeAtSale, meta.dataset_stats.HouseAgeAtSale.mean, (n: number) => `${Math.round(n)} yr`],
          [t(language, "garage"), form.GarageArea ?? 0, meta.dataset_stats.GarageArea.mean, (n: number) => `${fmtInt(n)} sq ft`],
          [t(language, "lot"), form.LotArea ?? 0, meta.dataset_stats.LotArea.mean, (n: number) => `${fmtInt(n)} sq ft`],
        ].map(([label, value, average, format]) => {
          const fmt = format as (n: number) => string; const valueNum = value as number; const avgNum = average as number;
          return <div className="context-item" key={label as string}><span>{label as string}</span><b className="num">{fmt(valueNum)}</b><small>{t(language, "average")} <span className="num">{fmt(avgNum)}</span></small></div>;
        })}</div>
      </div>}
      {view === "history" && <div className="detail-card"><div className="detail-heading"><h2>{t(language, "historyTitle")}</h2><p>{t(language, "historyHint")}</p></div>
        {history.length === 0 ? <p className="empty-state">{t(language, "firstEstimate")}</p> : <ol className="scenario-grid">{history.map((item) => <li key={item.id}><button type="button" onClick={() => { onRestore(item); onView("estimate"); }} className="scenario-button">
          <b className="num">{fmtUSD(item.price)}</b><span>{nbLabel(item.neighborhood)} · Q{item.form.OverallQual} · {fmtInt(item.form.GrLivArea ?? 0)} sq ft</span></button></li>)}</ol>}
      </div>}
      {!pred && view !== "estimate" && <div className="detail-card empty-state">{t(language, "calculateFirst")}</div>}
    </div>
  </section>;
}
