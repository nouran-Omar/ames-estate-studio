# Ames Estate Studio

An interactive, explainable home-value estimator for Ames, Iowa. The project pairs a responsive React and TypeScript interface with a FastAPI service that serves a trained scikit-learn Gradient Boosting model.

**Live app:** [ames-estate-studio-frontend.vercel.app](https://ames-estate-studio-frontend.vercel.app/) · **API health:** [Railway](https://ames-estate-studio-production.up.railway.app/health)

> **Portfolio and research project.** Estimates are model outputs based on historic Ames sales from 2006–2010. They are not current market valuations, appraisals, lending advice, or guarantees of a sale price.

## Product overview

Visitors can describe a home through a guided property form and receive a live estimate, likely range, and feature-level explanation. The interface includes editable defaults, example property profiles, inline validation, calculated property features, recent estimates, and copyable results. Model availability and errors are communicated in the interface.

### Highlights

- **Machine-learning inference:** a 100-tree `GradientBoostingRegressor` predicts log sale price; the API converts results back to dollars and calculates an uncertainty range from validation RMSE.
- **Explainability:** the response compares the property with dataset averages and estimates grouped feature impacts by re-predicting against a typical-home baseline.
- **Consistent preprocessing:** missing values, structural absences, engineered features, one-hot encoding, and scaler column order are handled in the same inference pipeline for every request.
- **Accessible, responsive UI:** keyboard-friendly form controls, visible focus states, validation messages, reduced-motion support, and layouts for phones, tablets, laptops, and wide screens.
- **Deployment:** static frontend on Vercel, Python API on Railway, and a GitHub `main` branch source for both services.

## Architecture

```mermaid
flowchart LR
  Visitor[Visitor's browser] -->|HTTPS| Web[Vercel · React / TypeScript]
  Web -->|HTTPS · JSON| API[Railway · FastAPI]
  API --> Prep[Validation and preprocessing]
  Prep --> Model[Scaler + Gradient Boosting model]
  Model --> API
  API -->|Estimate, range, drivers| Web
```

The browser loads the frontend from Vercel. `VITE_API_URL` supplies the public API origin at build time. The frontend calls `/metadata` to populate the form and `/predict` to calculate an estimate. Railway loads the model artifacts when the API process starts and limits cross-origin browser access with `CORS_ORIGINS`.

## Technology

| Area | Technology |
| --- | --- |
| Web UI | React 19, TypeScript, Vite, Tailwind CSS |
| API | Python, FastAPI, Pydantic, Uvicorn |
| Model pipeline | scikit-learn, NumPy, pandas, joblib |
| Hosting | Vercel (frontend), Railway (API) |
| Source control | GitHub |

## Repository map

| Path | Purpose |
| --- | --- |
| `frontend/` | Browser application, static assets, SEO files, and frontend instructions. See [`frontend/README.md`](frontend/README.md). |
| `backend/` | FastAPI application, serving model files, dependencies, and API checks. See [`backend/README.md`](backend/README.md). |
| `backend/app/` | API routes, validation schemas, and model preprocessing. |
| `backend/app/artifacts/` | Model, fitted scaler, and ordered feature names required to serve predictions. |
| `backend/tests/` | Existing API and model-pipeline regression checks and their small reference data. |
| `docs/` | Project structure, architecture, deployment, and API reference. |
| `.gitignore` | Local environments, generated files, secrets, and build output excluded from source control. |

Raw Kaggle source files and exploratory notebooks are not required to run the deployed app and are not included in this curated application repository. The serving artifacts in `backend/app/artifacts/` are included because the API needs them at startup.

## Run locally

You need Python 3.11 or later and Node.js 20 or later.

### 1. Start the API

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The API is available at `http://127.0.0.1:8000`. Interactive API docs are at `http://127.0.0.1:8000/docs`.

### 2. Start the frontend

In a second terminal:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:5173`. Set `VITE_API_URL` in `frontend/.env.local` if the API is hosted elsewhere. Vite reads this value when it starts or builds the frontend.

## API reference

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Returns service readiness and the model feature count. |
| `GET` | `/metadata` | Returns defaults, field ranges, neighborhood choices, dataset statistics, and model details. |
| `POST` | `/predict` | Validates a property profile and returns an estimate, likely range, engineered features, and price drivers. |

Example request:

```json
{
  "OverallQual": 7,
  "GrLivArea": 1800,
  "Neighborhood": "CollgCr",
  "YearBuilt": 2000
}
```

All request fields are optional. Omitted features use the training baseline. Values outside their documented ranges or unsupported categories return a structured `422` response. See the full [API notes](docs/API.md).

## Model and data notes

- The training target is `log1p(SalePrice)`; a final prediction is converted to USD with `expm1`.
- Training and validation records come from the Ames Housing / Kaggle House Prices dataset, covering sales in 2006–2010.
- The model was evaluated with log RMSE `0.14048` and R² `0.8942`; the UI shows these as historical validation metrics, not a guarantee of live-market accuracy.
- The prediction interval is derived from validation log RMSE and should be read as an approximate model range, not a statistical guarantee.
- Missing values use the documented inference baseline. One-row categorical encoding is aligned to the model's saved 261 feature names before scaling.
- Individual driver contributions are model comparisons against a typical-home baseline. They are useful for explaining this model's response, not causal effects.

## Deployments

The deployed services are connected to this repository's `main` branch.

- **Vercel project root:** `frontend`
- **Vercel production variable:** `VITE_API_URL=https://ames-estate-studio-production.up.railway.app`
- **Railway service root:** `/backend`
- **Railway start command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Railway variable:** `CORS_ORIGINS=https://ames-estate-studio-frontend.vercel.app`
- **Railway public port:** `8080`

Step-by-step setup, redeploy guidance, and operational notes are in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md). Never commit `.env` files, access tokens, passwords, or one-time codes.

## Documentation

- [Project architecture](docs/ARCHITECTURE.md)
- [API reference](docs/API.md)
- [Deployment guide](docs/DEPLOYMENT.md)
- [Frontend guide](frontend/README.md)
- [Backend guide](backend/README.md)

## Attribution

The interface's decorative home photograph is loaded from [Unsplash](https://unsplash.com/). It is illustrative and is not a model input or a real Ames listing. The home-price dataset is separate from the photo and is described above.
