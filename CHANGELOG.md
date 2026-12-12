# Changelog

User-visible changes are recorded here. Model artifacts and validation metrics are not changed by the frontend and documentation release unless explicitly stated.

## Unreleased

- Added a static bilingual editorial landing page with a five-stage pipeline explanation, model facts, capability cards, four-step preview, FAQ, and clear historical-data limitations.
- Deferred metadata, photo, and prediction requests until a visitor starts the valuation; localized title, description, and social metadata follow the selected language.
- Kept the English product wordmark in both language modes and added home navigation from the valuation workspace.
- Removed the unused SVG icon sprite; documented the landing page and its static/API boundary.
- Replaced the long scrolling form with a four-step fixed-viewport workflow and dedicated result tabs.
- Added Arabic/English labels with automatic RTL/LTR and a locally persisted light/dark theme.
- Added a curated, refreshable house-photo API and accessible photo refresh control.
- Removed raw Kaggle files, exploratory notebooks, generated submissions, and duplicate root model files from the Git index; preserved the actual model bundle under the backend serving directory.
- Added product requirements, roadmap, backlog, workstreams, engineering standards, quality plan, release checklist, and decision record.
- Expanded the root README into the project guide and added contribution guidance.
