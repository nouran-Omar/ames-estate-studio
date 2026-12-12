"""Ames Estate Studio API — FastAPI wrapper around the pre-trained GBR house-price model."""
from __future__ import annotations

import json
import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

import joblib
import numpy as np
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .preprocessing import BASELINE, predict_rows, preprocess_input
from .schemas import PredictRequest, PredictResponse

ART = Path(os.environ.get("ARTIFACT_DIR", Path(__file__).parent / "artifacts"))

MODEL_INFO = {
    "model": "GradientBoostingRegressor",
    "label": "GBR",
    "n_estimators": 100,
    "n_features": 261,
    "target": "log1p(SalePrice)",
    "log_rmse": 0.14048,       # validation, from the training notebook
    "r2": 0.8942,
    "rmse_usd": 29456.04,
    "trained_on": "Ames Housing (Kaggle House Prices), sales 2006-2010",
}

NEIGHBORHOOD_NAMES = {
    "Blmngtn": "Bloomington Heights", "Blueste": "Bluestem", "BrDale": "Briardale",
    "BrkSide": "Brookside", "ClearCr": "Clear Creek", "CollgCr": "College Creek",
    "Crawfor": "Crawford", "Edwards": "Edwards", "Gilbert": "Gilbert",
    "IDOTRR": "Iowa DOT & Rail Road", "MeadowV": "Meadow Village", "Mitchel": "Mitchell",
    "NAmes": "North Ames", "NoRidge": "Northridge", "NPkVill": "Northpark Villa",
    "NridgHt": "Northridge Heights", "NWAmes": "Northwest Ames", "OldTown": "Old Town",
    "SWISU": "South & West of Iowa State", "Sawyer": "Sawyer", "SawyerW": "Sawyer West",
    "Somerst": "Somerset", "StoneBr": "Stone Brook", "Timber": "Timberland",
    "Veenker": "Veenker",
}

# Driver groups: raw fields that are reset to the training baseline to measure impact.
DRIVER_GROUPS: list[tuple[str, str, list[str]]] = [
    ("quality", "Overall quality & condition", ["OverallQual", "OverallCond"]),
    ("living", "Living & basement area", ["GrLivArea", "1stFlrSF", "2ndFlrSF", "TotalBsmtSF"]),
    ("neighborhood", "Neighborhood & zoning", ["Neighborhood", "MSZoning"]),
    ("age", "Age & remodel", ["YearBuilt", "YearRemodAdd"]),
    ("kitchen", "Kitchen & baths", ["KitchenQual", "FullBath", "HalfBath", "BedroomAbvGr"]),
    ("garage", "Garage", ["GarageCars", "GarageArea"]),
    ("lot", "Lot size", ["LotArea"]),
    ("fireplace", "Fireplaces & climate", ["Fireplaces", "CentralAir"]),
]

# Curated editorial imagery, served directly from Unsplash's image CDN. The images
# illustrate architecture only; they are not listings, training records, or model inputs.
HOUSE_PHOTOS = [
    {"id": "contemporary-garden", "style": "modern", "url": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85", "alt": "Contemporary home with a landscaped front garden"},
    {"id": "modern-residence", "style": "modern", "url": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85", "alt": "Modern residential architecture in natural light"},
    {"id": "warm-interior", "style": "family", "url": "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=85", "alt": "Warm and welcoming residential interior"},
    {"id": "family-home", "style": "family", "url": "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1400&q=85", "alt": "Detached home framed by a quiet residential street"},
    {"id": "classic-exterior", "style": "classic", "url": "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=85", "alt": "Classic suburban home with a front lawn"},
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    feature_columns = json.loads((ART / "feature_columns.json").read_text(encoding="utf-8"))
    scaler = joblib.load(ART / "house_price_scaler.joblib")
    model = joblib.load(ART / "house_price_gbr_model.joblib")
    assert len(feature_columns) == model.n_features_in_ == scaler.n_features_in_ == 261
    assert list(scaler.feature_names_in_) == feature_columns, "scaler / feature_columns mismatch"

    nb_prefix = "Neighborhood_"
    # drop_first=True removed the alphabetically-first level ("Blmngtn") from the columns.
    hoods = sorted({c[len(nb_prefix):] for c in feature_columns if c.startswith(nb_prefix)} | {"Blmngtn"})
    mean = dict(zip(scaler.feature_names_in_, scaler.mean_))
    std = dict(zip(scaler.feature_names_in_, scaler.scale_))
    stat_keys = ["GrLivArea", "TotalSF", "TotalBsmtSF", "LotArea", "OverallQual",
                 "OverallCond", "HouseAgeAtSale", "GarageArea", "YearBuilt"]
    app.state.ctx = {
        "feature_columns": feature_columns,
        "scaler": scaler,
        "model": model,
        "neighborhoods": hoods,
        "stats": {k: {"mean": float(mean[k]), "std": float(std[k])} for k in stat_keys},
    }
    yield


app = FastAPI(title="Ames Estate Studio API", version="1.0.0", lifespan=lifespan)
cors_origins = [
    origin.strip()
    for origin in os.environ.get("CORS_ORIGINS", "*").split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins or ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def _validation_handler(_: Request, exc: RequestValidationError):
    errors = [
        {"field": ".".join(str(p) for p in e["loc"] if p != "body"), "message": e["msg"].removeprefix("Value error, ")}
        for e in exc.errors()
    ]
    return JSONResponse(status_code=422, content={"detail": "Validation failed", "errors": errors})


@app.get("/health")
def health(request: Request):
    ctx = request.app.state.ctx
    return {"status": "ok", "n_features": len(ctx["feature_columns"])}


@app.get("/metadata")
def metadata(request: Request):
    ctx = request.app.state.ctx
    b = BASELINE
    defaults = {
        "OverallQual": 6, "OverallCond": 5, "GrLivArea": 1464, "TotalBsmtSF": 992,
        "1stFlrSF": 1087, "2ndFlrSF": 377, "LotArea": 9500, "YearBuilt": 1973,
        "YearRemodAdd": 1994, "YrSold": 2008, "Neighborhood": b["Neighborhood"],
        "MSZoning": b["MSZoning"], "FullBath": 2, "HalfBath": 0, "BedroomAbvGr": 3,
        "KitchenQual": b["KitchenQual"], "GarageCars": 2, "GarageArea": 480,
        "Fireplaces": 1, "CentralAir": "Y",
    }
    ranges = {
        "OverallQual": [1, 10], "OverallCond": [1, 10], "GrLivArea": [300, 6000],
        "TotalBsmtSF": [0, 6500], "1stFlrSF": [300, 5000], "2ndFlrSF": [0, 3000],
        "LotArea": [1000, 220000], "YearBuilt": [1872, 2026], "YearRemodAdd": [1950, 2026],
        "YrSold": [2006, 2026], "FullBath": [0, 4], "HalfBath": [0, 2],
        "BedroomAbvGr": [0, 8], "GarageCars": [0, 4], "GarageArea": [0, 1500],
        "Fireplaces": [0, 4],
    }
    return {
        "neighborhoods": [{"value": n, "label": NEIGHBORHOOD_NAMES.get(n, n)} for n in ctx["neighborhoods"]],
        "kitchen_quality": ["Ex", "Gd", "TA", "Fa"],
        "ms_zoning": ["C (all)", "FV", "RH", "RL", "RM"],
        "central_air": ["Y", "N"],
        "ranges": ranges,
        "defaults": defaults,
        "dataset_stats": ctx["stats"],
        "model_info": MODEL_INFO,
        "notes": {"training_years": [2006, 2010]},
    }


@app.get("/api/house-photo")
def house_photo(
    offset: int = Query(default=0, ge=0, le=100_000),
    style: str = Query(default="all", pattern="^(all|modern|family|classic)$"),
):
    """Return a deterministic, refreshable editorial home photo from the curated library."""
    photos = HOUSE_PHOTOS if style == "all" else [photo for photo in HOUSE_PHOTOS if photo["style"] == style]
    photo = photos[offset % len(photos)]
    return {
        "id": photo["id"], "style": photo["style"], "photo_url": photo["url"],
        "alt": photo["alt"], "source": "Unsplash", "source_url": "https://unsplash.com/",
        "offset": offset, "next_offset": (offset + 1) % len(photos),
    }


@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest, request: Request):
    ctx = request.app.state.ctx
    payload = req.to_payload()
    if payload.get("Neighborhood") is not None and payload["Neighborhood"] not in ctx["neighborhoods"]:
        raise HTTPException(422, detail={"detail": "Validation failed", "errors": [
            {"field": "Neighborhood", "message": f"Unknown neighborhood '{payload['Neighborhood']}'"}]})
    try:
        X, engineered = preprocess_input(payload, ctx["feature_columns"], ctx["scaler"])
    except ValueError as e:
        raise HTTPException(422, detail={"detail": str(e), "errors": []})

    log_price = ctx["model"].predict(X)
    price = float(np.expm1(log_price[0]))
    rmse = MODEL_INFO["log_rmse"]
    low, high = float(np.expm1(log_price[0] - rmse)), float(np.expm1(log_price[0] + rmse))

    # Explainability: reset each attribute group to the training baseline and re-predict.
    alts = []
    for _, _, fields in DRIVER_GROUPS:
        alt = {k: v for k, v in payload.items() if k not in fields}
        alts.append(alt)
    alt_logs = predict_rows(alts, ctx["model"], ctx["scaler"], ctx["feature_columns"])
    drivers = []
    for (key, label, _), alt_log in zip(DRIVER_GROUPS, alt_logs):
        alt_price = float(np.expm1(alt_log))
        drivers.append({"key": key, "label": label, "impact_usd": price - alt_price,
                        "impact_pct": (price / alt_price - 1.0) * 100.0})
    drivers.sort(key=lambda d: abs(d["impact_usd"]), reverse=True)

    return {
        "predicted_price": price,
        "log_price": float(log_price[0]),
        "price_low": low,
        "price_high": high,
        "engineered_features": engineered,
        "drivers": drivers,
        "model_info": MODEL_INFO,
    }
