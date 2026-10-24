---
title: Application Deployment on Kubernetes
problem: Container workloads need scheduling, scaling and rollout handling that a single Docker host cannot give.
solution: Deploy a sample app to Kubernetes (kind locally, then EKS) with manifests, health probes and rolling updates.
tools: [Kubernetes, kind, AWS EKS, Docker, kubectl]
status: planned
priority: 8
period: Planned
---

## Problem

I'm in training on Red Hat OpenShift, but I have no hands-on OpenShift production experience. Kubernetes is the shared foundation, so I will learn it directly by deploying something real.

## Approach

- Start on kind or minikube, then move the same manifests to EKS.
- Deployments, Services, config and secrets, readiness and liveness probes.
- Practice a rolling update and a rollback.

## Outcome

Planned. Manifests and notes will be added when it is built. This project is Kubernetes experience, not OpenShift production experience.
