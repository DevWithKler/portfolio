---
title: Monitoring Stack with Prometheus and Grafana
problem: Without dashboards and alerts, problems on a self-hosted setup are found only after something stops working.
solution: Run Prometheus and Grafana with Docker Compose to collect metrics and alert on a homelab media stack.
tools: [Prometheus, Grafana, Docker Compose, Alertmanager, Linux]
status: planned
priority: 6
period: Planned
---

## Problem

At work I use Zabbix and Nagios. I want the same visibility using the cloud-native tools most teams now run, applied to a real system I use daily (Jellyfin, Sonarr, Radarr).

## Approach

- Prometheus scrapes node and container metrics.
- Grafana dashboards for host health and service uptime.
- Alert rules for down services, disk and memory pressure.

## Outcome

Planned. Dashboard screenshots will be added when it is built.
