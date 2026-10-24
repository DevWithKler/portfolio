---
title: Dockerized Reverse Proxy with IP Whitelisting
problem: Internal apps were reachable more widely than needed, and proxy rules were edited by hand on servers.
solution: Package an Nginx or Apache reverse proxy in Docker with config in version control and an IP allowlist in front of each app.
tools: [Nginx, Apache, Docker, Docker Compose]
status: planned
priority: 4
---

## Problem

I manage Apache forward and reverse proxies at work. Rules change often, and the config should be reviewable and reproducible rather than edited live.

## Approach

- Containerized proxy with config mounted from the repo.
- Per-route IP allowlist and basic access logging.
- Compose file that brings up the proxy and two sample backends.

## Outcome

Planned. Config samples and test results will be added when it is built.
