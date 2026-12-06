# Welcome, not.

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

## Structure

```
src/
  config/site.ts          site name, description, main portfolio URL
  data/experiments.ts     the registry — the only place project info lives
  lib/experiments.ts      query layer the UI reads from (swap point for a future CMS)
  types/experiment.ts     registry types
  experiments/<slug>/     one folder per experiment
  components/             Header, Gallery, ProjectCard, Layout, ErrorBoundary …
  pages/                  Home, ExperimentPage, About, NotFound
  hooks/                  usePageMeta, useElementWidth
  styles/                 tokens.css (design system), global.css
public/thumbnails/        gallery preview images
```
