# Ames Estate Studio

An end-to-end real estate valuation portfolio project. A static, bilingual editorial landing page introduces the data and modeling workflow before a four-step React application sends a property profile to a FastAPI service that preprocesses it for a saved Gradient Boosting model.

> **Important:** This is a research and portfolio demonstration. It models Ames, Iowa sales from 2006–2010. Its estimates are not current market values, appraisals, lending or investment advice, or guaranteed sale prices.

**Live application:** [ames-estate-studio-frontend.vercel.app](https://ames-estate-studio-frontend.vercel.app/)

**API health:** [Railway `/health`](https://ames-estate-studio-production.up.railway.app/health)

**API reference:** [Railway `/docs`](https://ames-estate-studio-production.up.railway.app/docs)

**Source repository:** [nouran-Omar/ames-estate-studio](https://github.com/nouran-Omar/ames-estate-studio)

The landing page is the default entry point. Its copy, project facts, walkthrough, capabilities, four-step preview, and FAQ are frontend content; no API request is made until the visitor starts a valuation. The English product name remains the brand wordmark in both locales. Arabic copy switches the page to RTL, and English returns it to LTR. The valuation workspace remains a separate fixed-viewport experience.

## Product overview

The studio guides someone through property context, structure and size, rooms and amenities, then a valuation. It keeps one step on screen at a time to avoid document scrolling. The interface adapts across phone, tablet, and desktop layouts and provides English/Arabic copy, automatic LTR/RTL direction, and a light/dark theme.

The valuation screen shows a predicted historical sale price, an **indicative** range derived from validation log RMSE, grouped model-driver comparisons, training-data context, and up to five scenarios held in browser memory for the current session. It does not save property data to an account or database.

The property image comes from a refreshable, curated Unsplash photo endpoint. It illustrates home architecture only; it is not a listing and is never sent to the model.

## Verified model facts

| Item | Value | Meaning |
| --- | ---: | --- |
| Training records | 1,460 | Ames Housing / Kaggle House Prices training partition. |
| Model | Gradient Boosting Regressor, 100 estimators | Predicts the log-transformed sale price. |
| Encoded model inputs | 261 | Ordered, saved features expected by the scaler and model. |
| Validation log RMSE | 0.14048 (shown as 0.1405) | Historic validation metric, not a live-accuracy claim. |
| Validation R² | 0.8942 | Historic validation metric on the project's split. |
| Source sale period | 2006–2010 | The model does not account for later market changes. |

The API computes `TotalSF = TotalBsmtSF + 1stFlrSF + 2ndFlrSF` and `HouseAgeAtSale = YrSold - YearBuilt`, aligns categorical features with the saved 261-column contract, applies the fitted scaler, predicts in log space, and converts back with `expm1`. The displayed interval is `expm1(prediction ± validation_log_rmse)`; it is an indicative band, not a statistical confidence interval.

## Architecture

```mermaid
flowchart LR
  User[Visitor] -->|HTTPS| Vercel[React + TypeScript on Vercel]
  Vercel -->|metadata and photos| API[FastAPI on Railway]
  Vercel -->|property profile JSON| API
  API --> Validate[Pydantic validation]
  Validate --> Prepare[Training baseline and feature engineering]
  Prepare --> Encode[One-hot encoding and saved feature alignment]
  Encode --> Scale[Saved StandardScaler]
  Scale --> Model[Gradient Boosting model]
  Model --> API
  API -->|price, indicative range, drivers| Vercel
```

The web build reads `VITE_API_URL`. The API loads the estimator, scaler, and ordered feature-name JSON as one bundle at process startup. Startup checks reject an inconsistent feature count/order before the API is considered ready. The browser calls `/metadata`, `/api/house-photo`, and `/predict` through the typed client in `frontend/src/api.ts`.

## Repository structure

| Path | Responsibility |
| --- | --- |
| `frontend/` | Standalone Vite/React/TypeScript service and its build configuration. Use this folder as the Vercel project root. See [`frontend/README.md`](frontend/README.md). |
| `frontend/src/App.tsx` | Main workflow state, step navigation, locale/theme state, API lifecycle, photo refresh, and page shell. |
| `frontend/src/components/` | UI pieces: `HomePage.tsx` (static landing page and localized project story), `InputCards.tsx` (form steps), `ResultPanel.tsx` (estimate and result tabs), `TopBar.tsx` (wizard brand and navigation), `ui.tsx` (accessible reusable fields and notices). |
| `frontend/src/api.ts` | Typed HTTP requests and consistent network/validation error handling. |
| `frontend/src/i18n.ts` | English/Arabic strings and translated field names. |
| `frontend/src/validation.ts` | Client-side bounds and cross-field validation used before prediction requests. |
| `frontend/src/presets.ts` | Example property profiles used to populate the form. |
| `frontend/src/types.ts` | Shared TypeScript types for forms, model metadata, results, and photos. |
| `frontend/src/format.ts` | Currency, number, and presentation formatting helpers. |
| `frontend/public/` | Favicon, Open Graph cover, robots file, sitemap, and web manifest. |
| `frontend/index.html` | Search/social metadata, canonical and language alternates, structured data, font and API connection hints. Runtime title, description, and Open Graph locale follow the selected language. |
| `backend/` | Standalone FastAPI model-serving service and Python dependencies. Use this folder as Railway's root. See [`backend/README.md`](backend/README.md). |
| `backend/app/main.py` | API app lifecycle, model readiness, metadata, photo catalogue, validation responses, and prediction route. |
| `backend/app/schemas.py` | Pydantic input/output contract and field constraints. |
| `backend/app/preprocessing.py` | Baseline merge, structural absence handling, feature engineering, encoding, and scaler alignment. |
| `backend/app/artifacts/` | The three runtime artifacts required to serve the model: estimator, scaler, and ordered feature columns. Keep this set together. |
| `backend/tests/` | Regression tests and the small output fixture used to compare the inference pipeline with saved reference predictions. |
| `docs/` | Product brief, engineering guide, plans, architecture, API contract, quality plan, and operations checklists. Start at [`docs/README.md`](docs/README.md). |
| `.gitignore` | Excludes local data/notebooks, environments, caches, generated bundles, secrets, and editor/OS files. |
| `CONTRIBUTING.md` | Change workflow and local review expectations. |
| `CHANGELOG.md` | User-visible project changes. |

### Kept out of GitHub

Raw Kaggle source CSVs, exploratory notebooks, duplicate model files in the project root, generated submissions, virtual environments, dependencies, and local build output are not required to run the application and are excluded. The original local copies are not deleted. The unused `frontend/public/icons.svg` sprite was removed; the app uses its inline brand marks and standalone favicon instead. Only `backend/app/artifacts/` contains the model serving bundle the live API needs; `backend/tests/submission_reference.csv` is a small regression fixture, not the raw training dataset.

## Local development

### Requirements

- Python 3.11 or later
- Node.js 20 or later and npm
- Git

### Start the API

In a terminal from the repository root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The API listens at `http://127.0.0.1:8000`. Open `/docs` for the interactive API reference.

### Start the frontend

In a second terminal:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:5173`. `.env.example` points the frontend at the local API. Vite reads `VITE_API_URL` on startup/build; restart the dev server after editing it.

### Quality commands

```powershell
# from frontend/
npm run build
npm run lint

# from backend/
python -m pytest
```

The frontend production build type-checks before bundling. The Python suite checks readiness, metadata, partial and full input, validation failures, monotonic quality behavior, and reference-pipeline reproduction. The frontend has no separate automated browser test runner configured yet; see [`docs/quality/QUALITY_PLAN.md`](docs/quality/QUALITY_PLAN.md).

## API contract

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Confirms model readiness and loaded feature count. |
| `GET` | `/metadata` | Supplies defaults, ranges, allowed categories, model metrics, and training-data averages. |
| `GET` | `/api/house-photo?offset=0` | Supplies an editorial Unsplash photo. Increment `offset` to refresh; optional `style` is `modern`, `family`, or `classic`. |
| `POST` | `/predict` | Validates a partial profile, performs inference, and returns the estimate, indicative range, engineered features, model metrics, and driver comparisons. |

All primary prediction fields may be omitted; omitted values use the documented training baseline. Unsupported categories and out-of-range values return HTTP 422. See [`docs/API.md`](docs/API.md) for schemas and examples.

## Deployment

- **Frontend / Vercel:** root directory `frontend`; build command `npm run build`; output `dist`; production variable `VITE_API_URL=https://ames-estate-studio-production.up.railway.app`.
- **Backend / Railway:** root directory `/backend`; start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`; set `CORS_ORIGINS` to `https://ames-estate-studio-frontend.vercel.app`.
- Deploy changes to both services from `main` when the shared API contract changes. Check health and run a browser-to-API prediction after deployment.

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) and [`docs/operations/RELEASE_CHECKLIST.md`](docs/operations/RELEASE_CHECKLIST.md). Hosting included usage and uptime depend on provider plans; the public demo has no uptime guarantee.

## Project handbook

- [Product requirements](docs/product/PRODUCT_REQUIREMENTS.md)
- [Roadmap](docs/planning/ROADMAP.md)
- [Workstreams](docs/planning/WORKSTREAMS.md)
- [Backlog](docs/planning/BACKLOG.md)
- [Engineering standards](docs/engineering/ENGINEERING_STANDARDS.md)
- [Quality plan](docs/quality/QUALITY_PLAN.md)
- [Release checklist](docs/operations/RELEASE_CHECKLIST.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Deployment and operations](docs/DEPLOYMENT.md)
- [Contribution guide](CONTRIBUTING.md)
- [Change log](CHANGELOG.md)

## Attribution and limitations

The home photographs are curated Unsplash images used as illustrative editorial content; they do not depict evaluated listings. The model is based on the Ames Housing / Kaggle House Prices dataset and reports the historical evaluation metrics above. Confirm applicable dataset and artifact terms before redistribution or commercial use. No service, hosting duration, valuation accuracy, or future sale price is guaranteed.
