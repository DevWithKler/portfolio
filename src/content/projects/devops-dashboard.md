---
title: DevOps Delivery Dashboard
problem: Build, pull request, ticket and uptime data sit in four different tools, so there is no single view of how fast work ships or how stable prod is.
solution: A Python collector pulls Jenkins, GitHub Actions, GitHub pull requests and Jira into Postgres, and a FastAPI and React page shows DORA, review, build, flow and uptime metrics in one place, all running in Docker Compose.
tools: [Python, PostgreSQL, FastAPI, React, TypeScript, Prometheus, Docker Compose, Jenkins, GitHub Actions, Jira]
status: in-progress
priority: 2
period: 2026 – Ongoing
start: '2026-12'
---

## Problem

Delivery data is spread across Jenkins, GitHub Actions, GitHub pull requests and Jira. Answering a simple question, such as how long a change takes to reach prod, means checking each tool by hand.

## How it works

<figure>
<svg viewBox="0 0 720 300" role="img" aria-label="GitHub, Jenkins, Jira and Prometheus alerts feed a Python collector, which writes to Postgres. A FastAPI service reads Postgres and Prometheus uptime probes and serves the React dashboard." font-size="13" style="font-family: inherit"><defs><marker id="dd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--g2)"/></marker></defs><g fill="none" stroke="var(--g2)" stroke-width="1.5"><path d="M170,41 C190,41 190,113 208,113" marker-end="url(#dd-arrow)"/><path d="M170,89 C190,89 190,113 208,113" marker-end="url(#dd-arrow)"/><path d="M170,137 C190,137 190,113 208,113" marker-end="url(#dd-arrow)"/><path d="M170,185 C190,185 190,113 208,113" marker-end="url(#dd-arrow)"/><path d="M320,113 H348" marker-end="url(#dd-arrow)"/><path d="M450,113 H478" marker-end="url(#dd-arrow)"/><path d="M570,113 H598" marker-end="url(#dd-arrow)"/><path d="M510,250 H525 V132" marker-end="url(#dd-arrow)"/></g><rect x="20" y="24" width="150" height="34" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="95.0" y="45.5" text-anchor="middle" fill="var(--muted)">GitHub PRs</text><rect x="20" y="72" width="150" height="34" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="95.0" y="93.5" text-anchor="middle" fill="var(--muted)">GitHub Actions</text><rect x="20" y="120" width="150" height="34" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="95.0" y="141.5" text-anchor="middle" fill="var(--muted)">Jenkins</text><rect x="20" y="168" width="150" height="34" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="95.0" y="189.5" text-anchor="middle" fill="var(--muted)">Jira</text><rect x="210" y="96" width="110" height="34" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="265.0" y="117.5" text-anchor="middle" fill="var(--text)">collector</text><rect x="350" y="96" width="100" height="34" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="400.0" y="117.5" text-anchor="middle" fill="var(--text)">Postgres</text><rect x="480" y="96" width="90" height="34" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="525.0" y="117.5" text-anchor="middle" fill="var(--text)">FastAPI</text><rect x="600" y="96" width="100" height="34" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="650.0" y="117.5" text-anchor="middle" fill="var(--text)">React</text><rect x="210" y="226" width="300" height="48" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="360.0" y="246" text-anchor="middle" fill="var(--text)">Prometheus + blackbox exporter</text><text x="360.0" y="264" text-anchor="middle" fill="var(--muted)" font-size="12">uptime probes</text><text x="95" y="14" text-anchor="middle" fill="var(--muted)" font-size="11" letter-spacing="1">SOURCES</text></svg>
<figcaption>Every 15 minutes the collector pulls what changed from each source and upserts it into Postgres. The API reads Postgres and Prometheus, and the React page draws the widgets.</figcaption>
</figure>

<figure>
<img src="/portfolio/projects/devops-dashboard/dashboard-ui.png" alt="The DevOps dashboard: DORA metric cards with performer badges, pull request charts, build success rate, a latest builds list and rework rate." width="1440" height="900" loading="lazy">
<figcaption>The dashboard, shown here with sample data.</figcaption>
</figure>

## Approach

- A Python collector syncs each source on a schedule and upserts the changes into Postgres. Metric definitions live as SQL views, so a calculation can change without touching code.
- A FastAPI service serves the metrics, and a single-page dark React dashboard shows 13 widgets.
- DORA metrics (deployment frequency, lead time, change failure rate, time to restore), each rated Elite, High, Medium or Low.
- Pull request rate, time to first review and time to merge; build success rate across Jenkins and GitHub Actions; rework.
- Jira cycle time and work in progress.
- Uptime and SLO error budget from Prometheus and blackbox exporter probes.
- The whole stack starts with one `docker compose up`.

## Outcome

Runs locally in Docker Compose. Work is ongoing.
