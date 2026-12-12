# Frontend

The frontend is a Vite-powered React and TypeScript single-page application. It opens on a static bilingual project landing page, then lazily starts the API-backed four-step valuation flow. The landing page explains the data pipeline, verified model facts, capabilities, form steps, and practical limitations. The wizard presents a live estimate and explanation tabs, English/Arabic copy with LTR/RTL direction, a persisted light/dark theme, and browser-session scenario history. The landing page scrolls through its editorial sections; the active wizard remains a fixed-viewport experience.

## Development

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

The default `.env.example` points at `http://localhost:8000`. Change `VITE_API_URL` when the API runs elsewhere. This variable is compiled into the app during `npm run build`.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite's development server on port 5173. |
| `npm run build` | Type-check the app and create optimized static output in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run Oxlint against the frontend. |

## Source map

- `src/App.tsx`: landing/wizard state, lazy metadata and prediction requests, localized SEO metadata, language/theme, photo refresh, and fixed viewport shell.
- `src/components/HomePage.tsx`: static, localized editorial content, pipeline explanation, project facts, FAQ, and landing navigation.
- `src/api.ts`: typed metadata, photo, prediction requests, and network/validation error handling.
- `src/i18n.ts`: English and Arabic UI translations and translated field labels.
- `src/components/TopBar.tsx`: brand, step navigation, model status, language and theme controls.
- `src/components/InputCards.tsx`: location/date, structure/dimensions, and rooms/amenities form steps.
- `src/components/ResultPanel.tsx`: estimate, model factors, dataset comparison, and scenario-history tabs.
- `src/components/ui.tsx`: shared fields, cards, selects, sliders, and notices.
- `src/types.ts`, `src/validation.ts`, `src/format.ts`, `src/presets.ts`: shared contracts, validation, presentation helpers, and sample profiles.
- `src/index.css`: Tailwind entry point, design tokens in use, interaction styles, and motion preferences.
- `public/`: favicon, social preview image, web manifest, robots policy, and sitemap.
- `index.html`: document title, descriptions, canonical URL, social metadata, and structured data.

## SEO and imagery

The document head includes localized runtime title and description, a canonical URL, English/Arabic language alternates, Open Graph and X cards, WebApplication JSON-LD, and theme color. `public/robots.txt` and `public/sitemap.xml` help crawlers discover the public page. Landing copy and facts are local static content; opening the home page does not request metadata, photos, or predictions. Its architectural hero image has fixed dimensions and descriptive alt text. The optional wizard photo comes from the API and Unsplash; it is not a listing or valuation input.

The landing page adapts to phones, tablets, and desktop and supports its anchor navigation with reduced-motion preferences. The wizard keeps the compact no-document-scroll layout. Check both surfaces in the release checklist so no controls are clipped at supported sizes.

## Production build

Vercel should use this directory as its project root. Set `VITE_API_URL` in Production, then redeploy. The build outputs to `dist/`; do not commit `dist/`, `node_modules/`, or environment files.
