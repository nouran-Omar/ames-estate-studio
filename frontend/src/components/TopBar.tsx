import type { Metadata, Prediction } from "../types";
import { fmtUSD } from "../format";
import { stepNames, t, type Language, type Theme } from "../i18n";

const STEP_KEYS = ["context", "structure", "amenities", "valuation"] as const;

export default function TopBar({ meta, online, step, onStep, onHome, pred, loading, language, onLanguage, theme, onTheme }: {
  meta: Metadata | null; online: boolean; step: number; onStep: (step: number) => void; onHome: () => void;
  pred: Prediction | null; loading: boolean;
  language: Language; onLanguage: () => void; theme: Theme; onTheme: () => void;
}) {
  const mi = meta?.model_info;
  const steps = stepNames(language);
  return <header className="studio-header">
    <button type="button" className="brand-lockup" onClick={onHome} aria-label={language === "ar" ? "العودة للصفحة الرئيسية" : "Back to home"}>
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden><rect width="32" height="32" rx="9" fill="#18181B" /><path d="M7 17 16 8l9 9v8h-6v-6h-6v6H7z" fill="#C25934" /></svg>
      <div className="leading-tight text-left"><div className="text-sm font-extrabold tracking-tight">Ames Estate Studio</div><div className="eyebrow !text-[9px]">{t(language, "brandSub")}</div></div>
    </button>
    <nav className="step-nav" aria-label={t(language, "valuationSteps")}>
      {steps.map((name, i) => <button key={STEP_KEYS[i]} type="button" onClick={() => onStep(i)} aria-current={step === i ? "step" : undefined}
        className={`step-tab ${step === i ? "step-tab-active" : ""}`}>
        <span className="step-number">{String(i + 1).padStart(2, "0")}</span><span>{name}</span>
      </button>)}
    </nav>
    <div className="header-status">
      {pred && <span className="header-price num" aria-live="polite">{loading ? t(language, "updating") : fmtUSD(pred.predicted_price)}</span>}
      <span className={`status-pill ${online ? "" : "status-offline"}`} title={mi ? `${mi.model} · ${mi.n_features} features · validation R² ${mi.r2}` : "Valuation service offline"}>
        <span className={`h-1.5 w-1.5 rounded-full ${online ? "bg-sage" : "bg-copper"}`} />
        <span>{online ? t(language, "modelReady") : t(language, "offline")}</span>
      </span>
      <button type="button" className="utility-toggle" aria-label={t(language, "logoLanguage")} onClick={onLanguage}>{language === "en" ? "عربي" : "EN"}</button>
      <button type="button" className="utility-toggle theme-toggle" aria-label={theme === "light" ? t(language, "themeDark") : t(language, "themeLight")} title={theme === "light" ? t(language, "themeDark") : t(language, "themeLight")} onClick={onTheme}>{theme === "light" ? "◐" : "☼"}</button>
    </div>
  </header>;
}
