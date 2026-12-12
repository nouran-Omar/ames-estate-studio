import type { FormState, Metadata, NumKey, StrKey } from "../types";
import { QUALITY_LABELS, fmtInt } from "../format";
import { LABELS } from "../validation";
import { Card, Chip, Combobox, NumberField, SelectField, Segmented, SliderField, Stepper } from "./ui";

type Errors = Partial<Record<keyof FormState, string>>;
interface Props {
  form: FormState; meta: Metadata; errors: Errors;
  setNum: (k: NumKey, v: number | null) => void;
  setStr: (k: StrKey, v: string) => void;
}

export default function InputCards({ form, meta, errors, setNum, setStr }: Props) {
  const r = meta.ranges;
  const num = (k: NumKey, extra: Partial<Parameters<typeof NumberField>[0]> = {}) => (
    <NumberField label={LABELS[k]} value={form[k]} onChange={(v) => setNum(k, v)} error={errors[k]}
      min={r[k][0]} max={r[k][1]} {...extra} />
  );

  const living = (form["1stFlrSF"] ?? 0) + (form["2ndFlrSF"] ?? 0);
  const mismatch = form.GrLivArea !== null && living > 0 && Math.abs(form.GrLivArea - living) > 150;

  const totalSF = (form.TotalBsmtSF ?? 0) + (form["1stFlrSF"] ?? 0) + (form["2ndFlrSF"] ?? 0);
  const age = (form.YrSold ?? 0) - (form.YearBuilt ?? 0);
  const sinceRemodel = (form.YrSold ?? 0) - (form.YearRemodAdd ?? 0);
  const [, trainEnd] = meta.notes.training_years;
  const outOfWindow = (form.YrSold ?? 0) > trainEnd;

  return (
    <div className="space-y-5">
      {/* 1 — Core structure */}
      <Card index="01" title="Core structure & size" subtitle="What the house is made of, and how much of it there is">
        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
          <SliderField label="Overall quality" value={form.OverallQual} min={1} max={10}
            tag={QUALITY_LABELS[form.OverallQual ?? 0]} onChange={(v) => setNum("OverallQual", v)} error={errors.OverallQual} />
          <SliderField label="Overall condition" value={form.OverallCond} min={1} max={10}
            tag={QUALITY_LABELS[form.OverallCond ?? 0]} onChange={(v) => setNum("OverallCond", v)} error={errors.OverallCond} />
          {num("GrLivArea", { unit: "sq ft", step: 10 })}
          {num("TotalBsmtSF", { unit: "sq ft", step: 10 })}
          {num("1stFlrSF", { unit: "sq ft", step: 10 })}
          {num("2ndFlrSF", { unit: "sq ft", step: 10 })}
          <div className="sm:col-span-2">{num("LotArea", { unit: "sq ft", step: 100 })}</div>
        </div>
        {mismatch && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-copper-tint px-3.5 py-2.5 text-xs text-copper-dark">
            <span>Living area is usually the sum of both floors (<b className="num">{fmtInt(living)}</b> sq ft).</span>
            <button type="button" className="font-semibold underline underline-offset-2" onClick={() => setNum("GrLivArea", living)}>Match floors</button>
          </div>
        )}
      </Card>

      {/* 2 — Age & location */}
      <Card index="02" title="Age & location" subtitle="When it was built, renovated and sold — and where">
        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-3">
          {num("YearBuilt", { step: 1 })}
          {num("YearRemodAdd", { step: 1 })}
          {num("YrSold", { step: 1 })}
          <div className="sm:col-span-2">
            <Combobox label="Neighborhood" value={form.Neighborhood} options={meta.neighborhoods}
              onChange={(v) => setStr("Neighborhood", v)} error={errors.Neighborhood} />
          </div>
          <SelectField label="Zoning (MSZoning)" value={form.MSZoning}
            options={meta.ms_zoning.map((z) => ({ value: z, label: ZONING[z] ?? z }))} onChange={(v) => setStr("MSZoning", v)} />
        </div>
        {outOfWindow && (
          <p className="mt-4 rounded-lg bg-stone-tint px-3.5 py-2.5 text-xs text-stone">
            The model learned from {meta.notes.training_years[0]}–{trainEnd} Ames sales and does not adjust for later market movement —
            read this value as a {trainEnd}-era price.
          </p>
        )}
      </Card>

      {/* 3 — Rooms, garage & amenities */}
      <Card index="03" title="Rooms, garage & amenities" subtitle="The things you live with every day">
        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-3">
          <Stepper label="Full baths" value={form.FullBath} min={r.FullBath[0]} max={r.FullBath[1]} onChange={(v) => setNum("FullBath", v)} error={errors.FullBath} />
          <Stepper label="Half baths" value={form.HalfBath} min={r.HalfBath[0]} max={r.HalfBath[1]} onChange={(v) => setNum("HalfBath", v)} error={errors.HalfBath} />
          <Stepper label="Bedrooms" value={form.BedroomAbvGr} min={r.BedroomAbvGr[0]} max={r.BedroomAbvGr[1]} onChange={(v) => setNum("BedroomAbvGr", v)} error={errors.BedroomAbvGr} />
          <div className="sm:col-span-3">
            <Segmented label="Kitchen quality" value={form.KitchenQual} onChange={(v) => setStr("KitchenQual", v)}
              options={meta.kitchen_quality.map((q) => ({ value: q, label: `${q}` }))}
              hint="Ex excellent · Gd good · TA typical · Fa fair" />
          </div>
          <Stepper label="Garage cars" value={form.GarageCars} min={r.GarageCars[0]} max={r.GarageCars[1]} onChange={(v) => setNum("GarageCars", v)} error={errors.GarageCars} />
          <div className="sm:col-span-2">{num("GarageArea", { unit: "sq ft", step: 10 })}</div>
          <Stepper label="Fireplaces" value={form.Fireplaces} min={r.Fireplaces[0]} max={r.Fireplaces[1]} onChange={(v) => setNum("Fireplaces", v)} error={errors.Fireplaces} />
          <div className="sm:col-span-2">
            <Segmented label="Central air" value={form.CentralAir} onChange={(v) => setStr("CentralAir", v)}
              options={[{ value: "Y", label: "Yes" }, { value: "N", label: "No" }]} />
          </div>
        </div>
      </Card>

      {/* 4 — Auto-calculated preview */}
      <Card index="04" title="Auto-calculated features" subtitle="Engineered inputs the model receives — computed live, read-only">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Chip label="TotalSF" value={`${fmtInt(totalSF)} sf`} hint="TotalBsmtSF + 1stFlrSF + 2ndFlrSF" />
          <Chip label="HouseAgeAtSale" value={`${age} yr`} tone={age <= 10 ? "sage" : "stone"} hint="YrSold − YearBuilt" />
          <Chip label="Since remodel" value={`${sinceRemodel} yr`} tone={sinceRemodel <= 5 ? "sage" : "stone"} hint="YrSold − YearRemodAdd" />
        </div>
        <p className="num mt-3 text-[11px] text-stone">TotalSF = Bsmt + 1st + 2nd · Age = YrSold − YearBuilt</p>
      </Card>
    </div>
  );
}

const ZONING: Record<string, string> = {
  "C (all)": "C — Commercial", FV: "FV — Floating Village", RH: "RH — Residential High", RL: "RL — Residential Low", RM: "RM — Residential Medium",
};
