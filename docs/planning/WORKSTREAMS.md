# Workstreams and task map

Tasks are grouped by repository area so work has one clear home. Keep application source in the service it belongs to; do not create folders solely to hold a single file without a clear ownership reason.

## `frontend/` — web product

- [x] Four-step fixed-viewport property workflow.
- [x] Responsive forms, loading/error feedback, recent scenarios, and result tabs.
- [x] English/Arabic direction switching and persistent light/dark theme.
- [x] SEO metadata and public static assets.
- [x] Refreshable property photo client and broken-image fallback.
- [ ] Add browser-based responsive, keyboard, and contrast automation to a CI workflow.

## `backend/` — API and inference

- [x] Model-ready health check and model-derived metadata.
- [x] Request validation and inference pipeline contract.
- [x] Predict endpoint with an explicitly indicative validation-error range.
- [x] Curated photo endpoint with safe offset/style validation.
- [ ] Add rate limiting/abuse controls if the public endpoint becomes a high-traffic service.

## `docs/` — product and engineering handbook

- [x] Product requirements, architecture, API, roadmap, workstreams, backlog, standards, and quality plan.
- [x] Deployment guide and release checklist.
- [ ] Keep the plans synchronized when scope, metrics, or deployment configuration changes.

## Root — repository hygiene and release coordination

- [x] `.gitignore` excludes raw data, notebooks, environments, generated bundles, caches, and secrets.
- [x] Retain only the serving artifacts in `backend/app/artifacts/` and the small regression reference fixture.
- [x] Root README and contributing/release notes.
- [ ] Review Git status, run local quality gates, push source, and verify both hosted deployments.

## Suggested task lifecycle

1. Record the desired behavior and acceptance criteria in the relevant product or backlog document.
2. Edit files in the owning service folder and keep API contracts shared through `docs/API.md` and TypeScript types.
3. Run existing build/lint/backend checks; add focused regression coverage for new API/model behavior.
4. Review data provenance, accessibility, error states, deployment roots, and the tracked-file list.
5. Update README/change notes, commit a coherent change, and verify production after deployment.
