# Portfolio

Astro static site for GitHub Pages. Design and plan: `docs/superpowers/`.

## Run

```bash
npm install
npm run dev      # http://localhost:4321
npm test         # unit tests
npm run build    # output in dist/
```

Needs Node >= 22.12.

## Add a project

Create `src/content/projects/<slug>.md`:

```yaml
---
title: ...
problem: ...        # one sentence
solution: ...       # one sentence
tools: [A, B]
status: planned     # live | in-progress | planned
priority: 6         # lower shows first
repo: https://github.com/...   # optional, shown on the detail page
---
```

Body sections: `## Problem`, `## Approach`, `## Outcome`. For an architecture diagram, add the slug and its steps to the `diagrams` map in `src/pages/projects/[id].astro`.

## CV

Put your PDF at `public/cv.pdf`. Until then the CV links return 404.

## Contact details

Replace the placeholders in `src/pages/contact.astro` (marked `TODO`).

## Deploy

Push to `main`. `.github/workflows/deploy.yml` tests, builds and publishes to GitHub Pages. Repo settings → Pages → Source must be "GitHub Actions".
