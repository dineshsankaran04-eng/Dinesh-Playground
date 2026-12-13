# Playground

A playground for interface experiments. Each experiment is a real React component with its own page at `/explorations/<slug>`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm run build      # outputs to dist/
```

## Add an experiment

1. Create `src/experiments/<slug>/index.tsx` with a default-exported component (styles alongside it in `styles.css`).
2. Add a thumbnail to `public/thumbnails/<slug>.webp`.
3. Add one entry to `src/data/experiments.ts` (there's a commented example in the file).

It then shows up in the gallery, gets its own route, and joins the previous/next sequence.

It is also listed in `experiments.json`, which every build publishes beside the site
(`/Dinesh-Playground/experiments.json`). The main portfolio reads that file to show the latest
experiments, newest `date` first, so give each new entry its real date.

## Structure

```
src/
  config/site.ts          site name, description, main portfolio URL
  data/experiments.ts     the registry — the only place project info lives
  lib/experiments.ts      query layer the UI reads from (swap point for a future CMS)
  types/experiment.ts     registry types
  experiments/<slug>/     one folder per experiment
  components/             Gallery, ProjectCard, Layout, ErrorBoundary …
  pages/                  Home, ExperimentPage, NotFound
  hooks/                  usePageMeta, useElementWidth
  styles/                 tokens.css (design system), global.css
public/thumbnails/        gallery preview images
```

## Deploy (GitHub Pages)

Every push to `main` builds and publishes the site via `.github/workflows/deploy.yml`.
One-time setup: repo **Settings → Pages → Source: GitHub Actions**.

Live at `https://dineshsankaran04-eng.github.io/Dinesh-Playground/`. The build sets the base path
from the repo name; direct links to `/explorations/<slug>` work via a generated `404.html`.

## Analytics (Google Analytics 4)

1. Put your Measurement ID in `src/config/site.ts` → `gaMeasurementId: 'G-XXXXXXX'` and push.
2. In GA: Admin → Data streams → your stream → Enhanced measurement → Page views → Show advanced
   settings → turn **off** "Page changes based on browser history events" (the site sends page views
   itself; leaving it on double-counts).

Analytics only loads on the built site, never in `npm run dev`. Custom events: `track('name')` from
`src/lib/analytics.ts` (the Peek Logo sends `peek_hi` when someone finds the greeting).
