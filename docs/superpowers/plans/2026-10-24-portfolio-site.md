# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Static Astro portfolio on GitHub Pages showing Prabhjot's DevOps projects by problem statement, skills, bio, contact and CV download.

**Architecture:** Astro static site. Projects live as Markdown in a content collection; pages read the collection. One shared layout holds nav, footer, theme CSS and the scroll-reveal script. Deploy via GitHub Actions.

**Tech Stack:** Astro 7.x, TypeScript (strict, for the content schema), plain CSS, Vitest (for the one piece of pure logic), GitHub Actions, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-10-24-portfolio-design.md`

## Global Constraints

- Node 22.14 installed; Astro 7.4.2 is latest. Run `npm create astro@latest` non-interactively, confirm the Node engine requirement it prints.
- Static output only, no `base` path (user site root).
- Colors: bg `#09090b`, card border `#27272a`, text `#e4e4e7`, muted `#71717a`, gradient `#818cf8` → `#22d3ee` → `#34d399`.
- All 5 projects `status: planned`. Statuses allowed: `live | in-progress | planned`.
- No claim of OpenShift production experience anywhere.
- Contact values are placeholders: `email@example.com`, `https://github.com/PrabhjotSinghKler`, `https://linkedin.com/in/TODO`. Mark with `TODO` in source.
- `prefers-reduced-motion: reduce` disables rotating word, reveal and hover effects.
- Nav on every page: Projects, About, Contact, CV ↓ (`/cv.pdf`).

## Review Focus

- Project with no `repo` → no broken/empty link rendered.
- `/cv.pdf` missing at launch → link must not 404 silently; ship a placeholder `public/cv.pdf` note? No: ship link, document in README that the user drops the file at `public/cv.pdf`.
- JS disabled → headline shows the first rotating word, content visible (reveal must not hide content without JS).
- Long tool list on a card on a 360px screen → pills wrap, no horizontal scroll.
- Zero projects with a given status → no empty section/heading.

---

### Task 1: Scaffold, layout, theme

**Files:**
- Create: Astro project at `~/Documents/portfolio` (keep `docs/` and `.git`), `src/layouts/Base.astro`, `src/styles/global.css`, `src/components/Nav.astro`, `src/components/Footer.astro`, `public/favicon.svg`, `README.md`
- Test: `npm run build` succeeds

**Interfaces:**
- Produces: `Base.astro` props `{ title: string; description?: string }` with a default `<slot />`; CSS custom properties `--bg --card --border --text --muted --g1 --g2 --g3`; classes `.container`, `.pill`, `.gradient-text`, `.reveal` (fade-in via IntersectionObserver in Base, only active when JS runs: add `js` class to `<html>` first, style `.js .reveal` hidden-until-visible).

- [ ] **Step 1: Scaffold** with `npm create astro@latest . -- --template minimal --no-install --no-git --yes` into the existing dir, then `npm install`. Add `.gitignore` entries `node_modules dist .astro .superpowers`.
- [ ] **Step 2: Implement `Base.astro`, `Nav.astro`, `Footer.astro`, `global.css`** per the spec's Look section. Sticky translucent nav, wordmark "PS.", CV pill linking `/cv.pdf` with `download` attribute.
- [ ] **Step 3: Verify** `npm run build` → exit 0, `dist/index.html` exists.
- [ ] **Step 4: Commit** `git add -A && git commit -m "feat: scaffold Astro site with base layout and theme"`

### Task 2: Content collection and project data

**Files:**
- Create: `src/content.config.ts`, `src/content/projects/{devsecops-cicd-pipeline,terraform-ansible-aws,monitoring-prometheus-grafana,reverse-proxy,kubernetes-deployment}.md`, `src/lib/projects.ts`, `src/lib/projects.test.ts`
- Test: `src/lib/projects.test.ts` (add `vitest` dev dependency, script `"test": "vitest run"`)

**Interfaces:**
- Produces: collection `projects` schema `{ title: string; problem: string; solution: string; tools: string[]; status: 'live'|'in-progress'|'planned'; priority: number; repo?: string (url) }`. In `projects.ts`: `sortProjects(list: Project[]): Project[]` (ascending `priority`, stable) and `statusLabel(s: Status): string` returning `"Live" | "In progress" | "Planned"`. `Project = { id: string; data: ProjectData }`.

- [ ] **Step 1: Write failing tests** in `projects.test.ts`: `sortProjects` orders `[{priority:3},{priority:1},{priority:2}]` to 1,2,3 and does not mutate input; `statusLabel('in-progress') === 'In progress'`, `'planned' → 'Planned'`, `'live' → 'Live'`.
- [ ] **Step 2: Run** `npm test` → FAIL (module missing).
- [ ] **Step 3: Implement** `projects.ts` and `content.config.ts` (glob loader over `src/content/projects/*.md`, zod schema above).
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Write the 5 project files** from the spec's Content section. Body sections `## Problem`, `## Approach`, `## Outcome` ("Planned: outcome will be added when built."). Priority 1–5 in spec order. Kubernetes body states no OpenShift production experience.
- [ ] **Step 6: Verify** `npm run build` → exit 0 (schema validates all 5).
- [ ] **Step 7: Commit** `feat: add projects content collection and data`

### Task 3: Home page

**Files:**
- Create: `src/pages/index.astro`, `src/components/ProjectCard.astro`, `src/components/RotatingWord.astro`, `src/components/SkillsStrip.astro`, `src/data/skills.ts`

**Interfaces:**
- Consumes: `Base`, `sortProjects`, `statusLabel`, collection `projects`.
- Produces: `ProjectCard` props `{ id: string; title: string; problem: string; solution: string; tools: string[]; status: Status }`, links to `/projects/${id}`, hides nothing when `repo` absent (repo is only on the detail page). `RotatingWord` props `{ words: string[] }`: renders `words[0]` in static HTML, rotates client-side every 2.5s with fade, no rotation under reduced motion. `skills.ts` exports `skillGroups: { name: string; items: { name: string; learning?: boolean }[] }[]` with groups CI/CD, IaC, Cloud, Monitoring, OS & Servers per spec.

- [ ] **Step 1: Implement components and page.** Headline: "I make deploys `<RotatingWord words={['boring','secure','automated']}/>` and infra repeatable." Bio paragraph (first person, ~2 sentences, honest: 8 months on-prem DevOps at a bank, building AWS projects in public). Featured = first 3 of `sortProjects`. Buttons: View projects (`/projects`), CV ↓.
- [ ] **Step 2: Verify** `npm run build`; then `grep -c "boring" dist/index.html` ≥ 1 (static fallback word present with JS off).
- [ ] **Step 3: Visual check** `npm run dev`, open the page with Playwright or the browser, screenshot at 1280px and 360px; confirm no horizontal scroll and pills wrap.
- [ ] **Step 4: Commit** `feat: home page with hero, featured projects, skills strip`

### Task 4: Projects list, detail, About, Contact

**Files:**
- Create: `src/pages/projects/index.astro`, `src/pages/projects/[id].astro`, `src/pages/about.astro`, `src/pages/contact.astro`, `src/components/Diagram.astro`

**Interfaces:**
- Consumes: `ProjectCard`, `skillGroups`, collection `projects`.
- Produces: `Diagram` props `{ nodes: string[] }` rendering an inline-SVG left-to-right box-and-arrow flow (nodes from frontmatter-free list defined in the detail page per project id via a `diagrams: Record<string,string[]>` map in `[id].astro`, e.g. devsecops: `['Commit','GitHub Actions','SonarQube + SBOM scan','Docker image','ECS']`).

- [ ] **Step 1: Implement `/projects`** grouped by status in order In progress, Planned, Live; omit empty groups (Review Focus).
- [ ] **Step 2: Implement `/projects/[id]`** with `getStaticPaths`, rendered Markdown, Diagram, tool pills, status badge, repo link only when `repo` set.
- [ ] **Step 3: Implement `/about`** (bio, skill groups with "learning" pill style, CV download button, note "CV is a short version of this site") and `/contact` (placeholder links with `TODO` comments).
- [ ] **Step 4: Verify** `npm run build` → exit 0; `ls dist/projects` shows 5 detail dirs plus index; `grep -L "href=\"undefined\"" -r dist` has no `undefined` links (`grep -r 'href="undefined"' dist` returns nothing).
- [ ] **Step 5: Visual check** screenshots of all pages at 1280px and 360px.
- [ ] **Step 6: Commit** `feat: projects, about and contact pages`

### Task 5: Motion polish and accessibility

**Files:**
- Modify: `src/styles/global.css`, `src/layouts/Base.astro`

- [ ] **Step 1: Add** heading hover effect (gradient sweep on `.gradient-text:hover`), scroll-reveal via IntersectionObserver in `Base.astro`, `.js` class set by inline script in `<head>`; wrap all motion in `@media (prefers-reduced-motion: no-preference)`.
- [ ] **Step 2: Verify** with JS disabled (Playwright `javaScriptEnabled: false`) all content visible; with `reducedMotion: 'reduce'` no animation classes active; color contrast of muted text on bg ≥ 4.5:1 (`#71717a` on `#09090b` passes ≈ 4.2? if below 4.5 lighten muted to `#8b8b94`).
- [ ] **Step 3: Commit** `feat: motion effects and accessibility fixes`

### Task 6: Deploy to GitHub Pages

**Files:**
- Create: `.github/workflows/deploy.yml`; modify `astro.config.mjs` (`site: 'https://prabhjotsinghkler.github.io'`), `README.md` (how to add a project, how to add `public/cv.pdf`, how to update contact placeholders)

- [ ] **Step 1: Workflow**: on push to `main` and manual dispatch; permissions `contents: read, pages: write, id-token: write`; steps checkout, setup-node 22, `npm ci`, `npm test`, `npm run build`, `actions/upload-pages-artifact` (path `dist`), `actions/deploy-pages`. Use current major versions; check via `gh api repos/actions/<name>/releases/latest`.
- [ ] **Step 2: Confirm with user before** creating the public GitHub repo and pushing (outward-facing). On yes: `gh repo create PrabhjotSinghKler/PrabhjotSinghKler.github.io --public --source . --push`, then set Pages source to "GitHub Actions" (`gh api -X POST repos/PrabhjotSinghKler/PrabhjotSinghKler.github.io/pages -f build_type=workflow`).
- [ ] **Step 3: Verify** workflow run succeeds (`gh run watch`) and `curl -sI https://prabhjotsinghkler.github.io` returns 200.
- [ ] **Step 4: Commit** `ci: deploy to GitHub Pages`
