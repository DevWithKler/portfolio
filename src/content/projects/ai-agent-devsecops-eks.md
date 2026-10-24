---
title: Secure DevSecOps Pipeline for an AI Agentic App
problem: An AI agentic application needs security checks at every stage before it reaches a Kubernetes cluster.
solution: An end-to-end pipeline that scans code, dependencies and images, generates an SBOM, and deploys to AWS EKS under RBAC and policy-as-code admission control.
tools: [AWS EKS, Kubernetes, SAST, SCA, SBOM, Secret detection, RBAC, Policy as code, IaC scanning]
status: live
priority: 2
period: '2026'
start: '2026'
---

## Problem

Agentic applications act on their own, so a weak pipeline is a bigger risk than for a normal web app. Security has to be built into the delivery flow rather than checked at the end.

## Approach

- Secure Git workflow with secret detection.
- Static application security testing (SAST) and software composition analysis (SCA).
- Container image scanning with SBOM generation before deployment.
- Kubernetes security controls: RBAC and policy-as-code admission control.
- Infrastructure-as-code security scanning across the pipeline.

## Outcome

Designed and implemented end to end, deployed to an AWS EKS cluster.
