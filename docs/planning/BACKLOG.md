# Product and engineering backlog

This is a small prioritized backlog for a public portfolio demo. “Done” describes code present in the repository; it does not mean a hosted release is complete until the release checklist passes.

## Delivered in source

- Fixed-viewport, four-step property flow with responsive input layouts.
- English/Arabic interface language toggle with automatic direction.
- Light/dark appearance toggle stored in browser preferences.
- Live prediction with input validation, service status, and retry messaging.
- Model driver view, training-set comparison, result range, copy summary, and in-session scenario recall.
- Refreshable curated architecture photography with descriptive alt text and attribution.
- FastAPI health, metadata, prediction, and house-photo endpoints.
- Serving-artifact integrity checks and regression tests.
- SEO head metadata, social cards, JSON-LD, robots, sitemap, favicon, and manifest.
- Folder READMEs, product/engineering plans, release checklist, and root contribution guide.
- Removal from Git of root Kaggle files, notebooks, duplicate model artifacts, and generated submissions while preserving local copies and the required backend model bundle.

## P1 — Release and maintainability

- Run production frontend build, lint, and backend regression suite after all current changes.
- Validate the updated website at 320px, 375px, tablet, desktop, and short-height viewports; verify all controls and steps fit without document scrolling.
- Push and confirm Railway and Vercel deploy the same revision.
- Add a lightweight CI job only when the project owner wants automated checks on every pull request.

## P2 — Optional future service hardening

- Add request throttling and structured request logging if usage warrants them.
- Define uptime/alerting and a support owner before promising service availability.
- Add a documented model-card and dataset license/source review before commercial claims or retraining.
- Evaluate a current, licensed dataset and time-based validation before attempting current-market estimates.
- Add automated accessibility and visual-regression checks and define supported browser versions.

## Explicitly excluded

- Paying for hosting plans, expanding cloud permissions, collecting user data, account features, current listings, or investment claims without a separate product and privacy review.
