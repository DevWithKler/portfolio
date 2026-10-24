---
title: Dockerized Reverse Proxy with IP Whitelisting
problem: Proxy config edited by hand on servers is hard to review, repeat or roll back, and access to apps should be limited to known IPs.
solution: Package an Nginx or Apache reverse proxy in Docker with config in version control and an IP allowlist in front of each app.
tools: [Nginx, Apache, Docker, Docker Compose]
status: planned
priority: 7
period: Planned
---

## Problem

I work with Apache forward and reverse proxies at work. The goal here is config that is reviewable and reproducible.

## Approach

- Containerized proxy with config mounted from the repo.
- Per-route IP allowlist and basic access logging.
- Compose file that brings up the proxy and two sample backends.

## Outcome

Planned. Config samples and test results will be added when it is built.
