---
title: DevSecOps CI/CD Pipeline
problem: Deployments were gated by a slow, server-bound Jenkins pipeline, and security checks lived outside the delivery flow.
solution: Rebuild the pipeline as containers with GitHub Actions. Run code and dependency scans on every commit, then ship to AWS ECS.
tools: [GitHub Actions, Jenkins, SonarQube, cdxgen, dep-scan, Docker, AWS ECS, EC2]
status: planned
priority: 1
---

## Problem

At work I run a Jenkins pipeline: Artifactory pull, build, SonarQube and SBOM scans (cdxgen + dep-scan), then deploy. It works, but it is tied to specific servers and nobody outside the team can see it. I want a version anyone can read and reproduce.

## Approach

- Recreate the stages as GitHub Actions jobs, with SonarQube and SBOM scanning as required gates.
- Package the app as a Docker image and run the tooling locally with Docker Compose.
- Deploy the image to AWS ECS (EC2 first, then Fargate).

## Outcome

Planned. Results, pipeline screenshots and the repo link will be added when it is built.
