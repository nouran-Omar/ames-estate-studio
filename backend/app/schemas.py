from __future__ import annotations

from typing import Any, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator

KitchenQualT = Literal["Ex", "Gd", "TA", "Fa"]  # "Po" never occurs in training data
MSZoningT = Literal["C (all)", "FV", "RH", "RL", "RM"]
YN = Literal["Y", "N"]


class PredictRequest(BaseModel):
    """Key property fields. Every field is optional: omitted columns fall back to the
    training baseline (medians / modes), so the model always receives 261 clean features."""

    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    OverallQual: Optional[int] = Field(None, ge=1, le=10)
    OverallCond: Optional[int] = Field(None, ge=1, le=10)
    GrLivArea: Optional[float] = Field(None, ge=300, le=6000)
    TotalBsmtSF: Optional[float] = Field(None, ge=0, le=6500)
    FirstFlrSF: Optional[float] = Field(None, ge=300, le=5000, alias="1stFlrSF")
    SecondFlrSF: Optional[float] = Field(None, ge=0, le=3000, alias="2ndFlrSF")
    LotArea: Optional[float] = Field(None, ge=1000, le=220000)
    YearBuilt: Optional[int] = Field(None, ge=1872, le=2026)
    YearRemodAdd: Optional[int] = Field(None, ge=1950, le=2026)
    YrSold: Optional[int] = Field(None, ge=2006, le=2026)
    Neighborhood: Optional[str] = None
    MSZoning: Optional[MSZoningT] = None
    FullBath: Optional[int] = Field(None, ge=0, le=4)
    HalfBath: Optional[int] = Field(None, ge=0, le=2)
    BedroomAbvGr: Optional[int] = Field(None, ge=0, le=8)
    KitchenQual: Optional[KitchenQualT] = None
    GarageCars: Optional[int] = Field(None, ge=0, le=4)
    GarageArea: Optional[float] = Field(None, ge=0, le=1500)
    Fireplaces: Optional[int] = Field(None, ge=0, le=4)
    CentralAir: Optional[YN] = None
    # Advanced: override any other raw training column (validated server-side).
    overrides: Optional[dict[str, Any]] = None

    @model_validator(mode="after")
    def _cross_checks(self) -> "PredictRequest":
        if self.YearBuilt and self.YearRemodAdd and self.YearRemodAdd < self.YearBuilt:
            raise ValueError("YearRemodAdd cannot be earlier than YearBuilt")
        if self.YearBuilt and self.YrSold and self.YrSold < self.YearBuilt - 2:
            raise ValueError("YrSold cannot be earlier than YearBuilt")
        return self

    def to_payload(self) -> dict[str, Any]:
        data = self.model_dump(by_alias=True, exclude_none=True, exclude={"overrides"})
        if self.overrides:
            data.update(self.overrides)
        return data


class EngineeredFeatures(BaseModel):
    TotalSF: float
    HouseAgeAtSale: float


class PriceDriver(BaseModel):
    key: str
    label: str
    impact_usd: float
    impact_pct: float


class PredictResponse(BaseModel):
    predicted_price: float
    log_price: float
    price_low: float
    price_high: float
    engineered_features: EngineeredFeatures
    drivers: list[PriceDriver]
    model_info: dict[str, Any]
