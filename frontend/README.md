# Frontend

The frontend is a Vite-powered React and TypeScript single-page application. It provides the property form, live estimate, explanation charts, and browser-session valuation history.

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

- `src/App.tsx`: application state, metadata loading, debounced predictions, and page layout.
- `src/api.ts`: typed API client and connection/validation error handling.
- `src/components/TopBar.tsx`: brand, model status, and preset profile buttons.
- `src/components/InputCards.tsx`: grouped property fields and derived feature display.
- `src/components/ResultPanel.tsx`: estimate range, model drivers, and recent estimates.
- `src/components/ui.tsx`: shared fields, cards, selects, sliders, and notices.
- `src/types.ts`, `src/validation.ts`, `src/format.ts`, `src/presets.ts`: shared contracts, validation, presentation helpers, and sample profiles.
- `src/index.css`: Tailwind entry point, design tokens in use, interaction styles, and motion preferences.
- `public/`: favicon, social preview image, web manifest, robots policy, and sitemap.
- `index.html`: document title, descriptions, canonical URL, social metadata, and structured data.

## SEO and imagery

The document head includes a unique title and description, canonical URL, Open Graph and X cards, a web application JSON-LD block, and theme color. `public/robots.txt` and `public/sitemap.xml` help crawlers discover the public page. These files are served directly from the Vercel production domain. The hero photograph is decorative and remotely served by Unsplash; it is not part of valuation data.

## Production build

Vercel should use this directory as its project root. Set `VITE_API_URL` in Production, then redeploy. The build outputs to `dist/`; do not commit `dist/`, `node_modules/`, or environment files.
