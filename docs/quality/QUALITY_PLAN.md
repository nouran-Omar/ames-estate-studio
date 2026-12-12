# Quality plan

## Verification layers

| Layer | Current check | What it protects |
| --- | --- | --- |
| TypeScript and bundling | `cd frontend; npm run build` | Type correctness and production bundle generation. |
| Static lint | `cd frontend; npm run lint` | Common frontend code issues. |
| Inference regression | `cd backend; python -m pytest` | Reference reproduction, feature engineering, validation, metadata, and prediction contract. |
| API smoke check | Open `/health`, `/metadata`, `/api/house-photo`, `/docs`, and submit one valid/invalid `/predict` request. | Runtime readiness and deployed routing/configuration. |
| Responsive review | Inspect 320px, 375px, tablet, desktop, and short viewport heights. Check `scrollWidth <= innerWidth`, `scrollHeight <= innerHeight`, and that active controls are visible. | Fixed viewport behavior and reachability. |
| Accessibility review | Keyboard through skip link, progress steps, fields, combobox, language/theme toggles, result tabs, and notices; inspect contrast in both themes. | Operability and readable states. |
| Repository review | `git diff --check`; inspect `git status`, staged names, and `git ls-files`. | Whitespace, accidental datasets/artifacts, and secret hygiene. |

## Release acceptance

- All commands above pass for affected services.
- The test reference still reproduces the existing model output; intentional model changes require a separate baseline update and explanation.
- Do not merge if page content is clipped on a supported viewport, if translated text is truncated, or if keyboard focus becomes hidden.
- Confirm the website can load metadata and compute a result from the live API; service “Ready” badges alone do not prove browser-to-API connectivity.
- Check external photo fallbacks, API CORS, production environment variables, and both hosted deployment logs.
- Review whether included dataset/model assets have a documented source and license before redistributing outside this portfolio repository.

## Current limitations

- No frontend unit, browser automation, or automated accessibility test runner is configured yet.
- The photo catalogue uses curated Unsplash image URLs, so an upstream image URL may change; client fallback must remain.
- The model is evaluated on historic Ames data and is not evidence of present-day value accuracy.
