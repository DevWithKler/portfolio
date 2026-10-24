---
title: DevSecOps CI/CD Pipeline on AWS
problem: The DevSecOps pipeline I run at work is on-prem and private, so it can't be shown or reproduced outside that environment.
solution: A Jenkins pipeline that mirrors the production flow in AWS-native form, from dependency resolution through SAST and SBOM scanning to a Terraform-provisioned EC2 deployment.
tools: [Jenkins, JFrog Artifactory, SonarQube, Fortify, SBOM scanning, Terraform, AWS EC2]
status: in-progress
priority: 1
period: 2026 – Ongoing
start: '2026'
repo: https://github.com/PrabhjotSinghKler/devsecops-cicd-pipeline
---

## Problem

At work I run a Jenkins DevSecOps pipeline for enterprise banking systems. That work is private. I wanted a public version that shows the same discipline in a cloud-native setup.

## Approach

- JFrog Artifactory dependency resolution, then build.
- SonarQube and Fortify SAST, plus SBOM and dependency vulnerability scanning.
- Terraform provisions the AWS EC2 deployment target.
- Architecture documented in the public repository.

## Outcome

Designed and implemented; the repository is public and the work is ongoing.
