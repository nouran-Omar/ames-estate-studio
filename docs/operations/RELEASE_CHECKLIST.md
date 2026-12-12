# Release checklist

## Before commit

- [ ] Run `npm run build` and `npm run lint` from `frontend/`.
- [ ] Run `python -m pytest` from `backend/`.
- [ ] Inspect the four-step flow at the supported small and large viewport sizes; confirm no document scrolling or clipped controls.
- [ ] Check English and Arabic layout in light and dark themes.
- [ ] Verify `/health`, `/metadata`, `/api/house-photo`, `/docs`, valid prediction, and expected 422 cases.
- [ ] Review changed source and docs. Confirm the estimator, scaler, and feature-order files are still paired.
- [ ] Run `git diff --check`; inspect staged paths and ensure no secrets, raw Kaggle files, notebooks, local environments, or generated bundles are tracked.

## Railway API

- [ ] Root directory is `/backend`.
- [ ] Start command is `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- [ ] `CORS_ORIGINS` contains the production frontend origin.
- [ ] Deploy the intended `main` revision and inspect build/runtime logs.
- [ ] Confirm the public health response reports `status: ok` and 261 features.

## Vercel frontend

- [ ] Project root is `frontend`.
- [ ] Production `VITE_API_URL` contains the Railway API origin.
- [ ] Deploy the same intended GitHub revision.
- [ ] Open the production page, switch language and theme, change a photo, compute an estimate, and confirm there are no page scrollbars or browser console errors.

## After release

- [ ] Confirm the GitHub branch and both deployments point at the release commit.
- [ ] Verify API and browser-to-API behavior from the public frontend.
- [ ] Update changelog and roadmap release state.
- [ ] Revisit hosting usage periodically; free/trial service duration is subject to provider limits and is not an uptime guarantee.
