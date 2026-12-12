"""Inference-time preprocessing that mirrors the training notebook exactly.

Training pipeline (parte_one.ipynb):
  1. fillna("None") on 15 structural categorical columns
  2. numeric NaN -> train median, categorical NaN -> train mode, GarageYrBlt NaN -> 0
  3. TotalSF = TotalBsmtSF + 1stFlrSF + 2ndFlrSF ; HouseAgeAtSale = YrSold - YearBuilt
  4. pd.get_dummies(X, drop_first=True) aligned to 261 columns
  5. StandardScaler -> GradientBoostingRegressor on log1p(SalePrice)

At inference we receive ONE row, so ``get_dummies(drop_first=True)`` would drop the
only category present and emit all zeros. We therefore encode with
``drop_first=False`` and ``reindex`` to ``feature_columns`` (fill 0): the categories
that training dropped as the reference level are simply absent from
``feature_columns``, so the resulting matrix is identical to the training encoding.
"""
from __future__ import annotations

from typing import Any, Iterable

import numpy as np
import pandas as pd

# --------------------------------------------------------------------------------------
# Baseline: train.csv medians (numeric) / modes (categorical) for all 79 raw columns,
# (2ndFlrSF/LotArea/TotalBsmtSF rounded so GrLivArea = 1st + 2nd and the form is coherent),
# after the notebook's "None" filling (so structural absences are the string "None").
# --------------------------------------------------------------------------------------
BASELINE: dict[str, Any] = {
    "MSSubClass": 50, "MSZoning": "RL", "LotFrontage": 69.0, "LotArea": 9500.0,
    "Street": "Pave", "Alley": "None", "LotShape": "Reg", "LandContour": "Lvl",
    "Utilities": "AllPub", "LotConfig": "Inside", "LandSlope": "Gtl",
    "Neighborhood": "NAmes", "Condition1": "Norm", "Condition2": "Norm",
    "BldgType": "1Fam", "HouseStyle": "1Story", "OverallQual": 6, "OverallCond": 5,
    "YearBuilt": 1973, "YearRemodAdd": 1994, "RoofStyle": "Gable",
    "RoofMatl": "CompShg", "Exterior1st": "VinylSd", "Exterior2nd": "VinylSd",
    "MasVnrType": "None", "MasVnrArea": 0.0, "ExterQual": "TA", "ExterCond": "TA",
    "Foundation": "PConc", "BsmtQual": "TA", "BsmtCond": "TA", "BsmtExposure": "No",
    "BsmtFinType1": "Unf", "BsmtFinSF1": 383.5, "BsmtFinType2": "Unf",
    "BsmtFinSF2": 0, "BsmtUnfSF": 608.5, "TotalBsmtSF": 992.0, "Heating": "GasA",
    "HeatingQC": "Ex", "CentralAir": "Y", "Electrical": "SBrkr", "1stFlrSF": 1087,
    "2ndFlrSF": 377, "LowQualFinSF": 0, "GrLivArea": 1464, "BsmtFullBath": 0,
    "BsmtHalfBath": 0, "FullBath": 2, "HalfBath": 0, "BedroomAbvGr": 3,
    "KitchenAbvGr": 1, "KitchenQual": "TA", "TotRmsAbvGrd": 6, "Functional": "Typ",
    "Fireplaces": 1, "FireplaceQu": "None", "GarageType": "Attchd",
    "GarageYrBlt": 1978.0, "GarageFinish": "Unf", "GarageCars": 2, "GarageArea": 480,
    "GarageQual": "TA", "GarageCond": "TA", "PavedDrive": "Y", "WoodDeckSF": 0,
    "OpenPorchSF": 25, "EnclosedPorch": 0, "3SsnPorch": 0, "ScreenPorch": 0,
    "PoolArea": 0, "PoolQC": "None", "Fence": "None", "MiscFeature": "None",
    "MiscVal": 0, "MoSold": 6, "YrSold": 2008, "SaleType": "WD",
    "SaleCondition": "Normal",
}

NONE_COLS = [
    "PoolQC", "MiscFeature", "Alley", "Fence", "FireplaceQu", "GarageType",
    "GarageFinish", "GarageQual", "GarageCond", "BsmtQual", "BsmtCond",
    "BsmtExposure", "BsmtFinType1", "BsmtFinType2", "MasVnrType",
]
_BSMT_CATS = ["BsmtQual", "BsmtCond", "BsmtExposure", "BsmtFinType1", "BsmtFinType2"]
_GARAGE_CATS = ["GarageType", "GarageFinish", "GarageQual", "GarageCond"]
_BSMT_NUM = ["BsmtFinSF1", "BsmtFinSF2", "BsmtUnfSF", "BsmtFullBath", "BsmtHalfBath"]


def build_raw_row(payload: dict[str, Any]) -> dict[str, Any]:
    """Merge a partial payload onto the training baseline.

    Fields the caller did *not* supply are kept coherent with the fields they did
    supply (e.g. no garage -> garage categoricals "None"; fireplace count > 0 ->
    a fireplace quality instead of "None"). Anything the caller supplied wins.
    """
    p = {k: v for k, v in payload.items() if v is not None}
    unknown = set(p) - set(BASELINE)
    if unknown:
        raise ValueError(f"Unknown raw column(s): {sorted(unknown)}")
    row = dict(BASELINE)
    row.update(p)

    # --- sizes ------------------------------------------------------------------
    if "GrLivArea" not in p and ("1stFlrSF" in p or "2ndFlrSF" in p):
        row["GrLivArea"] = row["1stFlrSF"] + row["2ndFlrSF"] + row["LowQualFinSF"]
    if "YearRemodAdd" not in p:
        row["YearRemodAdd"] = max(BASELINE["YearRemodAdd"], row["YearBuilt"])

    # --- basement ---------------------------------------------------------------
    total_b = float(row["TotalBsmtSF"])
    if total_b <= 0:
        for c in _BSMT_CATS:
            if c not in p:
                row[c] = "None"
        for c in _BSMT_NUM:
            if c not in p:
                row[c] = 0
    elif "TotalBsmtSF" in p:
        fin1 = row["BsmtFinSF1"] if "BsmtFinSF1" in p else min(BASELINE["BsmtFinSF1"], total_b)
        if "BsmtFinSF1" not in p:
            row["BsmtFinSF1"] = fin1
        if "BsmtUnfSF" not in p:
            row["BsmtUnfSF"] = max(0.0, total_b - fin1 - row["BsmtFinSF2"])

    # --- garage -----------------------------------------------------------------
    if "GarageCars" in p and "GarageArea" not in p:
        row["GarageArea"] = int(p["GarageCars"]) * 240
    elif "GarageArea" in p and "GarageCars" not in p:
        row["GarageCars"] = 0 if p["GarageArea"] <= 0 else int(min(4, max(1, round(p["GarageArea"] / 250))))
    if row["GarageCars"] <= 0 and row["GarageArea"] <= 0:
        for c in _GARAGE_CATS:
            if c not in p:
                row[c] = "None"
        if "GarageYrBlt" not in p:
            row["GarageYrBlt"] = 0.0
    elif "GarageYrBlt" not in p and ("YearBuilt" in p or "GarageCars" in p or "GarageArea" in p):
        row["GarageYrBlt"] = float(row["YearBuilt"])

    # --- fireplaces / rooms -----------------------------------------------------
    if "FireplaceQu" not in p:
        row["FireplaceQu"] = "None" if row["Fireplaces"] <= 0 else "Gd"
    if "TotRmsAbvGrd" not in p and ("BedroomAbvGr" in p or "KitchenAbvGr" in p):
        row["TotRmsAbvGrd"] = row["BedroomAbvGr"] + row["KitchenAbvGr"] + 2

    # structural "None" for absent categorical values
    for c in NONE_COLS:
        if row[c] is None or (isinstance(row[c], float) and np.isnan(row[c])):
            row[c] = "None"
    return row


def add_engineered(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["TotalSF"] = df["TotalBsmtSF"] + df["1stFlrSF"] + df["2ndFlrSF"]
    df["HouseAgeAtSale"] = df["YrSold"] - df["YearBuilt"]
    return df


def encode_and_scale(raw_rows: Iterable[dict[str, Any]], feature_columns: list[str], scaler) -> np.ndarray:
    df = pd.DataFrame(list(raw_rows))
    df = add_engineered(df)
    encoded = pd.get_dummies(df, drop_first=False)
    encoded = encoded.reindex(columns=feature_columns, fill_value=0).astype("float64")
    return scaler.transform(encoded)


def predict_rows(payloads: list[dict[str, Any]], model, scaler, feature_columns: list[str]) -> np.ndarray:
    rows = [build_raw_row(p) for p in payloads]
    X = encode_and_scale(rows, feature_columns, scaler)
    return model.predict(X)  # log1p(price)


def preprocess_input(payload: dict[str, Any], feature_columns: list[str], scaler) -> tuple[np.ndarray, dict[str, float]]:
    """Single-payload pipeline: baseline merge -> engineered -> OHE -> reindex -> scale."""
    row = build_raw_row(payload)
    X = encode_and_scale([row], feature_columns, scaler)
    engineered = {
        "TotalSF": float(row["TotalBsmtSF"] + row["1stFlrSF"] + row["2ndFlrSF"]),
        "HouseAgeAtSale": float(row["YrSold"] - row["YearBuilt"]),
    }
    return X, engineered
