"""Regression tests: reproduce rows of the notebook's submission.csv from raw test.csv values."""
import csv
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app

REF = {int(r["Id"]): float(r["SalePrice"]) for r in csv.DictReader(open(Path(__file__).parent / "submission_reference.csv"))}

# Raw test.csv rows 1461 & 1462 (Kaggle), every column given -> pipeline must match the notebook.
ROW_1461 = {"MSSubClass": 20, "MSZoning": "RH", "LotFrontage": 80.0, "LotArea": 11622, "Street": "Pave", "Alley": "None",
 "LotShape": "Reg", "LandContour": "Lvl", "Utilities": "AllPub", "LotConfig": "Inside", "LandSlope": "Gtl",
 "Neighborhood": "NAmes", "Condition1": "Feedr", "Condition2": "Norm", "BldgType": "1Fam", "HouseStyle": "1Story",
 "OverallQual": 5, "OverallCond": 6, "YearBuilt": 1961, "YearRemodAdd": 1961, "RoofStyle": "Gable", "RoofMatl": "CompShg",
 "Exterior1st": "VinylSd", "Exterior2nd": "VinylSd", "MasVnrType": "None", "MasVnrArea": 0.0, "ExterQual": "TA",
 "ExterCond": "TA", "Foundation": "CBlock", "BsmtQual": "TA", "BsmtCond": "TA", "BsmtExposure": "No",
 "BsmtFinType1": "Rec", "BsmtFinSF1": 468.0, "BsmtFinType2": "LwQ", "BsmtFinSF2": 144.0, "BsmtUnfSF": 270.0,
 "TotalBsmtSF": 882.0, "Heating": "GasA", "HeatingQC": "TA", "CentralAir": "Y", "Electrical": "SBrkr", "1stFlrSF": 896,
 "2ndFlrSF": 0, "LowQualFinSF": 0, "GrLivArea": 896, "BsmtFullBath": 0.0, "BsmtHalfBath": 0.0, "FullBath": 1,
 "HalfBath": 0, "BedroomAbvGr": 2, "KitchenAbvGr": 1, "KitchenQual": "TA", "TotRmsAbvGrd": 5, "Functional": "Typ",
 "Fireplaces": 0, "FireplaceQu": "None", "GarageType": "Attchd", "GarageYrBlt": 1961.0, "GarageFinish": "Unf",
 "GarageCars": 1.0, "GarageArea": 730.0, "GarageQual": "TA", "GarageCond": "TA", "PavedDrive": "Y", "WoodDeckSF": 140,
 "OpenPorchSF": 0, "EnclosedPorch": 0, "3SsnPorch": 0, "ScreenPorch": 120, "PoolArea": 0, "PoolQC": "None",
 "Fence": "MnPrv", "MiscFeature": "None", "MiscVal": 0, "MoSold": 6, "YrSold": 2010, "SaleType": "WD",
 "SaleCondition": "Normal"}


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_health(client):
    r = client.get("/health").json()
    assert r == {"status": "ok", "n_features": 261}


def test_exact_notebook_reproduction(client):
    from app.preprocessing import preprocess_input
    ctx = app.state.ctx
    X, eng = preprocess_input(ROW_1461, ctx["feature_columns"], ctx["scaler"])
    price = float(__import__("numpy").expm1(ctx["model"].predict(X)[0]))
    assert price == pytest.approx(REF[1461], rel=1e-9)
    assert eng == {"TotalSF": 1778.0, "HouseAgeAtSale": 49.0}


def test_partial_payload_and_response_shape(client):
    r = client.post("/predict", json={"OverallQual": 7, "GrLivArea": 1800, "Neighborhood": "CollgCr"})
    assert r.status_code == 200, r.text
    d = r.json()
    assert 100_000 < d["predicted_price"] < 400_000
    assert d["price_low"] < d["predicted_price"] < d["price_high"]
    assert set(d["engineered_features"]) == {"TotalSF", "HouseAgeAtSale"}
    assert len(d["drivers"]) == 8


def test_empty_payload_is_baseline(client):
    r = client.post("/predict", json={})
    assert r.status_code == 200
    assert 120_000 < r.json()["predicted_price"] < 220_000


def test_monotonic_quality(client):
    p = [client.post("/predict", json={"OverallQual": q}).json()["predicted_price"] for q in (3, 6, 9)]
    assert p[0] < p[1] < p[2]


def test_validation_errors(client):
    assert client.post("/predict", json={"OverallQual": 11}).status_code == 422
    assert client.post("/predict", json={"YearBuilt": 2000, "YearRemodAdd": 1990}).status_code == 422
    assert client.post("/predict", json={"Neighborhood": "Atlantis"}).status_code == 422
    assert client.post("/predict", json={"KitchenQual": "Po"}).status_code == 422
    assert client.post("/predict", json={"overrides": {"Bogus": 1}}).status_code == 422


def test_metadata(client):
    m = client.get("/metadata").json()
    assert len(m["neighborhoods"]) == 25
    assert m["kitchen_quality"] == ["Ex", "Gd", "TA", "Fa"]


def test_house_photo_catalogue_is_refreshable_and_validated(client):
    first = client.get("/api/house-photo?offset=0").json()
    second = client.get("/api/house-photo?offset=1").json()
    family = client.get("/api/house-photo?style=family").json()
    assert first["photo_url"] != second["photo_url"]
    assert first["alt"] and first["source"] == "Unsplash"
    assert family["style"] == "family"
    assert client.get("/api/house-photo?style=unknown").status_code == 422
    assert client.get("/api/house-photo?offset=-1").status_code == 422


def test_every_key_field_accepted(client):
    full = {"OverallQual": 9, "OverallCond": 5, "GrLivArea": 3200, "TotalBsmtSF": 1800, "1stFlrSF": 1800, "2ndFlrSF": 1400,
            "LotArea": 16000, "YearBuilt": 2006, "YearRemodAdd": 2007, "YrSold": 2010, "Neighborhood": "NridgHt",
            "MSZoning": "RL", "FullBath": 3, "HalfBath": 1, "BedroomAbvGr": 4, "KitchenQual": "Ex", "GarageCars": 3,
            "GarageArea": 850, "Fireplaces": 2, "CentralAir": "Y"}
    r = client.post("/predict", json=full)
    assert r.status_code == 200, r.text
    assert r.json()["predicted_price"] > 350_000
