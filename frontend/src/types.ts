export type NumKey =
  | "OverallQual" | "OverallCond" | "GrLivArea" | "TotalBsmtSF" | "1stFlrSF" | "2ndFlrSF"
  | "LotArea" | "YearBuilt" | "YearRemodAdd" | "YrSold" | "FullBath" | "HalfBath"
  | "BedroomAbvGr" | "GarageCars" | "GarageArea" | "Fireplaces";
export type StrKey = "Neighborhood" | "MSZoning" | "KitchenQual" | "CentralAir";

export type FormState = Record<NumKey, number | null> & Record<StrKey, string>;

export interface Option { value: string; label: string }
export interface Stat { mean: number; std: number }

export interface ModelInfo {
  model: string; label: string; n_estimators: number; n_features: number; target: string;
  log_rmse: number; r2: number; rmse_usd: number; trained_on: string;
}

export interface Metadata {
  neighborhoods: Option[];
  kitchen_quality: string[];
  ms_zoning: string[];
  central_air: string[];
  ranges: Record<string, [number, number]>;
  defaults: FormState;
  dataset_stats: Record<string, Stat>;
  model_info: ModelInfo;
  notes: { training_years: [number, number] };
}

export interface Driver { key: string; label: string; impact_usd: number; impact_pct: number }

export interface Prediction {
  predicted_price: number; log_price: number; price_low: number; price_high: number;
  engineered_features: { TotalSF: number; HouseAgeAtSale: number };
  drivers: Driver[]; model_info: ModelInfo;
}

export interface HistoryEntry {
  id: number; at: number; price: number; form: FormState; neighborhood: string;
}

export interface HousePhoto {
  id: string; style: string; photo_url: string; alt: string; source: string;
  source_url: string; offset: number; next_offset: number;
}
