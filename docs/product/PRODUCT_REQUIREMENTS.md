# Product requirements

## Product summary

Ames Estate Studio is a portfolio-grade, bilingual property valuation experience for exploring the behaviour of a Gradient Boosting model trained on historic Ames, Iowa housing transactions. It is an educational decision-support tool, not a commercial appraisal service or a source of current market pricing.

## Users and jobs

| User | Job to be done |
| --- | --- |
| Portfolio reviewer | Understand the product, engineering choices, model limits, and deployment from the public app and repository. |
| Curious property owner or student | Change a small set of property facts and see how the historic model estimate responds. |
| Maintainer | Run the UI and API independently, verify the model bundle, and ship each service from its own directory. |

## Experience requirements

- Default to a static, semantic landing page that explains the product, verified data facts, inference pipeline, capabilities, four wizard steps, FAQ, attribution, and historical-model limitations without API calls.
- Provide language and theme controls on the landing page, section navigation, localized metadata, a clear CTA into wizard step 1, and an English-only product wordmark in both locales.
- Four guided steps: location and dates, structure and area, rooms and amenities, valuation.
- A fixed viewport workspace replaces the active step in place; the document itself does not scroll. Keyboard focus, visible focus treatment, labelled controls, and the skip link remain available.
- At least English and Arabic interface copy with automatic LTR/RTL direction; a light/dark theme toggle persists locally where browser storage is available.
- A live estimate and refreshable architectural editorial photo; the photo is explicitly unrelated to a listing or model input.
- A result screen with estimate, indicative range, grouped model comparisons, dataset context, and up to five in-session scenarios.
- Mobile-first adaptation using compact field grids and a fixed bottom action area; verify short-height devices so content is not clipped.
- Loading, validation, service-offline, and retry states explain what the user can do next.

## Model and data integrity

- Preserve the trained Gradient Boosting model, fitted `StandardScaler`, and the 261-column feature order as a single versioned serving bundle.
- Preserve baseline imputation, structural `"None"` values, `TotalSF`, `HouseAgeAtSale`, one-hot alignment, and `expm1` inverse transformation.
- Source choices and comparison averages from the serving metadata/model artifacts; document their historic context.
- Form the indicative range using `expm1(log_prediction ± validation_log_rmse)`. Do not label it a confidence interval or guarantee.
- Keep the public performance figures at their measured values: 1,460 training records, 261 encoded features, validation log RMSE 0.14048 (rounded to 0.1405), and R² 0.8942.
- State that source sales cover 2006–2010 and do not represent present-day market conditions.

## API contract

| Route | Requirement |
| --- | --- |
| `GET /health` | Expose readiness and loaded feature count. |
| `GET /metadata` | Return defaults, ranges, supported categories, dataset context, and model metrics. |
| `GET /api/house-photo` | Return one curated Unsplash photo with an offset for refresh and safe fallback metadata. |
| `POST /predict` | Validate supported inputs and return price, indicative range, engineered features, and grouped drivers. |

Validation failures use HTTP 422 and actionable field details. Startup fails visibly if model, scaler, or feature columns do not agree. The photo endpoint is editorial content; it does not need to contact the model or transmit property data.

## SEO, accessibility, and security

- Keep a unique title and description, canonical URL, Open Graph/X preview, WebApplication JSON-LD, favicon, manifest, robots policy, and sitemap.
- Use semantic headings, a keyboard skip link, labelled inputs, keyboard-operable choices, focus-visible styling, reduced-motion support, and sufficient contrast in both themes.
- Never commit access tokens, local environment files, raw Kaggle source data, notebooks, caches, local environments, or generated bundles.
- Treat deployment variables as service configuration. The public demo has no user accounts or persistent property-data storage.

## Out of scope and limitations

- Current-market appraisal, MLS/listing search, lending, insurance, investment advice, sales guarantees, and causal explanation.
- Production use for lending or other high-impact eligibility decisions.
- User accounts, cloud-saved scenarios, payment, or private property records.
- A commercial photo library or user-uploaded photographs.

## Acceptance criteria

1. The frontend build and lint complete cleanly; the backend suite reproduces the saved reference prediction and validates error cases.
2. Health, metadata, photo, and prediction endpoints return their documented response shapes.
3. Desktop, tablet, phone, and short-height layouts keep document width/height within the viewport while all steps and controls remain reachable.
4. Keyboard-only use can traverse steps, enter a neighborhood, switch language/theme, and read result changes.
5. English and Arabic labels are readable in their corresponding direction in light and dark themes.
6. The README and folder guides explain what belongs where and how to run, verify, deploy, and troubleshoot the separate services.
7. The GitHub branch contains only source, required serving artifacts, small regression fixtures, and project documentation.
