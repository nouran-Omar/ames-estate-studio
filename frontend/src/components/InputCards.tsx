import type { FormState, Metadata, NumKey, StrKey } from "../types";
import { fmtInt } from "../format";
import { Card, Chip, Combobox, NumberField, SelectField, Segmented, SliderField, Stepper } from "./ui";
import { PRESETS, type Preset } from "../presets";
import { fieldLabel, t, type Language } from "../i18n";

type Errors = Partial<Record<keyof FormState, string>>;
interface Props {
  step: number; form: FormState; meta: Metadata; errors: Errors;
  setNum: (k: NumKey, v: number | null) => void; setStr: (k: StrKey, v: string) => void;
  activePreset: string | null; onPreset: (preset: Preset) => void;
  language: Language;
}

export default function InputCards({ step, form, meta, errors, setNum, setStr, activePreset, onPreset, language }: Props) {
  const r = meta.ranges;
  const num = (k: NumKey, extra: Partial<Parameters<typeof NumberField>[0]> = {}) => (
    <NumberField label={fieldLabel(language, k)} value={form[k]} onChange={(v) => setNum(k, v)} error={errors[k]}
      min={r[k][0]} max={r[k][1]} {...extra} />
  );
  const totalSF = (form.TotalBsmtSF ?? 0) + (form["1stFlrSF"] ?? 0) + (form["2ndFlrSF"] ?? 0);
  const age = (form.YrSold ?? 0) - (form.YearBuilt ?? 0);

  if (step === 0) return (
    <Card index="01" title={t(language, "contextTitle")} subtitle={t(language, "contextSubtitle")} className="wizard-card">
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        {num("YearBuilt", { step: 1 })}
        {num("YearRemodAdd", { step: 1 })}
        {num("YrSold", { step: 1 })}
        <div className="col-span-2 sm:col-span-2"><Combobox language={language} label={fieldLabel(language, "Neighborhood")} value={form.Neighborhood} options={meta.neighborhoods}
          onChange={(v) => setStr("Neighborhood", v)} error={errors.Neighborhood} /></div>
        <SelectField label={fieldLabel(language, "MSZoning")} value={form.MSZoning}
          options={meta.ms_zoning.map((z) => ({ value: z, label: ZONING[z] ?? z }))} onChange={(v) => setStr("MSZoning", v)} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2" aria-label={t(language, "profileStart")}>
        <span className="mr-1 text-xs font-semibold text-stone">{t(language, "profileStart")}</span>
        {PRESETS.map((preset, index) => <button key={preset.id} type="button" onClick={() => onPreset(preset)}
          aria-pressed={activePreset === preset.id}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-copper/20 ${activePreset === preset.id ? "border-ink bg-ink text-white" : "border-hairline bg-white hover:border-ink"}`}>
          {language === "ar" ? ["منزل البداية", "منزل العائلة", "منزل تنفيذي"][index] : preset.name}
        </button>)}
      </div>
      {(form.YrSold ?? 0) > meta.notes.training_years[1] && <p className="mt-3 rounded-lg bg-stone-tint px-3 py-2 text-xs text-stone">
        {language === "ar" ? `هذا السيناريو خارج فترة مبيعات النموذج (${meta.notes.training_years[0]}–${meta.notes.training_years[1]})؛ ${t(language, "noMarketMovement")}` : `This scenario is outside the model's ${meta.notes.training_years[0]}–${meta.notes.training_years[1]} sales window; no later market movement is included.`}
      </p>}
    </Card>
  );

  if (step === 1) return (
    <Card index="02" title={t(language, "structureTitle")} subtitle={t(language, "structureSubtitle")} className="wizard-card">
      <div className="mb-3 grid grid-cols-2 gap-4">
        <SliderField label={fieldLabel(language, "OverallQual")} value={form.OverallQual} min={1} max={10}
          tag={language === "ar" ? "جودة" : "Quality"} onChange={(v) => setNum("OverallQual", v)} error={errors.OverallQual} />
        <SliderField label={fieldLabel(language, "OverallCond")} value={form.OverallCond} min={1} max={10}
          tag={language === "ar" ? "حالة" : "Condition"} onChange={(v) => setNum("OverallCond", v)} error={errors.OverallCond} />
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        {num("GrLivArea", { unit: "sq ft", step: 10 })}
        {num("TotalBsmtSF", { unit: "sq ft", step: 10 })}
        {num("1stFlrSF", { unit: "sq ft", step: 10 })}
        {num("2ndFlrSF", { unit: "sq ft", step: 10 })}
        {num("LotArea", { unit: "sq ft", step: 100 })}
      </div>
      <div className="structure-summary mt-4 grid grid-cols-2 gap-2 sm:max-w-md">
        <Chip label={t(language, "totalFloorArea")} value={`${fmtInt(totalSF)} sf`} hint="Basement + first floor + second floor" />
        <Chip label={t(language, "ageAtSale")} value={`${age} yr`} tone={age <= 10 ? "sage" : "stone"} hint="Sale year − year built" />
      </div>
    </Card>
  );

  return (
    <Card index="03" title={t(language, "amenitiesTitle")} subtitle={t(language, "amenitiesSubtitle")} className="wizard-card">
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        <Stepper language={language} label={fieldLabel(language, "FullBath")} value={form.FullBath} min={r.FullBath[0]} max={r.FullBath[1]} onChange={(v) => setNum("FullBath", v)} error={errors.FullBath} />
        <Stepper language={language} label={fieldLabel(language, "HalfBath")} value={form.HalfBath} min={r.HalfBath[0]} max={r.HalfBath[1]} onChange={(v) => setNum("HalfBath", v)} error={errors.HalfBath} />
        <Stepper language={language} label={fieldLabel(language, "BedroomAbvGr")} value={form.BedroomAbvGr} min={r.BedroomAbvGr[0]} max={r.BedroomAbvGr[1]} onChange={(v) => setNum("BedroomAbvGr", v)} error={errors.BedroomAbvGr} />
        <Segmented label={fieldLabel(language, "KitchenQual")} value={form.KitchenQual} onChange={(v) => setStr("KitchenQual", v)}
          options={meta.kitchen_quality.map((q) => ({ value: q, label: q }))} hint={language === "ar" ? "Ex ممتاز · Gd جيد · TA اعتيادي · Fa مقبول" : "Ex excellent · Gd good · TA typical · Fa fair"} />
        <Stepper language={language} label={fieldLabel(language, "GarageCars")} value={form.GarageCars} min={r.GarageCars[0]} max={r.GarageCars[1]} onChange={(v) => setNum("GarageCars", v)} error={errors.GarageCars} />
        {num("GarageArea", { unit: "sq ft", step: 10 })}
        <Stepper language={language} label={fieldLabel(language, "Fireplaces")} value={form.Fireplaces} min={r.Fireplaces[0]} max={r.Fireplaces[1]} onChange={(v) => setNum("Fireplaces", v)} error={errors.Fireplaces} />
        <Segmented label={fieldLabel(language, "CentralAir")} value={form.CentralAir} onChange={(v) => setStr("CentralAir", v)}
          options={[{ value: "Y", label: t(language, "yes") }, { value: "N", label: t(language, "no") }]} />
      </div>
      {Object.keys(errors).length > 0 && <p role="alert" className="mt-3 text-xs font-medium text-copper-dark">{t(language, "fixingFields")}</p>}
    </Card>
  );
}

const ZONING: Record<string, string> = {
  "C (all)": "C — Commercial", FV: "FV — Floating Village", RH: "RH — Residential High", RL: "RL — Residential Low", RM: "RM — Residential Medium",
};
