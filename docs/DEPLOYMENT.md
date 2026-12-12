# Deployment and operations

## Current production services

| Service | Hosting | Configuration |
| --- | --- | --- |
| Web client | [Vercel](https://ames-estate-studio-frontend.vercel.app/) | Project root `frontend`; production variable `VITE_API_URL=https://ames-estate-studio-production.up.railway.app`. |
| API | [Railway](https://ames-estate-studio-production.up.railway.app/health) | Root directory `/backend`; start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`; public target port `8080`. |
| Source | [GitHub](https://github.com/nouran-Omar/ames-estate-studio) | Branch `main`. |

## Deploy the API on Railway

1. Create or open a Railway project and connect the GitHub repository.
2. In service settings, set **Root Directory** to `/backend` so Railway detects `backend/requirements.txt`.
3. Set the **Start Command** to `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
4. Set `CORS_ORIGINS` to the exact production Vercel origin. For example: `https://ames-estate-studio-frontend.vercel.app`.
5. Deploy and generate an HTTP domain that targets the port used by the service (`8080` in the current deployment).
6. Check `/health`, `/metadata`, and `/docs` on the generated domain.

## Deploy the web client on Vercel

1. Import the GitHub repository into Vercel.
2. Set the project root to `frontend` and keep the Vite build/output defaults (`npm run build`, `dist`).
3. Add `VITE_API_URL` with the API origin only, such as `https://ames-estate-studio-production.up.railway.app` (no `/predict` suffix).
4. Deploy or redeploy the **Production** environment after changing the variable. Vite embeds `VITE_*` values at build time.
5. Visit the production domain and confirm model status, defaults, and an estimate load. A deployment can be marked ready while an external API is still unreachable, so verify the end-to-end app separately.

The connected Railway `main` branch is configured to deploy automatically when a new GitHub commit is pushed. Confirm that Railway has built the same commit before treating an API change as live.

## CORS and previews

The API's `CORS_ORIGINS` value is a comma-separated list of origins, with no trailing slashes. Add a Vercel preview origin only if previews need to call the API. Redeploy the backend after changing this value. Do not use wildcard origins for a production deployment with credentials.

## Health checks and troubleshooting

- `GET /health` should return `{"status":"ok","n_features":261}`. A failure to start usually means a missing artifact or a model/scaler/feature-order mismatch.
- `GET /metadata` should return the form defaults and 25 neighborhoods.
- If the frontend shows **Model: offline**, check the production build's `VITE_API_URL`, the Railway service's public domain, Railway runtime logs, then `CORS_ORIGINS`.
- If a Vercel environment variable changes, create a fresh production deployment; editing the variable alone does not update an existing static bundle.
- Railway availability and included usage depend on the current account plan. Check the Railway usage page periodically.
- Data and model caveats are documented in the repository README; the model covers Ames sales from 2006–2010 and should not be presented as a current appraisal.
