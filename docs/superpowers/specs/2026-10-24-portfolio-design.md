# Portfolio Site Design

Owner: Prabhjot Singh, DevOps Engineer (on-prem, pivoting to AWS). Audience: recruiters, ~60 seconds of attention.

## Goal
Static site on GitHub Pages that shows his projects (organized by problem statement) and skills, with a downloadable CV that is a short version of the site.

## Non-goals
Blog, CMS, backend, contact form, generated CV (user supplies the PDF).

## Anti-goals
Presenting unfinished work as done. All 5 projects are **Planned** at launch. Kubernetes must not claim OpenShift production experience.

## Look (approved: mockup "B · Modern minimal")
Dark, system sans-serif, gradient accent words (indigo `#818cf8` → cyan `#22d3ee` → green `#34d399`), pill tags, rounded cards, bg `#09090b`, card border `#27272a`. Animations: rotating headline word, gradient text, scroll fade-in, heading hover effect. Respect `prefers-reduced-motion`. Mobile friendly.

## Pages
- `/` Home: "DEVOPS ENGINEER" label, headline "I make deploys *boring* and infra *repeatable.*" (rotating word), short bio, 3 featured projects, skills strip, buttons (View projects, CV ↓).
- `/projects` Cards for all projects: Problem, Solution, tool pills, status badge (Live | In progress | Planned).
- `/projects/<slug>` Detail: problem, approach, architecture diagram, outcome, repo link (hidden if none).
- `/about` Bio, skills grouped (CI/CD, IaC, Cloud, Monitoring, OS & Servers), CV download.
- `/contact` Email, GitHub, LinkedIn. Placeholder values until user supplies real ones.
- Nav on all pages: Projects, About, Contact, CV ↓ (external link, `CV_URL` in `src/data/site.ts`).

## Content (one Markdown file per project, frontmatter: title, problem, solution, tools[], status, priority, repo?)
1. DevSecOps CI/CD pipeline: Jenkins pipeline (SonarQube, cdxgen+depscan SBOM) rebuilt as Docker Compose + GitHub Actions → AWS EC2/ECS.
2. Terraform + Ansible on AWS: VPC/EC2/SG via Terraform; Apache, MySQL Router, Redis roles via Ansible.
3. Monitoring stack: Prometheus + Grafana via Docker Compose, monitoring a homelab (Jellyfin/Sonarr/Radarr).
4. Reverse/forward proxy: Dockerized Nginx/Apache reverse proxy with IP whitelisting.
5. Kubernetes deployment: EKS/kind/minikube. Note: no hands-on OpenShift production experience.

Skills (from his background): Jenkins, Ansible, Docker, Apache proxy, Zabbix, Nagios, RHEL, MySQL Router, Redis, JBoss, JFrog Artifactory, SonarQube, Fortify; learning AWS (EC2, VPC, SG, IAM, S3, Route 53), Terraform, Prometheus/Grafana, Kubernetes. Learning items are labelled "learning".

## Tech (builder's call, user approved approach)
Astro (static output) + content collections; plain CSS; no UI framework. GitHub Actions deploys to GitHub Pages. Repo `PrabhjotSinghKler/PrabhjotSinghKler.github.io` (my call: user-site root URL, no `base` path), local at `~/Documents/portfolio`, outside the Obsidian vault.

## Left to builder
Exact copy of bio and project text (write in first person, terse, no overclaiming), diagram style (inline SVG), animation implementation.
