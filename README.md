# Ames Estate Studio

React + TypeScript + Tailwind frontend, FastAPI backend, serving the pre-trained GradientBoostingRegressor
(`log1p(SalePrice)` → `np.expm1`).

## Run
```bash
# backend (http://localhost:8000, docs at /docs)
cd backend && pip install -r requirements.txt
uvicorn app.main:app --reload

# frontend (http://localhost:5173)
cd frontend && cp .env.example .env && npm install && npm run dev
```
Tests: `cd backend && pytest` (reproduces notebook submission row Id 1461 exactly).

## Notes
- Artifacts live in `backend/app/artifacts/` (scikit-learn 1.9.1 pickles — keep that version).
- `train.csv` wasn't available, so baseline medians/modes in `preprocessing.py` are the standard Ames values,
  cross-checked against the scaler's means and the exact reproduction test. Swap in values computed from your
  train.csv if you want them exact.
- Single-row inference uses `get_dummies(drop_first=False)` + `reindex(feature_columns)`; `drop_first=True` on one row
  would emit all zeros. The result is identical to the training encoding.
- `KitchenQual` offers Ex/Gd/TA/Fa only: "Po" never appears in training and would silently encode as "Ex".
- Omitted fields stay coherent (no garage → garage columns "None"; fireplaces > 0 → `FireplaceQu` "Gd").
- Prices are 2006–2010 Ames dollars; the UI warns when `YrSold` > 2010.
