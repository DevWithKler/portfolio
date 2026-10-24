---
title: AWS Infrastructure with Terraform and Ansible
problem: Servers were set up by hand, so environments drifted and rebuilding one took hours.
solution: Terraform provisions the network and servers on AWS. Ansible roles then configure the web, database router and cache layers the same way every time.
tools: [Terraform, Ansible, AWS VPC, EC2, Security Groups, Apache, MySQL Router, Redis]
status: planned
priority: 2
---

## Problem

On-prem, I install and configure Apache, MySQL Router and Redis by hand and with playbooks. Moving to AWS means the infrastructure underneath should be code too.

## Approach

- Terraform: VPC, subnets, security groups and EC2 instances.
- Ansible: roles for Apache, MySQL Router and Redis, run against the Terraform-created hosts.
- Destroy and rebuild the whole stack from the repo to prove it is repeatable.

## Outcome

Planned. A build log and architecture notes will be added when it is built.
