# Backend

The backend is a FastAPI service that validates home details, preprocesses them to match the trained model, and returns estimates plus explainability data. It also exposes readiness, model-derived form metadata, and a refreshable curated Unsplash photo catalogue. Photo delivery is separate from inference.

## Local development

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Run the commands from `backend/`. Open `http://127.0.0.1:8000/docs` to explore the local API. Optional environment variables:

| Variable | Purpose | Default |
| --- | --- | --- |
| `CORS_ORIGINS` | Comma-separated frontend origins allowed by browser CORS. | `*` for local development. |
| `ARTIFACT_DIR` | Directory containing the three model-serving artifacts. | `backend/app/artifacts/`. |

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Returns ready state and loaded feature count. |
| `GET` | `/metadata` | Returns defaults/ranges, supported categories, dataset averages, and measured metrics. |
| `GET` | `/api/house-photo?offset=0` | Returns a curated architecture image. Increment `offset` to refresh; optional `style`: `modern`, `family`, or `classic`. |
| `POST` | `/predict` | Validates a partial profile and returns estimate, indicative range, engineered fields, and grouped drivers. |

## Source map

- `app/main.py`: startup loading, CORS configuration, health, metadata, photo catalogue, validation responses, and prediction routes.
- `app/schemas.py`: Pydantic request/response models and cross-field validation.
- `app/preprocessing.py`: baseline defaults, structural absence handling, feature engineering, encoding, and scaling.
- `app/artifacts/`: feature order JSON plus the fitted scaler and Gradient Boosting model. These files form one versioned artifact set.
- `requirements.txt`: runtime and development Python packages.
- `tests/`: HTTP contract, preprocessing, model regression, and validation checks.

The model predicts on log sale prices and is converted back to USD by the API. It is based on historic Ames Housing sales from 2006–2010; it is not a current real estate appraisal. See [`../docs/API.md`](../docs/API.md) and [`../docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md).
