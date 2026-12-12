import type { FormState, Metadata, NumKey } from "./types";

export const LABELS: Record<string, string> = {
  OverallQual: "Overall quality", OverallCond: "Overall condition", GrLivArea: "Above-grade living area",
  TotalBsmtSF: "Basement area", "1stFlrSF": "1st floor", "2ndFlrSF": "2nd floor", LotArea: "Lot area",
  YearBuilt: "Year built", YearRemodAdd: "Year remodeled", YrSold: "Year sold", FullBath: "Full baths",
  HalfBath: "Half baths", BedroomAbvGr: "Bedrooms", GarageCars: "Garage cars", GarageArea: "Garage area",
  Fireplaces: "Fireplaces",
};

export function validate(f: FormState, meta: Metadata): Partial<Record<keyof FormState, string>> {
  const e: Partial<Record<keyof FormState, string>> = {};
  for (const [k, [lo, hi]] of Object.entries(meta.ranges) as [NumKey, [number, number]][]) {
    const v = f[k];
    if (v === null || Number.isNaN(v)) e[k] = "Required";
    else if (v < lo || v > hi) e[k] = `Enter ${lo.toLocaleString()}–${hi.toLocaleString()}`;
  }
  if (!e.YearRemodAdd && !e.YearBuilt && f.YearRemodAdd! < f.YearBuilt!) e.YearRemodAdd = "Can't precede year built";
  if (!e.YrSold && !e.YearBuilt && f.YrSold! < f.YearBuilt! - 2) e.YrSold = "Can't precede year built";
  if (!f.Neighborhood) e.Neighborhood = "Pick a neighborhood";
  return e;
}
