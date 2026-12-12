# API reference

Base URL: `https://ames-estate-studio-production.up.railway.app`

Interactive OpenAPI documentation: append `/docs` to the base URL.

## `GET /health`

Readiness check. The route is available after the model and scaler load successfully.

```json
{"status":"ok","n_features":261}
```

## `GET /metadata`

Returns the form schema and model context:

- `neighborhoods`, `kitchen_quality`, `ms_zoning`, and `central_air`: supported categorical values.
- `ranges`: accepted minimum and maximum values for numeric fields.
- `defaults`: typical Ames home profile used when a value is omitted.
- `dataset_stats`: training-data averages and standard deviations used in UI comparisons.
- `model_info`: model family, historical validation metrics, and data notes.
- `notes.training_years`: years represented in the source sales data.

## `GET /api/house-photo`

Returns a curated residential architecture photo. Images are illustrative; they are not listings or model inputs.

| Query | Allowed values | Default | Purpose |
| --- | --- | --- | --- |
| `offset` | Integer 0–100000 | `0` | Selects an image deterministically; increment to refresh. |
| `style` | `all`, `modern`, `family`, `classic` | `all` | Restricts the photo catalogue before selection. |

The response includes `id`, `style`, `photo_url`, descriptive `alt`, source attribution, the current `offset`, and `next_offset`. If the endpoint or an image fails, the client should retain its current photo or try the next offset.

## `POST /predict`

Accepts a partial property profile and returns an estimate. Every form field may be omitted; omitted values use the inference baseline.

```json
{
  "OverallQual": 7,
  "OverallCond": 5,
  "GrLivArea": 1800,
  "TotalBsmtSF": 900,
  "1stFlrSF": 1000,
  "2ndFlrSF": 500,
  "LotArea": 9000,
  "YearBuilt": 2000,
  "YearRemodAdd": 2005,
  "YrSold": 2008,
  "Neighborhood": "CollgCr",
  "MSZoning": "RL",
  "FullBath": 2,
  "HalfBath": 1,
  "BedroomAbvGr": 3,
  "KitchenQual": "Gd",
  "GarageCars": 2,
  "GarageArea": 480,
  "Fireplaces": 1,
  "CentralAir": "Y"
}
```

Response fields:

| Field | Meaning |
| --- | --- |
| `predicted_price` | Estimated sale price in USD. |
| `price_low`, `price_high` | Approximate model range based on the validation log RMSE. |
| `log_price` | Model output before converting from log price. |
| `engineered_features` | `TotalSF` and `HouseAgeAtSale` calculated from the property profile. |
| `drivers` | Grouped model comparisons against a typical-home baseline. These are not causal effects. |
| `model_info` | Model family and validation context. |

Invalid fields return HTTP `422` with `detail` and, when applicable, a list of field-specific `errors`. Unknown request keys are rejected except for the documented advanced `overrides` object, which is also checked against known training columns.

## CORS

The production API allows the Vercel site through `CORS_ORIGINS`. When using a different preview or local frontend, add its exact origin to the Railway variable before making browser requests. CORS is a browser policy; it does not replace authentication or rate limiting.
