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
priority: 9         # lower shows first
period: 2026 – Ongoing   # shown on cards and the timeline
start: '2026'       # YYYY or YYYY-MM, orders the timeline (omit for planned)
repo: https://github.com/...   # optional, shown on the detail page
---
```

Body sections: `## Problem`, `## Approach`, `## Outcome`. For an architecture diagram, add the slug and its steps to the `diagrams` map in `src/pages/projects/[id].astro`.

## CV

The CV is not in this repo. It lives in Google Drive and the site links to it through `CV_URL` in `src/data/site.ts`. To update the CV, replace the file in Drive (keep the same file so the link stays valid). Sharing must stay on "Anyone with the link".

## Contact details

Edit the `links` array in `src/pages/contact.astro`.

## Deploy

Push to `main`. `.github/workflows/deploy.yml` tests, builds and publishes to GitHub Pages. Repo settings → Pages → Source must be "GitHub Actions".

## Home page

The hero is a three.js scene (`src/scripts/hero-scene.ts`) driven by `src/scripts/hero.ts`, which types the headline into the page while the character presses the matching keys. Click the scene to replay. The timeline is built from `careerEvents` in `src/lib/timeline.ts` plus the project files.
