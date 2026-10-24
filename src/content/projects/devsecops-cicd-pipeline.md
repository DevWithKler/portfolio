---
title: DevSecOps CI/CD Pipeline
problem: Pipeline work done at an employer is private, so it can't be shown or reproduced outside that environment.
solution: Rebuild the pipeline as containers with GitHub Actions. Run code and dependency scans on every commit, then ship to AWS ECS.
tools: [GitHub Actions, Jenkins, SonarQube, cdxgen, dep-scan, Docker, AWS ECS, EC2]
status: planned
priority: 1
---

## Problem

At work I run a Jenkins pipeline: Artifactory, build, SonarQube and Fortify scans, SBOM scanning (cdxgen + dep-scan), then deploy. That work is private. I want a public version anyone can read and reproduce.

## Approach

- Recreate the stages as GitHub Actions jobs, with SonarQube and SBOM scanning as required gates.
- Package the app as a Docker image and run the tooling locally with Docker Compose.
- Deploy the image to AWS ECS (EC2 first, then Fargate).

## Outcome

Planned. Results, pipeline screenshots and the repo link will be added when it is built.
