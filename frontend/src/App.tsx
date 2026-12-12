import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { API_URL, ApiError, getHousePhoto, getMetadata, predict } from "./api";
import InputCards from "./components/InputCards";
import ResultPanel from "./components/ResultPanel";
import TopBar from "./components/TopBar";
import HomePage from "./components/HomePage";
import { Toast } from "./components/ui";
import type { Preset } from "./presets";
import type { FormState, HistoryEntry, HousePhoto, Metadata, NumKey, Prediction, StrKey } from "./types";
import { validate } from "./validation";
import { localizeError, t, type Language, type Theme } from "./i18n";

const STEP_TITLE_KEYS = ["contextTitle", "structureTitle", "amenitiesTitle", "valuationTitle"] as const;
const FIELD_STEP: Partial<Record<keyof FormState, number>> = {
  YearBuilt: 0, YearRemodAdd: 0, YrSold: 0, Neighborhood: 0, MSZoning: 0,
  OverallQual: 1, OverallCond: 1, GrLivArea: 1, TotalBsmtSF: 1, "1stFlrSF": 1, "2ndFlrSF": 1, LotArea: 1,
  FullBath: 2, HalfBath: 2, BedroomAbvGr: 2, KitchenQual: 2, GarageCars: 2, GarageArea: 2, Fireplaces: 2, CentralAir: 2,
};
const FALLBACK_PHOTO: HousePhoto = { id: "contemporary-garden", style: "modern", photo_url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85", alt: "Contemporary home exterior with a landscaped garden", source: "Unsplash", source_url: "https://unsplash.com/", offset: 0, next_offset: 1 };

export default function App() {
  const [meta, setMeta] = useState<Metadata | null>(null);
  const [metaLoading, setMetaLoading] = useState(true);
  const [form, setForm] = useState<FormState | null>(null);
  const [pred, setPred] = useState<Prediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [online, setOnline] = useState(true);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [started, setStarted] = useState(false);
  const [resultView, setResultView] = useState<"estimate" | "drivers" | "context" | "history">("estimate");
  const [language, setLanguage] = useState<Language>(() => new URLSearchParams(window.location.search).get("lang") === "ar" ? "ar" : "en");
  const [theme, setTheme] = useState<Theme>(() => {
    try { return window.localStorage.getItem("ames-theme") === "dark" ? "dark" : "light"; }
    catch { return "light"; }
  });
  const [photo, setPhoto] = useState<HousePhoto>(FALLBACK_PHOTO);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; retry?: boolean } | null>(null);
  const hid = useRef(0);
  const photoOffset = useRef(0);
  const photoErrors = useRef(0);

  const loadMeta = useCallback(async () => {
    try {
      const m = await getMetadata();
      setMeta(m); setForm((f) => f ?? m.defaults); setOnline(true); setToast(null);
    } catch {
      setOnline(false);
      setToast({ message: `Can't reach the valuation API at ${API_URL}. Start the backend and retry.`, retry: true });
    } finally { setMetaLoading(false); }
  }, []);
  useEffect(() => {
    if (!started || meta) return;
    const timer = window.setTimeout(() => { void loadMeta(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadMeta, started, meta]);
  useEffect(() => { if (started) void getHousePhoto(0).then(setPhoto).catch(() => undefined); }, [started]);
  useEffect(() => {
    document.documentElement.lang = language === "ar" ? "ar" : "en-US";
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    const homeTitle = language === "ar"
      ? "Ames Estate Studio | تقدير قيمة المنازل في أميس"
      : "Ames Estate Studio | Ames Home Value Estimator";
    const homeDescription = language === "ar"
      ? "استكشفي تقديرًا إرشاديًا لقيمة منزل في أميس، آيوا، عبر أربع خطوات واضحة وشرح لمسار البيانات والنموذج."
      : "Explore an indicative Ames, Iowa home value estimate in four guided steps. Learn how the data, features and model shape every result.";
    const wizardTitle = language === "ar" ? "تقييم العقار | Ames Estate Studio" : "Property Valuation | Ames Estate Studio";
    document.title = started ? wizardTitle : homeTitle;
    const englishUrl = new URL(window.location.href);
    englishUrl.searchParams.delete("lang");
    const arabicUrl = new URL(englishUrl);
    arabicUrl.searchParams.set("lang", "ar");
    const localizedUrl = language === "ar" ? arabicUrl : englishUrl;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", localizedUrl.toString());
    document.querySelector('link[hreflang="en"]')?.setAttribute("href", englishUrl.toString());
    document.querySelector('link[hreflang="ar"]')?.setAttribute("href", arabicUrl.toString());
    document.querySelector('link[hreflang="x-default"]')?.setAttribute("href", englishUrl.toString());
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", localizedUrl.toString());
    document.querySelector('meta[name="description"]')?.setAttribute("content", homeDescription);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", started ? wizardTitle : homeTitle);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", homeDescription);
    document.querySelector('meta[property="og:locale"]')?.setAttribute("content", language === "ar" ? "ar_EG" : "en_US");
    document.querySelector('meta[property="og:locale:alternate"]')?.setAttribute("content", language === "ar" ? "en_US" : "ar_EG");
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", started ? wizardTitle : homeTitle);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", homeDescription);
  }, [language, started]);
  useEffect(() => {
    document.documentElement.dataset.view = started ? "wizard" : "landing";
    if (started) window.scrollTo(0, 0);
  }, [started]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0D1015" : "#FAF8F5");
    try { window.localStorage.setItem("ames-theme", theme); } catch { /* private browsing may disable storage */ }
  }, [theme]);

  const errors = useMemo(() => (meta && form ? validate(form, meta) : {}), [meta, form]);
  const visibleErrors = useMemo(() => Object.fromEntries(Object.entries(errors).map(([key, value]) => [key, localizeError(language, value)])) as typeof errors, [errors, language]);
  const invalid = Object.keys(errors).length > 0;
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    if (!started || !form || !meta || invalid) return;
    const ctrl = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await predict(form, ctrl.signal);
        setPred(res); setOnline(true);
        setHistory((items) => {
          if (items[0] && JSON.stringify(items[0].form) === JSON.stringify(form)) return items;
          return [{ id: ++hid.current, at: Date.now(), price: res.predicted_price, form, neighborhood: form.Neighborhood }, ...items].slice(0, 5);
        });
        setLoading(false);
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        setLoading(false);
        if (error instanceof ApiError && error.offline) {
          setOnline(false); setToast({ message: `Can't reach the valuation API at ${API_URL}. The service may be starting; retry in a moment.`, retry: true });
        } else setToast({ message: (error as Error).message });
      }
    }, 450);
    return () => { window.clearTimeout(timer); ctrl.abort(); };
  }, [started, form, meta, invalid, nonce]);

  const setNum = (key: NumKey, value: number | null) => { setActivePreset(null); setForm((current) => current ? { ...current, [key]: value } : current); };
  const setStr = (key: StrKey, value: string) => { setActivePreset(null); setForm((current) => current ? { ...current, [key]: value } : current); };
  const applyPreset = (preset: Preset) => { if (meta) { setForm({ ...meta.defaults, ...preset.patch }); setActivePreset(preset.id); } };
  const reset = () => { if (meta) { setForm(meta.defaults); setActivePreset(null); setStep(0); setResultView("estimate"); } };
  const retry = () => { setToast(null); if (!meta) { setMetaLoading(true); void loadMeta(); } else setNonce((value) => value + 1); };
  const nbLabel = useCallback((value: string) => meta?.neighborhoods.find((n) => n.value === value)?.label ?? value, [meta]);
  const refreshPhoto = useCallback(async (fromImageError = false) => {
    if (!fromImageError) photoErrors.current = 0;
    const next = photoOffset.current + 1;
    photoOffset.current = next;
    setPhotoLoading(true);
    try { setPhoto(await getHousePhoto(next)); }
    catch { setToast({ message: t(language, "errorPhoto") }); }
    finally { setPhotoLoading(false); }
  }, [language]);
  const handlePhotoError = () => { photoErrors.current += 1; if (photoErrors.current <= 4) void refreshPhoto(true); };
  const next = () => {
    const currentErrors = Object.keys(errors).filter((key) => FIELD_STEP[key as keyof FormState] === step);
    if (currentErrors.length) { setToast({ message: t(language, "fixingFields") }); return; }
    setStep((current) => Math.min(3, current + 1));
  };
  const previous = () => setStep((current) => Math.max(0, current - 1));
  const goToStep = (value: number) => setStep(value);
  const startValuation = () => { setStep(0); setStarted(true); };
  const goHome = () => { setStep(0); setStarted(false); };
  const changeLanguage = () => {
    const nextLanguage: Language = language === "en" ? "ar" : "en";
    const url = new URL(window.location.href);
    if (nextLanguage === "ar") url.searchParams.set("lang", "ar");
    else url.searchParams.delete("lang");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    setLanguage(nextLanguage);
  };

  if (!started) return <HomePage language={language} theme={theme}
    onLanguage={changeLanguage}
    onTheme={() => setTheme((current) => current === "light" ? "dark" : "light")}
    onStart={startValuation} />;

  return <div className="studio-shell" dir={language === "ar" ? "rtl" : "ltr"}>
    <TopBar meta={meta} online={online} step={step} onStep={goToStep} onHome={goHome} pred={pred} loading={loading} language={language}
      onLanguage={changeLanguage} theme={theme} onTheme={() => setTheme((current) => current === "light" ? "dark" : "light")} />
    <a href="#main-content" className="skip-link">{t(language, "skipMain")}</a>
    <main id="main-content" className="studio-main">
      {metaLoading && !meta ? <div className="startup-card" aria-busy="true"><div className="skeleton h-8 w-48 !rounded-lg" /><div className="skeleton mt-5 h-40 !rounded-xl" /><p>{t(language, "modelUnavailable")}</p></div>
        : !meta || !form ? <div className="startup-card"><div><h1>{t(language, "offlineTitle")}</h1><p>{t(language, "offlineHelp")}</p>
          <button type="button" onClick={retry} className="action-primary mt-4">{t(language, "retry")}</button></div></div>
          : step < 3 ? <div className={`step-stage ${step === 0 ? "step-stage-context" : ""}`} key={step}>
            <div className="stage-heading"><div><p className="eyebrow">{t(language, "step")} {String(step + 1).padStart(2, "0")} {t(language, "of")} 04</p><h1>{t(language, STEP_TITLE_KEYS[step])}</h1></div>
              <p className="stage-hint">{step === 0 ? t(language, "contextHint") : step === 1 ? t(language, "structureHint") : t(language, "amenitiesHint")}</p></div>
            <InputCards step={step} form={form} meta={meta} errors={visibleErrors} setNum={setNum} setStr={setStr} activePreset={activePreset} onPreset={applyPreset} language={language} />
            {step === 0 && <figure className="context-photo"><img src={photo.photo_url} alt={photo.alt} width="900" height="600" onError={handlePhotoError} />
              <figcaption><span>{t(language, "residentialArchitecture")} <a href={photo.source_url} target="_blank" rel="noreferrer">· {t(language, "photoBy")}</a></span>
                <button type="button" onClick={() => void refreshPhoto()} disabled={photoLoading} aria-label={t(language, "refreshPhoto")} className="photo-refresh">{photoLoading ? t(language, "loadingPhoto") : `${t(language, "refreshPhoto")} ↻`}</button></figcaption></figure>}
          </div> : meta && form ? <div className="step-stage result-stage" key="step-result">
            <div className="stage-heading"><div><p className="eyebrow">{t(language, "step")} 04 {t(language, "of")} 04</p><h1>{t(language, "valuationTitle")}</h1></div>
              <p className="stage-hint">{t(language, "valuationHint")}</p></div>
            <ResultPanel view={resultView} onView={setResultView} meta={meta} form={form} pred={pred} loading={loading} invalid={invalid} history={history}
              onRestore={(entry) => { setForm(entry.form); setActivePreset(null); setStep(0); }} onReset={reset} onToast={(message) => setToast({ message })} nbLabel={nbLabel} language={language} />
          </div> : null}
      <div className="wizard-footer">
        <p className="wizard-disclaimer">{t(language, "historicalDisclaimer")}</p>
        <div className="wizard-actions"><button type="button" onClick={previous} disabled={step === 0} className="action-secondary">{t(language, "back")}</button>
          {step < 3 ? <button type="button" onClick={next} className="action-primary">{step === 2 ? t(language, "viewValuation") : t(language, "continue")}<span aria-hidden="true"> →</span></button>
            : <button type="button" onClick={() => { setStep(0); setResultView("estimate"); }} className="action-primary">{t(language, "editProperty")}</button>}</div>
      </div>
    </main>
    {toast && <Toast message={toast.message} onClose={() => setToast(null)} action={toast.retry ? { label: "Retry", run: retry } : undefined} />}
  </div>;
}
