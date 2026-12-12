# Delivery roadmap

## Phase 1 — Reliable model service

**Status: implemented.** Keep the original pipeline reproducible, validate partial inputs, load one consistent model/scaler/feature-order bundle, and expose health, metadata, and prediction endpoints.

**Exit gate:** model startup checks pass; saved notebook reference prediction matches; invalid values return 422; the deployment health route reports 261 features.

## Phase 2 — Portfolio product experience

**Status: implemented in the current source.** Replace the long page with a four-step fixed-viewport flow; provide responsive field groups, live predictions, dataset context, model-driver comparisons, scenario history, Arabic/English copy, light/dark theme, and refreshable curated photography.

**Exit gate:** frontend build and lint pass; each view is reachable by keyboard; desktop and small-device checks find no page-level overflow or clipped controls; language and theme changes preserve the current scenario.

## Phase 3 — Repository and handoff quality

**Status: implemented in the current source.** Remove raw training data, notebooks, duplicate root model files, generated outputs, and local environments from the Git index; retain only the API serving bundle and the small reference fixture. Add product, architecture, API, quality, release, and service guides.

**Exit gate:** `git ls-files` contains no raw dataset/notebook/environment artifacts; each deployable folder has its own run instructions; links in documentation resolve.

## Phase 4 — Release verification

**Status: pending push and hosted deployment.** Run checks, review the staged diff and repository inventory, push the release, then confirm Railway build/health and Vercel production behavior.

**Exit gate:** both deployments show the same source revision, the browser can fetch metadata/photo/predictions, and no secrets or personal datasets appear in the repository.

## Phase 5 — Optional productization

**Status: planned, not required for this portfolio demo.** Consider improved measured mobile/accessibility automation, CI, dependency update automation, rate limits, observability, and a current dataset/model only after defining data licensing, provenance, retraining evaluation, monitoring, and an explicit product use case.

## Release rule

Do not claim a phase is released until its exit gate has been checked against the current source and hosted services. This roadmap separates completed implementation from deployment work still in progress.
