# Architecture and repository guide

## Request flow

1. The React application requests `GET /metadata` and `GET /api/house-photo` when it opens. Metadata supplies defaults, bounds, neighborhoods, model metrics, and averages; the photo route returns illustrative architecture photography.
2. Editing a valid field updates the property profile. After a short debounce, the browser sends the profile to `POST /predict` as JSON.
3. FastAPI validates the request with Pydantic. The preprocessing module fills omitted values, handles structural absences, engineers total floor area and age, one-hot encodes categorical values, aligns the matrix to the saved feature order, and applies the fitted scaler.
4. The Gradient Boosting model predicts log sale price. The API converts it back to USD, derives an approximate range from validation RMSE, and re-predicts against a typical-home baseline to explain grouped drivers.
5. The four-step UI replaces one viewport panel at a time. It shows the estimate, indicative range, average comparisons, driver impacts, current property details, and up to five estimates in browser memory for the current session.

## Runtime components

```text
frontend/src/App.tsx
  ├── components/TopBar.tsx        branding, steps, language/theme controls
  ├── components/InputCards.tsx    context, structure, and amenities form steps
  ├── components/ResultPanel.tsx   estimate, comparison, drivers, history tabs
  ├── components/ui.tsx            reusable fields, cards, combobox, notices
  ├── api.ts                       typed metadata, photo, and prediction requests
  ├── validation.ts                client-side field and cross-field validation
  ├── i18n.ts                      English/Arabic interface copy
  ├── presets.ts                   example home profiles
  ├── format.ts                    shared number and currency formatting
  └── types.ts                     API and UI TypeScript types

backend/app/main.py                FastAPI lifecycle and HTTP routes
backend/app/schemas.py             request/response validation models
backend/app/preprocessing.py       baseline merge, feature engineering, encoding
backend/app/artifacts/             fitted model, scaler, feature-name order
```

## Repository directories

| Directory | What belongs here |
| --- | --- |
| `frontend/` | Everything needed to build and serve the web client. Its `public/` directory contains static SEO and brand files; `src/` contains TypeScript and styles. |
| `backend/` | The independently deployable API. `app/` is the Python package; `app/artifacts/` contains serving assets; `tests/` contains API and model regression checks. |
| `docs/` | Human-readable system, API, and operations documentation. Keep setup details close to the top-level README. |

## Model artifact contract

`backend/app/main.py` loads `feature_columns.json`, `house_price_scaler.joblib`, and `house_price_gbr_model.joblib` during application startup. The three files must be versioned together. The feature list must match both `n_features_in_` and `scaler.feature_names_in_`; startup asserts this contract before serving requests.

## Frontend and API boundary

- The browser only calls the public API through `frontend/src/api.ts`.
- `VITE_API_URL` is a build-time Vite setting. It must be set in the environment used to build a production deployment.
- The backend reads `CORS_ORIGINS` at process startup. List exact frontend origins separated by commas, without paths or trailing slashes.
- Photos are editorial imagery only; they do not imply that the tool evaluates the pictured property.
