import type { FormState } from "./types";

type Patch = Partial<FormState>;
export interface Preset { id: string; name: string; blurb: string; patch: Patch }

export const PRESETS: Preset[] = [
  {
    id: "starter", name: "Cozy Starter", blurb: "Compact single-storey, 1960s",
    patch: { OverallQual: 5, OverallCond: 6, GrLivArea: 1050, "1stFlrSF": 1050, "2ndFlrSF": 0, TotalBsmtSF: 900, LotArea: 8000,
      YearBuilt: 1965, YearRemodAdd: 1990, YrSold: 2009, Neighborhood: "NAmes", MSZoning: "RL", FullBath: 1, HalfBath: 0,
      BedroomAbvGr: 3, KitchenQual: "TA", GarageCars: 1, GarageArea: 300, Fireplaces: 0, CentralAir: "Y" },
  },
  {
    id: "family", name: "Modern Family Home", blurb: "Two-storey, 2000s build",
    patch: { OverallQual: 7, OverallCond: 5, GrLivArea: 2100, "1stFlrSF": 1050, "2ndFlrSF": 1050, TotalBsmtSF: 1050, LotArea: 10500,
      YearBuilt: 2004, YearRemodAdd: 2004, YrSold: 2008, Neighborhood: "CollgCr", MSZoning: "RL", FullBath: 2, HalfBath: 1,
      BedroomAbvGr: 4, KitchenQual: "Gd", GarageCars: 2, GarageArea: 600, Fireplaces: 1, CentralAir: "Y" },
  },
  {
    id: "luxury", name: "Luxury Residence", blurb: "Large, premium finishes",
    patch: { OverallQual: 9, OverallCond: 5, GrLivArea: 3200, "1stFlrSF": 1800, "2ndFlrSF": 1400, TotalBsmtSF: 1800, LotArea: 16000,
      YearBuilt: 2006, YearRemodAdd: 2007, YrSold: 2010, Neighborhood: "NridgHt", MSZoning: "RL", FullBath: 3, HalfBath: 1,
      BedroomAbvGr: 4, KitchenQual: "Ex", GarageCars: 3, GarageArea: 850, Fireplaces: 2, CentralAir: "Y" },
  },
];
