# Engineering standards

## Repository and ownership

- `frontend/` and `backend/` are separate deployment roots. Avoid root-level application code.
- `docs/` owns product, architecture, interface, operations, and release guidance.
- Add a folder-level README when a folder introduces a responsibility that is not obvious from its parent guide.
- Keep the source repository reproducible; do not commit local environments, generated builds, caches, credentials, raw Kaggle extracts, or exploratory notebooks.
- A model artifact release consists of the fitted estimator, fitted scaler, and ordered feature list. Review all three together.

## TypeScript and React

- Keep API data typed in `src/types.ts` and API calls behind `src/api.ts`.
- Keep view components focused; place reusable inputs in `components/ui.tsx` and shared validation/formatting in their dedicated modules.
- Use semantic buttons and headings, stable keys, visible focus rings, meaningful image alt text, and descriptive status messages.
- Avoid storing derivable state. Abort stale requests and debounce expensive inference updates.
- Use translation keys rather than repeating user-facing copy; update English and Arabic together.
- Support `prefers-reduced-motion` and do not rely on color alone for status.

## Python and model serving

- Keep request validation in Pydantic schemas and inference transformations in the preprocessing module.
- Keep HTTP route code in `backend/app/main.py`; do not alter trained artifacts or transformation behavior without a separately evaluated model release.
- Preserve the categorical `"None"` convention, baseline behavior, engineered fields, encoded feature alignment, scaler transform, and inverse log-price transformation.
- Use explicit bounds and actionable HTTP 422 validation responses. Return readiness only after the model bundle loads and its dimensions/order are checked.
- Do not log submitted property profiles or secrets. Keep CORS production origins explicit.

## UI, localization, and data presentation

- Document that the training window is 2006–2010 and label the model range as indicative.
- Derive statistics and options from the API's model/dataset metadata. Avoid synthetic market claims.
- Treat photos as decorative editorial examples, never as evaluated listings or input features; add attribution and a fallback.
- Keep the workspace within the viewport while ensuring every field remains reachable at supported viewport sizes and zoom levels.

## Change quality

- Run the existing frontend build and lint plus backend regression suite for changes that affect those services.
- Update API/product docs when public behavior changes; update release notes for user-visible changes.
- Before release, inspect the staged file list and diff, confirm no data or secrets are included, and verify both deployment roots.
