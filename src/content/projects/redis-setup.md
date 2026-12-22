---
title: Redis High Availability Setup with Ansible
problem: Setting up Redis with replicas and Sentinel by hand means a long runbook, and one missed step, such as a wrong config order, only shows up when a failover is needed.
solution: An Ansible playbook installs Redis standalone or as a master with replicas and Sentinel. It checks every server first, starts the nodes in the right order and ends with a health check across the whole cluster.
tools: [Ansible, Redis, Redis Sentinel, systemd, RHEL, Docker, Bash]
status: live
priority: 3
period: Nov – Dec 2026
start: '2026-11'
---

## Problem

At work, a Redis install with replicas and Sentinel followed a manual runbook. Every environment (SIT, UAT, production, DR) needed the same steps on several servers, in a fixed order. A small mistake does not show up during the install: it shows up later, when the master fails and Sentinel cannot take over.

## How it works

<figure>
<svg viewBox="0 0 720 360" role="img" aria-label="The playbook runs six stages: validate, precheck, fetch, install, start and health check. The Ansible control node connects over SSH to a Redis master and two replicas. Each node also runs Sentinel, and the master replicates to both replicas." font-size="13" style="font-family: inherit"><defs><marker id="rs-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--g2)"/></marker></defs><text x="18" y="22" fill="var(--muted)" font-size="11" letter-spacing="1">PLAYBOOK</text><g fill="none" stroke="var(--g2)" stroke-width="1.5"><path d="M122,57 H132" marker-end="url(#rs-arrow)"/><path d="M238,57 H248" marker-end="url(#rs-arrow)"/><path d="M354,57 H364" marker-end="url(#rs-arrow)"/><path d="M470,57 H480" marker-end="url(#rs-arrow)"/><path d="M586,57 H596" marker-end="url(#rs-arrow)"/></g><rect x="18" y="34" width="104" height="46" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="70" y="54" text-anchor="middle" fill="var(--text)">validate</text><text x="70" y="71" text-anchor="middle" fill="var(--muted)" font-size="11">inventory, inputs</text><rect x="134" y="34" width="104" height="46" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="186" y="54" text-anchor="middle" fill="var(--text)">precheck</text><text x="186" y="71" text-anchor="middle" fill="var(--muted)" font-size="11">SSH, sudo, ports</text><rect x="250" y="34" width="104" height="46" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="302" y="54" text-anchor="middle" fill="var(--text)">fetch</text><text x="302" y="71" text-anchor="middle" fill="var(--muted)" font-size="11">local or JFrog</text><rect x="366" y="34" width="104" height="46" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="418" y="54" text-anchor="middle" fill="var(--text)">install</text><text x="418" y="71" text-anchor="middle" fill="var(--muted)" font-size="11">config, systemd</text><rect x="482" y="34" width="104" height="46" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="534" y="54" text-anchor="middle" fill="var(--text)">start</text><text x="534" y="71" text-anchor="middle" fill="var(--muted)" font-size="11">master first</text><rect x="598" y="34" width="104" height="46" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="650" y="54" text-anchor="middle" fill="var(--text)">health check</text><text x="650" y="71" text-anchor="middle" fill="var(--muted)" font-size="11">whole cluster</text><text x="18" y="130" fill="var(--muted)" font-size="11" letter-spacing="1">RESULT</text><g fill="none" stroke="var(--g2)" stroke-width="1.5"><path d="M188,245 C240,245 240,175 288,175" marker-end="url(#rs-arrow)"/><path d="M188,245 H288" marker-end="url(#rs-arrow)"/><path d="M188,245 C240,245 240,315 288,315" marker-end="url(#rs-arrow)"/><path d="M470,175 C510,175 510,245 472,245" marker-end="url(#rs-arrow)"/><path d="M470,175 C540,175 540,315 472,315" marker-end="url(#rs-arrow)"/></g><rect x="18" y="221" width="170" height="48" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="103" y="241" text-anchor="middle" fill="var(--text)">Ansible control node</text><text x="103" y="259" text-anchor="middle" fill="var(--muted)" font-size="11">SSH + sudo</text><rect x="290" y="150" width="180" height="50" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="380" y="171" text-anchor="middle" fill="var(--text)">Redis master</text><text x="380" y="189" text-anchor="middle" fill="var(--muted)" font-size="11">+ Sentinel</text><rect x="290" y="220" width="180" height="50" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="380" y="241" text-anchor="middle" fill="var(--text)">Redis replica</text><text x="380" y="259" text-anchor="middle" fill="var(--muted)" font-size="11">+ Sentinel</text><rect x="290" y="290" width="180" height="50" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="380" y="311" text-anchor="middle" fill="var(--text)">Redis replica</text><text x="380" y="329" text-anchor="middle" fill="var(--muted)" font-size="11">+ Sentinel</text><text x="548" y="232" fill="var(--muted)" font-size="12">replication</text><text x="548" y="270" fill="var(--muted)" font-size="12">Sentinel quorum 2 of 3</text><text x="548" y="288" fill="var(--muted)" font-size="12">promotes a replica</text><text x="548" y="306" fill="var(--muted)" font-size="12">if the master fails</text></svg>
<figcaption>One master and two replicas, with Sentinel on every node. A single node in the inventory gives a standalone Redis with no Sentinel.</figcaption>
</figure>

<figure>
<img src="/portfolio/projects/redis-setup/health-check.png" alt="Terminal output of the playbook's health check: 24 checks across three nodes, all OK, covering ports, services, replication, Sentinel quorum and a read/write test, followed by a play recap with no failures." width="1440" height="900" loading="lazy">
<figcaption>The health check at the end of a run in the Docker test lab: every check on every node passes.</figcaption>
</figure>

## Approach

- **The layout comes from the inventory.** One host gives standalone Redis; one master and two or more replicas give replication plus Sentinel, with the quorum set to a majority. A two-node layout is refused, because Sentinel could not reach a majority if the master died.
- **Nothing changes until every server passes the prechecks:** ping, SSH, sudo, required tools, free disk space, free ports, and no existing Redis install. If one node fails, the whole run stops.
- **The Redis package can come from a local file or from JFrog.** Its SHA-256 is checked on the control node and again on every server.
- **Start order is enforced:** the master first, then each replica, which must be in sync before the next one starts, then Sentinel on every node.
- **The health check prints one table for the whole cluster.** It covers ports between nodes, systemd state, replication, Sentinel peers and quorum, and a write/read test. The run fails if any check fails.
- **The Redis password never appears in the Ansible output.**
- **Supports Redis 4.0.9 and 7.2.4.** Each version has its own config templates and port.

## Testing

`test/run-lab.sh` builds three Rocky Linux 9 containers with systemd and SSH, plus an Ansible control container, then runs the full playbook. Tested with it:

- 3-node Sentinel and 1-node standalone installs
- a rerun on installed servers stops at precheck
- an unreachable node stops the whole run
- failover: stop the master, Sentinel promotes a replica, and the old master rejoins as a replica
- the configuration survives a reboot

Testing found a real bug, which is now fixed: `sentinel.conf` set the log file before the working directory, so Sentinel failed to start under systemd. The original manual runbook had the same bug.

## Outcome

The manual runbook is now one command per environment, each with its own inventory file. Version 4.0.9 passed every test in the Docker lab, and the first run on a real environment (SIT) is next. Version 7.2.4 configs are written and still to be tested.
